import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Crown,
  Users,
  UserPlus,
  RefreshCw,
  Search,
  Filter,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Ban,
  PhoneCall,
  History,
  Link2,
  Radio,
  FileText,
  AlertTriangle,
  Zap,
  Gift,
  ExternalLink,
  Copy,
  Check,
  Smartphone,
  CheckCircle,
  XCircle,
  HelpCircle,
  Calendar,
  Trash2,
  Pencil,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  fetchMemberships,
  createManualMembership,
  extendMembership,
  updateCustomerPhone,
  blockCustomer,
  unblockCustomer,
  deleteCustomer,
  fetchMembershipTransactions,
  fetchMayarMappings,
  isRuangPendampinganMandiri,
  saveMayarMapping,
  deleteMayarMapping,
  fetchHermesLogs,
  retryHermesSync,
  fetchAdminAuditLogs,
  formatInWIB,
  resolveEntitlementType,
  type MembershipRecord,
  type MembershipTransaction,
  type MayarProductMapping,
  type HermesSyncLog,
  type AdminAuditLog,
  type PackageDays,
  type EntitlementType,
} from "@/lib/membership-service";
import { toast } from "sonner";

export function MembershipManager() {
  const [activeSubTab, setActiveSubTab] = useState<
    "customers" | "transactions" | "mappings" | "hermes" | "audit"
  >("customers");

  // Data states
  const [memberships, setMemberships] = useState<MembershipRecord[]>([]);
  const [transactions, setTransactions] = useState<MembershipTransaction[]>([]);
  const [mappings, setMappings] = useState<MayarProductMapping[]>([]);
  const [hermesLogs, setHermesLogs] = useState<HermesSyncLog[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dataTypeFilter, setDataTypeFilter] = useState<string>("all"); // all, real, test
  const [entitlementFilter, setEntitlementFilter] = useState<string>("all"); // all, premium_companion, lms_only

  // Dialog states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [isMappingModalOpen, setIsMappingModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<MembershipRecord | null>(null);

  // Form inputs
  const [addForm, setAddForm] = useState<{
    name: string;
    phone_number: string;
    package_days: PackageDays;
    entitlement_type: EntitlementType;
    notes: string;
    is_test_data: boolean;
  }>({
    name: "",
    phone_number: "",
    package_days: 7,
    entitlement_type: "premium_companion",
    notes: "",
    is_test_data: false,
  });

  const [extendDays, setExtendDays] = useState<PackageDays>(30);
  const [newPhoneNumber, setNewPhoneNumber] = useState("");
  const [blockReason, setBlockReason] = useState("");

  const [editingMapping, setEditingMapping] = useState<MayarProductMapping | null>(null);
  const [mappingToDelete, setMappingToDelete] = useState<MayarProductMapping | null>(null);
  const [isDeletingMapping, setIsDeletingMapping] = useState(false);
  const [mappingForm, setMappingForm] = useState<{
    id?: string;
    original_product_id?: string;
    product_id: string;
    product_name: string;
    package_days: PackageDays;
    entitlement_type: EntitlementType;
    is_active?: boolean;
  }>({
    product_id: "",
    product_name: "",
    package_days: 7,
    entitlement_type: "premium_companion",
    is_active: true,
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [mList, txList, mapList, hLogs, aLogs] = await Promise.all([
        fetchMemberships(),
        fetchMembershipTransactions(),
        fetchMayarMappings(),
        fetchHermesLogs(),
        fetchAdminAuditLogs(),
      ]);

      setMemberships(mList);
      setTransactions(txList);
      setMappings(mapList);
      setHermesLogs(hLogs);
      setAuditLogs(aLogs);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat data membership");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    toast.success(`${label} berhasil disalin!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Handlers for customer actions
  const handleCreateCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.phone_number.trim()) {
      toast.error("Nama dan nomor WhatsApp wajib diisi");
      return;
    }

    try {
      await createManualMembership(addForm);
      toast.success("Pelanggan baru berhasil didaftarkan & Pemicu WA Bot terkirim!");
      setIsAddModalOpen(false);
      setAddForm({
        name: "",
        phone_number: "",
        package_days: 7,
        entitlement_type: "premium_companion",
        notes: "",
        is_test_data: false,
      });
      loadAllData();
    } catch (err: any) {
      toast.error("Gagal mendaftarkan pelanggan: " + err.message);
    }
  };

  const handleExtendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    const success = await extendMembership(selectedCustomer.id, extendDays);
    if (success) {
      toast.success(
        `Membership ${selectedCustomer.name} diperpanjang ${extendDays} hari (${
          selectedCustomer.is_blocked ? "Status tetap DIBLOKIR" : "Status AKTIF"
        })`,
      );
      setIsExtendModalOpen(false);
      setSelectedCustomer(null);
      loadAllData();
    } else {
      toast.error("Gagal memperpanjang membership");
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !newPhoneNumber.trim()) return;

    const res = await updateCustomerPhone(selectedCustomer.id, newPhoneNumber);
    if (res.success) {
      toast.success(
        `Nomor WhatsApp ${selectedCustomer.name} berhasil diperbarui. Akses nomor lama dicabut.`,
      );
      setIsPhoneModalOpen(false);
      setSelectedCustomer(null);
      setNewPhoneNumber("");
      loadAllData();
    } else {
      toast.error(res.error || "Gagal memperbarui nomor WhatsApp");
    }
  };

  const handleBlockToggle = async () => {
    if (!selectedCustomer) return;

    if (selectedCustomer.is_blocked) {
      // Unblock action
      const success = await unblockCustomer(selectedCustomer.id);
      if (success) {
        toast.success(`Blokir ${selectedCustomer.name} berhasil dibuka`);
        setIsBlockModalOpen(false);
        setSelectedCustomer(null);
        loadAllData();
      }
    } else {
      // Block action
      const success = await blockCustomer(selectedCustomer.id, blockReason);
      if (success) {
        toast.warning(
          `Akses ${selectedCustomer.name} DIBLOKIR. Status blokir mengalahkan status aktif.`,
        );
        setIsBlockModalOpen(false);
        setSelectedCustomer(null);
        setBlockReason("");
        loadAllData();
      }
    }
  };

  const handleDeleteSubmit = async () => {
    if (!selectedCustomer) return;

    const success = await deleteCustomer(selectedCustomer.id);
    if (success) {
      toast.success(`Data pelanggan ${selectedCustomer.name} berhasil dihapus.`);
      setIsDeleteModalOpen(false);
      setSelectedCustomer(null);
      loadAllData();
    } else {
      toast.error("Gagal menghapus data pelanggan");
    }
  };

  const handleOpenAddMapping = () => {
    setEditingMapping(null);
    setMappingForm({
      product_id: "",
      product_name: "",
      package_days: 7,
      entitlement_type: "premium_companion",
      is_active: true,
    });
    setIsMappingModalOpen(true);
  };

  const handleOpenEditMapping = (map: MayarProductMapping) => {
    setEditingMapping(map);
    const cleanName = map.product_name.replace(/\s*\[Entitlement:[^\]]+\]/gi, "").trim();
    let ent: EntitlementType = map.entitlement_type || "premium_companion";
    if (!map.entitlement_type) {
      const combined = `${map.product_id} ${map.product_name}`.toLowerCase();
      if (
        (combined.includes("mandiri") && !isRuangPendampinganMandiri(combined)) ||
        combined.includes("56000") ||
        combined.includes("lms_only") ||
        combined.includes("[entitlement: lms_only]")
      ) {
        ent = "lms_only";
      }
    }
    setMappingForm({
      id: map.id,
      original_product_id: map.product_id,
      product_id: map.product_id,
      product_name: cleanName,
      package_days: map.package_days,
      entitlement_type: ent,
      is_active: map.is_active !== false,
    });
    setIsMappingModalOpen(true);
  };

  const handleSaveMappingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mappingForm.product_id.trim() || !mappingForm.product_name.trim()) {
      toast.error("ID Produk Mayar dan Nama Produk wajib diisi");
      return;
    }

    const isEdit = !!editingMapping;
    const res = await saveMayarMapping({
      id: mappingForm.id,
      original_product_id: mappingForm.original_product_id,
      product_id: mappingForm.product_id,
      product_name: mappingForm.product_name,
      package_days: mappingForm.package_days,
      entitlement_type: mappingForm.entitlement_type,
      is_active: mappingForm.is_active,
    });
    if (res.success) {
      if (res.dbSynced) {
        toast.success(
          isEdit
            ? "Pemetaan produk Mayar berhasil diperbarui & tersinkron ke Cloud"
            : "Pemetaan produk Mayar berhasil disimpan & tersinkron ke Cloud",
        );
      } else {
        toast.warning(
          "Pemetaan produk berhasil disimpan di browser! Jalankan script SQL migrasi di Supabase SQL Editor untuk mengaktifkan izin cloud paket 14 hari.",
          { duration: 8000 },
        );
      }
      setIsMappingModalOpen(false);
      setEditingMapping(null);
      setMappingForm({
        product_id: "",
        product_name: "",
        package_days: 7,
        entitlement_type: "premium_companion",
        is_active: true,
      });
      loadAllData();
    } else {
      toast.error("Gagal menyimpan pemetaan produk: " + (res.error || "Terjadi kesalahan"));
    }
  };

  const confirmDeleteMapping = async () => {
    if (!mappingToDelete) return;
    setIsDeletingMapping(true);
    try {
      await deleteMayarMapping(mappingToDelete.id, mappingToDelete.product_id);
      toast.success("Pemetaan produk berhasil dihapus");
      setMappingToDelete(null);
      await loadAllData();
    } catch (err: any) {
      toast.error("Gagal menghapus pemetaan produk: " + (err?.message || "Terjadi kesalahan"));
    } finally {
      setIsDeletingMapping(false);
    }
  };

  const handleRetryHermes = async (logId: string) => {
    toast.info("Mencoba ulang sinkronisasi Hermes WhatsApp...");
    const success = await retryHermesSync(logId);
    if (success) {
      toast.success("Sinkronisasi Hermes berhasil dicoba ulang");
      loadAllData();
    }
  };

  // Filtered & sorted customer logic
  const filteredCustomers = memberships
    .filter((item) => {
      const searchLower = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !searchLower ||
        item.name.toLowerCase().includes(searchLower) ||
        item.customer_id.toLowerCase().includes(searchLower) ||
        item.phone_number.includes(searchLower) ||
        (item.notes && item.notes.toLowerCase().includes(searchLower));

      const matchesStatus = statusFilter === "all" || item.status === statusFilter;

      const matchesDataType =
        dataTypeFilter === "all" ||
        (dataTypeFilter === "real" && !item.is_test_data) ||
        (dataTypeFilter === "test" && item.is_test_data);

      const ent = item.entitlement_type || resolveEntitlementType(item);
      const matchesEntitlement =
        entitlementFilter === "all" || ent === entitlementFilter;

      return matchesSearch && matchesStatus && matchesDataType && matchesEntitlement;
    })
    .sort((a, b) => {
      const timeA = new Date(a.updated_at || a.created_at).getTime();
      const timeB = new Date(b.updated_at || b.created_at).getTime();
      return timeB - timeA;
    });

  const activeCount = memberships.filter((m) => m.status === "active").length;
  const expiredCount = memberships.filter((m) => m.status === "expired").length;
  const blockedCount = memberships.filter((m) => m.is_blocked).length;
  const trialCount = memberships.filter((m) => {
    const ent = m.entitlement_type || resolveEntitlementType(m);
    return ent === "trial_companion";
  }).length;

  return (
    <div className="space-y-8">
      {/* 1. Sleek, Collapsible Integration Status Bar (Tidy & Modern) */}
      <details className="group rounded-xl border border-border/70 bg-card/60 transition-all overflow-hidden shadow-xs">
        <summary className="flex items-center justify-between p-3 sm:px-4 cursor-pointer hover:bg-muted/40 transition-colors select-none list-none [&::-webkit-details-marker]:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="size-7 rounded-lg bg-gold/10 text-gold flex items-center justify-center shrink-0">
              <Radio className="size-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-foreground flex items-center gap-2">
                <span>Integrasi Server & Webhook</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                  ● Mayar & Hermes Siap
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground truncate">
                Klik untuk melihat endpoint webhook Mayar.id & bridge Hermes WA
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-foreground shrink-0 font-medium">
            <span className="group-open:hidden text-[11px]">Buka Detail</span>
            <span className="hidden group-open:inline text-[11px]">Tutup</span>
            <ChevronDown className="size-3.5 group-open:rotate-180 transition-transform" />
          </div>
        </summary>
        <div className="p-3 sm:p-4 pt-2 border-t border-border/50 grid gap-3 md:grid-cols-2 bg-muted/20 text-xs">
          <Card className="border-gold/30 bg-gold/5 shadow-none">
            <CardHeader className="py-3 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crown className="size-4 text-gold" />
                  <CardTitle className="text-sm font-display">Mayar.id Webhook</CardTitle>
                </div>
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono border-amber-500/50 text-amber-500"
                >
                  Siap
                </Badge>
              </div>
              <CardDescription className="text-xs mt-1">
                Webhook:{" "}
                <code className="bg-background px-1.5 py-0.5 rounded text-[11px]">
                  /api/webhooks/mayar
                </code>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${typeof window !== "undefined" ? window.location.origin : ""}/api/webhooks/mayar`,
                      "URL Webhook Mayar",
                    )
                  }
                  className="ml-2 text-gold hover:underline font-mono"
                >
                  Copy URL
                </button>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground px-4 pb-3 pt-0 space-y-1">
              <p>• Notifikasi otomatis memetakan produk ke paket 7, 14, atau 30 hari.</p>
              <p>• Idempotensi aktif: Setiap ID transaksi diproses tepat 1 kali.</p>
            </CardContent>
          </Card>

          <Card className="border-blue-500/30 bg-blue-500/5 shadow-none">
            <CardHeader className="py-3 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radio className="size-4 text-blue-400" />
                  <CardTitle className="text-sm font-display">Hermes WA Bridge (VPS)</CardTitle>
                </div>
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono border-blue-500/50 text-blue-400"
                >
                  Server-to-Server Siap
                </Badge>
              </div>
              <CardDescription className="text-xs mt-1">
                Check Access:{" "}
                <code className="bg-background px-1.5 py-0.5 rounded text-[11px]">
                  /api/hermes/check-access
                </code>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground px-4 pb-3 pt-0 space-y-1">
              <p>
                • Header otentikasi: <code className="text-gold font-mono">x-hermes-secret</code>.
              </p>
              <p>• Sinkronisasi otomatis status pelanggan aktif vs expired/blokir.</p>
            </CardContent>
          </Card>
        </div>
      </details>

      {/* 2. Compact Metrics Grid (Desktop 5x1, Mobile responsive) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        <Card className="p-3 sm:p-4 border-border/70 hover:border-border transition-all">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] sm:text-xs font-medium truncate">Total Pelanggan</span>
            <Users className="size-3.5 sm:size-4 text-gold shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display tracking-tight text-foreground">
            {memberships.length}
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Terdaftar di sistem</p>
        </Card>

        <Card className="p-3 sm:p-4 border-purple-500/30 bg-purple-500/5 hover:border-purple-500/50 transition-all">
          <div className="flex items-center justify-between text-purple-400 mb-1">
            <span className="text-[11px] sm:text-xs font-medium truncate">Trial 3 Hari</span>
            <Gift className="size-3.5 sm:size-4 text-purple-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display tracking-tight text-purple-400">
            {trialCount}
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Pendaftar bot gratis</p>
        </Card>

        <Card className="p-3 sm:p-4 border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50 transition-all">
          <div className="flex items-center justify-between text-emerald-500 mb-1">
            <span className="text-[11px] sm:text-xs font-medium truncate">Membership Aktif</span>
            <CheckCircle2 className="size-3.5 sm:size-4 text-emerald-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display tracking-tight text-emerald-500">
            {activeCount}
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Akses aktif berjalan</p>
        </Card>

        <Card className="p-3 sm:p-4 border-amber-500/30 bg-amber-500/5 hover:border-amber-500/50 transition-all">
          <div className="flex items-center justify-between text-amber-500 mb-1">
            <span className="text-[11px] sm:text-xs font-medium truncate">Kedaluwarsa</span>
            <Clock className="size-3.5 sm:size-4 text-amber-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display tracking-tight text-amber-500">
            {expiredCount}
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Masa aktif habis</p>
        </Card>

        <Card className="p-3 sm:p-4 border-destructive/30 bg-destructive/5 hover:border-destructive/50 transition-all col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-destructive mb-1">
            <span className="text-[11px] sm:text-xs font-medium truncate">Akses Diblokir</span>
            <Ban className="size-3.5 sm:size-4 text-destructive shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display tracking-tight text-destructive">
            {blockedCount}
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Blokir manual admin</p>
        </Card>
      </div>

      {/* 3. Action Toolbar & Sub-Navigation */}
      <div className="space-y-3">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-base sm:text-lg text-foreground">
              Manajemen Membership
            </h2>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Kelola data pelanggan, transaksi, dan integrasi WhatsApp
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsAddModalOpen(true)}
              className="bg-gold text-navy hover:bg-gold-soft font-semibold text-xs h-8.5 px-3"
            >
              <UserPlus className="size-3.5 mr-1.5" /> Pelanggan Baru
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={loadAllData}
              disabled={isLoading}
              className="text-xs h-8.5 w-8.5 p-0"
              title="Refresh Data"
              aria-label="Refresh Data"
            >
              <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Scrollable Pill Navigation Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 border-b border-border/60">
          <button
            type="button"
            onClick={() => setActiveSubTab("customers")}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeSubTab === "customers"
                ? "bg-gold text-navy font-semibold shadow-xs"
                : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="size-3.5" />
            <span>Pelanggan</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSubTab === "customers" ? "bg-navy/15 text-navy font-bold" : "bg-background/80"
              }`}
            >
              {memberships.length}
            </span>
            {trialCount > 0 && (
              <span className="text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.2 rounded-full font-semibold">
                🎁 {trialCount} Trial
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("transactions")}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeSubTab === "transactions"
                ? "bg-gold text-navy font-semibold shadow-xs"
                : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <History className="size-3.5" />
            <span>Transaksi</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSubTab === "transactions"
                  ? "bg-navy/15 text-navy font-bold"
                  : "bg-background/80"
              }`}
            >
              {transactions.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("mappings")}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeSubTab === "mappings"
                ? "bg-gold text-navy font-semibold shadow-xs"
                : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Link2 className="size-3.5" />
            <span>Pemetaan Produk</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSubTab === "mappings" ? "bg-navy/15 text-navy font-bold" : "bg-background/80"
              }`}
            >
              {mappings.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("hermes")}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeSubTab === "hermes"
                ? "bg-gold text-navy font-semibold shadow-xs"
                : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Radio className="size-3.5" />
            <span>Status Hermes</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSubTab === "hermes" ? "bg-navy/15 text-navy font-bold" : "bg-background/80"
              }`}
            >
              {hermesLogs.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("audit")}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeSubTab === "audit"
                ? "bg-gold text-navy font-semibold shadow-xs"
                : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="size-3.5" />
            <span>Log Tindakan</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSubTab === "audit" ? "bg-navy/15 text-navy font-bold" : "bg-background/80"
              }`}
            >
              {auditLogs.length}
            </span>
          </button>
        </div>
      </div>

      {/* 4. CUSTOMERS DIRECTORY TAB */}
      {activeSubTab === "customers" && (
        <div className="space-y-3">
          {/* Search & Filter Bar */}
          <div className="p-3 sm:p-4 rounded-xl border border-border/70 bg-card/60 space-y-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari ID Pelanggan, nama, atau no WA..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-xs bg-background/80"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-8.5 text-xs bg-background/80">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="active">🟢 Aktif</SelectItem>
                  <SelectItem value="expired">🟡 Kedaluwarsa</SelectItem>
                  <SelectItem value="blocked">🔴 Diblokir</SelectItem>
                </SelectContent>
              </Select>

              <Select value={entitlementFilter} onValueChange={setEntitlementFilter}>
                <SelectTrigger className="h-8.5 text-xs bg-background/80">
                  <SelectValue placeholder="Entitlement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Entitlement</SelectItem>
                  <SelectItem value="premium_companion">⭐ Special Bonus (Premium)</SelectItem>
                  <SelectItem value="trial_companion">🎁 Trial 3 Hari (Gratis)</SelectItem>
                  <SelectItem value="lms_only">🌿 Mandiri (LMS Only)</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dataTypeFilter} onValueChange={setDataTypeFilter}>
                <SelectTrigger className="h-8.5 text-xs bg-background/80">
                  <SelectValue placeholder="Filter Data" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Data</SelectItem>
                  <SelectItem value="real">Transaksi Nyata</SelectItem>
                  <SelectItem value="test">Data Uji (Test)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Customer Cards List */}
          {isLoading ? (
            <Card className="p-12 text-center text-muted-foreground">
              <RefreshCw className="size-6 animate-spin mx-auto mb-2 opacity-50" />
              Memuat data pelanggan membership...
            </Card>
          ) : filteredCustomers.length === 0 ? (
            <Card className="p-12 text-center text-muted-foreground space-y-2">
              <p className="font-display text-lg">Tidak Ada Pelanggan Ditemukan</p>
              <p className="text-xs">Coba sesuaikan kata kunci pencarian atau filter status.</p>
            </Card>
          ) : (
            <div className="grid gap-3">
              {filteredCustomers.map((cust) => {
                const isBlocked = cust.is_blocked;
                const isExpired = cust.status === "expired";
                const isActive = cust.status === "active";
                const nowMs = Date.now();
                const endMs = new Date(cust.membership_end_at).getTime();
                const diffDays = Math.max(0, Math.ceil((endMs - nowMs) / (1000 * 60 * 60 * 24)));
                const cleanPhone = cust.phone_number.replace(/\D/g, "");
                const custEntitlement = cust.entitlement_type || resolveEntitlementType(cust);

                return (
                  <div
                    key={cust.id}
                    className={`rounded-xl border transition-all overflow-hidden bg-card/70 hover:bg-card shadow-xs ${
                      isBlocked
                        ? "border-destructive/30 border-l-4 border-l-destructive"
                        : isExpired
                          ? "border-amber-500/30 border-l-4 border-l-amber-500"
                          : "border-border/80 border-l-4 border-l-emerald-500 hover:border-gold/30"
                    }`}
                  >
                    {/* Card Content Header */}
                    <div className="p-3.5 sm:p-4 pb-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          {/* Tags row */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">
                              {cust.customer_id}
                            </span>
                            {cust.is_test_data && (
                              <span className="text-[10px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1.5 py-0.5 rounded">
                                Data Uji
                              </span>
                            )}
                            <span className="text-[10px] font-mono text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded">
                              Paket {cust.package_days} Hari
                            </span>
                            {custEntitlement === "trial_companion" ? (
                              <span className="text-[10px] font-mono bg-purple-500/15 text-purple-300 border border-purple-500/35 px-1.5 py-0.5 rounded font-medium">
                                🎁 Trial 3 Hari
                              </span>
                            ) : custEntitlement === "lms_only" ? (
                              <span className="text-[10px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/30 px-1.5 py-0.5 rounded font-medium">
                                🌿 Mandiri (LMS Only)
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded font-medium">
                                ⭐ Special Bonus (Premium)
                              </span>
                            )}
                          </div>

                          {/* Customer Name */}
                          <h3 className="font-display font-semibold text-base text-foreground mt-1 truncate">
                            {cust.name}
                          </h3>
                        </div>

                        {/* Consolidated Status Badge */}
                        <div className="shrink-0">
                          {isBlocked ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-destructive/15 text-destructive border border-destructive/30 px-2 py-0.5 rounded-full">
                              <Ban className="size-3" /> Diblokir
                            </span>
                          ) : isExpired ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-500/15 text-amber-500 border border-amber-500/30 px-2 py-0.5 rounded-full">
                              <Clock className="size-3" /> Expired
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="size-3" /> Aktif · {diffDays}h lagi
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Customer Details: WhatsApp & Dates */}
                      <div className="mt-2.5 space-y-1.5 text-xs text-muted-foreground">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <a
                            href={`https://wa.me/${cleanPhone}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-foreground hover:text-emerald-500 transition-colors bg-muted/40 hover:bg-emerald-500/10 px-2 py-1 rounded border border-border/40 text-[11px]"
                            title="Kirim Pesan WhatsApp"
                          >
                            <Smartphone className="size-3 text-emerald-500" />
                            <span>{cust.phone_number}</span>
                            <ExternalLink className="size-2.5 opacity-60 ml-0.5" />
                          </a>

                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
                            <Calendar className="size-3 text-gold/70" />
                            <span>
                              Exp:{" "}
                              <strong className="text-foreground">
                                {formatInWIB(cust.membership_end_at)}
                              </strong>
                            </span>
                          </div>
                        </div>

                        {/* Old phone note if any */}
                        {Array.isArray(cust.old_phone_numbers) &&
                          cust.old_phone_numbers.length > 0 && (
                            <p className="text-[10px] text-muted-foreground/80 flex items-center gap-1">
                              <History className="size-2.5 text-amber-500" />
                              No. lama: {cust.old_phone_numbers.join(", ")}
                            </p>
                          )}

                        {/* Block reason if blocked */}
                        {isBlocked && (
                          <div className="rounded bg-destructive/10 border border-destructive/30 p-2 text-[11px] text-destructive flex items-center gap-1.5 mt-1">
                            <AlertTriangle className="size-3.5 shrink-0" />
                            <span>
                              <strong>Alasan:</strong>{" "}
                              {cust.blocked_reason || "Tidak ada alasan spesifik"} (
                              {formatInWIB(cust.blocked_at)})
                            </span>
                          </div>
                        )}

                        {/* Notes if any */}
                        {cust.notes && (
                          <p className="text-[11px] text-muted-foreground/90 italic bg-muted/30 px-2 py-1 rounded border border-border/30">
                            "{cust.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons Row */}
                    <div className="px-3.5 sm:px-4 py-2 bg-muted/20 border-t border-border/50 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedCustomer(cust);
                            setExtendDays(cust.package_days || 30);
                            setIsExtendModalOpen(true);
                          }}
                          className="h-7.5 px-2.5 text-xs bg-gold/15 text-gold hover:bg-gold hover:text-navy border border-gold/30 font-medium"
                        >
                          <Zap className="size-3 mr-1" />
                          Perpanjang
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedCustomer(cust);
                            setNewPhoneNumber("");
                            setIsPhoneModalOpen(true);
                          }}
                          className="h-7.5 px-2.5 text-xs border-border/60"
                        >
                          <PhoneCall className="size-3 mr-1" />
                          Ubah WA
                        </Button>

                        {cust.is_blocked ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedCustomer(cust);
                              setIsBlockModalOpen(true);
                            }}
                            className="h-7.5 px-2 text-xs border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10"
                          >
                            <ShieldCheck className="size-3 mr-1" />
                            Buka Blokir
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedCustomer(cust);
                              setBlockReason("");
                              setIsBlockModalOpen(true);
                            }}
                            className="h-7.5 px-2 text-xs border-destructive/40 text-destructive hover:bg-destructive/10"
                          >
                            <Ban className="size-3 mr-1" />
                            Blokir
                          </Button>
                        )}
                      </div>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedCustomer(cust);
                          setIsDeleteModalOpen(true);
                        }}
                        className="h-7.5 w-7.5 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                        title="Hapus Data Pelanggan"
                        aria-label="Hapus Data Pelanggan"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. TRANSACTIONS HISTORY TAB */}
      {activeSubTab === "transactions" && (
        <Card className="p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold">
                  Riwayat Transaksi & Payment Webhook
                </h3>
                <p className="text-xs text-muted-foreground">
                  Catatan setiap penambahan durasi dari Mayar.id atau input manual admin.
                </p>
              </div>
              <Badge variant="outline" className="font-mono text-xs">
                {transactions.length} Transaksi
              </Badge>
            </div>

            {transactions.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">
                Belum ada riwayat transaksi.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[10px]">
                    <tr>
                      <th className="p-2.5">ID Transaksi</th>
                      <th className="p-2.5">Pelanggan</th>
                      <th className="p-2.5">Channel</th>
                      <th className="p-2.5">Paket</th>
                      <th className="p-2.5">Tanggal Berakhir Baru (WIB)</th>
                      <th className="p-2.5">Waktu Transaksi (WIB)</th>
                      <th className="p-2.5">Tipe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-muted/30">
                        <td className="p-2.5 font-mono text-gold">{tx.transaction_id}</td>
                        <td className="p-2.5">
                          <div className="font-medium text-foreground">{tx.customer_id}</div>
                          <div className="text-[11px] text-muted-foreground">{tx.phone_number}</div>
                        </td>
                        <td className="p-2.5">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {tx.payment_channel === "mayar_webhook"
                              ? "Mayar Webhook"
                              : "Admin Manual"}
                          </Badge>
                        </td>
                        <td className="p-2.5 font-semibold text-emerald-400">
                          +{tx.package_days} Hari
                        </td>
                        <td className="p-2.5 font-mono">{formatInWIB(tx.new_end_at)}</td>
                        <td className="p-2.5 font-mono text-muted-foreground">
                          {formatInWIB(tx.created_at)}
                        </td>
                        <td className="p-2.5">
                          {tx.is_test_data ? (
                            <Badge
                              variant="outline"
                              className="text-[10px] text-purple-400 border-purple-400/40"
                            >
                              Data Uji
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px]">
                              Real
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* 3. MAYAR PRODUCT MAPPING TAB */}
      {activeSubTab === "mappings" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold">Pemetaan Produk Mayar.id</h3>
              <p className="text-xs text-muted-foreground">
                Petakan ID Produk atau Payment Link Mayar ke durasi paket 7, 14, atau 30 hari.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const sql = `-- Script Migrasi Supabase untuk Paket 14 Hari & Entitlement
ALTER TABLE public.mayar_product_mappings DROP CONSTRAINT IF EXISTS chk_map_package_days;
ALTER TABLE public.mayar_product_mappings ADD CONSTRAINT chk_map_package_days CHECK (package_days IN (7, 10, 14, 30));
ALTER TABLE public.mayar_product_mappings ADD COLUMN IF NOT EXISTS entitlement_type TEXT DEFAULT 'premium_companion';

ALTER TABLE public.memberships DROP CONSTRAINT IF EXISTS chk_package_days;
ALTER TABLE public.memberships ADD CONSTRAINT chk_package_days CHECK (package_days IN (7, 10, 14, 30));

ALTER TABLE public.membership_transactions DROP CONSTRAINT IF EXISTS chk_tx_package_days;
ALTER TABLE public.membership_transactions ADD CONSTRAINT chk_tx_package_days CHECK (package_days IN (7, 10, 14, 30));

ALTER TABLE public.memberships ADD COLUMN IF NOT EXISTS entitlement_type TEXT DEFAULT 'premium_companion';
ALTER TABLE public.membership_transactions ADD COLUMN IF NOT EXISTS entitlement_type TEXT DEFAULT 'premium_companion';`;
                  navigator.clipboard.writeText(sql);
                  toast.success("Script SQL Migrasi Supabase berhasil disalin ke clipboard!");
                }}
                className="text-xs font-medium border-border/80 hover:bg-muted/50"
                title="Salin SQL migrasi untuk dieksekusi di Supabase SQL Editor"
              >
                📋 Salin SQL Migrasi
              </Button>
              <Button
                size="sm"
                onClick={handleOpenAddMapping}
                className="text-xs bg-gold text-navy hover:bg-gold-soft font-semibold"
              >
                + Tambah Pemetaan Produk
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mappings.map((map) => {
              const productText = `${map.product_id} ${map.product_name}`;
              const isMandiri =
                map.entitlement_type === "lms_only" ||
                (/mandiri/i.test(productText) && !isRuangPendampinganMandiri(productText));
              return (
                <Card key={map.id} className="p-4 space-y-3 border-gold/20 hover:border-gold/40 transition-all flex flex-col justify-between">
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0 flex-1">
                        <Badge variant="outline" className="font-mono text-[10px] text-gold border-gold/30 max-w-full truncate block" title={map.product_id}>
                          {map.product_id.replace(/^https?:\/\/[^/]+\//, "/")}
                        </Badge>
                        <h4 className="font-display font-semibold text-sm leading-snug break-words">
                          {map.product_name.replace(/\s*\[Entitlement:[^\]]+\]/gi, "")}
                        </h4>
                      </div>
                      <Badge className="bg-emerald-600 text-white text-xs shrink-0 font-medium">
                        {map.package_days} Hari
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {map.entitlement_type === "trial_companion" ? (
                        <Badge className="bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-normal">
                          🎁 Trial 3 Hari (Gratis)
                        </Badge>
                      ) : isMandiri ? (
                        <Badge className="bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-normal">
                          📖 Mandiri (LMS Only)
                        </Badge>
                      ) : (
                        <Badge className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-normal">
                          👑 Special Bonus (Premium)
                        </Badge>
                      )}
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {isMandiri ? "Tolak Bot WA" : "Lolos Bot WA"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2.5 border-t border-border">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-block size-2 rounded-full ${
                          map.is_active !== false ? "bg-emerald-500" : "bg-muted-foreground/40"
                        }`}
                      />
                      <span className="text-muted-foreground font-mono text-[11px]">
                        Status: {map.is_active !== false ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenEditMapping(map)}
                        className="h-7 px-2.5 text-gold border-gold/40 hover:bg-gold/10 hover:text-gold text-xs font-medium flex items-center gap-1"
                      >
                        <Pencil className="size-3" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setMappingToDelete(map)}
                        className="h-7 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive text-xs flex items-center gap-1"
                      >
                        <Trash2 className="size-3" /> Hapus
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. HERMES WHATSAPP STATUS TAB */}
      {activeSubTab === "hermes" && (
        <Card className="p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold">
                  Status Tindakan Hermes WhatsApp Bridge
                </h3>
                <p className="text-xs text-muted-foreground">
                  Daftar tindakan sinkronisasi WhatsApp (penambahan/pencabutan akses, undang/keluar
                  grup).
                </p>
              </div>
              <Badge variant="outline" className="font-mono text-xs">
                {hermesLogs.length} Log Status
              </Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-2.5">Waktu</th>
                    <th className="p-2.5">Pelanggan</th>
                    <th className="p-2.5">Tindakan WA</th>
                    <th className="p-2.5">Detail / Status Grup</th>
                    <th className="p-2.5">Status Hermes</th>
                    <th className="p-2.5">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {hermesLogs.map((log) => {
                    const isPending = log.wa_status === "pending";
                    const isSuccess = log.wa_status === "success";

                    return (
                      <tr key={log.id} className="hover:bg-muted/30">
                        <td className="p-2.5 font-mono text-muted-foreground">
                          {formatInWIB(log.created_at)}
                        </td>
                        <td className="p-2.5">
                          <div className="font-medium text-foreground">{log.customer_id}</div>
                          <div className="text-[11px] font-mono text-gold">{log.phone_number}</div>
                        </td>
                        <td className="p-2.5">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {log.action === "grant_access"
                              ? "Akses Diberikan"
                              : log.action === "revoke_access"
                                ? "Akses Dicabut"
                                : log.action}
                          </Badge>
                        </td>
                        <td className="p-2.5 text-muted-foreground">
                          <div>{log.group_action || "-"}</div>
                          {log.last_error && (
                            <div className="text-[10px] text-destructive font-mono mt-0.5">
                              ⚠️ Error: {log.last_error}
                            </div>
                          )}
                        </td>
                        <td className="p-2.5">
                          <Badge
                            className={`text-[10px] ${
                              isSuccess
                                ? "bg-emerald-600 text-white"
                                : isPending
                                  ? "bg-amber-500 text-black"
                                  : "bg-destructive text-white"
                            }`}
                          >
                            {isSuccess ? "✅ Berhasil" : isPending ? "⏳ Menunggu" : "❌ Gagal"}
                          </Badge>
                        </td>
                        <td className="p-2.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRetryHermes(log.id)}
                            className="h-auto px-2 py-1 text-[11px] text-gold hover:bg-gold/10"
                          >
                            <RefreshCw className="size-3 mr-1" /> Coba Ulang
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}

      {/* 5. ADMIN AUDIT LOGS TAB */}
      {activeSubTab === "audit" && (
        <Card className="p-4">
          <div className="space-y-4">
            <div>
              <h3 className="font-display text-base font-semibold">
                Riwayat & Audit Log Actions Admin
              </h3>
              <p className="text-xs text-muted-foreground">
                Catatan tidak dapat diubah (immutable log) untuk seluruh tindakan pengelola admin.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-2.5">Waktu (WIB)</th>
                    <th className="p-2.5">Admin</th>
                    <th className="p-2.5">Tipe Tindakan</th>
                    <th className="p-2.5">Target Customer</th>
                    <th className="p-2.5">Detail Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-muted/30">
                      <td className="p-2.5 font-mono text-muted-foreground">
                        {formatInWIB(log.created_at)}
                      </td>
                      <td className="p-2.5 font-medium">{log.admin_email}</td>
                      <td className="p-2.5">
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono text-gold border-gold/30"
                        >
                          {log.action_type}
                        </Badge>
                      </td>
                      <td className="p-2.5 font-mono">{log.target_customer_id || "-"}</td>
                      <td className="p-2.5 font-mono text-[11px] text-muted-foreground">
                        {JSON.stringify(log.details)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}

      {/* --- MODALS & DIALOGS --- */}

      {/* MODAL 1: ADD MANUAL CUSTOMER */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="sm:max-w-lg w-full max-w-[95vw] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              Mendaftarkan Pelanggan Manual
            </DialogTitle>
            <DialogDescription className="text-xs">
              Input data pelanggan baru untuk diberikan akses membership konsultasi premium.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCustomerSubmit} className="space-y-4 py-2 w-full min-w-0">
            <div className="space-y-1.5 w-full min-w-0">
              <label className="text-xs font-medium">Nama Lengkap Pelanggan</label>
              <Input
                placeholder="Contoh: Budi Santoso"
                value={addForm.name}
                onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                className="w-full text-xs"
                required
              />
            </div>

            <div className="space-y-1.5 w-full min-w-0">
              <label className="text-xs font-medium">Nomor WhatsApp Pelanggan</label>
              <Input
                placeholder="Contoh: 081234567890"
                value={addForm.phone_number}
                onChange={(e) => setAddForm({ ...addForm, phone_number: e.target.value })}
                className="w-full text-xs"
                required
              />
              <span className="text-[11px] text-muted-foreground">
                Otomatis diubah ke format standar 62...
              </span>
            </div>

            <div className="space-y-1.5 w-full min-w-0">
              <label className="text-xs font-medium">Tipe Entitlement (Paket)</label>
              <Select
                value={addForm.entitlement_type}
                onValueChange={(val) =>
                  setAddForm({ ...addForm, entitlement_type: val as EntitlementType })
                }
              >
                <SelectTrigger className="text-xs w-full min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-w-[90vw]">
                  <SelectItem value="trial_companion">
                    🎁 Trial Pendampingan 3 Hari (trial_companion) — Lolos Bot WA 3 Hari
                  </SelectItem>
                  <SelectItem value="premium_companion">
                    👑 Special Bonus (premium_companion) — Pendampingan WA
                  </SelectItem>
                  <SelectItem value="lms_only">
                    📖 Pemulihan Mandiri (lms_only) — LMS Mandiri Saja
                  </SelectItem>
                </SelectContent>
              </Select>
              <span className="text-[11px] text-muted-foreground">
                Menentukan izin gerbang bot WhatsApp (Special Bonus & Trial lolos, Mandiri ditolak).
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Durasi Membership</label>
              <Select
                value={String(addForm.package_days)}
                onValueChange={(val) =>
                  setAddForm({ ...addForm, package_days: Number(val) as PackageDays })
                }
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 Hari (Trial Gratis)</SelectItem>
                  <SelectItem value="7">7 Hari (Standar Penawaran)</SelectItem>
                  <SelectItem value="14">14 Hari</SelectItem>
                  <SelectItem value="30">30 Hari</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Catatan Internal Admin (Opsional)</label>
              <Textarea
                placeholder="Catatan tambahan..."
                value={addForm.notes}
                onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })}
                className="text-xs"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="is_test_data"
                checked={addForm.is_test_data}
                onChange={(e) => setAddForm({ ...addForm, is_test_data: e.target.checked })}
                className="rounded text-gold focus:ring-gold"
              />
              <label htmlFor="is_test_data" className="text-xs text-muted-foreground">
                Tandai sebagai Data Uji (Simulasi Testing)
              </label>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" className="bg-gold text-navy hover:bg-gold-soft font-semibold">
                Simpan & Aktifkan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 2: EXTEND MEMBERSHIP */}
      <Dialog open={isExtendModalOpen} onOpenChange={setIsExtendModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              Perpanjang Membership Konsultasi
            </DialogTitle>
            <DialogDescription className="text-xs">
              Pelanggan: <strong className="text-gold">{selectedCustomer?.name}</strong> (
              {selectedCustomer?.customer_id})
            </DialogDescription>
          </DialogHeader>

          {selectedCustomer?.is_blocked && (
            <div className="rounded bg-destructive/10 border border-destructive/30 p-3 text-xs text-destructive flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0" />
              <span>
                <strong>Perhatian:</strong> Pelanggan ini sedang DIBLOKIR. Penambahan durasi akan
                menambahkan tanggal berakhir, tetapi status akses tetap DIBLOKIR hingga Anda membuka
                blokir.
              </span>
            </div>
          )}

          <form onSubmit={handleExtendSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Pilih Durasi Perpanjangan Paket</label>
              <Select
                value={String(extendDays)}
                onValueChange={(val) => setExtendDays(Number(val) as PackageDays)}
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Tambah 7 Hari</SelectItem>
                  <SelectItem value="14">Tambah 14 Hari</SelectItem>
                  <SelectItem value="30">Tambah 30 Hari</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsExtendModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" className="bg-gold text-navy hover:bg-gold-soft font-semibold">
                Tambah +{extendDays} Hari
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 3: CHANGE WHATSAPP NUMBER */}
      <Dialog open={isPhoneModalOpen} onOpenChange={setIsPhoneModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              Ganti Nomor WhatsApp Pelanggan
            </DialogTitle>
            <DialogDescription className="text-xs">
              Mengganti nomor WA untuk {selectedCustomer?.name} ({selectedCustomer?.phone_number}).
              Riwayat akan tetap tersimpan.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-500 flex items-center gap-2">
            <AlertTriangle className="size-4 shrink-0" />
            <span>
              Perubahan nomor akan otomatis mencabut akses konsultasi dan grup dari nomor lama (
              {selectedCustomer?.phone_number}).
            </span>
          </div>

          <form onSubmit={handlePhoneSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Nomor WhatsApp Baru</label>
              <Input
                placeholder="Contoh: 081299887766"
                value={newPhoneNumber}
                onChange={(e) => setNewPhoneNumber(e.target.value)}
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsPhoneModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" className="bg-gold text-navy hover:bg-gold-soft font-semibold">
                Simpan & Cabut Akses Nomor Lama
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 4: BLOCK / UNBLOCK */}
      <Dialog open={isBlockModalOpen} onOpenChange={setIsBlockModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              {selectedCustomer?.is_blocked ? "Buka Blokir Pelanggan" : "Blokir Akses Pelanggan"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Pelanggan: <strong>{selectedCustomer?.name}</strong> ({selectedCustomer?.customer_id})
            </DialogDescription>
          </DialogHeader>

          {selectedCustomer?.is_blocked ? (
            <p className="text-xs text-muted-foreground">
              Membuka blokir akan mengembalikan status ke keanggotaan aktif jika tanggal berakhir
              membership masih berlaku.
            </p>
          ) : (
            <div className="space-y-3 py-2">
              <div className="rounded bg-destructive/10 border border-destructive/30 p-3 text-xs text-destructive space-y-1">
                <p className="font-semibold">⚠️ Aturan Utama Blokir:</p>
                <p>1. Status blokir mengalahkan status membership aktif.</p>
                <p>2. Transaksi/pembayaran baru TIDAK AKAN otomatis membuka blokir ini.</p>
                <p>3. Pelanggan akan otomatis dijadwalkan dikeluarkan dari grup WhatsApp.</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Alasan Pemblokiran</label>
                <Textarea
                  placeholder="Tuliskan alasan spesifik..."
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsBlockModalOpen(false)}>
              Batal
            </Button>

            {selectedCustomer?.is_blocked ? (
              <Button
                onClick={handleBlockToggle}
                className="bg-emerald-600 text-white hover:bg-emerald-700 font-semibold"
              >
                Buka Blokir Sekarang
              </Button>
            ) : (
              <Button onClick={handleBlockToggle} variant="destructive" className="font-semibold">
                Blokir Akses Sekarang
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL 5: ADD / EDIT MAYAR MAPPING */}
      <Dialog
        open={isMappingModalOpen}
        onOpenChange={(open) => {
          setIsMappingModalOpen(open);
          if (!open) {
            setEditingMapping(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg w-full max-w-[95vw] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="font-display text-lg flex items-center gap-2">
              {editingMapping ? (
                <>
                  <Pencil className="size-4 text-gold" /> Edit Pemetaan Produk Mayar
                </>
              ) : (
                <>
                  <Link2 className="size-4 text-gold" /> Tambah Pemetaan Produk Mayar
                </>
              )}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {editingMapping
                ? "Perbarui rujukan link Mayar, nama produk, durasi paket, status aktif, dan jenis hak akses WhatsApp."
                : "Hubungkan ID Produk / Link Mayar dengan durasi paket dan jenis entitlement hak akses WhatsApp."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveMappingSubmit} className="space-y-4 py-2 w-full min-w-0">
            <div className="space-y-1.5 w-full min-w-0">
              <label className="text-xs font-medium">ID Produk / Link Slug Mayar</label>
              <Input
                placeholder="Contoh: /pl/pendampingan-14-hari-konsultasi atau MAYAR-PROD-ID"
                value={mappingForm.product_id}
                onChange={(e) => setMappingForm({ ...mappingForm, product_id: e.target.value })}
                className="w-full text-xs font-mono"
                required
              />
              <p className="text-[10px] text-muted-foreground">
                Bisa berupa slug URL (misal <code className="text-gold">/pl/...</code>), URL penuh, atau ID produk Mayar.
              </p>
            </div>

            <div className="space-y-1.5 w-full min-w-0">
              <label className="text-xs font-medium">Nama Deskripsi Produk</label>
              <Input
                placeholder="Contoh: Pendampingan 14 Hari Konsultasi Luka Batin"
                value={mappingForm.product_name}
                onChange={(e) => setMappingForm({ ...mappingForm, product_name: e.target.value })}
                className="w-full text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5 w-full min-w-0">
                <label className="text-xs font-medium">Paket Durasi yang Diberikan</label>
                <Select
                  value={String(mappingForm.package_days)}
                  onValueChange={(val) =>
                    setMappingForm({ ...mappingForm, package_days: Number(val) as PackageDays })
                  }
                >
                  <SelectTrigger className="text-xs w-full min-w-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-w-[90vw]">
                    <SelectItem value="7">Paket 7 Hari</SelectItem>
                    <SelectItem value="14">Paket 14 Hari</SelectItem>
                    <SelectItem value="30">Paket 30 Hari</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 w-full min-w-0">
                <label className="text-xs font-medium">Status Pemetaan</label>
                <Select
                  value={mappingForm.is_active ? "active" : "inactive"}
                  onValueChange={(val) =>
                    setMappingForm({ ...mappingForm, is_active: val === "active" })
                  }
                >
                  <SelectTrigger className="text-xs w-full min-w-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-w-[90vw]">
                    <SelectItem value="active">🟢 Aktif</SelectItem>
                    <SelectItem value="inactive">⚪ Nonaktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5 w-full min-w-0">
              <label className="text-xs font-medium">Jenis Entitlement (Hak Akses Bot WhatsApp)</label>
              <Select
                value={mappingForm.entitlement_type}
                onValueChange={(val) =>
                  setMappingForm({ ...mappingForm, entitlement_type: val as EntitlementType })
                }
              >
                <SelectTrigger className="text-xs w-full min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-w-[90vw]">
                  <SelectItem value="trial_companion">
                    🎁 Trial 3 Hari (trial_companion) — Lolos Bot Trial 3 Hari
                  </SelectItem>
                  <SelectItem value="premium_companion">
                    👑 Special Bonus (premium_companion) — Lolos Bot & Akses Penuh
                  </SelectItem>
                  <SelectItem value="lms_only">
                    📖 Pemulihan Mandiri (lms_only) — Tolak di Bot (LMS Saja)
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground">
                Tipe ini otomatis tersimpan ke data pembeli saat checkout/webhook dan dikirim ke endpoint gerbang bot.
              </p>
            </div>

            <DialogFooter className="pt-2 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setIsMappingModalOpen(false);
                  setEditingMapping(null);
                }}
              >
                Batal
              </Button>
              <Button type="submit" className="bg-gold text-navy hover:bg-gold-soft font-semibold">
                {editingMapping ? "Simpan Perubahan" : "Simpan Pemetaan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 6: DELETE CUSTOMER CONFIRMATION */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg text-destructive flex items-center gap-2">
              <AlertTriangle className="size-5" /> Hapus Pelanggan
            </DialogTitle>
            <DialogDescription className="text-xs">
              Apakah Anda yakin ingin menghapus data pelanggan ini dari sistem?
            </DialogDescription>
          </DialogHeader>

          {selectedCustomer && (
            <div className="space-y-3 py-2">
              <div className="rounded-lg bg-muted p-3 space-y-1 text-xs">
                <p>
                  <strong>Nama:</strong> {selectedCustomer.name}
                </p>
                <p>
                  <strong>ID Pelanggan:</strong> {selectedCustomer.customer_id}
                </p>
                <p>
                  <strong>Nomor WA:</strong> {selectedCustomer.phone_number}
                </p>
                <p>
                  <strong>Status:</strong> {selectedCustomer.status.toUpperCase()}
                </p>
              </div>

              <div className="rounded bg-destructive/10 border border-destructive/30 p-3 text-xs text-destructive">
                <p className="font-semibold">⚠️ Peringatan:</p>
                <p>
                  Tindakan ini akan menghapus data pelanggan secara permanen dari basis data. Data
                  yang telah dihapus tidak dapat dikembalikan.
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleDeleteSubmit} variant="destructive" className="font-semibold">
              <Trash2 className="size-3.5 mr-1.5" /> Hapus Permanen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL 7: DELETE PRODUCT MAPPING CONFIRMATION */}
      <Dialog
        open={!!mappingToDelete}
        onOpenChange={(open) => {
          if (!open && !isDeletingMapping) setMappingToDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg text-destructive flex items-center gap-2">
              <AlertTriangle className="size-5" /> Hapus Pemetaan Produk
            </DialogTitle>
            <DialogDescription className="text-xs">
              Apakah Anda yakin ingin menghapus konfigurasi pemetaan produk ini?
            </DialogDescription>
          </DialogHeader>

          {mappingToDelete && (
            <div className="space-y-3 py-2">
              <div className="rounded-lg bg-muted p-3 space-y-1.5 text-xs">
                <p>
                  <strong>Nama Produk:</strong> {mappingToDelete.product_name.replace(/\s*\[Entitlement:[^\]]+\]/gi, "").trim()}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground break-all">
                  <strong>ID / Link Slug:</strong> {mappingToDelete.product_id}
                </p>
                <p>
                  <strong>Durasi Paket:</strong> {mappingToDelete.package_days} Hari
                </p>
                <p>
                  <strong>Hak Akses:</strong> {mappingToDelete.entitlement_type === "lms_only" ? "📖 LMS Saja" : "👑 Special Bonus (Bot WA)"}
                </p>
              </div>

              <div className="rounded bg-destructive/10 border border-destructive/30 p-3 text-xs text-destructive">
                <p className="font-semibold">⚠️ Peringatan:</p>
                <p>
                  Setelah dihapus, pesanan atau webhook dari link produk ini tidak akan otomatis dikenali dan diberikan paket hari sampai dipetakan kembali.
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setMappingToDelete(null)}
              disabled={isDeletingMapping}
            >
              Batal
            </Button>
            <Button
              onClick={confirmDeleteMapping}
              variant="destructive"
              className="font-semibold"
              disabled={isDeletingMapping}
            >
              <Trash2 className="size-3.5 mr-1.5" />
              {isDeletingMapping ? "Menghapus..." : "Hapus Pemetaan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
