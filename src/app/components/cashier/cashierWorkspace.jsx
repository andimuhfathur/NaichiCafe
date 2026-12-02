
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cashierService } from "../../services/cashierService";

import SessionList from "./sessionList";
import SessionDetail from "./sessionDetail";
import PaymentPanel from "./paymentPanel";

import styles from "../../cashier/cashier.module.css";

const rupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

export default function CashierWorkspace() {
    const [sessions, setSessions] = useState([]);
    const [selectedCode, setSelectedCode] = useState("");
    const [detail, setDetail] = useState(null);

    const [loadingList, setLoadingList] = useState(true);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [processing, setProcessing] = useState(false);

    const [search, setSearch] = useState("");
    const [notice, setNotice] = useState(null);
    const [error, setError] = useState("");

    const selectedCodeRef = useRef("");
    const detailRequestRef = useRef(0);

    const showNotice = (message, type = "success") => {
        setNotice({ message, type });

        window.setTimeout(() => {
            setNotice(null);
        }, 3500);
    };

    const loadSessions = useCallback(async () => {
        try {
            setError("");

            const response = await cashierService.getSessions(search);
            const rows = Array.isArray(response.data)
                ? response.data
                : [];

            setSessions(rows);

            if (
                selectedCodeRef.current &&
                !rows.some(
                    (item) =>
                        item.session_code === selectedCodeRef.current
                )
            ) {
                selectedCodeRef.current = "";
                setSelectedCode("");
                setDetail(null);
            }
        } catch (err) {
            setError(err.message || "Gagal memuat sesi meja.");
        } finally {
            setLoadingList(false);
        }
    }, [search]);

    const loadDetail = useCallback(async (sessionCode) => {
        if (!sessionCode) return;

        const requestId = ++detailRequestRef.current;

        try {
            setLoadingDetail(true);

            const response =
                await cashierService.getSessionDetail(sessionCode);

            if (requestId !== detailRequestRef.current) return;

            setDetail(response.data || null);
        } catch (err) {
            if (requestId !== detailRequestRef.current) return;

            setError(err.message || "Gagal memuat detail sesi.");
        } finally {
            if (requestId === detailRequestRef.current) {
                setLoadingDetail(false);
            }
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            loadSessions();
        }, 300);

        return () => window.clearTimeout(timer);
    }, [loadSessions]);

    useEffect(() => {
        if (!selectedCode) return;

        loadDetail(selectedCode);
    }, [selectedCode, loadDetail]);

    // Sinkronisasi status QRIS dengan status pembayaran dari backend.
    useEffect(() => {
        if (!selectedCode || !detail?.settlement) return;

        const settlement = detail.settlement;

        const hasPendingQris = (settlement.payments || []).some(
            (payment) =>
                payment.method === "qris" &&
                payment.status !== "paid" &&
                payment.status !== "failed" &&
                payment.status !== "expired" &&
                payment.status !== "cancelled"
        );

        if (!hasPendingQris) return;

        const timer = window.setInterval(() => {
            loadDetail(selectedCode);
            loadSessions();
        }, 5000);

        return () => window.clearInterval(timer);
    }, [selectedCode, detail, loadDetail, loadSessions]);

    const selectSession = (session) => {
        selectedCodeRef.current = session.session_code;
        setSelectedCode(session.session_code);
        setDetail(null);
        setError("");
    };

    const refreshAll = async () => {
        await loadSessions();

        if (selectedCode) {
            await loadDetail(selectedCode);
        }
    };

    const createSettlement = async () => {
        if (!detail?.id) return;

        const confirmed = window.confirm(
            "Buat settlement untuk sesi ini? Setelah settlement dibuat, pesanan baru tidak dapat ditambahkan."
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError("");

            await cashierService.createSettlement(detail.id);

            await loadDetail(selectedCode);
            await loadSessions();

            showNotice("Settlement berhasil dibuat.");
        } catch (err) {
            setError(err.message || "Gagal membuat settlement.");
        } finally {
            setProcessing(false);
        }
    };

    const handlePaymentSuccess = async (message) => {
        await loadDetail(selectedCode);
        await loadSessions();

        showNotice(message);
    };

    const completeSession = async () => {
        if (!detail?.id) return;

        const settlement = detail.settlement;

        if (settlement?.status !== "paid") {
            setError("Pembayaran belum lunas. Sesi belum dapat diselesaikan.");
            return;
        }

        const confirmed = window.confirm(
            "Pembayaran sudah lunas. Selesaikan sesi dan lepaskan meja?"
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError("");

            await cashierService.completeSession(detail.id);

            selectedCodeRef.current = "";
            setSelectedCode("");
            setDetail(null);

            await loadSessions();

            showNotice("Sesi selesai. Meja berhasil dilepaskan.");
        } catch (err) {
            setError(err.message || "Gagal menyelesaikan sesi.");
        } finally {
            setProcessing(false);
        }
    };

    const activeCount = sessions.length;

    const totalGuests = sessions.reduce(
        (sum, item) =>
            sum + Number(item.customer?.party_size || 0),
        0
    );

    const pendingCount = sessions.filter(
        (item) =>
            item.settlement?.status !== "paid"
    ).length;

    return (
        <main className={styles.page}>
            <header className={styles.topbar}>
                <div className={styles.brand}>
                    <div className={styles.brandIcon}>N</div>
                    <div>
                        <h1>NAICHI</h1>
                        <span>POINT OF SALE</span>
                    </div>
                </div>

                <div className={styles.topbarRight}>
                    <span className={styles.liveIndicator}>
                        <i />
                        Sistem aktif
                    </span>

                    <button
                        className={styles.refreshButton}
                        onClick={refreshAll}
                        disabled={loadingList || loadingDetail}
                    >
                        ↻ <span>Refresh</span>
                    </button>
                </div>
            </header>

            <section className={styles.pageHeading}>
                <div>
                    <span className={styles.eyebrow}>
                        OPERASIONAL / TRANSAKSI
                    </span>
                    <h2>Kasir & Pembayaran</h2>
                    <p>
                        Kelola pembayaran dan penyelesaian sesi meja.
                    </p>
                </div>

                <div className={styles.clockLabel}>
                    <span>SESI AKTIF</span>
                    <strong>{activeCount}</strong>
                </div>
            </section>

            <section className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <span>Sesi aktif</span>
                    <strong>{activeCount}</strong>
                    <small>Meja yang sedang digunakan</small>
                </div>

                <div className={styles.statCard}>
                    <span>Jumlah pelanggan</span>
                    <strong>{totalGuests}</strong>
                    <small>Estimasi tamu dalam sesi aktif</small>
                </div>

                <div className={styles.statCard}>
                    <span>Belum lunas</span>
                    <strong>{pendingCount}</strong>
                    <small>Menunggu penyelesaian pembayaran</small>
                </div>
            </section>

            {notice && (
                <div
                    className={`${styles.notice} ${notice.type === "error"
                            ? styles.noticeError
                            : ""
                        }`}
                >
                    {notice.message}
                </div>
            )}

            {error && (
                <div className={styles.errorBanner}>
                    <span>{error}</span>
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            <section className={styles.workspace}>
                <SessionList
                    sessions={sessions}
                    selectedCode={selectedCode}
                    onSelect={selectSession}
                    search={search}
                    onSearch={setSearch}
                    loading={loadingList}
                />

                <div className={styles.detailColumn}>
                    {!selectedCode ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>▤</div>
                            <h3>Pilih sesi meja</h3>
                            <p>
                                Pilih salah satu sesi aktif untuk melihat
                                rincian pesanan dan memproses pembayaran.
                            </p>
                        </div>
                    ) : loadingDetail && !detail ? (
                        <div className={styles.emptyState}>
                            <div className={styles.loader} />
                            <p>Memuat detail sesi...</p>
                        </div>
                    ) : detail ? (
                        <>
                            <SessionDetail
                                detail={detail}
                                rupiah={rupiah}
                                onCreateSettlement={createSettlement}
                                processing={processing}
                            />

                            <PaymentPanel
                                detail={detail}
                                rupiah={rupiah}
                                processing={processing}
                                onPaymentSuccess={handlePaymentSuccess}
                                onCompleteSession={completeSession}
                            />
                        </>
                    ) : null}
                </div>
            </section>

            <footer className={styles.footer}>
                <span>NAICHI CAFE · CASHIER SYSTEM</span>
                <span>Powered by Naichi POS</span>
            </footer>
        </main>
    );
}
