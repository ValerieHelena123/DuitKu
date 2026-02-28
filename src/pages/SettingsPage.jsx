import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { formatRupiah } from "@/components/shared/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/components/shared/ThemeProvider";
import { Moon, Sun, Download, User, LogOut, Shield } from "lucide-react";
import { format } from "date-fns";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: transactions = [] } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => base44.entities.Transaction.list("-date", 5000),
  });

  const exportCSV = () => {
    setExporting(true);
    const headers = ["Tanggal", "Tipe", "Kategori", "Jumlah", "Metode Pembayaran", "Catatan"];
    const rows = transactions.map(t => [
      t.date || "",
      t.type === "income" ? "Pemasukan" : "Pengeluaran",
      t.category || "",
      t.amount || 0,
      t.payment_method || "",
      (t.note || "").replace(/,/g, ";"),
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `duitku_transaksi_${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="text-2xl font-bold text-foreground">Pengaturan</h1>

      {/* Profile Card */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-500" />
            Profil
          </CardTitle>
        </CardHeader>
        <CardContent>
          {user ? (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                <span className="text-2xl font-bold text-emerald-600">
                  {user.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
                </span>
              </div>
              <div>
                <p className="font-semibold text-foreground">{user.full_name || "User"}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Memuat...</p>
          )}
        </CardContent>
      </Card>

      {/* Theme */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            {theme === "light" ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-blue-500" />}
            Tampilan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <button
              onClick={() => setTheme("light")}
              className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                theme === "light" ? "border-emerald-500 bg-emerald-500/5" : "border-border hover:border-muted-foreground/30"
              }`}
            >
              <Sun className="w-5 h-5" />
              <span className="text-sm font-medium">Terang</span>
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                theme === "dark" ? "border-emerald-500 bg-emerald-500/5" : "border-border hover:border-muted-foreground/30"
              }`}
            >
              <Moon className="w-5 h-5" />
              <span className="text-sm font-medium">Gelap</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Export */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Download className="w-4 h-4 text-blue-500" />
            Export Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Download semua transaksimu dalam format CSV. Bisa dibuka di Excel atau Google Sheets.
          </p>
          <Button
            onClick={exportCSV}
            disabled={exporting || transactions.length === 0}
            variant="outline"
            className="rounded-xl"
          >
            <Download className="w-4 h-4 mr-2" />
            {exporting ? "Mengexport..." : `Export ${transactions.length} Transaksi`}
          </Button>
        </CardContent>
      </Card>

      {/* Privacy */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            Privasi & Keamanan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Semua data keuanganmu bersifat privat dan hanya bisa diakses oleh akunmu sendiri. 
            Data disimpan dengan aman di server terenkripsi.
          </p>
        </CardContent>
      </Card>

      {/* Logout */}
      <Button
        onClick={() => base44.auth.logout()}
        variant="outline"
        className="w-full rounded-xl h-12 text-red-500 border-red-500/20 hover:bg-red-500/10 hover:text-red-600"
      >
        <LogOut className="w-4 h-4 mr-2" />
        Keluar dari Akun
      </Button>
    </div>
  );
}