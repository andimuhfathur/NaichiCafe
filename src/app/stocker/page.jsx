"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AuthGuard from "../components/auth/authGuard";
import { getAuthSession, clearAuthSession } from "../services/authService";
import { stockerService as api } from "../services/stockerService";
import styles from "./stocker.module.css";

const tabs = [
    ["dashboard", "Ringkasan"], ["ingredients", "Bahan & Satuan"], ["suppliers", "Pemasok"],
    ["locations", "Lokasi Belanja"], ["purchases", "Pembelian"], ["receipts", "Penerimaan"],
    ["stocks", "Stok"], ["movements", "Mutasi"], ["adjustments", "Penyesuaian"],
    ["shortages", "Kekurangan"], ["ai", "AI Operasional"],
];
const arr = (r) => r?.data?.data || r?.data || [];
const rupiah = (n) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(n) || 0);
const emptyPurchaseItem = () => ({ ingredient_id: "", quantity: "", purchase_unit_name: "", base_quantity_per_unit: "1", unit_price: "" });

function StockerContent() {
    const [active, setActive] = useState("dashboard");
    const [user, setUser] = useState(null);
    const [data, setData] = useState({ units: [], ingredients: [], stocks: [], movements: [], shortages: [], suppliers: [], locations: [], purchases: [], forecasts: [], audits: [], notifications: [] });
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [form, setForm] = useState({});
    const [purchaseItems, setPurchaseItems] = useState([emptyPurchaseItem()]);
    const [receiptItems, setReceiptItems] = useState([]);
    const [selectedPurchase, setSelectedPurchase] = useState("");
    const [purchaseDetail, setPurchaseDetail] = useState(null);
    const [receiptHistory, setReceiptHistory] = useState([]);
    const [selectedForecast, setSelectedForecast] = useState(null);
    const [gps, setGps] = useState(null);
    const [gpsState, setGpsState] = useState("idle");

    const load = useCallback(async (showBusy = true) => {
        if (showBusy) setBusy(true);
        setError("");
        try {
            const keys = ["units", "ingredients", "stocks", "movements", "shortages", "suppliers", "locations", "purchases", "forecasts", "audits", "notifications"];
            const calls = [api.units, api.ingredients, api.stocks, api.movements, api.shortages, api.suppliers, api.locations, api.purchases, api.aiForecasts, api.aiAudits, api.aiNotifications];
            const results = await Promise.allSettled(calls.map((fn) => fn()));
            const next = {};
            results.forEach((result, index) => { next[keys[index]] = result.status === "fulfilled" ? arr(result.value) : []; });
            setData((previous) => ({ ...previous, ...next }));
            const failed = results.find((result) => result.status === "rejected");
            if (failed) setError(failed.reason?.message || "Sebagian data gagal dimuat.");
        } catch (e) {
            setError(e.message);
        } finally {
            if (showBusy) setBusy(false);
        }
    }, []);

    useEffect(() => {
        setUser(getAuthSession()?.user || null);
        load();
    }, [load]);

    const captureGps = () => {
        if (!navigator.geolocation) {
            setGpsState("error");
            setError("Browser tidak mendukung GPS.");
            return;
        }
        setGpsState("loading");
        setError("");
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setGps({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy_meters: position.coords.accuracy,
                    recorded_at: new Date().toISOString(),
                    metadata: { source: "browser_geolocation" },
                });
                setGpsState("success");
            },
            (geoError) => {
                setGpsState("error");
                setError(geoError.message || "GPS tidak dapat diakses.");
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    };

    const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));
    const updatePurchaseItem = (index, key, value) => setPurchaseItems((previous) => previous.map((item, i) => i === index ? { ...item, [key]: value } : item));
    const updateReceiptItem = (index, value) => setReceiptItems((previous) => previous.map((item, i) => i === index ? { ...item, received_quantity: value } : item));

    const run = async (fn, success) => {
        setBusy(true);
        setError("");
        setMessage("");
        try {
            await fn();
            setMessage(success);
            setForm({});
            await load(false);
            return true;
        } catch (e) {
            setError(e.message || "Operasi gagal.");
            return false;
        } finally {
            setBusy(false);
        }
    };

    const stats = useMemo(() => ({
        ingredients: data.ingredients.length,
        purchases: data.purchases.length,
        shortages: data.shortages.length,
        alerts: data.notifications.length,
    }), [data]);

    const createPurchase = async () => {
        const channel = form.purchase_channel || "pasar_basah_subuh";
        const locationId = form.purchase_location_id ? Number(form.purchase_location_id) : null;
        if (channel !== "online" && !locationId) {
            setError("Jalur pembelian ini wajib menggunakan lokasi belanja terdaftar.");
            return;
        }
        if (locationId && !gps) {
            setError("Ambil GPS ketika tiba di lokasi pembelian terlebih dahulu.");
            return;
        }
        const enteredRows = purchaseItems.filter((item) => [item.ingredient_id, item.quantity, item.purchase_unit_name, item.unit_price].some((value) => String(value ?? "").trim() !== ""));
        const incompleteRow = enteredRows.some((item) => !item.ingredient_id || item.quantity === "" || !item.purchase_unit_name || item.unit_price === "");
        const items = enteredRows.map((item) => ({
            ingredient_id: Number(item.ingredient_id),
            quantity: Number(item.quantity),
            purchase_unit_name: item.purchase_unit_name,
            base_quantity_per_unit: Number(item.base_quantity_per_unit || 1),
            unit_price: Number(item.unit_price),
        }));
        if (!items.length || incompleteRow || items.some((item) => !Number.isFinite(item.quantity) || item.quantity <= 0 || !Number.isFinite(item.base_quantity_per_unit) || item.base_quantity_per_unit <= 0 || !Number.isFinite(item.unit_price) || item.unit_price < 0)) {
            setError("Lengkapi bahan, jumlah, satuan pembelian, konversi, dan harga pada setiap baris.");
            return;
        }
        const ok = await run(() => api.createPurchase({
            supplier_id: form.supplier_id ? Number(form.supplier_id) : null,
            purchase_location_id: locationId,
            purchase_channel: channel,
            merchant_code: form.merchant_code || null,
            purchased_at: new Date().toISOString(),
            notes: form.notes || null,
            ...(locationId ? { gps } : {}),
            items,
        }), "Pembelian berhasil dibuat. Audit AI akan tersimpan pada histori pembelian.");
        if (ok) {
            setPurchaseItems([emptyPurchaseItem()]);
            setGps(null);
            setGpsState("idle");
        }
    };

    const loadPurchaseDetail = async () => {
        if (!selectedPurchase) return;
        setBusy(true);
        setError("");
        try {
            const [purchaseResponse, receiptResponse] = await Promise.all([api.purchase(selectedPurchase), api.receipts(selectedPurchase)]);
            const detail = arr(purchaseResponse);
            setPurchaseDetail(detail);
            setReceiptHistory(arr(receiptResponse));
            setReceiptItems((detail.items || []).filter((item) => Number(item.remaining_quantity) > 0).map((item) => ({
                purchase_item_id: String(item.id),
                ingredient_name: item.ingredient_name || item.ingredient || `Item ${item.id}`,
                remaining_quantity: Number(item.remaining_quantity),
                received_quantity: "",
            })));
        } catch (e) {
            setError(e.message || "Detail pembelian gagal dimuat.");
        } finally {
            setBusy(false);
        }
    };

    const createReceipt = async () => {
        if (!selectedPurchase || !gps) {
            setError("Pilih pembelian dan ambil GPS saat penerimaan barang.");
            return;
        }
        const items = receiptItems.filter((item) => item.received_quantity !== "" && Number(item.received_quantity) > 0).map((item) => ({
            purchase_item_id: Number(item.purchase_item_id),
            received_quantity: Number(item.received_quantity),
        }));
        if (!items.length) {
            setError("Masukkan jumlah diterima pada minimal satu item.");
            return;
        }
        const invalid = items.find((item) => {
            const source = receiptItems.find((row) => Number(row.purchase_item_id) === item.purchase_item_id);
            return item.received_quantity > Number(source?.remaining_quantity || 0);
        });
        if (invalid) {
            setError("Jumlah diterima tidak boleh melebihi sisa pesanan.");
            return;
        }
        const id = Number(selectedPurchase);
        const ok = await run(() => api.receive(id, { gps, notes: form.notes || null, items }, `naichi-gr-${id}-${Date.now()}`), "Penerimaan barang berhasil dicatat dan stok diperbarui.");
        if (ok) {
            setGps(null);
            setGpsState("idle");
            await loadPurchaseDetail();
        }
    };

    const openForecast = async (forecast) => {
        setBusy(true);
        setError("");
        try {
            const result = await api.aiPrediction(forecast.id);
            setSelectedForecast(arr(result));
        } catch (e) {
            setError(e.message || "Detail prediksi gagal dimuat.");
        } finally {
            setBusy(false);
        }
    };

    const useForecastForPurchase = () => {
        const recommendations = (selectedForecast?.ingredients || []).filter((item) => Number(item.recommended_purchase_quantity) > 0 && item.status !== "STOP_BUY_AKTIF");
        if (!recommendations.length) {
            setError("Tidak ada rekomendasi pembelian positif pada prediksi ini.");
            return;
        }
        setPurchaseItems(recommendations.map((item) => {
            const baseUnit = item.ingredient?.base_unit;
            const factor = Number(baseUnit?.conversion_factor || 1);
            const universalUnit = ["mass", "weight"].includes(baseUnit?.dimension)
                ? "kg"
                : baseUnit?.dimension === "volume" ? "liter" : "pcs";
            return {
                ingredient_id: String(item.ingredient_id),
                // AI quantity is stored in the ingredient's base unit. Convert it
                // back to kg/liter/pcs so the stocker enters the market price per
                // universal unit, while Laravel converts it back to base stock.
                quantity: String(Number(item.recommended_purchase_quantity) * factor),
                purchase_unit_name: universalUnit,
                base_quantity_per_unit: String(1 / factor),
                unit_price: "",
            };
        }));
        setForm((previous) => ({ ...previous, purchase_channel: previous.purchase_channel || "pasar_basah_subuh" }));
        setGps(null);
        setGpsState("idle");
        setActive("purchases");
        setMessage("Rekomendasi AI disalin ke draft pembelian. Periksa jumlah, pilih lokasi, dan isi harga aktual sebelum menyimpan.");
    };

    return <main className={styles.shell}>
        <aside className={styles.sidebar}>
            <div className={styles.brand}><b>N</b><span>NAICHI <small>STOCK CONTROL</small></span></div>
            <div className={styles.profile}><strong>{user?.name || "Stocker"}</strong><small>Stock & Procurement</small></div>
            <nav>{tabs.map(([key, label]) => <button key={key} className={active === key ? styles.active : ""} onClick={() => setActive(key)}>{label}</button>)}</nav>
            <button className={styles.logout} onClick={() => { clearAuthSession(); location.href = "/login"; }}>Keluar</button>
        </aside>
        <section className={styles.main}>
            <header className={styles.top}><div><small>NAICHI CAFE / OPERASIONAL</small><h1>{tabs.find((tab) => tab[0] === active)?.[1]}</h1></div><button onClick={() => load()} disabled={busy}>↻ Muat ulang</button></header>
            {message && <div className={styles.success}>{message}</div>}
            {error && <div className={styles.error}>{error}</div>}

            {active === "dashboard" && <>
                <div className={styles.cards}>{[["Bahan", stats.ingredients], ["Pembelian", stats.purchases], ["Kekurangan stok", stats.shortages], ["Notifikasi AI", stats.alerts]].map(([label, value]) => <article key={label}><small>{label}</small><strong>{value}</strong></article>)}</div>
                <h2>Aktivitas pembelian terbaru</h2>
                <Rows rows={data.purchases.slice(0, 6)} cols={["purchase_code", "status", "purchase_channel", "total_amount"]} moneyCols={["total_amount"]} />
            </>}

            {active === "ingredients" && <>
                <h2>Master bahan</h2>
                <div className={styles.form}>
                    <Field label="Kode bahan" value={form.ingredient_code} onChange={(value) => update("ingredient_code", value)} />
                    <Field label="Nama bahan" value={form.name} onChange={(value) => update("name", value)} />
                    <Field label="Kategori" value={form.category} onChange={(value) => update("category", value)} />
                    <Select label="Satuan dasar" value={form.base_unit_id} onChange={(value) => update("base_unit_id", value)} options={data.units.map((unit) => [unit.id, `${unit.name} (${unit.symbol})`])} />
                    <Field label="Stok minimum" type="number" value={form.minimum_stock} onChange={(value) => update("minimum_stock", value)} />
                    <button onClick={() => run(() => api.createIngredient({ ...form, base_unit_id: Number(form.base_unit_id), minimum_stock: Number(form.minimum_stock || 0) }), "Bahan ditambahkan.")}>Tambah bahan</button>
                </div>
                <Rows rows={data.ingredients} cols={["ingredient_code", "name", "category", "base_unit.name", "is_active"]} onToggle={(row) => run(() => api.updateIngredient(row.id, { is_active: !row.is_active }), "Status bahan diperbarui.")} />
                <h2>Daftar satuan</h2>
                <Rows rows={data.units} cols={["unit_code", "name", "symbol", "dimension", "conversion_factor", "is_active"]} onToggle={(row) => run(() => api.updateUnit(row.id, { is_active: !row.is_active }), "Status satuan diperbarui.")} />
                <h2>Tambah satuan</h2>
                <div className={styles.form}>{["unit_code", "name", "symbol", "dimension", "conversion_factor"].map((key) => <Field key={key} label={key} value={form[key]} onChange={(value) => update(key, value)} />)}<button onClick={() => run(() => api.createUnit({ ...form, conversion_factor: Number(form.conversion_factor) }), "Satuan ditambahkan.")}>Simpan satuan</button></div>
            </>}

            {active === "suppliers" && <>
                <h2>Daftar pemasok</h2>
                <div className={styles.form}>{["supplier_code", "name", "phone", "email", "address"].map((key) => <Field key={key} label={key} value={form[key]} onChange={(value) => update(key, value)} />)}
                    <Select label="Status pedagang" value={form.merchant_status || "normal"} onChange={(value) => update("merchant_status", value)} options={[["prioritas", "Prioritas"], ["normal", "Normal"], ["blacklist", "Blacklist"]]} />
                    <button onClick={() => run(() => api.createSupplier({ ...form, merchant_status: form.merchant_status || "normal" }), "Pemasok disimpan.")}>Tambah pemasok</button>
                </div>
                <Rows rows={data.suppliers} cols={["supplier_code", "name", "phone", "merchant_status", "is_active"]} onToggle={(row) => run(() => api.updateSupplier(row.id, { is_active: !row.is_active }), "Status pemasok diperbarui.")} />
            </>}

            {active === "locations" && <>
                <h2>Lokasi belanja / pasar</h2>
                <div className={styles.form}>{["location_code", "name", "location_type", "address", "latitude", "longitude", "radius_meters"].map((key) => <Field key={key} label={key} type={["latitude", "longitude", "radius_meters"].includes(key) ? "number" : "text"} value={form[key]} onChange={(value) => update(key, value)} />)}
                    <button onClick={() => run(() => api.createLocation({ ...form, latitude: Number(form.latitude), longitude: Number(form.longitude), radius_meters: Number(form.radius_meters) }), "Lokasi disimpan.")}>Tambah lokasi</button>
                </div>
                <Rows rows={data.locations} cols={["location_code", "name", "location_type", "latitude", "longitude", "radius_meters", "is_active"]} onToggle={(row) => run(() => api.updateLocation(row.id, { is_active: !row.is_active }), "Status lokasi diperbarui.")} />
            </>}

            {active === "purchases" && <>
                <h2>Buat pembelian</h2>
                <div className={styles.form}>
                    <Select label="Pemasok terdaftar" value={form.supplier_id} onChange={(value) => update("supplier_id", value)} options={data.suppliers.filter((supplier) => supplier.is_active).map((supplier) => [supplier.id, `${supplier.name} · ${supplier.merchant_status}`])} />
                    <Select label="Jalur belanja" value={form.purchase_channel || "pasar_basah_subuh"} onChange={(value) => { update("purchase_channel", value); if (value === "online") { update("purchase_location_id", ""); setGps(null); setGpsState("idle"); } }} options={[["pasar_basah_subuh", "Pasar basah subuh"], ["toko_grosir_kering", "Toko grosir kering"], ["pemasok_rutin", "Pemasok rutin"], ["online", "Online"]]} />
                    <Select label="Lokasi belanja terdaftar" value={form.purchase_location_id} onChange={(value) => { update("purchase_location_id", value); setGps(null); setGpsState("idle"); }} options={data.locations.filter((location) => location.is_active).map((location) => [location.id, location.name])} />
                    <Field label="Kode pedagang (jika tidak terdaftar)" value={form.merchant_code} onChange={(value) => update("merchant_code", value)} />
                    <Field label="Catatan pembelian" value={form.notes} onChange={(value) => update("notes", value)} />
                </div>
                <h3>Item pembelian</h3>
                {purchaseItems.map((item, index) => <div className={styles.form} key={index}>
                    <strong>Item {index + 1}</strong>
                    <Select label="Bahan" value={item.ingredient_id} onChange={(value) => updatePurchaseItem(index, "ingredient_id", value)} options={data.ingredients.filter((ingredient) => ingredient.is_active).map((ingredient) => [ingredient.id, `${ingredient.name} (${ingredient.base_unit?.symbol || "unit dasar"})`])} />
                    <Field label="Jumlah" type="number" value={item.quantity} onChange={(value) => updatePurchaseItem(index, "quantity", value)} />
                    <Field label="Nama satuan beli" value={item.purchase_unit_name} onChange={(value) => updatePurchaseItem(index, "purchase_unit_name", value)} />
                    <Field label="Konversi ke satuan dasar" type="number" value={item.base_quantity_per_unit} onChange={(value) => updatePurchaseItem(index, "base_quantity_per_unit", value)} />
                    <Field label="Harga per satuan beli (Rp)" type="number" value={item.unit_price} onChange={(value) => updatePurchaseItem(index, "unit_price", value)} />
                    {purchaseItems.length > 1 && <button type="button" onClick={() => setPurchaseItems((previous) => previous.filter((_, i) => i !== index))}>Hapus item</button>}
                </div>)}
                <div className={styles.form}>
                    <button type="button" onClick={() => setPurchaseItems((previous) => [...previous, emptyPurchaseItem()])}>+ Tambah item bahan</button>
                    <button type="button" onClick={captureGps} disabled={gpsState === "loading"}>{gpsState === "success" ? "Ambil ulang GPS" : gpsState === "loading" ? "Mengambil GPS..." : "Ambil GPS saat tiba di lokasi"}</button>
                    <small>{gps ? `${gps.latitude.toFixed(6)}, ${gps.longitude.toFixed(6)} ±${Math.round(gps.accuracy_meters)} m` : "GPS wajib untuk tiga jalur non-online. Ambil GPS setelah tiba di lokasi belanja."}</small>
                    <button onClick={createPurchase} disabled={busy}>Simpan pembelian dan jalankan audit AI</button>
                </div>
                <h3>Riwayat pembelian</h3>
                <Rows rows={data.purchases} cols={["purchase_code", "supplier", "location", "purchase_channel", "status", "total_amount"]} moneyCols={["total_amount"]} />
            </>}

            {active === "receipts" && <>
                <h2>Penerimaan barang</h2>
                <div className={styles.form}>
                    <Select label="Pembelian" value={selectedPurchase} onChange={(value) => { setSelectedPurchase(value); setPurchaseDetail(null); setReceiptItems([]); setReceiptHistory([]); }} options={data.purchases.filter((purchase) => !["received", "cancelled"].includes(purchase.status)).map((purchase) => [purchase.id, `${purchase.purchase_code} · ${purchase.status}`])} />
                    <button type="button" onClick={loadPurchaseDetail} disabled={busy || !selectedPurchase}>Muat item & riwayat penerimaan</button>
                </div>
                {purchaseDetail && <>
                    <h3>{purchaseDetail.purchase_code} · {purchaseDetail.status}</h3>
                    {receiptItems.map((item, index) => <div className={styles.form} key={item.purchase_item_id}>
                        <strong>{item.ingredient_name}</strong>
                        <small>Sisa pesanan: {item.remaining_quantity}</small>
                        <Field label="Jumlah diterima (satuan pembelian)" type="number" value={item.received_quantity} onChange={(value) => updateReceiptItem(index, value)} />
                    </div>)}
                    <div className={styles.form}>
                        <Field label="Catatan penerimaan" value={form.notes} onChange={(value) => update("notes", value)} />
                        <button type="button" onClick={captureGps} disabled={gpsState === "loading"}>{gps ? "Ambil ulang GPS" : "Ambil GPS penerimaan"}</button>
                        <small>{gps ? `GPS: ${gps.latitude.toFixed(6)}, ${gps.longitude.toFixed(6)} (akurasi ${Math.round(gps.accuracy_meters)} m)` : "GPS penerimaan dicatat sebagai bukti lokasi penerimaan, bukan geofence pasar."}</small>
                        <button onClick={createReceipt} disabled={busy || !gps || !receiptItems.length}>Catat penerimaan dan mutasi stok</button>
                    </div>
                </>}
                <h3>Riwayat penerimaan barang</h3>
                <Rows rows={receiptHistory} cols={["receipt_code", "received_at", "notes"]} />
            </>}

            {active === "stocks" && <><h2>Posisi stok saat ini</h2><Rows rows={data.stocks} cols={["name", "stock.quantity_on_hand", "minimum_stock", "base_unit.symbol"]} /></>}
            {active === "movements" && <><h2>Riwayat mutasi stok</h2><Rows rows={data.movements} cols={["movement_code", "name", "movement_type", "direction", "quantity", "stock_before", "stock_after", "occurred_at"]} /></>}
            {active === "adjustments" && <>
                <h2>Penyesuaian stok</h2>
                <div className={styles.form}>
                    <Select label="Bahan" value={form.ingredient_id} onChange={(value) => update("ingredient_id", value)} options={data.ingredients.map((ingredient) => [ingredient.id, ingredient.name])} />
                    <Select label="Arah" value={form.direction || "in"} onChange={(value) => update("direction", value)} options={[["in", "Stok masuk"], ["out", "Stok keluar"]]} />
                    <Field label="Jumlah" type="number" value={form.quantity} onChange={(value) => update("quantity", value)} />
                    <Field label="Alasan (min. 5 karakter)" value={form.reason} onChange={(value) => update("reason", value)} />
                    <button onClick={() => run(() => api.adjust({ ...form, ingredient_id: Number(form.ingredient_id), quantity: Number(form.quantity) }), "Penyesuaian dicatat.")}>Simpan penyesuaian</button>
                </div>
            </>}
            {active === "shortages" && <><h2>Kekurangan stok terbuka</h2><Rows rows={data.shortages} cols={["ingredient.name", "shortage_quantity", "remaining_quantity", "status", "created_at"]} /></>}

            {active === "ai" && <>
                <h2>AI operasional untuk Stocker</h2>
                <p>AI 1 menampilkan hasil audit pembelian milikmu. AI 2 menampilkan rekomendasi kebutuhan bahan yang dibuat Admin. Stocker tidak dapat mengubah konfigurasi atau menerbitkan prediksi.</p>
                <h3>Prediksi kebutuhan dan rekomendasi bahan</h3>
                <Rows rows={data.forecasts} cols={["prediction_code", "target_date", "status", "recommended_total_portions"]} onSelect={openForecast} />
                {selectedForecast && <section className={styles.form}>
                    <h3>Detail prediksi {selectedForecast.prediction_code || `#${selectedForecast.id}`}</h3>
                    <p>Tanggal: {selectedForecast.target_date} · Total rekomendasi: {selectedForecast.recommended_total_portions} porsi</p>
                    <Rows rows={selectedForecast.ingredients || []} cols={["ingredient_snapshot.name", "predicted_usage_quantity", "current_stock_quantity", "incoming_purchase_quantity", "recommended_purchase_quantity", "unit_name", "status"]} />
                    <button type="button" onClick={useForecastForPurchase}>Gunakan rekomendasi sebagai draft pembelian</button>
                </section>}
                <h3>Audit pengadaan AI milikmu</h3>
                <Rows rows={data.audits} cols={["purchase.purchase_code", "purchase_item.ingredient.name", "audit_stage", "status", "status_peringatan", "risk_level", "recommendation"]} />
                <h3>Notifikasi terkait pembelianmu</h3>
                <Rows rows={data.notifications} cols={["title", "severity", "message", "created_at"]} onSelect={(notification) => run(() => api.aiReadNotification(notification.id), "Notifikasi ditandai dibaca.")} />
            </>}
        </section>
    </main>;
}

