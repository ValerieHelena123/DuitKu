import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatRupiah, EXPENSE_CATEGORIES, getCategoryInfo, MONTHS_ID } from "@/components/shared/constants";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Wallet, AlertTriangle, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addMonths, subMonths } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { motion } from "framer-motion";

export default function BudgetPage() {
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), "yyyy-MM"));
  const [showForm, setShowForm] = useState(false);
  const [formCategory, setFormCategory] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [editId, setEditId] = useState(null);
  const queryClient = useQueryClient();

  const { data: budgets = [] } = useQuery({
    queryKey: ["budgets"],
    queryFn: () => base44.entities.Budget.list(),
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => base44.entities.Transaction.list("-date", 1000),
  });

  const monthBudgets = budgets.filter(b => b.month === selectedMonth);
  const monthExpenses = transactions.filter(t => t.type === "expense" && t.date?.startsWith(selectedMonth));

  const budgetData = useMemo(() => {
    return monthBudgets.map(b => {
      const spent = monthExpenses
        .filter(t => t.category === b.category)
        .reduce((s, t) => s + (t.amount || 0), 0);
      const pct = b.amount > 0 ? Math.min((spent / b.amount) * 100, 100) : 0;
      return { ...b, spent, pct, cat: getCategoryInfo(b.category) };
    });
  }, [monthBudgets, monthExpenses]);

  const totalBudget = budgetData.reduce((s, b) => s + (b.amount || 0), 0);
  const totalSpent = budgetData.reduce((s, b) => s + b.spent, 0);
  const totalPct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  const handleSave = async () => {
    if (!formCategory || !formAmount) return;
    const data = { category: formCategory, amount: parseInt(formAmount.replace(/\D/g, "")), month: selectedMonth };
    if (editId) {
      await base44.entities.Budget.update(editId, data);
    } else {
      await base44.entities.Budget.create(data);
    }
    queryClient.invalidateQueries({ queryKey: ["budgets"] });
    setShowForm(false);
    setFormCategory("");
    setFormAmount("");
    setEditId(null);
  };

  const handleDelete = async (id) => {
    await base44.entities.Budget.delete(id);
    queryClient.invalidateQueries({ queryKey: ["budgets"] });
  };

  const handleEdit = (b) => {
    setEditId(b.id);
    setFormCategory(b.category);
    setFormAmount(b.amount?.toString() || "");
    setShowForm(true);
  };

  const navigateMonth = (dir) => {
    const d = new Date(selectedMonth + "-01");
    const next = dir > 0 ? addMonths(d, 1) : subMonths(d, 1);
    setSelectedMonth(format(next, "yyyy-MM"));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Budget</h1>
        <Button onClick={() => { setEditId(null); setFormCategory(""); setFormAmount(""); setShowForm(true); }} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> Tambah
        </Button>
      </div>

      {/* Month Selector */}
      <div className="flex items-center justify-center gap-4">
        <button onClick={() => navigateMonth(-1)} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <p className="text-lg font-semibold text-foreground min-w-[180px] text-center">
          {format(new Date(selectedMonth + "-01"), "MMMM yyyy", { locale: localeId })}
        </p>
        <button onClick={() => navigateMonth(1)} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      {/* Total Overview */}
      {totalBudget > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border p-5"
        >
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm font-semibold text-foreground">Total Budget</p>
            <p className="text-sm text-muted-foreground">{totalPct.toFixed(0)}% terpakai</p>
          </div>
          <div className="h-4 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${totalPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={`h-full rounded-full ${totalPct > 90 ? "bg-red-500" : totalPct > 70 ? "bg-amber-500" : "bg-emerald-500"}`}
            />
          </div>
          <div className="flex justify-between mt-2">
            <p className="text-sm font-medium">{formatRupiah(totalSpent)}</p>
            <p className="text-sm text-muted-foreground">dari {formatRupiah(totalBudget)}</p>
          </div>
        </motion.div>
      )}

      {/* Budget Items */}
      {budgetData.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada budget"
          description="Buat budget untuk mengontrol pengeluaranmu bulan ini"
          action={
            <Button onClick={() => setShowForm(true)} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl">
              <Plus className="w-4 h-4 mr-2" /> Buat Budget
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {budgetData.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl border border-border p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{b.cat.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{b.cat.label}</p>
                    <p className="text-xs text-muted-foreground">{formatRupiah(b.spent)} dari {formatRupiah(b.amount)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {b.pct > 90 && <AlertTriangle className="w-4 h-4 text-red-500" />}
                  <span className={`text-sm font-semibold ${b.pct > 90 ? "text-red-500" : b.pct > 70 ? "text-amber-500" : "text-emerald-500"}`}>
                    {b.pct.toFixed(0)}%
                  </span>
                </div>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${b.pct > 90 ? "bg-red-500" : b.pct > 70 ? "bg-amber-500" : "bg-emerald-500"}`}
                  style={{ width: `${b.pct}%` }}
                />
              </div>
              <div className="flex justify-end gap-1 mt-2">
                <button onClick={() => handleEdit(b)} className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded">Edit</button>
                <button onClick={() => handleDelete(b.id)} className="text-xs text-red-500 hover:text-red-600 px-2 py-1 rounded">Hapus</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Budget" : "Tambah Budget"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>Kategori</Label>
              <Select value={formCategory} onValueChange={setFormCategory}>
                <SelectTrigger className="mt-1.5 h-11">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map(c => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.icon} {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Jumlah Budget</Label>
              <div className="relative mt-1.5">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">Rp</span>
                <Input
                  value={formAmount ? parseInt(formAmount.replace(/\D/g, "")).toLocaleString("id-ID") : ""}
                  onChange={e => setFormAmount(e.target.value.replace(/\D/g, ""))}
                  className="pl-10 h-11"
                  placeholder="0"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button onClick={handleSave} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl w-full" disabled={!formCategory || !formAmount}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}