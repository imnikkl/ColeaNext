"use client";

import { useTransition, useState } from "react";
import { updateOrderStatusAction } from "../actions";
import { ALLOWED_STATUSES } from "../constants";

export default function OrderStatusControl({ orderId, current }) {
  const [pending, startTransition] = useTransition();
  const [active, setActive] = useState(current);

  const setStatus = (status) => {
    if (status === active || pending) return;
    setActive(status);
    const fd = new FormData();
    fd.set("id", String(orderId));
    fd.set("status", status);
    startTransition(async () => {
      const res = await updateOrderStatusAction(fd);
      if (res?.error) {
        alert(res.error);
        setActive(current);
      }
    });
  };

  return (
    <div>
      <div className="admin-rule-deco">status</div>
      <div className="admin-status-timeline" style={{ marginTop: 14 }}>
        {ALLOWED_STATUSES.map((s) => {
          const isActive = s === active;
          const isCancel = s === "Anulată";
          return (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              disabled={pending}
              className={`admin-status-step ${isActive ? "is-active" : ""} ${isActive && isCancel ? "is-danger" : ""}`}
            >
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );
}
