"use client";

import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminLayout({ children, active, onNavigate, user, onLogout }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="na-shell">
            {mobileOpen && <button className="na-sidebar-scrim" onClick={() => setMobileOpen(false)} aria-label="Tutup menu" />}
            <div className={mobileOpen ? "na-sidebar-host is-open" : "na-sidebar-host"}>
                <AdminSidebar active={active} onNavigate={onNavigate} onClose={() => setMobileOpen(false)} />
            </div>
            <div className="na-main">
                <AdminHeader user={user} onMenuClick={() => setMobileOpen(true)} onLogout={onLogout} />
                <main className="na-content">{children}</main>
                <footer className="na-footer">Naichi Cafe Management <span>•</span> Admin Workspace</footer>
            </div>
        </div>
    );
}
