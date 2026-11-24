
"use client";

import {  useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPaymentStatus } from "../services/payment";
import styles from "./payment-success.module.css";

function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
    }).format(date);
}

function PaymentSuccessLoading() {
    return (
        <main className={styles.page}>
            <div className={styles.loading}>
                Memeriksa status pembayaran...
            </div>
        </main>
    );
}

export default function PaymentSuccessPage() {
    const router = useRouter();

    const [paymentCode, setPaymentCode] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    // const loadStatus = useCallback(async () => {
    //     if (!paymentCode) return;

    //     try {
    //         const response = await getPaymentStatus(paymentCode);

    //         const paymentData = response?.data;

    //         if (!paymentData?.payment || !paymentData?.booking) {
    //             throw new Error("Data pembayaran tidak lengkap.");
    //         }

    //         setResult(paymentData);
    //         setError("");

    //         // Hentikan loading setelah data pertama berhasil diterima.
    //         setLoading(false);

    //     } catch (err) {
    //         console.error("Gagal mengambil status pembayaran:", err);

    //         setError(
    //             err.message || "Gagal memeriksa status pembayaran."
    //         );

    //         setLoading(false);
    //     }
    // }, [paymentCode]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);

        const orderId =
            params.get("order_id") ||
            params.get("payment_code");

        if (!orderId) {
            setError("Kode pembayaran tidak ditemukan pada URL.");
            setLoading(false);
            return;
        }

        setPaymentCode(orderId);
    }, []);

    useEffect(() => {
        if (!paymentCode) return;

        let active = true;
        let timeoutId = null;

        async function poll() {
            if (!active) return;

            try {
                const response = await getPaymentStatus(paymentCode);
                const paymentData = response?.data;

                if (!paymentData?.payment || !paymentData?.booking) {
                    throw new Error("Data pembayaran tidak lengkap.");
                }

                if (!active) return;

                setResult(paymentData);
                setError("");
                setLoading(false);

                if (paymentData.payment.status === "paid") {
                    return;
                }

                if (["expired", "failed", "cancelled"].includes(paymentData.payment.status)) {
                    return;
                }

            } catch (err) {
                if (!active) return;

                console.error("Gagal mengambil status pembayaran:", err);
                setError(err.message || "Gagal memeriksa status pembayaran.");
                setLoading(false);
            }

            if (active) {
                timeoutId = window.setTimeout(poll, 5000);
            }
        }

        poll();

        return () => {
            active = false;

            if (timeoutId) {
                window.clearTimeout(timeoutId);
            }
        };
    }, [paymentCode]);

    useEffect(() => {
        if (!toast) return;

        const timeout = window.setTimeout(() => {
            setToast("");
        }, 2500);

        return () => window.clearTimeout(timeout);
    }, [toast]);

    async function copyBookingCode() {
        try {
            await navigator.clipboard.writeText(result.booking.booking_code);
            setToast("Kode reservasi berhasil disalin.");
        } catch {
            setToast("Gagal menyalin kode reservasi.");
        }
    }

    if (loading) {
        return <PaymentSuccessLoading />;
    }

    if (!paymentCode || !result) {
        return (
            <main className={styles.page}>
                <div className={styles.errorPage}>
                    <span className={styles.errorIcon}>!</span>
                    <h1>Data pembayaran tidak tersedia</h1>
                    <p>{error || "Kode pembayaran tidak ditemukan."}</p>
                    <button onClick={() => router.push("/")}>
                        Kembali ke Beranda
                    </button>
                </div>
            </main>
        );
    }

    const { payment, booking } = result;
    const reservation = booking.reservation || {};
    const customer = booking.customer || {};
    const tables = booking.tables || [];

    const isPaid = payment.status === "paid";

    const tableNames =
        tables.map((table) => table.table_code).filter(Boolean).join(", ") || "-";

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div className={styles.headerInner}>
                    <div className={styles.headerTop}>
                        <button
                            type="button"
                            className={styles.backButton}
                            aria-label="Kembali"
                            onClick={() => router.push("/")}
                        >
                            <span className="material-symbols-outlined">arrow_back</span>
                        </button>

                        <div className={styles.headerTitle}>
                            <h1>Status Pembayaran</h1>
                            <span>Naichi Cafe • Reservasi</span>
                        </div>

                        <div className={styles.profileIcon}>
                            <span className="material-symbols-outlined">person</span>
                        </div>
                    </div>

                    <div className={styles.progress}>
                        <span className={styles.progressActive} />
                        <span className={styles.progressActive} />
                        <span />
                        <span />
                    </div>
                </div>
            </header>

            <div className={styles.content}>
                {toast && (
                    <div className={styles.toast}>
                        <span className="material-symbols-outlined">check_circle</span>
                        {toast}
                    </div>
                )}

                {customer.phone && (
                    <div className={styles.contactNotice}>
                        <div className={styles.contactIcon}>
                            <span className="material-symbols-outlined">phone_iphone</span>
                        </div>

                        <div className={styles.contactText}>
                            <span>Nomor WhatsApp Pemesan</span>
                            <p>{customer.phone}</p>
                        </div>

                        <span className="material-symbols-outlined contactCheck">
                            done
                        </span>
                    </div>
                )}

                <section className={styles.heroCard}>
                    <div className={styles.heroGlow} />

                    <div className={styles.successAnimation}>
                        <div className={styles.successOuter}>
                            <div className={styles.successInner}>
                                <span className="material-symbols-outlined">check</span>
                            </div>
                        </div>
                    </div>

                    <span className={isPaid ? styles.paidBadge : styles.pendingBadge}>
                        <span className="material-symbols-outlined">
                            {isPaid ? "verified" : "hourglass_top"}
                        </span>
                        {isPaid ? "LUNAS & TERVERIFIKASI" : payment.status.toUpperCase()}
                    </span>

                    <h2>
                        {isPaid
                            ? "Pembayaran Berhasil!"
                            : "Pembayaran Sedang Diproses"}
                    </h2>

                    <p>
                        {isPaid
                            ? "Pembayaran DP reservasi Anda telah dikonfirmasi. Staf Naichi Cafe menantikan kedatangan Anda."
                            : "Kami sedang menunggu konfirmasi transaksi dari Midtrans. Status akan diperbarui secara otomatis."}
                    </p>

                    <div className={styles.referenceBox}>
                        <div>
                            <span>Nomor Referensi</span>
                            <strong>{payment.payment_code}</strong>
                        </div>

                        <div className={styles.referenceTime}>
                            <span>Waktu Transaksi</span>
                            <strong>{formatDate(payment.paid_at)}</strong>
                        </div>
                    </div>
                </section>

                <section className={styles.ticketCard}>
                    <div className={styles.ticketHeader}>
                        <div className={styles.ticketTitle}>
                            <span className="material-symbols-outlined">
                                confirmation_number
                            </span>
                            <h3>E-Ticket Reservasi</h3>
                        </div>

                        <span className={isPaid ? styles.activeStatus : styles.waitStatus}>
                            <span />
                            {isPaid ? "Active" : "Pending"}
                        </span>
                    </div>

                    <div className={styles.ticketBody}>
                        <div className={styles.bookingCodeCard}>
                            <div className={styles.bookingCodeIcon}>
                                <span className="material-symbols-outlined">
                                    confirmation_number
                                </span>
                            </div>

                            <span className={styles.bookingCodeLabel}>
                                KODE RESERVASI
                            </span>

                            <strong>{booking.booking_code}</strong>

                            <button type="button" onClick={copyBookingCode}>
                                <span className="material-symbols-outlined">content_copy</span>
                                Salin Kode
                            </button>

                            <p>
                                Tunjukkan kode reservasi ini kepada staf saat tiba di cafe.
                            </p>
                        </div>

                        <div className={styles.ticketGrid}>
                            <div className={styles.ticketInfo}>
                                <span>Outlet</span>
                                <strong>Naichi Cafe</strong>
                                <small>Reservasi Cafe</small>
                            </div>

                            <div className={styles.ticketInfo}>
                                <span>Penempatan Meja</span>
                                <strong>{tableNames}</strong>
                                <small>{reservation.party_size || 0} orang</small>
                            </div>

                            <div className={`${styles.ticketInfo} ${styles.ticketWide}`}>
                                <span>Jadwal Kedatangan</span>
                                <strong>{formatDate(reservation.starts_at)}</strong>
                                <small>
                                    Waktu kedatangan sesuai jadwal reservasi.
                                </small>
                            </div>
                        </div>

                        <div className={styles.kitchenNotice}>
                            <span className="material-symbols-outlined">soup_kitchen</span>
                            <div>
                                <strong>Informasi Persiapan Pesanan</strong>
                                <p>
                                    Jika reservasi Anda menyertakan pre-order, informasi
                                    persiapan menu akan mengikuti data pesanan yang diterima
                                    oleh sistem dapur.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className={styles.ticketTear}>
                        <span />
                        <div />
                        <span />
                    </div>

                    <div className={styles.ticketFooter}>
                        <div className={styles.cafeMark}>
                            <span className="material-symbols-outlined">local_cafe</span>
                        </div>

                        <div>
                            <span>OMOTENASHI PROMISE</span>
                            <h4>Reservasi Terpadu</h4>
                            <p>Meja Anda telah tercatat dalam sistem Naichi Cafe.</p>
                        </div>
                    </div>
                </section>

                <section className={styles.paymentSummary}>
                    <div className={styles.summaryTitle}>
                        <span className="material-symbols-outlined">receipt_long</span>
                        <h3>Ringkasan Pembayaran</h3>
                    </div>

                    <div className={styles.summaryRow}>
                        <div>
                            <span>Metode Pembayaran</span>
                            <strong>QRIS melalui Midtrans</strong>
                        </div>

                        <span className={styles.methodIcon}>
                            <span className="material-symbols-outlined">
                                qr_code_scanner
                            </span>
                        </span>
                    </div>

                    <div className={styles.summaryTotal}>
                        <span>DP Dibayarkan</span>
                        <strong>{formatRupiah(payment.amount)}</strong>
                    </div>

                    <div className={styles.summaryMeta}>
                        <span>Status transaksi</span>
                        <strong>{payment.status.toUpperCase()}</strong>
                    </div>
                </section>

                {!isPaid && (
                    <div className={styles.pendingNotice}>
                        <span className="material-symbols-outlined">info</span>
                        Pembayaran belum dikonfirmasi. Jangan melakukan pembayaran
                        ulang sebelum status transaksi diperbarui.
                    </div>
                )}

                <div className={styles.actionButtons}>
                    <button
                        type="button"
                        className={styles.homeButton}
                        onClick={() => router.push("/")}
                    >
                        Kembali ke Beranda
                    </button>
                </div>

                <footer className={styles.footer}>
                    <p>“Ichigo Ichie”</p>
                    <span>
                        Setiap pertemuan adalah momen berharga yang tak tergantikan.
                    </span>
                </footer>
            </div>
        </main>
    );
}
