
"use client";

import { useState } from "react";
import { cashierService } from "../../services/cashierService";
import styles from "../../cashier/cashier.module.css";

export default function PaymentPanel({
    detail,
    rupiah,
    processing,
    onPaymentSuccess,
    onCompleteSession,
}) {
    const [method, setMethod] = useState("cash");
    const [reference, setReference] = useState("");
    const [notes, setNotes] = useState("");
    const [localLoading, setLocalLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [qrisUrl, setQrisUrl] = useState("");

    const settlement = detail.settlement;
    const summary = settlement?.summary || {};

    const isPaid = settlement?.status === "paid";
    const amountDue = Number(summary.amount_due || 0);

    const busy = processing || localLoading;

    const payments = settlement?.payments || [];

    const paidPayments = payments.filter(
        (payment) => payment.status === "paid"
    );

    const submitPayment = async (event) => {
        event.preventDefault();

        if (!settlement?.id || isPaid || busy) return;

        setPaymentError("");
        setLocalLoading(true);

        try {
            let response;

            if (method === "cash") {
                response = await cashierService.payCash(
                    settlement.id,
                    {
                        reference: reference.trim() || null,
                        notes: notes.trim() || null,
                    }
                );
            } else if (method === "transfer") {
                if (!reference.trim()) {
                    setPaymentError(
                        "Nomor referensi transfer wajib diisi."
                    );
                    return;
                }

                response = await cashierService.payTransfer(
                    settlement.id,
                    {
                        reference: reference.trim(),
                        notes: notes.trim() || null,
                    }
                );
            } else if (method === "qris") {
                response = await cashierService.payQris(
                    settlement.id
                );
            }

            const payment = response?.data;

            if (method === "qris") {
                if (!payment?.redirect_url) {
                    throw new Error(
                        "Transaksi QRIS dibuat, tetapi redirect URL tidak tersedia."
                    );
                }

                setQrisUrl(payment.redirect_url);

                window.open(
                    payment.redirect_url,
                    "_blank",
                    "noopener,noreferrer"
                );

                await onPaymentSuccess(
                    "Transaksi QRIS disiapkan. Menunggu konfirmasi pembayaran."
                );
            } else {
                setReference("");
                setNotes("");

                await onPaymentSuccess(
                    method === "cash"
                        ? "Pembayaran tunai berhasil dicatat."
                        : "Pembayaran transfer berhasil dicatat."
                );
            }
        } catch (error) {
            setPaymentError(
                error.message || "Pembayaran gagal diproses."
            );
        } finally {
            setLocalLoading(false);
        }
    };

    if (!settlement) {
        return (
            <section className={styles.paymentPanel}>
                <div className={styles.paymentLocked}>
                    <div className={styles.lockIcon}>⌑</div>
                    <h3>Pembayaran belum tersedia</h3>
                    <p>
                        Buat settlement terlebih dahulu sebelum
                        menerima pembayaran pelanggan.
                    </p>
                </div>
            </section>
        );
    }

    return (
        <section className={styles.paymentPanel}>
            <div className={styles.paymentHeading}>
                <div>
                    <span className={styles.eyebrow}>
                        PAYMENT TERMINAL
                    </span>
                    <h3>Pembayaran</h3>
                    <p>
                        Settlement {settlement.settlement_code}
                    </p>
                </div>

                <span
                    className={`${styles.statusPill} ${isPaid
                            ? styles.statusPaid
                            : styles.statusPending
                        }`}
                >
                    {isPaid ? "LUNAS" : "MENUNGGU"}
                </span>
            </div>

            <div className={styles.paymentAmount}>
                <span>Total tagihan</span>
                <strong>{rupiah(amountDue)}</strong>
                <small>
                    Nilai final dari settlement backend
                </small>
            </div>

            {isPaid ? (
                <div className={styles.paidState}>
                    <div className={styles.paidIcon}>✓</div>
                    <h4>Pembayaran telah lunas</h4>
                    <p>
                        Pembayaran terkonfirmasi. Sesi masih aktif
                        sampai kasir menyelesaikannya.
                    </p>
                </div>
            ) : (
                <>
                    <div className={styles.methodTitle}>
                        Pilih metode pembayaran
                    </div>

                    <div className={styles.methodGrid}>
                        <button
                            type="button"
                            className={
                                method === "cash"
                                    ? styles.methodActive
                                    : styles.methodButton
                            }
                            onClick={() => {
                                setMethod("cash");
                                setPaymentError("");
                            }}
                        >
                            <span className={styles.methodIcon}>Rp</span>
                            <strong>Tunai</strong>
                            <small>Cash</small>
                        </button>

                        <button
                            type="button"
                            className={
                                method === "qris"
                                    ? styles.methodActive
                                    : styles.methodButton
                            }
                            onClick={() => {
                                setMethod("qris");
                                setPaymentError("");
                            }}
                        >
                            <span className={styles.methodIcon}>▦</span>
                            <strong>QRIS</strong>
                            <small>Midtrans</small>
                        </button>

                        <button
                            type="button"
                            className={
                                method === "transfer"
                                    ? styles.methodActive
                                    : styles.methodButton
                            }
                            onClick={() => {
                                setMethod("transfer");
                                setPaymentError("");
                            }}
                        >
                            <span className={styles.methodIcon}>↗</span>
                            <strong>Transfer</strong>
                            <small>Bank</small>
                        </button>
                    </div>

                    <form
                        className={styles.paymentForm}
                        onSubmit={submitPayment}
                    >
                        {method === "cash" && (
                            <>
                                <label>
                                    Referensi (opsional)
                                    <input
                                        value={reference}
                                        onChange={(event) =>
                                            setReference(event.target.value)
                                        }
                                        maxLength={150}
                                        placeholder="Catatan transaksi"
                                    />
                                </label>

                                <div className={styles.infoNote}>
                                    Pastikan uang tunai sudah diterima
                                    sebelum mencatat pembayaran.
                                </div>
                            </>
                        )}

                        {method === "transfer" && (
                            <>
                                <label>
                                    Nomor referensi transfer *
                                    <input
                                        value={reference}
                                        onChange={(event) =>
                                            setReference(event.target.value)
                                        }
                                        maxLength={150}
                                        required
                                        placeholder="Masukkan nomor referensi"
                                    />
                                </label>

                                <div className={styles.infoNote}>
                                    Pembayaran transfer hanya boleh
                                    dicatat setelah kasir memverifikasi
                                    dana masuk.
                                </div>
                            </>
                        )}

                        {method === "qris" && (
                            <div className={styles.infoNote}>
                                Sistem akan membuat transaksi QRIS
                                melalui Midtrans. Setelah itu, buka
                                halaman pembayaran dan tunggu konfirmasi
                                dari backend.
                            </div>
                        )}

                        <label>
                            Catatan (opsional)
                            <textarea
                                value={notes}
                                onChange={(event) =>
                                    setNotes(event.target.value)
                                }
                                maxLength={1000}
                                rows={2}
                                placeholder="Catatan pembayaran..."
                            />
                        </label>

                        {paymentError && (
                            <div className={styles.paymentError}>
                                {paymentError}
                            </div>
                        )}

                        <button
                            className={styles.payButton}
                            type="submit"
                            disabled={busy || amountDue <= 0}
                        >
                            {busy
                                ? "Memproses pembayaran..."
                                : method === "qris"
                                    ? "Buat Pembayaran QRIS"
                                    : `Konfirmasi ${method === "cash" ? "Tunai" : "Transfer"}`}
                        </button>
                    </form>

                    {qrisUrl && (
                        <button
                            type="button"
                            className={styles.openQrisButton}
                            onClick={() =>
                                window.open(
                                    qrisUrl,
                                    "_blank",
                                    "noopener,noreferrer"
                                )
                            }
                        >
                            Buka ulang halaman QRIS ↗
                        </button>
                    )}
                </>
            )}

            {payments.length > 0 && (
                <div className={styles.paymentHistory}>
                    <h4>Riwayat pembayaran</h4>

                    {payments.map((payment) => (
                        <div
                            className={styles.historyItem}
                            key={payment.payment_code}
                        >
                            <div>
                                <strong>
                                    {payment.method?.toUpperCase() || "PAYMENT"}
                                </strong>
                                <small>{payment.payment_code}</small>
                            </div>

                            <div>
                                <strong>{rupiah(payment.amount)}</strong>
                                <span
                                    className={
                                        payment.status === "paid"
                                            ? styles.historyPaid
                                            : styles.historyPending
                                    }
                                >
                                    {payment.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isPaid && (
                <div className={styles.completeBox}>
                    <div>
                        <strong>Pembayaran selesai</strong>
                        <p>
                            Pastikan seluruh pesanan telah disajikan
                            sebelum mengakhiri sesi.
                        </p>
                    </div>

                    <button
                        className={styles.completeButton}
                        onClick={onCompleteSession}
                        disabled={busy}
                    >
                        {busy
                            ? "Memproses..."
                            : "Selesaikan Sesi & Lepaskan Meja"}
                    </button>
                </div>
            )}
        </section>
    );
}
