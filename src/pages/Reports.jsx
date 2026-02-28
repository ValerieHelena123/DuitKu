import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { formatRupiah, getCategoryInfo, EXPENSE_CATEGORIES, MONTHS_ID } from "@/components/shared/constants";
import EmptyState from "@/components/shared/EmptyState";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, TrendingUp, TrendingDown, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addMonths, subMonths } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";

const CHART_COLORS = ["#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EF4444", "#EC4899", "#06B6D4", "#F97316", "#6366F1", "#14B8A6", "#84CC16"];

export default function Reports() {
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), "yyyy-MM"));
  const [view, setView] = useState("monthly");

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => base44.entities.Transaction.list("-date", 2000),
  });

  const navigateMonth = (dir) => {
    const d = new Date(selectedMonth + "-01");
    const next = dir > 0 ? addMonths(d, 1) : subMonths(d, 1);
    setSelectedMonth(format(next, "yyyy-MM"));
  };

  const selectedYear = selectedMonth.substring(0, 4);

  const monthData = useMemo(() => {
    const m = transactions.filter(t => t.date?.startsWith(selectedMonth));
    const income = m.filter(t => t.type === "income").reduce((s, t) => s + (t.amount || 0), 0);
    const expense = m.filter(t => t.type === "expense").reduce((s, t) => s + (t.amount || 0), 0);

    // Category breakdown for expenses
    const catMap = {};
    m.filter(t => t.type === "expense").forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + (t.amount || 0);
    });
    const categoryData = Object.entries(catMap)
      .map(([cat, amount]) => ({ name: getCategoryInfo(cat).label, value: amount, icon: getCategoryInfo(cat).icon }))
      .sort((a, b) => b.value - a.value);

    return { income, expense, balance: income - expense, categoryData, count: m.length };
  }, [transactions, selectedMonth]);

  const yearlyTrend = useMemo(() => {
    const months = [];
    for (let i = 0; i < 12; i++) {
      const m = `${selectedYear}-${String(i + 1).padStart(2, "0")}`;
      const mt = transactions.filter(t => t.date?.startsWith(m));
      const income = mt.filter(t => t.type === "income").reduce((s, t) => s + (t.amount || 0), 0);
      const expense = mt.filter(t => t.type === "expense").reduce((s, t) => s + (t.amount || 0), 0);
      months.push({ name: MONTHS_ID[i].substring(0, 3), Pemasukan: income, Pengeluaran: expense });
    }
    return months;
  }, [transactions, selectedYear]);

  const barData = useMemo(() => {
    return monthData.categoryData.slice(0, 8).map((d, i) => ({
      ...d,
      fill: CHART_COLORS[i % CHART_COLORS.length],
    }));
  }, [monthData.categoryData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-xl p-3 shadow-lg">
          <p className="text-sm font-medium text-foreground">{payload[0].name || payload[0].payload?.name}</p>
          {payload.map((p, i) => (
            <p key={i} className="text-xs text-muted-foreground">
              {p.dataKey || "Jumlah"}: {formatRupiah(p.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Laporan</h1>
        <Select value={view} onValueChange={setView}>
          <SelectTrigger className="w-36 rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="monthly">Bulanan</SelectItem>
            <SelectItem value="yearly">Tahunan</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Month Selector */}
      <div className="flex items-center justify-center gap-4">
        <button onClick={() => navigateMonth(-1)} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <p className="text-lg font-semibold text-foreground min-w-[180px] text-center">
          {view === "monthly"
            ? format(new Date(selectedMonth + "-01"), "MMMM yyyy", { locale: localeId })
            : selectedYear
          }
        </p>
        <button onClick={() => navigateMonth(1)} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-4 text-center">
          <TrendingUp className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
          <p className="text-[10px] text-muted-foreground uppercase font-medium">Pemasukan</p>
          <p className="text-sm md:text-base font-bold text-emerald-500 mt-0.5">{formatRupiah(monthData.income)}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-2xl border border-border p-4 text-center">
          <TrendingDown className="w-5 h-5 text-red-500 mx-auto mb-1" />
          <p className="text-[10px] text-muted-foreground uppercase font-medium">Pengeluaran</p>
          <p className="text-sm md:text-base font-bold text-red-500 mt-0.5">{formatRupiah(monthData.expense)}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-2xl border border-border p-4 text-center">
          <BarChart3 className="w-5 h-5 text-blue-500 mx-auto mb-1" />
          <p className="text-[10px] text-muted-foreground uppercase font-medium">Selisih</p>
          <p className={`text-sm md:text-base font-bold mt-0.5 ${monthData.balance >= 0 ? "text-emerald-500" : "text-red-500"}`}>
            {monthData.balance >= 0 ? "+" : ""}{formatRupiah(monthData.balance)}
          </p>
        </motion.div>
      </div>

      {transactions.length === 0 ? (
        <EmptyState icon={BarChart3} title="Belum ada data" description="Tambahkan transaksi untuk melihat laporan keuanganmu" />
      ) : (
        <>
          {/* Pie Chart */}
          {monthData.categoryData.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card rounded-2xl border border-border p-5">
              <p className="text-sm font-semibold text-foreground mb-4">Pengeluaran per Kategori</p>
              <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="w-full md:w-1/2 h-64">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={monthData.categoryData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={2}>
                        {monthData.categoryData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-1/2 space-y-2">
                  {monthData.categoryData.slice(0, 6).map((d, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                      <span className="text-sm text-foreground flex-1">{d.icon} {d.name}</span>
                      <span className="text-sm font-medium text-muted-foreground">{formatRupiah(d.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Bar Chart */}
          {barData.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-card rounded-2xl border border-border p-5">
              <p className="text-sm font-semibold text-foreground mb-4">Top Pengeluaran</p>
              <div className="h-64">
                <ResponsiveContainer>
                  <BarChart data={barData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tickFormatter={v => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {barData.map((d, i) => (
                        <Cell key={i} fill={d.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {/* Trend Line Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-card rounded-2xl border border-border p-5">
            <p className="text-sm font-semibold text-foreground mb-4">Tren {selectedYear}</p>
            <div className="h-72">
              <ResponsiveContainer>
                <LineChart data={yearlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tickFormatter={v => `${(v / 1000000).toFixed(1)}jt`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line type="monotone" dataKey="Pemasukan" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="Pengeluaran" stroke="#EF4444" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}