
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    createCoreQrisPayment,
    getPaymentStatus,
} from "../../services/payment";
import styles from "./payment.module.css";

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
        timeZone: "Asia/Makassar",
    }).format(date);
}

function formatPhone(value) {
    if (!value) return "-";
    return value;
}

function formatCountdown(seconds) {
    const safeSeconds = Math.max(0, seconds);
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
        remainingSeconds
    ).padStart(2, "0")}`;
}

// API status memakai bentuk { data: { payment, booking } }.
// Endpoint create QRIS masih mengembalikan { data: payment }.
function unwrapApiData(payload) {
    let value = payload;
    while (value && value.data !== undefined) value = value.data;
    return value;
}

function normalizePaymentPayload(payload) {
    const data = unwrapApiData(payload) || {};

    // Bentuk kanonis dari GET /status.
    if (data.payment) {
        return {
            payment: data.payment,
            booking: data.booking || {
                booking_code: null,
                customer: {},
                reservation: {},
                tables: [],
            },
            settlement: data.settlement || null,
        };
    }

    // Kompatibilitas jika endpoint lama masih mengirim payment secara flat.
    return {
        payment: data,
        booking: data.booking || {
            booking_code: null,
            customer: {},
            reservation: {},
            tables: [],
        },
        settlement: data.settlement || null,
    };
}

function getExpiryTimestamp(paymentData) {
    const paymentExpiry = paymentData?.payment?.payment_expires_at;
    const bookingExpiry = paymentData?.booking?.reservation?.expires_at;
    const value = paymentExpiry || bookingExpiry;

    if (!value) return null;
    const timestamp = new Date(value).getTime();
    return Number.isFinite(timestamp) ? timestamp : null;
}

function PaymentLoading() {
    return (
        <main className={styles.page}>
            <div className={styles.loading}>Memuat halaman pembayaran...</div>
        </main>
    );
}

export default function PaymentPage() {
    return (
        <Suspense fallback={<PaymentLoading />}>
            <PaymentContent />
        </Suspense>
    );
}

function PaymentContent() {
    const params = useParams();
    const router = useRouter();

    const paymentCode = Array.isArray(params.paymentCode)
        ? params.paymentCode[0]
        : params.paymentCode;

    const [paymentData, setPaymentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [checking, setChecking] = useState(false);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");
    const [remainingSeconds, setRemainingSeconds] = useState(0);

    const loadPayment = useCallback(async (showLoading = false) => {
        if (!paymentCode) return;

        if (showLoading) setLoading(true);

        try {
            const response = await getPaymentStatus(paymentCode);
            const data = normalizePaymentPayload(response);

            setPaymentData(data);
            setError("");

            if (data.payment?.status === "paid") {
                router.replace(
                    `/payment-success?payment_code=${encodeURIComponent(paymentCode)}`
                );
            }
        } catch (err) {
            setError(err.message || "Gagal mengambil data pembayaran.");
        } finally {
            setLoading(false);
            setChecking(false);
        }
    }, [paymentCode, router]);

    useEffect(() => {
        if (!paymentCode) return;

        loadPayment(true);

        const polling = window.setInterval(() => {
            loadPayment(false);
        }, 5000);

        return () => window.clearInterval(polling);
    }, [paymentCode, loadPayment]);

    // Sebelum QRIS dibuat, countdown memakai masa hold booking.
    // Setelah QRIS tersedia, gunakan expiry QRIS yang dikirim Midtrans.
    useEffect(() => {
        const expiryTimestamp = getExpiryTimestamp(paymentData);

        if (expiryTimestamp === null) {
            setRemainingSeconds(0);
            return;
        }

        const updateCountdown = () => {
            setRemainingSeconds(Math.max(
                0,
                Math.floor((expiryTimestamp - Date.now()) / 1000)
            ));
        };

        updateCountdown();
        const timer = window.setInterval(updateCountdown, 1000);
        return () => window.clearInterval(timer);
    }, [
        paymentData?.payment?.payment_expires_at,
        paymentData?.booking?.reservation?.expires_at,
    ]);

    useEffect(() => {
        if (!toast) return;

        const timeout = window.setTimeout(() => {
            setToast("");
        }, 2500);

        return () => window.clearTimeout(timeout);
    }, [toast]);

    async function copyText(value, message) {
        try {
            await navigator.clipboard.writeText(String(value));
            setToast(message);
        } catch {
            setToast("Tidak dapat menyalin. Silakan salin secara manual.");
        }
    }

    async function handlePayment() {
        if (paying || !paymentData) return;

        if (paymentData.payment?.status === "paid") {
            router.replace(
                `/payment-success?payment_code=${encodeURIComponent(paymentCode)}`
            );
            return;
        }

        const expiryTimestamp = getExpiryTimestamp(paymentData);
        if (expiryTimestamp === null || expiryTimestamp <= Date.now()) {
            setRemainingSeconds(0);
            setError("Masa pembayaran booking telah berakhir atau waktu kedaluwarsa tidak tersedia.");
            return;
        }

        if (paymentData.booking?.reservation?.status === "expired") {
            setError("Reservasi telah kedaluwarsa.");
            return;
        }

        if (paymentData.payment?.status === "expired" || paymentData.payment?.status === "failed") {
            setError("Transaksi pembayaran sudah berakhir. Silakan hubungi kasir untuk bantuan.");
            return;
        }

        setPaying(true);
        setError("");

        try {
            const response = await createCoreQrisPayment(paymentData.payment.id);
            const created = unwrapApiData(response);

            if (!created?.qris_url && !created?.qr_string) {
                throw new Error("Data QRIS dari backend tidak ditemukan.");
            }

            setPaymentData((current) => ({
                ...current,
                payment: {
                    ...current.payment,
                    ...created,
                },
            }));
            setToast("QRIS berhasil disiapkan.");
        } catch (err) {
            setError(err.message || "Gagal menyiapkan pembayaran QRIS.");
        } finally {
            setPaying(false);
        }
    }

    async function handleCheckStatus() {
        if (checking) return;

        setChecking(true);
        await loadPayment(false);

        if (paymentData?.payment?.status !== "paid") {
            setToast("Status masih menunggu konfirmasi pembayaran.");
        }
    }

    if (loading) {
        return <PaymentLoading />;
    }

    if (!paymentData) {
        return (
            <main className={styles.page}>
                <div className={styles.errorPage}>
                    <span className={styles.errorIcon}>!</span>
                    <h1>Pembayaran tidak ditemukan</h1>
                    <p>{error || "Data pembayaran tidak tersedia."}</p>
                    <button onClick={() => router.push("/")}>
                        Kembali ke Beranda
                    </button>
                </div>
            </main>
        );
    }

    const { payment, booking } = paymentData;
    const reservation = booking?.reservation || {};
    const customer = booking?.customer || {};
    const tables = booking?.tables || [];

    const isPaid = payment?.status === "paid";
    const expiryTimestamp = getExpiryTimestamp(paymentData);
    const hasExpiry = expiryTimestamp !== null;
    const isExpired =
        (hasExpiry && remainingSeconds <= 0) ||
        reservation.status === "expired" ||
        payment?.status === "expired" ||
        payment?.status === "failed";

    const timerPercentage = hasExpiry
        ? Math.min(100, Math.max(0, (remainingSeconds / 600) * 100))
        : 0;

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div className={styles.headerInner}>
                    <div className={styles.headerTop}>
                        <button
                            type="button"
                            className={styles.backButton}
                            aria-label="Kembali"
                            onClick={() => router.back()}
                        >
                            <span className="material-symbols-outlined">arrow_back</span>
                        </button>

                        <div className={styles.headerTitle}>
                            <h1>Pembayaran Reservasi</h1>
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

                <section className={styles.timerCard}>
                    <div className={styles.timerTop}>
                        <div className={styles.timerLabel}>
                            <span className="material-symbols-outlined">timer</span>
                            <span>Batas Waktu Pembayaran</span>
                        </div>

                        <strong className={isExpired ? styles.expiredTime : ""}>
                            {hasExpiry ? formatCountdown(remainingSeconds) : "--:--"}
                        </strong>
                    </div>

                    <div className={styles.timerTrack}>
                        <div
                            className={styles.timerProgress}
                            style={{ width: `${timerPercentage}%` }}
                        />
                    </div>

                    <p>
                        {isExpired
                            ? "Masa pembayaran telah berakhir."
                            : hasExpiry
                                ? "Selesaikan pembayaran sebelum waktu habis."
                                : "Menunggu informasi batas waktu dari server."}
                    </p>
                </section>

                <section className={styles.amountCard}>
                    <div>
                        <span className={styles.sectionEyebrow}>
                            Total Tagihan Reservasi
                        </span>

                        <div className={styles.amount}>
                            {formatRupiah(payment.amount)}
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.copyButton}
                        onClick={() =>
                            copyText(payment.amount, "Nominal berhasil disalin.")
                        }
                    >
                        <span className="material-symbols-outlined">content_copy</span>
                        Salin
                    </button>
                </section>

                <section className={styles.customerCard}>
                    <div className={styles.cardHeading}>
                        <div className={styles.headingIcon}>
                            <span className="material-symbols-outlined">badge</span>
                        </div>

                        <div>
                            <h2>Data Pemesan</h2>
                            <p>Informasi reservasi yang telah Anda masukkan.</p>
                        </div>
                    </div>

                    <div className={styles.customerFields}>
                        <div className={styles.field}>
                            <span>Nama Lengkap</span>
                            <strong>{customer.name || "-"}</strong>
                        </div>

                        <div className={styles.field}>
                            <span>Nomor WhatsApp</span>
                            <strong>{formatPhone(customer.phone)}</strong>
                        </div>

                        <div className={styles.field}>
                            <span>Email</span>
                            <strong>{customer.email || "-"}</strong>
                        </div>
                    </div>

                    <p className={styles.helperText}>
                        <span className="material-symbols-outlined">mark_chat_unread</span>
                        Informasi reservasi akan menggunakan nomor WhatsApp yang
                        terdaftar.
                    </p>
                </section>

                <section className={styles.qrisCard}>
                    <div className={styles.qrisAccent} />

                    <div className={styles.qrisHeading}>
                        <div className={styles.qrisBrand}>
                            <strong>QRIS</strong>
                            <span>PEMBAYARAN DIGITAL</span>
                        </div>

                        <div className={styles.secureBadge}>
                            <span className="material-symbols-outlined">verified_user</span>
                            Aman
                        </div>
                    </div>

                    <div className={styles.merchantInfo}>
                        <h2>NAICHI CAFE</h2>
                        <p>Pembayaran diproses melalui Midtrans</p>
                    </div>

                    <div className={styles.qrisPlaceholder}>
                        {payment.qris_url ? (
                            <img
                                src={payment.qris_url}
                                alt="QRIS pembayaran Naichi Cafe"
                                style={{
                                    width: "min(280px, 100%)",
                                    aspectRatio: "1",
                                    objectFit: "contain",
                                    background: "#fff",
                                    borderRadius: 12,
                                }}
                            />
                        ) : (
                            <div className={styles.qrisGraphic}>
                                <span className="material-symbols-outlined">qr_code_2</span>
                            </div>
                        )}

                        <h3>{payment.qris_url ? "Pindai QRIS ini" : payment.qr_string ? "Kode QRIS tersedia" : "QRIS Dinamis"}</h3>
                        <p>
                            {payment.qris_url
                                ? "Pindai QRIS menggunakan aplikasi bank atau e-wallet yang mendukung QRIS."
                                : payment.qr_string
                                    ? "Kode QRIS tersedia. Salin kode ini jika aplikasi pembayaran meminta input kode QRIS."
                                    : "Tekan tombol di bawah untuk membuat QRIS pembayaran melalui Midtrans."}
                        </p>
                        {payment.qr_string && (
                            <div style={{ width: "100%", overflowWrap: "anywhere", padding: 12, borderRadius: 8, background: "#f5f2ec", fontSize: 12, textAlign: "left" }}>
                                <strong>QR String</strong>
                                <p>{payment.qr_string}</p>
                                <button type="button" onClick={() => copyText(payment.qr_string, "Kode QRIS berhasil disalin.")}>Salin kode QRIS</button>
                            </div>
                        )}
                    </div>

                    <div className={styles.paymentHint}>
                        <span className="material-symbols-outlined">qr_code_scanner</span>
                        <span>
                            Anda dapat memindai QRIS menggunakan aplikasi bank atau
                            e-wallet yang mendukung QRIS.
                        </span>
                    </div>

                    <button
                        type="button"
                        className={styles.payButton}
                        onClick={handlePayment}
                        disabled={paying || isExpired || isPaid}
                    >
                        {paying ? (
                            <>
                                <span className={styles.spinner} />
                                Menyiapkan pembayaran...
                            </>
                        ) : isPaid ? (
                            "Pembayaran Telah Berhasil"
                        ) : isExpired ? (
                            "Waktu Pembayaran Berakhir"
                        ) : (
                            <>
                                {payment.qris_url || payment.qr_string ? "Muat Ulang QRIS" : "Buat QRIS"}
                                <span className="material-symbols-outlined">arrow_forward</span>
                            </>
                        )}
                    </button>

                    <p className={styles.midtransNote}>
                        <span className="material-symbols-outlined">lock</span>
                        Transaksi aman dan terverifikasi melalui Midtrans.
                    </p>
                </section>

                <section className={styles.statusActions}>
                    <button
                        type="button"
                        className={styles.checkButton}
                        onClick={handleCheckStatus}
                        disabled={checking}
                    >
                        <span
                            className={`material-symbols-outlined ${checking ? styles.spinning : ""
                                }`}
                        >
                            sync
                        </span>
                        {checking ? "Memeriksa status..." : "Cek Status Pembayaran"}
                    </button>

                    {error && <p className={styles.errorMessage}>{error}</p>}
                </section>

                <section className={styles.reservationSummary}>
                    <div className={styles.summaryHeading}>
                        <span className="material-symbols-outlined">event_available</span>
                        <h2>Ringkasan Reservasi</h2>
                    </div>

                    <div className={styles.summaryRow}>
                        <span>Kode Reservasi</span>
                        <strong>{booking.booking_code || "-"}</strong>
                    </div>

                    <div className={styles.summaryRow}>
                        <span>Tanggal & Waktu</span>
                        <strong>{formatDate(reservation.starts_at)}</strong>
                    </div>

                    <div className={styles.summaryRow}>
                        <span>Jumlah Tamu</span>
                        <strong>{reservation.party_size || 0} orang</strong>
                    </div>

                    <div className={styles.summaryRow}>
                        <span>Meja</span>
                        <strong>
                            {tables.map((table) => table.table_code).join(", ") || "-"}
                        </strong>
                    </div>
                </section>

                <section className={styles.helpCard}>
                    <div className={styles.helpIcon}>
                        <span className="material-symbols-outlined">support_agent</span>
                    </div>

                    <div>
                        <h3>Kendala saat membayar?</h3>
                        <p>Kasir Naichi siap membantu proses pembayaran Anda.</p>
                    </div>
                </section>

                <footer className={styles.footer}>
                    <p>NAICHI CAFE</p>
                    <span>Hospitality in Every Moment.</span>
                </footer>
            </div>
        </main>
    );
}
