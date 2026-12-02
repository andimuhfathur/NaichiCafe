"use client";

import { useEffect, useState } from "react";

export default function AdminHeader({ user, onMenuClick, onLogout }) {
    const [clock, setClock] = useState("");

    useEffect(() => {
        const update = () => setClock(new Intl.DateTimeFormat("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            timeZone: "Asia/Makassar",
        }).format(new Date()));
        update();
        const timer = setInterval(update, 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <header className="na-header">
            <button className="na-mobile-menu" type="button" onClick={onMenuClick} aria-label="Buka menu">
                ☰
            </button>
            <div className="na-header-status">
                <span className="na-live-dot" />
                <span>Sistem Admin</span>
                <span className="na-status-divider">•</span>
                <span className="na-muted">Panel pengelolaan</span>
            </div>
            <div className="na-header-right">
                <div className="na-clock"><span>◷</span>{clock} WITA</div>
                <div className="na-user">
                    <div className="na-avatar">{(user?.name || user?.nama || "A").slice(0, 1).toUpperCase()}</div>
                    <div className="na-user-copy">
                        <strong>{user?.name || user?.nama || "Administrator"}</strong>
                        <small>{user?.role || "Admin"}</small>
                    </div>
                    <button className="na-logout" onClick={onLogout} type="button" title="Keluar">↪</button>
                </div>
            </div>
        </header>
    );
}
