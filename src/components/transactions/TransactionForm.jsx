import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS, formatRupiah } from "@/components/shared/constants";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

export default function TransactionForm({ open, onOpenChange, onSuccess, editData }) {
  const [type, setType] = useState(editData?.type || "expense");
  const [amount, setAmount] = useState(editData?.amount?.toString() || "");
  const [category, setCategory] = useState(editData?.category || "");
  const [date, setDate] = useState(editData?.date || new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState(editData?.note || "");
  const [paymentMethod, setPaymentMethod] = useState(editData?.payment_method || "cash");
  const [saving, setSaving] = useState(false);

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleAmountChange = (e) => {
    const val = e.target.value.replace(/\D/g, "");
    setAmount(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !category || !date) return;
    setSaving(true);
    const data = {
      type,
      amount: parseInt(amount),
      category,
      date,
      note,
      payment_method: paymentMethod,
    };
    if (editData?.id) {
      await base44.entities.Transaction.update(editData.id, data);
    } else {
      await base44.entities.Transaction.create(data);
    }
    setSaving(false);
    onSuccess?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg">
            {editData ? "Edit Transaksi" : "Tambah Transaksi"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          {/* Type Toggle */}
          <div className="flex rounded-xl bg-muted p-1 gap-1">
            <button
              type="button"
              onClick={() => { setType("expense"); setCategory(""); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                type === "expense"
                  ? "bg-red-500 text-white shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => { setType("income"); setCategory(""); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                type === "income"
                  ? "bg-emerald-500 text-white shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pemasukan
            </button>
          </div>

          {/* Amount */}
          <div>
            <Label className="text-sm font-medium">Jumlah</Label>
            <div className="relative mt-1.5">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">Rp</span>
              <Input
                value={amount ? parseInt(amount).toLocaleString("id-ID") : ""}
                onChange={handleAmountChange}
                placeholder="0"
                className="pl-10 text-lg font-semibold h-12"
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <Label className="text-sm font-medium">Kategori</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger className="mt-1.5 h-11">
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(c => (
                  <SelectItem key={c.value} value={c.value}>
                    <span className="flex items-center gap-2">
                      <span>{c.icon}</span>
                      <span>{c.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div>
            <Label className="text-sm font-medium">Tanggal</Label>
            <Input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="mt-1.5 h-11"
              required
            />
          </div>

          {/* Payment Method */}
          <div>
            <Label className="text-sm font-medium">Metode Pembayaran</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger className="mt-1.5 h-11">
                <SelectValue placeholder="Pilih metode" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map(p => (
                  <SelectItem key={p.value} value={p.value}>
                    <span className="flex items-center gap-2">
                      <span>{p.icon}</span>
                      <span>{p.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Note */}
          <div>
            <Label className="text-sm font-medium">Catatan <span className="text-muted-foreground">(opsional)</span></Label>
            <Textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Contoh: Beli nasi padang..."
              className="mt-1.5 resize-none"
              rows={2}
            />
          </div>

          <Button
            type="submit"
            disabled={saving || !amount || !category}
            className={`w-full h-12 text-base font-semibold rounded-xl ${
              type === "expense" ? "bg-red-500 hover:bg-red-600" : "bg-emerald-500 hover:bg-emerald-600"
            }`}
          >
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {editData ? "Simpan Perubahan" : "Simpan Transaksi"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}