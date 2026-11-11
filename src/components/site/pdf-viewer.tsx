import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ExternalLink,
  Shield,
  Loader2,
  AlertCircle,
  BookOpen,
} from "lucide-react";

interface PdfViewerProps {
  url: string;
  title?: string | undefined;
  memberName?: string | undefined;
}

declare global {
  interface Window {
    pdfjsLib?: any;
  }
}

// Helper to determine if the URL is an embed service (Google Drive, Heyzine, FlipHTML5, etc.)
function isEmbedServiceUrl(url: string): boolean {
  if (!url) return false;
  return (
    url.includes("drive.google.com") ||
    url.includes("heyzine.com") ||
    url.includes("fliphtml5.com") ||
    url.includes("issuu.com") ||
    url.includes("calameo.com")
  );
}

// Convert embed URL to appropriate preview iframe format
function getEmbedIframeUrl(url: string): string {
  if (!url) return "";
  if (url.includes("drive.google.com")) {
    const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (fileIdMatch) {
      return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
    }
    return url.replace(/\/view(\?.*)?$/, "/preview");
  }
  return url;
}

// Dynamically load PDF.js from official cdnjs with fallback
function loadPdfJsLib(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR environment"));
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);

  return new Promise((resolve, reject) => {
    // Check if script is already injected
    const existing = document.querySelector('script[data-pdfjs="true"]') as HTMLScriptElement | null;
    if (existing) {
      if (window.pdfjsLib) {
        resolve(window.pdfjsLib);
        return;
      }
      existing.addEventListener("load", () => {
        if (window.pdfjsLib) resolve(window.pdfjsLib);
        else reject(new Error("pdfjsLib not defined after script load"));
      });
      existing.addEventListener("error", () => reject(new Error("Script load error")));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.async = true;
    script.setAttribute("data-pdfjs", "true");

    script.onload = () => {
      const lib = window.pdfjsLib;
      if (lib) {
        lib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        resolve(lib);
      } else {
        reject(new Error("PDF.js library failed to initialize"));
      }
    };

    script.onerror = () => {
      reject(new Error("Gagal mengunduh pustaka PDF viewer"));
    };

    document.head.appendChild(script);
  });
}

export function PdfViewer({ url, title = "Dokumen Panduan", memberName = "Member" }: PdfViewerProps) {
  const isEmbed = isEmbedServiceUrl(url);

  // If it's an embed service (Google Drive, Heyzine, FlipHTML5), render iframe directly
  if (isEmbed) {
    const embedUrl = getEmbedIframeUrl(url);
    return (
      <div className="lms-pdfjs-container relative w-full h-full flex flex-col bg-[#1a1215]">
        <iframe
          src={embedUrl}
          title={title}
          className="w-full h-full border-0 flex-1 block"
          loading="lazy"
          allow="autoplay; fullscreen"
        />
        <div className="lms-pdf-frame-blocker" title="Mode Baca Eksklusif" />
      </div>
    );
  }

  // Direct PDF URL -> Render with PDF.js Canvas Reader
  return <PdfCanvasViewer url={url} title={title} memberName={memberName} />;
}

