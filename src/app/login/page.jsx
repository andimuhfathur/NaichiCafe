
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Noto_Serif, Plus_Jakarta_Sans } from "next/font/google";
import {
    loginUser,
    getRoleRedirect,
} from "../services/authService";
import styles from "./page.module.css";

const notoSerif = Noto_Serif({
    subsets: ["latin"],
    variable: "--font-noto-serif",
});

const jakartaSans = Plus_Jakarta_Sans({
    subsets: ["latin"],
    variable: "--font-jakarta",
});

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [currentYear, setCurrentYear] = useState(null);

    useEffect(() => {
        setCurrentYear(new Date().getFullYear());
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();

        if (loading) return;

        setError("");
        setLoading(true);

        try {
            const { user } = await loginUser({
                email: email.trim(),
                password,
            });

            router.replace(getRoleRedirect(user.role));
        } catch (err) {
            setError(
                err.message || "Terjadi kesalahan saat menghubungkan ke server."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main
            className={`${styles.page} ${notoSerif.variable} ${jakartaSans.variable}`}
        >
            <section className={styles.loginShell}>
                {/* Branding Panel */}
                <aside className={styles.brandPanel}>
                    <div className={styles.brandContent}>
                        <div className={styles.brandLogo}>
                            <span className={styles.logoMark}>N</span>
                            <span className={styles.brandName}>Naichi Cafe</span>
                        </div>

                        <div className={styles.brandMessage}>
                            <span className={styles.eyebrow}>
                                NAICHI MANAGEMENT SYSTEM
                            </span>

                            <h1>
                                Setiap detail,
                                <br />
                                <em>sebuah pengalaman.</em>
                            </h1>

                            <p>
                                Kelola operasional Naichi dengan lebih teratur.
                                Dari pesanan hingga pelayanan, semuanya dalam
                                satu tempat.
                            </p>
                        </div>

                        <div className={styles.brandDecoration}>
                            <div className={styles.circleLarge} />
                            <div className={styles.circleSmall} />
                            <div className={styles.decorationText}>
                                <span>OMOTENASHI</span>
                                <span>Hospitality with intention.</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.brandBottom}>
                        <span>NAICHI CAFE</span>
                        <span>INTERNAL MANAGEMENT PORTAL</span>
                    </div>
                </aside>

                {/* Login Form */}
                <section className={styles.formPanel}>
                    <div className={styles.formContainer}>
                        <div className={styles.mobileBrand}>
                            <span className={styles.mobileLogo}>N</span>
                            <span>Naichi Cafe</span>
                        </div>

                        <div className={styles.formHeading}>
                            <span className={styles.eyebrow}>
                                SELAMAT DATANG KEMBALI
                            </span>

                            <h2>Masuk ke akun Anda</h2>

                            <p>
                                Gunakan akun staf yang telah terdaftar
                                untuk mengakses sistem Naichi.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.inputGroup}>
                                <label htmlFor="email">Alamat Email</label>

                                <div className={styles.inputWrapper}>
                                    <span className={styles.inputIcon}>
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <rect
                                                x="3"
                                                y="5"
                                                width="18"
                                                height="14"
                                                rx="2"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                            />
                                            <path
                                                d="m4 7 8 6 8-6"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </span>

                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="nama@naichi.com"
                                        autoComplete="username"
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        required
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className={styles.inputGroup}>
                                <div className={styles.labelRow}>
                                    <label htmlFor="password">Kata Sandi</label>
                                </div>

                                <div className={styles.inputWrapper}>
                                    <span className={styles.inputIcon}>
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <rect
                                                x="4"
                                                y="10"
                                                width="16"
                                                height="11"
                                                rx="2"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                            />
                                            <path
                                                d="M8 10V7a4 4 0 1 1 8 0v3"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                            />
                                            <circle cx="12" cy="15.5" r="1" fill="currentColor" />
                                        </svg>
                                    </span>

                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Masukkan kata sandi"
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        required
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className={styles.passwordToggle}
                                        onClick={() => setShowPassword((value) => !value)}
                                        aria-label={
                                            showPassword
                                                ? "Sembunyikan kata sandi"
                                                : "Tampilkan kata sandi"
                                        }
                                    >
                                        {showPassword ? (
                                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                <path
                                                    d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"
                                                    stroke="currentColor"
                                                    strokeWidth="1.7"
                                                    strokeLinecap="round"
                                                />
                                                <path
                                                    d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.2 0 8.5 5 9 7-.2.8-1 2.1-2.2 3.3M6.2 6.2C4.1 7.5 2.4 10 2 12c.5 2 3.8 7 10 7 1 0 2-.2 2.9-.5"
                                                    stroke="currentColor"
                                                    strokeWidth="1.7"
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                        ) : (
                                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                <path
                                                    d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"
                                                    stroke="currentColor"
                                                    strokeWidth="1.7"
                                                />
                                                <circle
                                                    cx="12"
                                                    cy="12"
                                                    r="3"
                                                    stroke="currentColor"
                                                    strokeWidth="1.7"
                                                />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className={styles.errorMessage} role="alert">
                                    <span className={styles.errorIcon}>!</span>
                                    <span>{error}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                className={styles.submitButton}
                                disabled={loading || !email.trim() || !password}
                            >
                                {loading ? (
                                    <>
                                        <span className={styles.spinner} />
                                        Memeriksa akun...
                                    </>
                                ) : (
                                    <>
                                        Masuk ke Dashboard
                                        <span aria-hidden="true">→</span>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className={styles.securityNote}>
                            <span className={styles.securityIcon}>
                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path
                                        d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="m9 12 2 2 4-4"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </span>

                            <p>
                                Akses terbatas untuk akun staf Naichi yang
                                telah terdaftar.
                            </p>
                        </div>

                        <div className={styles.formFooter}>
                            <span>Naichi Cafe</span>
                            <span>
                                © {currentYear ?? "Naichi"} All rights reserved.
                            </span>
                        </div>
                    </div>
                </section>
            </section>
        </main>
    );
}
