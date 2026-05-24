"use client";

import { useActionState, useEffect, useState } from "react";
import { updateOrderNotesAction } from "../actions";

export default function OrderNotesForm({ orderId, initial }) {
  const [state, formAction, pending] = useActionState(updateOrderNotesAction, {});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (state?.ok) {
      setSaved(true);
      const t = setTimeout(() => setSaved(false), 1800);
      return () => clearTimeout(t);
    }
  }, [state?.savedAt]);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={orderId} />
      <textarea
        name="notes"
        defaultValue={initial}
        rows={4}
        className="admin-textarea"
        placeholder="Note vizibile doar în panou (ex. instrucțiuni de livrare)."
      />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
        <span style={{ fontSize: 12, color: saved ? "var(--a-success)" : "var(--a-ink-muted)" }}>
          {saved ? "✓ Notele au fost salvate" : state?.error || "Notele nu sunt vizibile clientului."}
        </span>
        <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm" disabled={pending}>
          {pending ? "Se salvează…" : "Salvează notele"}
        </button>
      </div>
    </form>
  );
}
