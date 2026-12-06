"use client";

import { useCallback, useEffect, useState } from "react";
import { getAuthSession } from "../../services/authService";
import styles from "./aiOperations.module.css";

const API = (process.env.NEXT_PUBLIC_LARAVEL_API_URL || "").replace(/\/+$/, "");
const witaDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
const emptyFactor = (date) => ({
    operational_date: date,
    is_holiday: false,
    is_ramadhan: false,
    is_paceklik: false,
    hujan_intensity: 0,
    promo_aktif: false,
    capacity_max: 500,
});

async function req(path, options = {}) {
    const session = getAuthSession();
    if (!API) throw new Error("NEXT_PUBLIC_LARAVEL_API_URL belum dikonfigurasi.");
    if (!session?.token) throw new Error("Sesi login tidak ditemukan.");
    const response = await fetch(`${API}/api${path}`, {
        ...options,
        cache: "no-store",
        headers: {
            Accept: "application/json",
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            Authorization: `Bearer ${session.token}`,
            ...options.headers,
        },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
        const messages = result.errors ? Object.values(result.errors).flat().join(" ") : "";
        throw new Error(messages || result.message || result.detail || "Permintaan AI gagal.");
    }
    return result;
}

const listData = (result) => result?.data?.data || result?.data || [];
const universalUnit = (ingredient) => {
    const dimension = ingredient?.base_unit?.dimension;
    if (dimension === "mass" || dimension === "weight") return "kg";
    if (dimension === "volume") return "liter";
    if (dimension === "count") return "pcs";
    return "unit tidak didukung";
};

export default function AiOperationsPanel({ role = "kitchen" }) {
    const [forecasts, setForecasts] = useState([]);
    const [audits, setAudits] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [inventoryIngredients, setInventoryIngredients] = useState([]);
    const [date, setDate] = useState(witaDate);
    const [factor, setFactor] = useState(emptyFactor(witaDate()));
    const [baselineForm, setBaselineForm] = useState({ ingredient_id: "", jalur_default: "pasar_basah_subuh", harga_awal_rp: "", wajib_timbang_ulang: false });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");

    const loadFactor = useCallback(async (targetDate) => {
        if (role !== "admin") return;
        try {
            const result = await req(`/ai/operational-factors?from=${targetDate}&to=${targetDate}`);
            const rows = listData(result);
            setFactor(rows.length ? { ...emptyFactor(targetDate), ...rows[0] } : emptyFactor(targetDate));
        } catch (e) {
            setError(e.message);
        }
    }, [role]);

    const load = useCallback(async () => {
        setBusy(true);
        setError("");
        try {
            const jobs = [req("/ai/forecasts")];
            if (role === "admin") jobs.push(req("/ai/audits"), req("/ai/notifications?unread=1"), req("/ai/ingredients"));
            const results = await Promise.all(jobs);
            setForecasts(listData(results[0]));
            if (role === "admin") {
                setAudits(listData(results[1]));
                setNotifications(listData(results[2]));
                setInventoryIngredients(listData(results[3]));
            }
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }, [role]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { loadFactor(date); }, [date, loadFactor]);

    async function action(fn, successMessage) {
        setBusy(true);
        setError("");
        setInfo("");
        try {
            await fn();
            setInfo(successMessage);
            await load();
            if (role === "admin") await loadFactor(date);
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    const updateFactor = (key, value) => setFactor((previous) => ({ ...previous, [key]: value, operational_date: date }));
    const updateBaseline = (key, value) => setBaselineForm((previous) => ({ ...previous, [key]: value }));
    const submitAuditFeedback = (auditId, label) => action(
        () => req(`/ai/audits/${auditId}/feedback`, { method: "POST", body: JSON.stringify({ label }) }),
        `Feedback ${label} tersimpan.`
    );
    const submitBaseline = (mode) => {
        if (!baselineForm.ingredient_id || Number(baselineForm.harga_awal_rp) <= 0) {
            setError("Pilih bahan dan masukkan harga baseline lebih besar dari nol.");
            return;
        }
        const ingredientId = Number(baselineForm.ingredient_id);
        const request = mode === "register"
            ? req(`/ai/ingredients/${ingredientId}/baseline`, { method: "POST", body: JSON.stringify({ jalur_default: baselineForm.jalur_default, harga_awal_rp: Number(baselineForm.harga_awal_rp), wajib_timbang_ulang: baselineForm.wajib_timbang_ulang }) })
            : req(`/ai/ingredients/${ingredientId}/baseline`, { method: "PUT", body: JSON.stringify({ harga_disetujui_rp: Number(baselineForm.harga_awal_rp) }) });
        action(() => request, mode === "register" ? "Bahan didaftarkan ke baseline AI." : "Baseline harga AI diperbarui.");
    };

    return <section className={styles.panel}>
        <header>
            <div><small>NAICHI INTELLIGENCE</small><h2>AI Operasional</h2><p>Prediksi kebutuhan, rekomendasi pengadaan, dan audit pembelian.</p></div>
            <button type="button" onClick={load} disabled={busy}>Muat ulang</button>
        </header>
        {error && <p className={styles.error}>{error}</p>}
        {info && <p className={styles.info}>{info}</p>}

        {role === "admin" && <>
            <h3>Pengaturan faktor operasional</h3>
            <div className={styles.generate}>
                <label>Tanggal operasional<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
                <label>Kapasitas maksimal<input type="number" min="50" max="2000" value={factor.capacity_max} onChange={(event) => updateFactor("capacity_max", Number(event.target.value))} /></label>
                <label>Intensitas hujan<select value={factor.hujan_intensity} onChange={(event) => updateFactor("hujan_intensity", Number(event.target.value))}><option value={0}>Cerah</option><option value={1}>Gerimis</option><option value={2}>Hujan deras</option></select></label>
                <label className={styles.check}><input type="checkbox" checked={!!factor.is_holiday} onChange={(event) => updateFactor("is_holiday", event.target.checked)} /> Hari libur</label>
                <label className={styles.check}><input type="checkbox" checked={!!factor.is_ramadhan} onChange={(event) => updateFactor("is_ramadhan", event.target.checked)} /> Ramadhan</label>
                <label className={styles.check}><input type="checkbox" checked={!!factor.is_paceklik} onChange={(event) => updateFactor("is_paceklik", event.target.checked)} /> Musim paceklik</label>
                <label className={styles.check}><input type="checkbox" checked={!!factor.promo_aktif} onChange={(event) => updateFactor("promo_aktif", event.target.checked)} /> Promo aktif</label>
                <button type="button" disabled={busy || !date || Number(factor.capacity_max) < 50 || Number(factor.capacity_max) > 2000} onClick={() => action(() => req("/ai/operational-factors", { method: "PUT", body: JSON.stringify({ ...factor, operational_date: date }) }), "Faktor operasional berhasil disimpan.")}>Simpan faktor</button>
            </div>
            <h3>Baseline harga bahan untuk AI Procurement</h3>
            <div className={styles.generate}>
                <label>Bahan master
                    <select value={baselineForm.ingredient_id} onChange={(event) => updateBaseline("ingredient_id", event.target.value)}>
                        <option value="">Pilih bahan...</option>
                        {inventoryIngredients.filter((ingredient) => ingredient.is_active).map((ingredient) => <option key={ingredient.id} value={ingredient.id}>{ingredient.ingredient_code} · {ingredient.name} (Rp/{universalUnit(ingredient)})</option>)}
                    </select>
                </label>
                <label>Jalur default
                    <select value={baselineForm.jalur_default} onChange={(event) => updateBaseline("jalur_default", event.target.value)}>
                        <option value="pasar_basah_subuh">Pasar basah subuh</option>
                        <option value="toko_grosir_kering">Toko grosir kering</option>
                        <option value="pemasok_rutin">Pemasok rutin</option>
                        <option value="online">Online</option>
                    </select>
                </label>
                <label>Harga baseline (Rp per satuan universal)<input type="number" min="0.01" value={baselineForm.harga_awal_rp} onChange={(event) => updateBaseline("harga_awal_rp", event.target.value)} /></label>
                <label className={styles.check}><input type="checkbox" checked={baselineForm.wajib_timbang_ulang} onChange={(event) => updateBaseline("wajib_timbang_ulang", event.target.checked)} /> Wajib timbang ulang</label>
                <button type="button" disabled={busy} onClick={() => submitBaseline("register")}>Daftarkan baseline baru</button>
                <button type="button" disabled={busy} onClick={() => submitBaseline("update")}>Perbarui harga yang disetujui</button>
            </div>
            <p>Harga harus menggunakan satuan universal bahan: kg, liter, atau pcs. Registrasi hanya untuk bahan yang sudah ada di master Inventory.</p>
            <h3>Jalankan prediksi kebutuhan</h3>
            <div className={styles.generate}>
                <label>Tanggal target<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
                <button type="button" disabled={busy || !date} onClick={() => action(() => req("/ai/forecasts", { method: "POST", body: JSON.stringify({ target_date: date }) }), "Prediksi berhasil dibuat.")}>Buat prediksi</button>
            </div>
        </>}

        <h3>Prediksi produksi</h3>
        <div className={styles.grid}>
            {forecasts.map((forecast) => <article key={forecast.id}><b>{forecast.target_date || forecast.prediction_code || `Prediksi #${forecast.id}`}</b><span>Status: {forecast.status || "-"}</span><span>{forecast.recommended_total_portions ?? forecast.predicted_total_portions ?? "-"} porsi rekomendasi</span></article>)}
            {!forecasts.length && <p>Belum ada prediksi tersedia.</p>}
        </div>

        {role === "admin" && <>
            <h3>Audit pengadaan AI</h3>
            <div className={styles.rows}>{audits.map((audit) => <article key={audit.id}>
                <b>{audit.purchase?.purchase_code || `Audit #${audit.id}`} · {audit.purchase_item?.ingredient?.name || "Bahan"} · {audit.audit_stage}</b>
                <span>{audit.status_peringatan || audit.status} / {audit.risk_level || "-"} / {audit.recommendation || "-"}</span>
                <small>{audit.model_output?.alasan_ringkas || audit.error_message || "Belum ada penjelasan model."}</small>
                {audit.status === "completed" && <div className={styles.feedbackActions}><button type="button" disabled={busy} onClick={() => submitAuditFeedback(audit.id, "WAJAR")}>Tandai wajar</button><button type="button" disabled={busy} onClick={() => submitAuditFeedback(audit.id, "JANGGAL")}>Tandai janggal</button></div>}
            </article>)}{!audits.length && <p>Belum ada data audit.</p>}</div>
            <h3>Notifikasi belum dibaca</h3>
            <div className={styles.rows}>{notifications.map((notification) => <article key={notification.id}><b>{notification.title}</b><span>{notification.message}</span><button type="button" onClick={() => action(() => req(`/ai/notifications/${notification.id}/read`, { method: "PATCH" }), "Notifikasi ditandai dibaca.")}>Tandai dibaca</button></article>)}{!notifications.length && <p>Tidak ada notifikasi baru.</p>}</div>
        </>}
    </section>;
}
