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
  ExternalLink,
  Copy,
  Check,
  Smartphone,
  CheckCircle,
  XCircle,
  HelpCircle,
  Calendar,
  Trash2,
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
  saveMayarMapping,
  deleteMayarMapping,
  fetchHermesLogs,
  retryHermesSync,
  fetchAdminAuditLogs,
  formatInWIB,
  type MembershipRecord,
  type MembershipTransaction,
  type MayarProductMapping,
  type HermesSyncLog,
  type AdminAuditLog,
  type PackageDays,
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
    notes: string;
    is_test_data: boolean;
  }>({
    name: "",
    phone_number: "",
    package_days: 30,
    notes: "",
    is_test_data: false,
  });

  const [extendDays, setExtendDays] = useState<PackageDays>(30);
  const [newPhoneNumber, setNewPhoneNumber] = useState("");
  const [blockReason, setBlockReason] = useState("");

  const [mappingForm, setMappingForm] = useState<{
    product_id: string;
    product_name: string;
    package_days: PackageDays;
  }>({
    product_id: "",
    product_name: "",
    package_days: 30,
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
        package_days: 30,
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

  const handleSaveMappingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mappingForm.product_id.trim() || !mappingForm.product_name.trim()) {
      toast.error("ID Produk Mayar dan Nama Produk wajib diisi");
      return;
    }

    const success = await saveMayarMapping(mappingForm);
    if (success) {
      toast.success("Pemetaan produk Mayar berhasil disimpan");
      setIsMappingModalOpen(false);
      setMappingForm({ product_id: "", product_name: "", package_days: 30 });
      loadAllData();
    }
  };

  const handleDeleteMapping = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus pemetaan produk ini?")) {
      await deleteMayarMapping(id);
      toast.success("Pemetaan produk dihapus");
      loadAllData();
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

  // Filtered customer logic
  const filteredCustomers = memberships.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customer_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone_number.includes(searchTerm);

    const matchesStatus = statusFilter === "all" || item.status === statusFilter;

    const matchesDataType =
      dataTypeFilter === "all" ||
      (dataTypeFilter === "real" && !item.is_test_data) ||
      (dataTypeFilter === "test" && item.is_test_data);

    return matchesSearch && matchesStatus && matchesDataType;
  });

  const activeCount = memberships.filter((m) => m.status === "active").length;
  const expiredCount = memberships.filter((m) => m.status === "expired").length;
  const blockedCount = memberships.filter((m) => m.is_blocked).length;

  return (
    <div className="space-y-8">
      {/* Top Banner & Integration Status */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-gold/30 bg-gold/5">
          <CardHeader className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="size-5 text-gold" />
                <CardTitle className="text-base font-display">Integrasi Pembayaran Mayar.id</CardTitle>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono border-amber-500/50 text-amber-500">
                Webhook Siap / Belum Terhubung Token
              </Badge>
            </div>
            <CardDescription className="text-xs mt-1">
              Webhook: <code className="bg-background px-1.5 py-0.5 rounded text-[11px]">/api/webhooks/mayar</code>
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
          <CardContent className="text-xs text-muted-foreground pt-0 space-y-1">
            <p>• Notifikasi otomatis memetakan produk ke paket 7, 10, atau 30 hari.</p>
            <p>• Idempotensi aktif: Setiap ID transaksi diproses tepat 1 kali.</p>
          </CardContent>
        </Card>

        <Card className="border-blue-500/30 bg-blue-500/5">
          <CardHeader className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="size-5 text-blue-400" />
                <CardTitle className="text-base font-display">Integrasi Hermes WA Bridge (VPS)</CardTitle>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono border-blue-500/50 text-blue-400">
                API Server-to-Server Siap
              </Badge>
            </div>
            <CardDescription className="text-xs mt-1">
              Check Access: <code className="bg-background px-1.5 py-0.5 rounded text-[11px]">/api/hermes/check-access</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground pt-0 space-y-1">
            <p>• Otentikasi server-to-server via header <code className="text-gold">x-hermes-secret</code>.</p>
            <p>• Pelanggan aktif mendapat akses & link grup. Expired/blocked dijadwalkan dikeluarkan.</p>
          </CardContent>
        </Card>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Pelanggan</CardTitle>
            <Users className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display">{memberships.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Pelanggan konsultasi terdaftar</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-500">Membership Aktif</CardTitle>
            <CheckCircle2 className="size-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-emerald-500">{activeCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Akses grup & konsultasi terbuka</p>
          </CardContent>
        </Card>

        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-500">Kedaluwarsa (Expired)</CardTitle>
            <Clock className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-amber-500">{expiredCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Masa aktif telah berakhir</p>
          </CardContent>
        </Card>

        <Card className="border-destructive/30 bg-destructive/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Akses Diblokir</CardTitle>
            <Ban className="size-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-destructive">{blockedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Blokir manual oleh admin</p>
          </CardContent>
        </Card>
      </div>

      {/* Sub Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={activeSubTab === "customers" ? "default" : "outline"}
            onClick={() => setActiveSubTab("customers")}
            className="text-xs"
          >
            <Users className="size-3.5 mr-1.5" /> Daftar Pelanggan ({memberships.length})
          </Button>

          <Button
            size="sm"
            variant={activeSubTab === "transactions" ? "default" : "outline"}
            onClick={() => setActiveSubTab("transactions")}
            className="text-xs"
          >
            <History className="size-3.5 mr-1.5" /> Riwayat Transaksi ({transactions.length})
          </Button>

          <Button
            size="sm"
            variant={activeSubTab === "mappings" ? "default" : "outline"}
            onClick={() => setActiveSubTab("mappings")}
            className="text-xs"
          >
            <Link2 className="size-3.5 mr-1.5" /> Pemetaan Produk Mayar ({mappings.length})
          </Button>

          <Button
            size="sm"
            variant={activeSubTab === "hermes" ? "default" : "outline"}
            onClick={() => setActiveSubTab("hermes")}
            className="text-xs"
          >
            <Radio className="size-3.5 mr-1.5" /> Status Hermes WA ({hermesLogs.length})
          </Button>

          <Button
            size="sm"
            variant={activeSubTab === "audit" ? "default" : "outline"}
            onClick={() => setActiveSubTab("audit")}
            className="text-xs"
          >
            <FileText className="size-3.5 mr-1.5" /> Log Tindakan Admin ({auditLogs.length})
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-gold text-navy hover:bg-gold-soft font-semibold text-xs"
          >
            <UserPlus className="size-3.5 mr-1.5" /> Pelanggan Baru
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={loadAllData}
            disabled={isLoading}
            className="text-xs"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* 1. CUSTOMERS DIRECTORY TAB */}
      {activeSubTab === "customers" && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <Card className="p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari ID Pelanggan (CUST-...), nama, atau nomor WhatsApp..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Filter className="size-3.5" /> Status:
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px] text-xs">
                    <SelectValue placeholder="Semua Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="active">🟢 Aktif</SelectItem>
                    <SelectItem value="expired">🟡 Kedaluwarsa</SelectItem>
                    <SelectItem value="blocked">🔴 Diblokir</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={dataTypeFilter} onValueChange={setDataTypeFilter}>
                  <SelectTrigger className="w-[150px] text-xs">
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
          </Card>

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
            <div className="grid gap-4">
              {filteredCustomers.map((cust) => {
                const isBlocked = cust.is_blocked;
                const isExpired = cust.status === "expired";
                const isActive = cust.status === "active";
                const nowMs = Date.now();
                const endMs = new Date(cust.membership_end_at).getTime();
                const diffDays = Math.max(0, Math.ceil((endMs - nowMs) / (1000 * 60 * 60 * 24)));

                return (
                  <Card
                    key={cust.id}
                    className={`transition-all ${
                      isBlocked
                        ? "border-destructive/40 bg-destructive/5"
                        : isExpired
                          ? "border-amber-500/40 bg-amber-500/5"
                          : "border-emerald-500/30 bg-emerald-500/5"
                    }`}
                  >
                    <div className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      {/* Left Side: Info Pelanggan & Status */}
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="font-mono text-xs text-gold border-gold/40">
                            {cust.customer_id}
                          </Badge>

                          <Badge
                            className={`text-xs font-semibold ${
                              isBlocked
                                ? "bg-destructive text-destructive-foreground"
                                : isExpired
                                  ? "bg-amber-500 text-black"
                                  : "bg-emerald-600 text-white"
                            }`}
                          >
                            {isBlocked
                              ? "🔴 DIBLOKIR"
                              : isExpired
                                ? "🟡 KEDALUWARSA"
                                : "🟢 MEMBERSHIP AKTIF"}
                          </Badge>

                          <Badge variant="secondary" className="text-[11px] font-mono">
                            Paket Terakhir: {cust.package_days} Hari
                          </Badge>

                          {isActive && !isBlocked && (
                            <Badge variant="outline" className="text-[11px] font-mono bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                              ⏳ Sisa {diffDays} Hari
                            </Badge>
                          )}

                          {isExpired && !isBlocked && (
                            <Badge variant="outline" className="text-[11px] font-mono bg-amber-500/10 text-amber-600 border-amber-500/30">
                              ⏳ Masa Aktif Habis
                            </Badge>
                          )}

                          {cust.is_test_data && (
                            <Badge variant="outline" className="text-[10px] text-purple-400 border-purple-400/40">
                              DATA UJI (TEST)
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-display text-lg font-semibold text-foreground">
                            {cust.name}
                          </h3>
                          <span className="text-xs font-mono text-muted-foreground flex items-center gap-1 bg-background px-2 py-1 rounded border">
                            <Smartphone className="size-3 text-gold" />
                            {cust.phone_number}
                          </span>
                        </div>

                        {/* Validity Dates in Asia/Jakarta (WIB) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Calendar className="size-3.5 text-muted-foreground" />
                            <span>Mulai: <strong className="text-foreground">{formatInWIB(cust.membership_start_at)}</strong></span>
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Clock className="size-3.5 text-muted-foreground" />
                            <span>
                              Berakhir: <strong className="text-foreground">{formatInWIB(cust.membership_end_at)}</strong>{" "}
                              {isExpired ? (
                                <span className="text-amber-600 font-semibold">(Sudah berakhir)</span>
                              ) : (
                                <span className="text-emerald-600 font-semibold">({diffDays} hari lagi)</span>
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Old Phone Numbers History */}
                        {Array.isArray(cust.old_phone_numbers) && cust.old_phone_numbers.length > 0 && (
                          <div className="text-[11px] text-muted-foreground pt-1 flex items-center gap-1.5">
                            <History className="size-3 text-amber-500" />
                            <span>Riwayat Nomor Lama: {cust.old_phone_numbers.join(", ")} (Akses dicabut)</span>
                          </div>
                        )}

                        {/* Block Reason if blocked */}
                        {isBlocked && (
                          <div className="rounded bg-destructive/10 border border-destructive/30 p-2 text-xs text-destructive flex items-center gap-2">
                            <AlertTriangle className="size-4 shrink-0" />
                            <span>
                              <strong>Alasan Blokir:</strong> {cust.blocked_reason || "Tidak ada alasan spesifik"} ({formatInWIB(cust.blocked_at)})
                            </span>
                          </div>
                        )}

                        {cust.notes && (
                          <p className="text-xs text-muted-foreground italic">
                            Catatan: "{cust.notes}"
                          </p>
                        )}
                      </div>

                      {/* Right Side: 1 Baris Sejajar dengan Icon Button Hapus Minimalis (Opsi 1) */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0 border-t pt-4 lg:border-t-0 lg:pt-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedCustomer(cust);
                            setExtendDays(cust.package_days || 30);
                            setIsExtendModalOpen(true);
                          }}
                          className="text-xs border-gold/40 text-gold hover:bg-gold/10"
                        >
                          <Zap className="size-3.5 mr-1" />
                          Perpanjang Akses
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedCustomer(cust);
                            setNewPhoneNumber("");
                            setIsPhoneModalOpen(true);
                          }}
                          className="text-xs"
                        >
                          <PhoneCall className="size-3.5 mr-1" />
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
                            className="text-xs border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10"
                          >
                            <ShieldCheck className="size-3.5 mr-1" />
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
                            className="text-xs border-destructive/50 text-destructive hover:bg-destructive/10"
                          >
                            <Ban className="size-3.5 mr-1" />
                            Blokir Akses
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedCustomer(cust);
                            setIsDeleteModalOpen(true);
                          }}
                          className="text-xs border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive/60 px-2.5 h-8"
                          title="Hapus Data Pelanggan"
                          aria-label="Hapus Data Pelanggan"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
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
                <h3 className="font-display text-base font-semibold">Riwayat Transaksi & Payment Webhook</h3>
                <p className="text-xs text-muted-foreground">Catatan setiap penambahan durasi dari Mayar.id atau input manual admin.</p>
              </div>
              <Badge variant="outline" className="font-mono text-xs">{transactions.length} Transaksi</Badge>
            </div>

            {transactions.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">Belum ada riwayat transaksi.</div>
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
                            {tx.payment_channel === "mayar_webhook" ? "Mayar Webhook" : "Admin Manual"}
                          </Badge>
                        </td>
                        <td className="p-2.5 font-semibold text-emerald-400">+{tx.package_days} Hari</td>
                        <td className="p-2.5 font-mono">{formatInWIB(tx.new_end_at)}</td>
                        <td className="p-2.5 font-mono text-muted-foreground">{formatInWIB(tx.created_at)}</td>
                        <td className="p-2.5">
                          {tx.is_test_data ? (
                            <Badge variant="outline" className="text-[10px] text-purple-400 border-purple-400/40">Data Uji</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px]">Real</Badge>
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
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold">Pemetaan Produk Mayar.id</h3>
              <p className="text-xs text-muted-foreground">Petakan ID Produk atau Payment Link Mayar ke durasi paket 7, 10, atau 30 hari.</p>
            </div>
            <Button size="sm" onClick={() => setIsMappingModalOpen(true)} className="text-xs bg-gold text-navy hover:bg-gold-soft font-semibold">
              + Tambah Pemetaan Produk
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {mappings.map((map) => (
              <Card key={map.id} className="p-4 space-y-3 border-gold/20">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="outline" className="font-mono text-xs text-gold border-gold/30">
                      {map.product_id}
                    </Badge>
                    <h4 className="font-display font-semibold text-sm mt-1">{map.product_name}</h4>
                  </div>
                  <Badge className="bg-emerald-600 text-white text-xs">{map.package_days} Hari</Badge>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-border">
                  <span className="text-muted-foreground font-mono">Status: Aktif</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteMapping(map.id)}
                    className="h-auto p-0 text-destructive hover:underline text-xs"
                  >
                    Hapus
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 4. HERMES WHATSAPP STATUS TAB */}
      {activeSubTab === "hermes" && (
        <Card className="p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold">Status Tindakan Hermes WhatsApp Bridge</h3>
                <p className="text-xs text-muted-foreground">Daftar tindakan sinkronisasi WhatsApp (penambahan/pencabutan akses, undang/keluar grup).</p>
              </div>
              <Badge variant="outline" className="font-mono text-xs">{hermesLogs.length} Log Status</Badge>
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
                        <td className="p-2.5 font-mono text-muted-foreground">{formatInWIB(log.created_at)}</td>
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
              <h3 className="font-display text-base font-semibold">Riwayat & Audit Log Actions Admin</h3>
              <p className="text-xs text-muted-foreground">Catatan tidak dapat diubah (immutable log) untuk seluruh tindakan pengelola admin.</p>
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
                      <td className="p-2.5 font-mono text-muted-foreground">{formatInWIB(log.created_at)}</td>
                      <td className="p-2.5 font-medium">{log.admin_email}</td>
                      <td className="p-2.5">
                        <Badge variant="outline" className="text-[10px] font-mono text-gold border-gold/30">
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Mendaftarkan Pelanggan Manual</DialogTitle>
            <DialogDescription className="text-xs">
              Input data pelanggan baru untuk diberikan akses membership konsultasi premium.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCustomerSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Nama Lengkap Pelanggan</label>
              <Input
                placeholder="Contoh: Budi Santoso"
                value={addForm.name}
                onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Nomor WhatsApp Pelanggan</label>
              <Input
                placeholder="Contoh: 081234567890"
                value={addForm.phone_number}
                onChange={(e) => setAddForm({ ...addForm, phone_number: e.target.value })}
                required
              />
              <span className="text-[11px] text-muted-foreground">Otomatis diubah ke format standar 62...</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Paket Membership</label>
              <Select
                value={String(addForm.package_days)}
                onValueChange={(val) => setAddForm({ ...addForm, package_days: Number(val) as PackageDays })}
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Paket 7 Hari</SelectItem>
                  <SelectItem value="10">Paket 10 Hari</SelectItem>
                  <SelectItem value="30">Paket 30 Hari</SelectItem>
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
            <DialogTitle className="font-display text-lg">Perpanjang Membership Konsultasi</DialogTitle>
            <DialogDescription className="text-xs">
              Pelanggan: <strong className="text-gold">{selectedCustomer?.name}</strong> ({selectedCustomer?.customer_id})
            </DialogDescription>
          </DialogHeader>

          {selectedCustomer?.is_blocked && (
            <div className="rounded bg-destructive/10 border border-destructive/30 p-3 text-xs text-destructive flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0" />
              <span>
                <strong>Perhatian:</strong> Pelanggan ini sedang DIBLOKIR. Penambahan durasi akan menambahkan tanggal berakhir, tetapi status akses tetap DIBLOKIR hingga Anda membuka blokir.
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
                  <SelectItem value="10">Tambah 10 Hari</SelectItem>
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
            <DialogTitle className="font-display text-lg">Ganti Nomor WhatsApp Pelanggan</DialogTitle>
            <DialogDescription className="text-xs">
              Mengganti nomor WA untuk {selectedCustomer?.name} ({selectedCustomer?.phone_number}). Riwayat akan tetap tersimpan.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-500 flex items-center gap-2">
            <AlertTriangle className="size-4 shrink-0" />
            <span>
              Perubahan nomor akan otomatis mencabut akses konsultasi dan grup dari nomor lama ({selectedCustomer?.phone_number}).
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
              Membuka blokir akan mengembalikan status ke keanggotaan aktif jika tanggal berakhir membership masih berlaku.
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
              <Button onClick={handleBlockToggle} className="bg-emerald-600 text-white hover:bg-emerald-700 font-semibold">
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

      {/* MODAL 5: ADD MAYAR MAPPING */}
      <Dialog open={isMappingModalOpen} onOpenChange={setIsMappingModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Tambah Pemetaan Produk Mayar</DialogTitle>
            <DialogDescription className="text-xs">
              Hubungkan ID Produk / Link Mayar dengan durasi paket membership.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveMappingSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">ID Produk / Link Slug Mayar</label>
              <Input
                placeholder="Contoh: MAYAR-PROD-7D atau link-slug-mayar"
                value={mappingForm.product_id}
                onChange={(e) => setMappingForm({ ...mappingForm, product_id: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Nama Deskripsi Produk</label>
              <Input
                placeholder="Contoh: Konsultasi Pemulihan 7 Hari"
                value={mappingForm.product_name}
                onChange={(e) => setMappingForm({ ...mappingForm, product_name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Paket Durasi yang Diberikan</label>
              <Select
                value={String(mappingForm.package_days)}
                onValueChange={(val) => setMappingForm({ ...mappingForm, package_days: Number(val) as PackageDays })}
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Paket 7 Hari</SelectItem>
                  <SelectItem value="10">Paket 10 Hari</SelectItem>
                  <SelectItem value="30">Paket 30 Hari</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsMappingModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" className="bg-gold text-navy hover:bg-gold-soft font-semibold">
                Simpan Pemetaan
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
                <p><strong>Nama:</strong> {selectedCustomer.name}</p>
                <p><strong>ID Pelanggan:</strong> {selectedCustomer.customer_id}</p>
                <p><strong>Nomor WA:</strong> {selectedCustomer.phone_number}</p>
                <p><strong>Status:</strong> {selectedCustomer.status.toUpperCase()}</p>
              </div>

              <div className="rounded bg-destructive/10 border border-destructive/30 p-3 text-xs text-destructive">
                <p className="font-semibold">⚠️ Peringatan:</p>
                <p>Tindakan ini akan menghapus data pelanggan secara permanen dari basis data. Data yang telah dihapus tidak dapat dikembalikan.</p>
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
    </div>
  );
}
