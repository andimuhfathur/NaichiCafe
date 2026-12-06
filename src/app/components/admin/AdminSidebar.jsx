"use client";

const NAV_ITEMS = [
    { id: "overview", label: "Dashboard", icon: "▦", group: "Operasional" },
    { id: "ai", label: "AI Operasional", icon: "✧", group: "Operasional" },
    { id: "staff", label: "Manajemen Staf", icon: "♙", group: "Operasional" },
    { id: "cash-advances", label: "Manajemen Kasbon", icon: "▤", group: "Operasional" },

    { id: "areas", label: "Area Kafe", icon: "⌂", group: "Konfigurasi" },
    { id: "tables", label: "Meja", icon: "▤", group: "Konfigurasi" },
    { id: "combinations", label: "Kombinasi Meja", icon: "▧", group: "Konfigurasi" },

    { id: "settings", label: "Pengaturan Kafe", icon: "⚙", group: "Sistem" },
];

export default function AdminSidebar({ active, onNavigate, onClose }) {
    const groups = [...new Set(NAV_ITEMS.map((item) => item.group))];

    return (
        <aside className="na-sidebar">
            <div>
                <div className="na-brand">
                    <div className="na-brand-mark">N</div>
                    <div>
                        <strong>Naichi</strong>
                        <span>CAFE OPERATIONS</span>
                    </div>
                </div>

                <div className="na-nav-wrap">
                    {groups.map((group) => (
                        <div className="na-nav-group" key={group}>
                            <p className="na-nav-label">{group}</p>

                            {NAV_ITEMS
                                .filter((item) => item.group === group)
                                .map((item) => (
                                    <button
                                        type="button"
                                        key={item.id}
                                        className={`na-nav-item ${active === item.id ? "is-active" : ""
                                            }`}
                                        onClick={() => {
                                            onNavigate(item.id);
                                            onClose?.();
                                        }}
                                    >
                                        <span className="na-nav-icon">
                                            {item.icon}
                                        </span>
                                        <span>{item.label}</span>
                                    </button>
                                ))}
                        </div>
                    ))}
                </div>
            </div>

            <div className="na-sidebar-bottom">
                <div className="na-terminal">
                    <span className="na-terminal-dot" />
                    <div>
                        <strong>Admin Console</strong>
                        <small>Naichi Management</small>
                    </div>
                    <span className="na-version">v1.0</span>
                </div>
            </div>
        </aside>
    );
}