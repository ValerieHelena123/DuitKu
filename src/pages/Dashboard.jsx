import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatRupiah, getCategoryInfo, EXPENSE_CATEGORIES, MONTHS_ID } from "@/components/shared/constants";
import StatCard from "@/components/shared/StatCard";
import TransactionItem from "@/components/transactions/TransactionItem";
import TransactionForm from "@/components/transactions/TransactionForm";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Plus, Wallet, TrendingUp, TrendingDown, ArrowLeftRight, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { id as localeId } from "date-fns/locale";

export default function Dashboard() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => base44.entities.Transaction.list("-date", 500),
  });

  const { data: budgets = [] } = useQuery({
    queryKey: ["budgets"],
    queryFn: () => base44.entities.Budget.list(),
  });

  const now = new Date();
  const currentMonthStr = format(now, "yyyy-MM");
  const prevMonthStart = startOfMonth(subMonths(now, 1));
  const prevMonthEnd = endOfMonth(subMonths(now, 1));

  const stats = useMemo(() => {
    const currentMonth = transactions.filter(t => t.date?.startsWith(currentMonthStr));
    const prevMonth = transactions.filter(t => {
      const d = new Date(t.date);
      return d >= prevMonthStart && d <= prevMonthEnd;
    });

    const income = currentMonth.filter(t => t.type === "income").reduce((s, t) => s + (t.amount || 0), 0);
    const expense = currentMonth.filter(t => t.type === "expense").reduce((s, t) => s + (t.amount || 0), 0);
    const prevIncome = prevMonth.filter(t => t.type === "income").reduce((s, t) => s + (t.amount || 0), 0);
    const prevExpense = prevMonth.filter(t => t.type === "expense").reduce((s, t) => s + (t.amount || 0), 0);

    const totalIncome = transactions.filter(t => t.type === "income").reduce((s, t) => s + (t.amount || 0), 0);
    const totalExpense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + (t.amount || 0), 0);
    const balance = totalIncome - totalExpense;

    const incomeTrend = prevIncome > 0 ? ((income - prevIncome) / prevIncome * 100) : 0;
    const expenseTrend = prevExpense > 0 ? ((expense - prevExpense) / prevExpense * 100) : 0;

    // Top expense categories
    const catSpending = {};
    currentMonth.filter(t => t.type === "expense").forEach(t => {
      catSpending[t.category] = (catSpending[t.category] || 0) + (t.amount || 0);
    });
    const topCategories = Object.entries(catSpending)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([cat, amount]) => ({ ...getCategoryInfo(cat), amount }));

    // Budget progress
    const monthBudgets = budgets.filter(b => b.month === currentMonthStr);
    const totalBudget = monthBudgets.reduce((s, b) => s + (b.amount || 0), 0);

    return { balance, income, expense, incomeTrend, expenseTrend, topCategories, totalBudget, totalExpense: expense };
  }, [transactions, budgets, currentMonthStr]);

  const recentTransactions = transactions.slice(0, 5);
  const budgetUsed = stats.totalBudget > 0 ? Math.min((stats.totalExpense / stats.totalBudget) * 100, 100) : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {format(now, "EEEE, d MMMM yyyy", { locale: localeId })}
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl shadow-lg shadow-emerald-500/20 hidden sm:flex">
          <Plus className="w-4 h-4 mr-2" />
          Tambah
        </Button>
      </div>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-emerald-500 to-emerald-600 dark:from-emerald-600 dark:to-emerald-700 rounded-2xl p-6 text-white shadow-xl shadow-emerald-500/20"
      >
        <p className="text-emerald-100 text-sm font-medium">Total Saldo</p>
        <p className="text-3xl md:text-4xl font-bold mt-1 tracking-tight">{formatRupiah(stats.balance)}</p>
        <div className="flex gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <p className="text-emerald-100 text-[10px]">Pemasukan</p>
              <p className="text-sm font-semibold">{formatRupiah(stats.income)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
            <div>
              <p className="text-emerald-100 text-[10px]">Pengeluaran</p>
              <p className="text-sm font-semibold">{formatRupiah(stats.totalExpense)}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          title="Pemasukan Bulan Ini"
          value={formatRupiah(stats.income)}
          icon={TrendingUp}
          color="emerald"
          trend={stats.incomeTrend}
          trendLabel="vs bulan lalu"
          delay={1}
        />
        <StatCard
          title="Pengeluaran Bulan Ini"
          value={formatRupiah(stats.totalExpense)}
          icon={TrendingDown}
          color="red"
          trend={stats.expenseTrend}
          trendLabel="vs bulan lalu"
          delay={2}
        />
      </div>

      {/* Budget Progress */}
      {stats.totalBudget > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border border-border p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-500" />
              <p className="text-sm font-semibold text-foreground">Budget Bulan Ini</p>
            </div>
            <Link to={createPageUrl("Budget")} className="text-xs text-emerald-500 font-medium flex items-center gap-1">
              Detail <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${budgetUsed}%` }}
              transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
              className={`h-full rounded-full ${budgetUsed > 90 ? "bg-red-500" : budgetUsed > 70 ? "bg-amber-500" : "bg-emerald-500"}`}
            />
          </div>
          <div className="flex justify-between mt-2">
            <p className="text-xs text-muted-foreground">Terpakai {budgetUsed.toFixed(0)}%</p>
            <p className="text-xs font-medium text-foreground">
              {formatRupiah(stats.totalExpense)} / {formatRupiah(stats.totalBudget)}
            </p>
          </div>
        </motion.div>
      )}

      {/* Top Categories */}
      {stats.topCategories.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-2xl border border-border p-5"
        >
          <p className="text-sm font-semibold text-foreground mb-4">Pengeluaran Terbesar</p>
          <div className="space-y-3">
            {stats.topCategories.map((cat, i) => {
              const pct = stats.totalExpense > 0 ? (cat.amount / stats.totalExpense * 100) : 0;
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-lg">{cat.icon}</span>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-foreground font-medium">{cat.label}</span>
                      <span className="text-sm text-muted-foreground">{formatRupiah(cat.amount)}</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-card rounded-2xl border border-border p-5"
      >
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-foreground">Transaksi Terakhir</p>
          <Link to={createPageUrl("Transactions")} className="text-xs text-emerald-500 font-medium flex items-center gap-1">
            Lihat Semua <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        {recentTransactions.length > 0 ? (
          <div className="divide-y divide-border">
            {recentTransactions.map(t => (
              <TransactionItem key={t.id} transaction={t} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ArrowLeftRight}
            title="Belum ada transaksi"
            description="Mulai catat keuanganmu dengan menambah transaksi pertama"
            action={
              <Button onClick={() => setShowForm(true)} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl">
                <Plus className="w-4 h-4 mr-2" /> Tambah Transaksi
              </Button>
            }
          />
        )}
      </motion.div>

      {/* FAB Mobile */}
      <button
        onClick={() => setShowForm(true)}
        className="sm:hidden fixed bottom-20 right-4 z-30 w-14 h-14 bg-emerald-500 rounded-full shadow-xl shadow-emerald-500/30 flex items-center justify-center text-white active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      <TransactionForm
        open={showForm}
        onOpenChange={setShowForm}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["transactions"] })}
      />
    </div>
  );
}