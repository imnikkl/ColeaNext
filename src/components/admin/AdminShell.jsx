"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AdminShell({ children, username }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-shell" data-sidebar-open={open ? "true" : "false"}>
      <Sidebar username={username} />
      <div className="admin-main">
        <Topbar onBurger={() => setOpen((v) => !v)} />
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
