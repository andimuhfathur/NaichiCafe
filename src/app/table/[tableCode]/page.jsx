
"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { startDineIn } from "../../services/dineInService";
import styles from "./page.module.css";

function TableEntryFallback() {
    return (
        <main className={styles.page}>
            <div className={styles.loadingCard}>
                <div className={styles.brandIcon}>
                    <span className="material-symbols-outlined">
                        restaurant
                    </span>
                </div>

                <p className={styles.brandName}>Naichi Cafe</p>
                <div className={styles.spinner} />

                <p className={styles.loadingText}>
                    Memuat informasi meja...
                </p>
            </div>
        </main>
    );
}

function TableEntryContent() {
    const params = useParams();
    const router = useRouter();

    const tableCode = String(params.tableCode || "").toUpperCase();

    const startedFor = useRef("");
    const [message, setMessage] = useState("Memeriksa status meja...");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const processTable = useCallback(async () => {
        if (!tableCode) {
            setError("Kode meja tidak ditemukan.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");
        setMessage("Memeriksa status meja...");

        try {
            const session = await startDineIn(tableCode);

            if (!session?.session_code) {
                throw new Error("Data sesi tidak ditemukan.");
            }

            router.replace(
                `/dine-in/${encodeURIComponent(session.session_code)}`
            );
        } catch (err) {
            if (
                err.status === 409 &&
                err.code === "TABLE_BOOKED"
            ) {
                router.replace(
                    `/check-in/${encodeURIComponent(tableCode)}`
                );
                return;
            }

            setError(err.message || "Gagal memeriksa status meja.");
            setLoading(false);
        }
    }, [tableCode, router]);

    useEffect(() => {
        if (!tableCode || startedFor.current === tableCode) return;

        startedFor.current = tableCode;
        processTable();
    }, [tableCode, processTable]);

    return (
        <main className={styles.page}>
            <div className={styles.backgroundShapeOne} />
            <div className={styles.backgroundShapeTwo} />

            <header className={styles.header}>
                <div className={styles.headerInner}>
                    <div>
                        <h1 className={styles.brandName}>Naichi Cafe</h1>
                        <p className={styles.brandSubtitle}>
                            A place to pause and enjoy
                        </p>
                    </div>

                    <div className={styles.headerIcon}>
                        <span className="material-symbols-outlined">
                            restaurant
                        </span>
                    </div>
                </div>
            </header>

            <section className={styles.content}>
                <div className={styles.card}>
                    <div className={styles.cardTop}>
                        <div className={styles.brandIcon}>
                            <span className="material-symbols-outlined">
                                table_restaurant
                            </span>
                        </div>

                        <span className={styles.eyebrow}>
                            WELCOME TO NAICHI
                        </span>

                        <h2 className={styles.title}>
                            Selamat Datang
                        </h2>

                        <p className={styles.description}>
                            Kami sedang menyiapkan pengalaman bersantap
                            terbaik untukmu. Mohon tunggu sebentar.
                        </p>
                    </div>

                    <div className={styles.tableInfo}>
                        <div className={styles.tableInfoIcon}>
                            <span className="material-symbols-outlined">
                                table_bar
                            </span>
                        </div>

                        <div className={styles.tableInfoText}>
                            <span className={styles.tableLabel}>
                                MEJA KAMU
                            </span>
                            <strong>{tableCode || "Tidak diketahui"}</strong>
                            <span className={styles.tableDescription}>
                                Naichi Cafe · Table Service
                            </span>
                        </div>

                        <span className={styles.tableStatusDot} />
                    </div>

                    {error ? (
                        <div className={styles.errorBox}>
                            <div className={styles.errorIcon}>
                                <span className="material-symbols-outlined">
                                    error
                                </span>
                            </div>

                            <div className={styles.errorContent}>
                                <strong>Terjadi Kesalahan</strong>
                                <p>{error}</p>
                            </div>
                        </div>
                    ) : (
                        <div className={styles.progressBox}>
                            <div className={styles.spinner} />

                            <div>
                                <strong>{message}</strong>
                                <p>
                                    Mohon jangan tutup halaman ini.
                                </p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <button
                            type="button"
                            onClick={processTable}
                            disabled={loading}
                            className={styles.primaryButton}
                        >
                            {loading ? (
                                <>
                                    <span className={styles.buttonSpinner} />
                                    Memeriksa...
                                </>
                            ) : (
                                <>
                                    Coba Lagi
                                    <span className="material-symbols-outlined">
                                        refresh
                                    </span>
                                </>
                            )}
                        </button>
                    )}

                    <div className={styles.helpText}>
                        <span className="material-symbols-outlined">
                            info
                        </span>
                        <p>
                            Jika mengalami kendala, silakan hubungi
                            staf Naichi Cafe.
                        </p>
                    </div>
                </div>

                <footer className={styles.footer}>
                    <p>NAICHI CAFE</p>
                    <span>Made for moments worth enjoying</span>
                </footer>
            </section>
        </main>
    );
}

export default function TableEntryPage() {
    return (
        <Suspense fallback={<TableEntryFallback />}>
            <TableEntryContent />
        </Suspense>
    );
}
