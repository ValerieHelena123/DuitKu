import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatRupiah } from "@/components/shared/constants";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Target, Trash2, PiggyBank, Calendar } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { motion } from "framer-motion";

const GOAL_EMOJIS = ["🏠", "📱", "✈️", "🛵", "💍", "🎓", "🚗", "💰", "🎮", "👗"];
const GOAL_COLORS = ["emerald", "blue", "purple", "amber", "rose", "cyan", "orange", "indigo"];

const colorClasses = {
  emerald: "from-emerald-500 to-emerald-600",
  blue: "from-blue-500 to-blue-600",
  purple: "from-purple-500 to-purple-600",
  amber: "from-amber-500 to-amber-600",
  rose: "from-rose-500 to-rose-600",
  cyan: "from-cyan-500 to-cyan-600",
  orange: "from-orange-500 to-orange-600",
  indigo: "from-indigo-500 to-indigo-600",
};

export default function SavingsGoals() {
  const [showForm, setShowForm] = useState(false);
  const [showAddMoney, setShowAddMoney] = useState(null);
  const [addAmount, setAddAmount] = useState("");
  const [formData, setFormData] = useState({ title: "", target_amount: "", target_date: "", icon: "💰", color: "emerald" });
  const queryClient = useQueryClient();

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ["savingsGoals"],
    queryFn: () => base44.entities.SavingsGoal.list("-created_date"),
  });

  const handleCreate = async () => {
    if (!formData.title || !formData.target_amount) return;
    await base44.entities.SavingsGoal.create({
      ...formData,
      target_amount: parseInt(formData.target_amount.replace(/\D/g, "")),
      current_amount: 0,
    });
    queryClient.invalidateQueries({ queryKey: ["savingsGoals"] });
    setShowForm(false);
    setFormData({ title: "", target_amount: "", target_date: "", icon: "💰", color: "emerald" });
  };

  const handleAddMoney = async () => {
    if (!addAmount || !showAddMoney) return;
    const newAmount = (showAddMoney.current_amount || 0) + parseInt(addAmount.replace(/\D/g, ""));
    await base44.entities.SavingsGoal.update(showAddMoney.id, { current_amount: newAmount });
    queryClient.invalidateQueries({ queryKey: ["savingsGoals"] });
    setShowAddMoney(null);
    setAddAmount("");
  };

  const handleDelete = async (id) => {
    await base44.entities.SavingsGoal.delete(id);
    queryClient.invalidateQueries({ queryKey: ["savingsGoals"] });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Target Nabung</h1>
        <Button onClick={() => setShowForm(true)} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> Buat Target
        </Button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Belum ada target nabung"
          description="Mulai menabung untuk impianmu! Buat target pertamamu sekarang."
          action={
            <Button onClick={() => setShowForm(true)} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl">
              <Plus className="w-4 h-4 mr-2" /> Buat Target
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((goal, i) => {
            const pct = goal.target_amount > 0 ? Math.min(((goal.current_amount || 0) / goal.target_amount) * 100, 100) : 0;
            const remaining = Math.max((goal.target_amount || 0) - (goal.current_amount || 0), 0);
            const daysLeft = goal.target_date ? differenceInDays(new Date(goal.target_date), new Date()) : null;
            const gradientClass = colorClasses[goal.color] || colorClasses.emerald;
            const isComplete = pct >= 100;

            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card rounded-2xl border border-border overflow-hidden"
              >
                <div className={`bg-gradient-to-r ${gradientClass} p-4 text-white`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{goal.icon || "💰"}</span>
                      <div>
                        <p className="font-semibold">{goal.title}</p>
                        <p className="text-white/80 text-xs">{formatRupiah(goal.target_amount)}</p>
                      </div>
                    </div>
                    {isComplete && (
                      <span className="text-xs bg-white/20 px-2 py-1 rounded-full font-medium">✅ Tercapai!</span>
                    )}
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-muted-foreground">Terkumpul</span>
                      <span className="font-semibold text-foreground">{pct.toFixed(0)}%</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`h-full rounded-full bg-gradient-to-r ${gradientClass}`}
                      />
                    </div>
                    <div className="flex justify-between mt-1.5">
                      <p className="text-xs text-muted-foreground">{formatRupiah(goal.current_amount || 0)}</p>
                      <p className="text-xs text-muted-foreground">Sisa {formatRupiah(remaining)}</p>
                    </div>
                  </div>

                  {daysLeft !== null && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {daysLeft > 0 ? `${daysLeft} hari lagi` : daysLeft === 0 ? "Hari ini!" : "Sudah lewat"}
                      <span className="text-muted-foreground/60">
                        ({format(new Date(goal.target_date), "d MMM yyyy", { locale: localeId })})
                      </span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {!isComplete && (
                      <Button
                        onClick={() => { setShowAddMoney(goal); setAddAmount(""); }}
                        size="sm"
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-xl h-9 text-xs"
                      >
                        <PiggyBank className="w-3.5 h-3.5 mr-1" /> Tambah Uang
                      </Button>
                    )}
                    <Button
                      onClick={() => handleDelete(goal.id)}
                      size="sm"
                      variant="outline"
                      className="rounded-xl h-9 text-xs px-3"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create Goal Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buat Target Nabung</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>Nama Target</Label>
              <Input
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="Contoh: Nabung HP Baru"
                className="mt-1.5 h-11"
              />
            </div>
            <div>
              <Label>Target Jumlah</Label>
              <div className="relative mt-1.5">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">Rp</span>
                <Input
                  value={formData.target_amount ? parseInt(formData.target_amount.replace(/\D/g, "")).toLocaleString("id-ID") : ""}
                  onChange={e => setFormData({ ...formData, target_amount: e.target.value.replace(/\D/g, "") })}
                  className="pl-10 h-11"
                  placeholder="0"
                />
              </div>
            </div>
            <div>
              <Label>Target Tanggal <span className="text-muted-foreground">(opsional)</span></Label>
              <Input
                type="date"
                value={formData.target_date}
                onChange={e => setFormData({ ...formData, target_date: e.target.value })}
                className="mt-1.5 h-11"
              />
            </div>
            <div>
              <Label>Icon</Label>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {GOAL_EMOJIS.map(e => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: e })}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                      formData.icon === e ? "bg-emerald-500/20 ring-2 ring-emerald-500" : "bg-muted hover:bg-muted/80"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Warna</Label>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {GOAL_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: c })}
                    className={`w-8 h-8 rounded-full bg-gradient-to-r ${colorClasses[c]} transition-all ${
                      formData.color === c ? "ring-2 ring-offset-2 ring-foreground scale-110" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button onClick={handleCreate} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl w-full" disabled={!formData.title || !formData.target_amount}>
              Buat Target
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Money Dialog */}
      <Dialog open={!!showAddMoney} onOpenChange={() => setShowAddMoney(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Tambah Uang ke "{showAddMoney?.title}"</DialogTitle>
          </DialogHeader>
          <div className="mt-2">
            <Label>Jumlah</Label>
            <div className="relative mt-1.5">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">Rp</span>
              <Input
                value={addAmount ? parseInt(addAmount.replace(/\D/g, "")).toLocaleString("id-ID") : ""}
                onChange={e => setAddAmount(e.target.value.replace(/\D/g, ""))}
                className="pl-10 h-11"
                placeholder="0"
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button onClick={handleAddMoney} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl w-full" disabled={!addAmount}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}