function Field({ label, value, onChange, type = "text" }) {
    return <label className={styles.field}>{label}<input type={type} value={value ?? ""} onChange={(event) => onChange(event.target.value)} /></label>;
}

function Select({ label, value, onChange, options }) {
    return <label className={styles.field}>{label}<select value={value ?? ""} onChange={(event) => onChange(event.target.value)}><option value="">Pilih...</option>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select></label>;
}

function Rows({ rows, cols, onToggle, onSelect, moneyCols = [] }) {
    const action = onToggle || onSelect;
    return <div className={styles.tableWrap}><table><thead><tr>{cols.map((column) => <th key={column}>{column.split(".").at(-1)}</th>)}{action && <th>Aksi</th>}</tr></thead><tbody>
        {rows?.length ? rows.map((row, index) => <tr key={row.id || index}>{cols.map((column) => {
            const value = column.split(".").reduce((object, key) => object?.[key], row);
            return <td key={column}>{moneyCols.includes(column) ? rupiah(value) : value === null || value === undefined ? "-" : typeof value === "object" ? JSON.stringify(value) : String(value)}</td>;
        })}{action && <td><button type="button" onClick={() => action(row)}>{onToggle ? (row.is_active ? "Nonaktifkan" : "Aktifkan") : "Lihat / tindak lanjuti"}</button></td>}</tr>) : <tr><td colSpan={cols.length + (action ? 1 : 0)}>Belum ada data.</td></tr>}
    </tbody></table></div>;
}

export default function StockerPage() {
    return <AuthGuard allowedRoles={["stocker"]}><StockerContent /></AuthGuard>;
}
