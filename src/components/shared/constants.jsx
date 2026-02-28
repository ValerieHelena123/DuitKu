export const EXPENSE_CATEGORIES = [
  { value: "kos_kontrakan", label: "Kos/Kontrakan", icon: "🏠" },
  { value: "makan_minum", label: "Makan & Minum", icon: "🍜" },
  { value: "transportasi", label: "Transportasi", icon: "🛵" },
  { value: "pulsa_data", label: "Pulsa & Data", icon: "📱" },
  { value: "listrik_air", label: "Listrik & Air", icon: "💡" },
  { value: "belanja", label: "Belanja", icon: "🛒" },
  { value: "hiburan", label: "Hiburan", icon: "🎬" },
  { value: "kesehatan", label: "Kesehatan", icon: "💊" },
  { value: "pendidikan", label: "Pendidikan", icon: "📚" },
  { value: "cicilan", label: "Cicilan", icon: "💳" },
  { value: "lainnya_expense", label: "Lainnya", icon: "📦" },
];

export const INCOME_CATEGORIES = [
  { value: "gaji", label: "Gaji", icon: "💰" },
  { value: "freelance", label: "Freelance", icon: "💻" },
  { value: "bisnis", label: "Bisnis", icon: "🏪" },
  { value: "bonus", label: "Bonus", icon: "🎁" },
  { value: "hadiah", label: "Hadiah", icon: "🎉" },
  { value: "investasi", label: "Investasi", icon: "📈" },
  { value: "lainnya_income", label: "Lainnya", icon: "📦" },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash", icon: "💵" },
  { value: "transfer", label: "Transfer Bank", icon: "🏦" },
  { value: "gopay", label: "GoPay", icon: "💚" },
  { value: "ovo", label: "OVO", icon: "💜" },
  { value: "dana", label: "DANA", icon: "💙" },
  { value: "shopeepay", label: "ShopeePay", icon: "🧡" },
  { value: "kartu_kredit", label: "Kartu Kredit", icon: "💳" },
  { value: "kartu_debit", label: "Kartu Debit", icon: "💳" },
  { value: "lainnya", label: "Lainnya", icon: "📦" },
];

export function formatRupiah(amount) {
  if (!amount && amount !== 0) return "Rp 0";
  return "Rp " + Math.abs(amount).toLocaleString("id-ID");
}

export function getCategoryInfo(value) {
  return ALL_CATEGORIES.find(c => c.value === value) || { value, label: value, icon: "📦" };
}

export function getPaymentMethodInfo(value) {
  return PAYMENT_METHODS.find(p => p.value === value) || { value, label: value, icon: "📦" };
}

export const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];