
"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { checkInBooking } from "../../services/dineInService";
import styles from "./page.module.css";

function CheckInFallback() {
    return (
        <main className={styles.page}>
            <div className={styles.loadingCard}>
                <div className={styles.spinner} />
                <p>Memuat halaman check-in...</p>
            </div>
        </main>
    );
}

function CheckInContent() {
    const params = useParams();
    const router = useRouter();

    const tableCode = String(params.tableCode || "").toUpperCase();

    const [bookingCode, setBookingCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleCheckIn(event) {
        event.preventDefault();

        const normalizedBookingCode = bookingCode.trim().toUpperCase();

        if (!normalizedBookingCode) {
            setError("Masukkan booking code terlebih dahulu.");
            return;
        }

        if (!tableCode) {
            setError("Kode meja tidak ditemukan. Silakan pindai ulang QR meja.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const session = await checkInBooking(
                normalizedBookingCode,
                tableCode
            );

            if (!session?.session_code) {
                throw new Error("Data sesi tidak ditemukan.");
            }

            router.replace(
                `/dine-in/${encodeURIComponent(session.session_code)}`
            );
        } catch (err) {
            setError(
                err.message || "Check-in gagal. Periksa booking code kamu."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className={styles.page}>
            <div className={styles.backgroundShapeOne} />
            <div className={styles.backgroundShapeTwo} />

            {/* Header */}
            <header className={styles.header}>
                <div className={styles.headerInner}>
                    <div className={styles.brand}>
                        <div className={styles.logo}>
                            <span className="material-symbols-outlined">
                                restaurant
                            </span>
                        </div>

                        <div>
                            <h1>Naichi Cafe</h1>
                            <p>RESTAURANT & HOSPITALITY</p>
                        </div>
                    </div>

                    <div className={styles.headerBadge}>
                        <span className={styles.onlineDot} />
                        Reservation
                    </div>
                </div>
            </header>

            {/* Main */}
            <section className={styles.main}>
                <div className={styles.layout}>
                    {/* Intro */}
                    <div className={styles.intro}>
                        <div className={styles.introIcon}>
                            <span className="material-symbols-outlined">
                                event_available
                            </span>
                        </div>

                        <span className={styles.eyebrow}>
                            YOUR TABLE IS WAITING
                        </span>

                        <h2>
                            Selamat
                            <br />
                            <span>Datang.</span>
                        </h2>

                        <p>
                            Kami telah menyiapkan meja untukmu. Masukkan
                            booking code untuk melanjutkan reservasi
                            dan menikmati waktu di Naichi Cafe.
                        </p>

                        <div className={styles.introDecoration}>
                            <span />
                            <span />
                            <span />
                        </div>
                    </div>

                    {/* Form */}
                    <div className={styles.formCard}>
                        <div className={styles.formHeader}>
                            <div>
                                <span className={styles.formEyebrow}>
                                    RESERVATION CHECK-IN
                                </span>

                                <h3>Konfirmasi Reservasi</h3>

                                <p>
                                    Masukkan kode booking untuk memulai
                                    sesi kunjunganmu.
                                </p>
                            </div>

                            <div className={styles.formHeaderIcon}>
                                <span className="material-symbols-outlined">
                                    confirmation_number
                                </span>
                            </div>
                        </div>

                        {/* Table Information */}
                        <div className={styles.tableCard}>
                            <div className={styles.tableCardIcon}>
                                <span className="material-symbols-outlined">
                                    table_restaurant
                                </span>
                            </div>

                            <div className={styles.tableCardText}>
                                <span>RESERVATION TABLE</span>
                                <strong>{tableCode || "N/A"}</strong>
                            </div>

                            <div className={styles.tableCardStatus}>
                                <span />
                                Reserved
                            </div>
                        </div>

                        <form onSubmit={handleCheckIn}>
                            <div className={styles.inputGroup}>
                                <label htmlFor="bookingCode">
                                    Booking Code
                                </label>

                                <span className={styles.inputDescription}>
                                    Kode reservasi yang kamu terima
                                    setelah menyelesaikan pemesanan.
                                </span>

                                <div className={styles.inputWrapper}>
                                    <span className="material-symbols-outlined">
                                        confirmation_number
                                    </span>

                                    <input
                                        id="bookingCode"
                                        name="booking_code"
                                        type="text"
                                        value={bookingCode}
                                        onChange={(event) => {
                                            setBookingCode(
                                                event.target.value.toUpperCase()
                                            );
                                            setError("");
                                        }}
                                        placeholder="NC-RSV-XXXXXXXX"
                                        autoComplete="off"
                                        autoCapitalize="characters"
                                        spellCheck="false"
                                        disabled={loading}
                                    />

                                    {bookingCode && (
                                        <button
                                            type="button"
                                            className={styles.clearButton}
                                            onClick={() => {
                                                setBookingCode("");
                                                setError("");
                                            }}
                                            aria-label="Hapus booking code"
                                            disabled={loading}
                                        >
                                            <span className="material-symbols-outlined">
                                                close
                                            </span>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {error && (
                                <div
                                    className={styles.errorMessage}
                                    role="alert"
                                >
                                    <span className="material-symbols-outlined">
                                        error
                                    </span>
                                    <p>{error}</p>
                                </div>
                            )}

                            <button
                                type="submit"
                                className={styles.submitButton}
                                disabled={loading || !bookingCode.trim()}
                            >
                                {loading ? (
                                    <>
                                        <span className={styles.buttonSpinner} />
                                        Memproses Check-in
                                    </>
                                ) : (
                                    <>
                                        Check-in Sekarang
                                        <span className="material-symbols-outlined">
                                            arrow_forward
                                        </span>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className={styles.securityNote}>
                            <span className="material-symbols-outlined">
                                verified_user
                            </span>

                            <p>
                                Data reservasi akan diverifikasi sebelum
                                sesi kunjungan dimulai.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <footer className={styles.footer}>
                    <div className={styles.footerLine} />

                    <p>NAICHI CAFE</p>

                    <span>
                        A place to pause and enjoy.
                    </span>

                    <div className={styles.footerCopyright}>
                        © {new Date().getFullYear()} Naichi Cafe. All rights reserved.
                    </div>
                </footer>
            </section>
        </main>
    );
}

export default function CheckInPage() {
    return (
        <Suspense fallback={<CheckInFallback />}>
            <CheckInContent />
        </Suspense>
    );
}
