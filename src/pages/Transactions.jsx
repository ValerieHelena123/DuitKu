import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatRupiah, getCategoryInfo, ALL_CATEGORIES, getPaymentMethodInfo } from "@/components/shared/constants";
import TransactionForm from "@/components/transactions/TransactionForm";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Search, ArrowLeftRight, Pencil, Trash2, Filter } from "lucide-react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

export default function Transactions() {
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const queryClient = useQueryClient();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => base44.entities.Transaction.list("-date", 1000),
  });

  const months = useMemo(() => {
    const m = new Set();
    transactions.forEach(t => { if (t.date) m.add(t.date.substring(0, 7)); });
    return Array.from(m).sort().reverse();
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      if (filterType !== "all" && t.type !== filterType) return false;
      if (filterCategory !== "all" && t.category !== filterCategory) return false;
      if (filterMonth !== "all" && !t.date?.startsWith(filterMonth)) return false;
      if (search) {
        const s = search.toLowerCase();
        const cat = getCategoryInfo(t.category);
        if (!cat.label.toLowerCase().includes(s) && !(t.note || "").toLowerCase().includes(s)) return false;
      }
      return true;
    });
  }, [transactions, filterType, filterCategory, filterMonth, search]);

  // Group by date
  const grouped = useMemo(() => {
    const g = {};
    filtered.forEach(t => {
      const d = t.date || "unknown";
      if (!g[d]) g[d] = [];
      g[d].push(t);
    });
    return Object.entries(g).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await base44.entities.Transaction.delete(deleteTarget.id);
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
    setDeleteTarget(null);
  };

  const handleEdit = (t) => {
    setEditData(t);
    setShowForm(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Transaksi</h1>
        <Button onClick={() => { setEditData(null); setShowForm(true); }} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl hidden sm:flex">
          <Plus className="w-4 h-4 mr-2" /> Tambah
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari transaksi..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 rounded-xl h-11"
            />
          </div>
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="rounded-xl h-11 px-3">
            <Filter className="w-4 h-4" />
          </Button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-2">
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-36 rounded-xl h-10 text-sm">
                    <SelectValue placeholder="Tipe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tipe</SelectItem>
                    <SelectItem value="income">Pemasukan</SelectItem>
                    <SelectItem value="expense">Pengeluaran</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-40 rounded-xl h-10 text-sm">
                    <SelectValue placeholder="Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Kategori</SelectItem>
                    {ALL_CATEGORIES.map(c => (
                      <SelectItem key={c.value} value={c.value}>{c.icon} {c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterMonth} onValueChange={setFilterMonth}>
                  <SelectTrigger className="w-36 rounded-xl h-10 text-sm">
                    <SelectValue placeholder="Bulan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Bulan</SelectItem>
                    {months.map(m => (
                      <SelectItem key={m} value={m}>
                        {format(new Date(m + "-01"), "MMMM yyyy", { locale: localeId })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Transactions List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Tidak ada transaksi"
          description={search || filterType !== "all" ? "Coba ubah filter pencarian" : "Mulai catat keuanganmu sekarang"}
          action={
            <Button onClick={() => { setEditData(null); setShowForm(true); }} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl">
              <Plus className="w-4 h-4 mr-2" /> Tambah Transaksi
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {grouped.map(([date, txns]) => (
            <div key={date}>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                {date !== "unknown" ? format(new Date(date), "EEEE, d MMMM yyyy", { locale: localeId }) : "Tanpa Tanggal"}
              </p>
              <div className="bg-card rounded-2xl border border-border divide-y divide-border overflow-hidden">
                {txns.map(t => {
                  const cat = getCategoryInfo(t.category);
                  const isExpense = t.type === "expense";
                  return (
                    <div key={t.id} className="flex items-center gap-3 p-3 hover:bg-muted/40 transition-colors">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${isExpense ? "bg-red-500/10" : "bg-emerald-500/10"}`}>
                        {cat.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{cat.label}</p>
                        <p className="text-xs text-muted-foreground truncate">{t.note || getPaymentMethodInfo(t.payment_method).label}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-sm font-semibold ${isExpense ? "text-red-500" : "text-emerald-500"}`}>
                          {isExpense ? "-" : "+"}{formatRupiah(t.amount)}
                        </p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => handleEdit(t)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeleteTarget(t)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => { setEditData(null); setShowForm(true); }}
        className="sm:hidden fixed bottom-20 right-4 z-30 w-14 h-14 bg-emerald-500 rounded-full shadow-xl shadow-emerald-500/30 flex items-center justify-center text-white active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      <TransactionForm
        key={editData?.id || "new"}
        open={showForm}
        onOpenChange={(o) => { setShowForm(o); if (!o) setEditData(null); }}
        editData={editData}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["transactions"] })}
      />

      {/* Delete Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Hapus Transaksi?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Transaksi ini akan dihapus permanen dan tidak bisa dikembalikan.</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} className="rounded-xl">Batal</Button>
            <Button onClick={handleDelete} className="bg-red-500 hover:bg-red-600 rounded-xl">Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}