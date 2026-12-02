"use client";

const shortcuts = [
    ["Manajemen Staf", "Kelola akun admin, kasir, dan kru.", "staff", "♙"],
    ["Area Kafe", "Atur pembagian area operasional.", "areas", "⌂"],
    ["Meja Pelanggan", "Kelola kapasitas dan identitas meja.", "tables", "▤"],
    ["Kombinasi Meja", "Atur meja yang dapat digabung.", "combinations", "▧"],
    ["Pengaturan Kafe", "Perbarui informasi dan konfigurasi kafe.", "settings", "⚙"],
];

export default function AdminOverview({ user, onNavigate }) {
    return (
        <section className="na-section">
            <div className="na-welcome">
                <div>
                    <span className="na-eyebrow">PUSAT KENDALI OPERASIONAL</span>
                    <h1>Selamat datang, {user?.name || user?.nama || "Administrator"}</h1>
                    <p>Kelola konfigurasi dan data operasional Naichi Cafe dari satu tempat.</p>
                </div>
                <div className="na-welcome-mark">N<span>●</span></div>
            </div>

            <div className="na-overview-note">
                <div className="na-note-icon">i</div>
                <div><strong>Dashboard tahap awal</strong><p>Ringkasan omzet, transaksi, dan aktivitas belum ditampilkan karena endpoint statistik belum tersedia pada API Laravel yang diberikan.</p></div>
            </div>

            <div className="na-section-title"><div><span className="na-eyebrow">WORKSPACE</span><h2>Akses Pengelolaan</h2></div></div>
            <div className="na-shortcut-grid">
                {shortcuts.map(([title, description, key, icon]) => (
                    <button type="button" className="na-shortcut-card" key={key} onClick={() => onNavigate(key)}>
                        <span className="na-shortcut-icon">{icon}</span>
                        <span className="na-shortcut-arrow">↗</span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                    </button>
                ))}
            </div>
            <div className="na-overview-bottom">
                <div><span className="na-live-dot" /><strong>Panel admin siap digunakan</strong><p>Data akan dimuat langsung dari backend Laravel saat halaman pengelolaan dibuka.</p></div>
                <span className="na-role-chip">ROLE: ADMIN</span>
            </div>
        </section>
    );
}