function PdfCanvasViewer({
  url,
  title = "Dokumen Panduan",
  memberName = "Member",
}: {
  url: string;
  title?: string | undefined;
  memberName?: string | undefined;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMsg, setLoadingMsg] = useState<string>("Mempersiapkan buku panduan Bunda...");
  const [error, setError] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [autoScaleFit, setAutoScaleFit] = useState<number>(1.0);
  const [useFallbackIframe, setUseFallbackIframe] = useState<boolean>(false);

  // References to keep track of active pdf doc and rendering tasks
  const pdfDocRef = useRef<any>(null);
  const activeRenderTasksRef = useRef<Map<number, any>>(new Map());
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const cleanUrl = ((url || "").split("#")[0] ?? "").trim();

  // Load PDF Document
  const loadDocument = useCallback(async () => {
    if (!cleanUrl) {
      setError("URL Dokumen tidak valid atau kosong.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingMsg("Menghubungkan ke ruang baca Bunda...");

    try {
      const pdfjs = await loadPdfJsLib();
      setLoadingMsg("Mengunduh halaman materi...");

      // Cancel any ongoing tasks
      activeRenderTasksRef.current.forEach((task) => {
        try {
          task.cancel();
        } catch (_) {}
      });
      activeRenderTasksRef.current.clear();

      const loadingTask = pdfjs.getDocument({
        url: cleanUrl,
        withCredentials: false,
      });

      loadingTask.onProgress = (progressData: { loaded: number; total: number }) => {
        if (progressData.total > 0) {
          const pct = Math.round((progressData.loaded / progressData.total) * 100);
          setLoadingMsg(`Mengunduh dokumen: ${pct}%`);
        }
      };

      const pdf = await loadingTask.promise;
      pdfDocRef.current = pdf;
      setNumPages(pdf.numPages);
      setCurrentPage(1);

      // Determine fit width scale based on first page
      const firstPage = await pdf.getPage(1);
      const unscaledViewport = firstPage.getViewport({ scale: 1 });
      const containerWidth = containerRef.current?.clientWidth || window.innerWidth;
      const targetWidth = Math.min(Math.max(containerWidth - 32, 320), 860);
      const calculatedFitScale = Number((targetWidth / unscaledViewport.width).toFixed(2));

      setAutoScaleFit(calculatedFitScale);
      setScale(calculatedFitScale);
      setLoading(false);
    } catch (err: any) {
      console.error("[PdfViewer] Error loading PDF:", err);
      setError(
        err?.message || "Tidak dapat memuat dokumen PDF. Klik tombol di bawah untuk membuka dokumen alternatif."
      );
      setLoading(false);
    }
  }, [cleanUrl]);

  useEffect(() => {
    loadDocument();
    return () => {
      activeRenderTasksRef.current.forEach((task) => {
        try {
          task.cancel();
        } catch (_) {}
      });
      activeRenderTasksRef.current.clear();
      if (pdfDocRef.current) {
        try {
          pdfDocRef.current.destroy();
        } catch (_) {}
      }
    };
  }, [loadDocument]);

  // Handle Zoom In / Out
  const handleZoomIn = () => {
    setScale((prev) => Math.min(Number((prev + 0.15).toFixed(2)), 2.5));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(Number((prev - 0.15).toFixed(2)), 0.5));
  };

  const handleResetFit = () => {
    setScale(autoScaleFit);
  };

  // Scroll to a specific page
  const scrollToPage = (pageNum: number) => {
    const pageEl = pageRefs.current.get(pageNum);
    if (pageEl) {
      pageEl.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrentPage(pageNum);
    }
  };

  // Scroll observer to keep track of current page
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const containerTop = container.scrollTop;
    const containerHeight = container.clientHeight;
    const midPoint = containerTop + containerHeight / 3;

    for (let p = 1; p <= numPages; p++) {
      const el = pageRefs.current.get(p);
      if (el) {
        const top = el.offsetTop;
        const bottom = top + el.clientHeight;
        if (midPoint >= top && midPoint <= bottom) {
          setCurrentPage(p);
          break;
        }
      }
    }
  };

  // If user chooses fallback iframe mode
  if (useFallbackIframe) {
    return (
      <div className="lms-pdfjs-container relative w-full h-full flex flex-col bg-[#1a1215]">
        <div className="flex items-center justify-between px-4 py-2 bg-[#25191f] text-xs text-rose-200 border-b border-rose-900/40">
          <span>Mode Tampilan Alternatif Browser</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUseFallbackIframe(false)}
              className="px-2.5 py-1 rounded bg-rose-900/60 hover:bg-rose-800 text-white font-medium text-xs transition"
            >
              Kembali ke Mode Canvas
            </button>
            <a
              href={cleanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-medium text-xs flex items-center gap-1 transition"
            >
              <span>Buka di Tab Baru</span>
              <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
        <iframe
          src={`${cleanUrl}#toolbar=0`}
          title={title}
          className="w-full h-full border-0 flex-1 block"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="lms-pdfjs-viewer-root relative w-full h-full flex flex-col bg-[#1c1216] select-none text-stone-100 overflow-hidden"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Reader Floating Controls Toolbar */}
      <div className="lms-pdf-toolbar flex items-center justify-between flex-wrap gap-2 px-3 py-2 bg-[#23171c]/95 border-b border-rose-900/30 backdrop-blur-md z-20 shadow-md">
        {/* Left: Page Navigator */}
        <div className="flex items-center gap-1.5 text-xs font-medium">
          <button
            type="button"
            disabled={currentPage <= 1 || loading}
            onClick={() => scrollToPage(Math.max(1, currentPage - 1))}
            className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-rose-900/60 disabled:opacity-40 disabled:hover:bg-stone-800/80 transition text-stone-200"
            title="Halaman Sebelumnya"
          >
            <ChevronLeft className="size-4" />
          </button>

          <span className="px-2.5 py-1 rounded-md bg-stone-900/90 border border-rose-950/60 text-xs text-stone-200 font-mono">
            Hal <strong className="text-rose-400 font-bold">{numPages > 0 ? currentPage : "-"}</strong> /{" "}
            {numPages || "-"}
          </span>

          <button
            type="button"
            disabled={currentPage >= numPages || loading}
            onClick={() => scrollToPage(Math.min(numPages, currentPage + 1))}
            className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-rose-900/60 disabled:opacity-40 disabled:hover:bg-stone-800/80 transition text-stone-200"
            title="Halaman Selanjutnya"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Center: Protection watermark pill */}
        <div className="hidden md:flex items-center gap-1.5 text-[11px] text-rose-300/80 bg-rose-950/40 px-2.5 py-1 rounded-full border border-rose-900/30">
          <Shield className="size-3 text-emerald-400" />
          <span>Akses Terenkripsi Bunda {memberName}</span>
        </div>

        {/* Right: Zoom & View controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={scale <= 0.5 || loading}
            className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-rose-900/60 disabled:opacity-40 transition text-stone-200"
            title="Perkecil (-)"
          >
            <ZoomOut className="size-4" />
          </button>

          <button
            type="button"
            onClick={handleResetFit}
            disabled={loading}
            className="px-2 py-1 rounded-lg bg-stone-800/80 hover:bg-rose-900/60 text-xs font-mono font-medium transition text-stone-200 flex items-center gap-1"
            title="Pas Layar"
          >
            <Maximize2 className="size-3 text-rose-400" />
            <span>{Math.round(scale * 100)}%</span>
          </button>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={scale >= 2.5 || loading}
            className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-rose-900/60 disabled:opacity-40 transition text-stone-200"
            title="Perbesar (+)"
          >
            <ZoomIn className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => loadDocument()}
            className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-rose-900/60 transition text-stone-200 ml-1"
            title="Muat Ulang Halaman"
          >
            <RefreshCw className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div
        className="lms-pdf-scroll-area flex-1 overflow-y-auto overflow-x-auto p-4 sm:p-6 flex flex-col items-center gap-6 scroll-smooth"
        onScroll={handleScroll}
      >
        {/* Loading Spinner */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4 my-auto">
            <div className="relative size-16 flex items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-900/40 to-pink-900/30 border border-rose-500/20 shadow-xl">
              <BookOpen className="size-8 text-rose-400 animate-pulse" />
              <Loader2 className="size-16 text-rose-500/40 animate-spin absolute inset-0" />
            </div>
            <div>
              <p className="text-sm font-semibold text-rose-200">{loadingMsg}</p>
              <p className="text-xs text-stone-400 mt-1 max-w-sm">
                Menata halaman bacaan agar nyaman & jelas dibaca di layar Bunda...
              </p>
            </div>
          </div>
        )}

        {/* Error Fallback Box */}
        {error && !loading && (
          <div className="max-w-md w-full bg-stone-900/90 border border-rose-800/50 rounded-2xl p-6 text-center my-auto shadow-2xl">
            <AlertCircle className="size-10 text-rose-400 mx-auto mb-3" />
            <h4 className="font-bold text-stone-100 text-sm mb-1">Pemberitahuan Pembaca PDF</h4>
            <p className="text-xs text-stone-300 leading-relaxed mb-4">{error}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setUseFallbackIframe(true)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-medium text-xs transition shadow-md"
              >
                Gunakan Tampilan Alternatif
              </button>
              <a
                href={cleanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-xs flex items-center justify-center gap-1.5 transition border border-stone-700"
              >
                <span>Buka di Tab Baru</span>
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Render PDF Pages as Canvas List */}
        {!loading && !error && numPages > 0 && (
          <div className="flex flex-col items-center gap-6 w-full">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
              <PdfPageItem
                key={pageNum}
                pageNum={pageNum}
                pdfDoc={pdfDocRef.current}
                scale={scale}
                memberName={memberName}
                activeRenderTasks={activeRenderTasksRef}
                refCallback={(el) => {
                  if (el) pageRefs.current.set(pageNum, el);
                  else pageRefs.current.delete(pageNum);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Single PDF Page Renderer with High-DPI Canvas & Personal Watermark
function PdfPageItem({
  pageNum,
  pdfDoc,
  scale,
  memberName,
  activeRenderTasks,
  refCallback,
}: {
  pageNum: number;
  pdfDoc: any;
  scale: number;
  memberName: string;
  activeRenderTasks: React.MutableRefObject<Map<number, any>>;
  refCallback: (el: HTMLDivElement | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pageReady, setPageReady] = useState(false);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: 600,
    height: 800,
  });

  useEffect(() => {
    let isCancelled = false;

    async function renderPage() {
      if (!pdfDoc || !canvasRef.current) return;

      try {
        // Cancel existing task for this page if any
        const existingTask = activeRenderTasks.current.get(pageNum);
        if (existingTask) {
          try {
            existingTask.cancel();
          } catch (_) {}
          activeRenderTasks.current.delete(pageNum);
        }

        const page = await pdfDoc.getPage(pageNum);
        if (isCancelled) return;

        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext("2d", { alpha: false });
        if (!context) return;

        // Retina / High-DPI scaling (crisp text on Apple & high-res screens)
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * pixelRatio);
        canvas.height = Math.floor(viewport.height * pixelRatio);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        setDimensions({
          width: Math.floor(viewport.width),
          height: Math.floor(viewport.height),
        });

        const transform = pixelRatio !== 1 ? [pixelRatio, 0, 0, pixelRatio, 0, 0] : null;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
          transform: transform,
        };

        const renderTask = page.render(renderContext);
        activeRenderTasks.current.set(pageNum, renderTask);

        await renderTask.promise;
        activeRenderTasks.current.delete(pageNum);

        if (isCancelled) return;

        // Apply personal anti-leak watermark across the canvas
        if (memberName) {
          context.save();
          if (pixelRatio !== 1) {
            context.scale(pixelRatio, pixelRatio);
          }
          context.font = "bold 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
          context.fillStyle = "rgba(180, 70, 95, 0.12)";
          context.textAlign = "center";
          context.textBaseline = "middle";

          // Center diagonal watermark
          context.translate(viewport.width / 2, viewport.height / 2);
          context.rotate((-28 * Math.PI) / 180);
          context.fillText(`Bunda ${memberName} • Akses Khusus`, 0, -10);
          context.font = "11px -apple-system, BlinkMacSystemFont, sans-serif";
          context.fillText("Hak Cipta Dilindungi • Dilarang Menggandakan", 0, 14);
          context.restore();
        }

        setPageReady(true);
      } catch (err: any) {
        if (err?.name !== "RenderingCancelledException") {
          console.warn(`[PdfViewer] Page ${pageNum} render issue:`, err);
        }
      }
    }

    renderPage();

    return () => {
      isCancelled = true;
      const task = activeRenderTasks.current.get(pageNum);
      if (task) {
        try {
          task.cancel();
        } catch (_) {}
        activeRenderTasks.current.delete(pageNum);
      }
    };
  }, [pageNum, pdfDoc, scale, memberName, activeRenderTasks]);

  return (
    <div
      ref={refCallback}
      data-page-number={pageNum}
      className="lms-pdf-page-container relative flex flex-col items-center transition-all duration-150"
      style={{ minWidth: dimensions.width }}
    >
      {/* Physical Paper Sheet with shadow & luxury border */}
      <div
        className="relative bg-white rounded-lg shadow-2xl shadow-black/60 overflow-hidden border border-stone-800/40 select-none"
        style={{
          width: dimensions.width,
          minHeight: dimensions.height,
        }}
      >
        <canvas ref={canvasRef} className="block w-full h-auto pointer-events-none" />

        {!pageReady && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-stone-100/90"
            style={{ width: dimensions.width, height: dimensions.height }}
          >
            <Loader2 className="size-6 text-rose-500 animate-spin" />
          </div>
        )}
      </div>

      {/* Page Number indicator beneath the page sheet */}
      <div className="mt-2 text-[11px] font-mono text-stone-400 font-medium">
        Halaman {pageNum}
      </div>
    </div>
  );
}
