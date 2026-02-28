import React from "react";
import { getCategoryInfo, getPaymentMethodInfo, formatRupiah } from "@/components/shared/constants";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export default function TransactionItem({ transaction, onClick }) {
  const cat = getCategoryInfo(transaction.category);
  const isExpense = transaction.type === "expense";

  return (
    <button
      onClick={() => onClick?.(transaction)}
      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted/60 transition-all duration-200 text-left group"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
        isExpense ? "bg-red-500/10" : "bg-emerald-500/10"
      }`}>
        {cat.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{cat.label}</p>
        <p className="text-xs text-muted-foreground truncate">
          {transaction.note || format(new Date(transaction.date), "d MMM yyyy", { locale: id })}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className={`text-sm font-semibold ${isExpense ? "text-red-500" : "text-emerald-500"}`}>
          {isExpense ? "-" : "+"}{formatRupiah(transaction.amount)}
        </p>
        <p className="text-[10px] text-muted-foreground">
          {getPaymentMethodInfo(transaction.payment_method).label}
        </p>
      </div>
    </button>
  );
}