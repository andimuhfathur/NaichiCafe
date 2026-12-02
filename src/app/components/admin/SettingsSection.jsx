"use client";

import { useEffect, useState } from "react";
import { adminService } from "../../services/adminService";

export default function SettingsSection() {
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let mounted = true;
        adminService.getCafeSettings()
            .then((data) => {
                if (!mounted) return;
                setSettings(data && typeof data === "object" ? data : {});
            })
            .catch((err) => mounted && setError(err.message || "Gagal memuat pengaturan."))
            .finally(() => mounted && setLoading(false));
        return () => { mounted = false; };
    }, []);

    function update(key, value) {
        setSettings((current) => ({ ...current, [key]: value }));
    }

    async function save(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setNotice("");
        try {
            await adminService.updateCafeSettings(settings);
            setNotice("Pengaturan berhasil disimpan.");
        } catch (err) {
            setError(err.message || "Gagal menyimpan pengaturan.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <div className="na-table-state"><span className="na-spinner" />Memuat pengaturan...</div>;

    const entries = Object.entries(settings).filter(([key]) => !["id", "created_at", "updated_at"].includes(key));

    return (
        <section className="na-section">
            <div className="na-page-heading"><div><span className="na-eyebrow">KONFIGURASI SISTEM</span><h1>Pengaturan Kafe</h1><p>Perbarui informasi konfigurasi yang disediakan oleh backend.</p></div></div>
            {(error || notice) && <div className={`na-alert ${error ? "is-error" : "is-success"}`}>{error || notice}</div>}
            <form className="na-panel na-settings-panel" onSubmit={save}>
                <div className="na-panel-heading"><div><h2>Konfigurasi Naichi</h2><p>{entries.length} properti ditemukan dari API</p></div></div>
                {entries.length === 0 ? (
                    <div className="na-table-state">API mengembalikan objek pengaturan kosong.</div>
                ) : (
                    <div className="na-settings-grid">
                        {entries.map(([key, value]) => (
                            <label className="na-field" key={key}>
                                <span>{key.replaceAll("_", " ")}</span>
                                {typeof value === "boolean" ? (
                                    <span className="na-checkbox-line"><input type="checkbox" checked={value} onChange={(e) => update(key, e.target.checked)} />{value ? "Aktif" : "Nonaktif"}</span>
                                ) : typeof value === "object" && value !== null ? (
                                    <textarea rows={4} value={JSON.stringify(value, null, 2)} onChange={(e) => {
                                        try { update(key, JSON.parse(e.target.value)); } catch { /* pertahankan nilai sampai JSON valid */ }
                                    }} />
                                ) : (
                                    <input value={value ?? ""} onChange={(e) => update(key, e.target.value)} />
                                )}
                            </label>
                        ))}
                    </div>
                )}
                <div className="na-settings-actions"><button className="na-button na-button-primary" type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan pengaturan"}</button></div>
            </form>
        </section>
    );
}
