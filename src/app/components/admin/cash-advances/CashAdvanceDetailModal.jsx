"use client";

import styles from "./cashAdvance.module.css";

function formatCurrency(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
}

function formatDate(value) {
    if (!value) return "-";

    return new Intl.DateTimeFormat("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
    }).format(new Date(value));
}

export default function CashAdvanceDetailModal({
    open,
    record,
    loading = false,
    onClose,
}) {
    if (!open) return null;

    const settled = record?.status === "settled";
    const payment = record?.payment;

    return (
        <div
            className={styles.modalOverlay}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                className={styles.detailModal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="cash-advance-detail-title"
            >
                <div className={styles.modalHeader}>
                    <div>
                        <span className={styles.eyebrow}>
                            DETAIL TRANSAKSI
                        </span>
                        <h2 id="cash-advance-detail-title">
                            Detail Kasbon
                        </h2>
                        <p>Informasi lengkap pencatatan kasbon pegawai.</p>
                    </div>

                    <button
                        type="button"
                        className={styles.iconButton}
                        onClick={onClose}
                        aria-label="Tutup modal"
                    >
                        ×
                    </button>
                </div>

                {loading ? (
                    <div className={styles.detailLoading}>
                        Memuat detail kasbon...
                    </div>
                ) : !record ? (
                    <div className={styles.emptyState}>
                        Data kasbon tidak ditemukan.
                    </div>
                ) : (
                    <>
                        <div className={styles.detailAmount}>
                            <span>Total Kasbon</span>
                            <strong>{formatCurrency(record.amount)}</strong>

                            <span
                                className={`${styles.statusBadge} ${settled
                                        ? styles.statusSettled
                                        : styles.statusPending
                                    }`}
                            >
                                {settled ? "Lunas" : "Belum Lunas"}
                            </span>
                        </div>

                        <div className={styles.detailGrid}>
                            <div className={styles.detailItem}>
                                <span>Pegawai</span>
                                <strong>{record.username || "-"}</strong>
                            </div>

                            <div className={styles.detailItem}>
                                <span>Status</span>
                                <strong>
                                    {settled ? "Settled" : "Pending"}
                                </strong>
                            </div>

                            <div className={styles.detailItem}>
                                <span>Dibuat oleh</span>
                                <strong>
                                    {record.creator?.name ||
                                        record.creator?.username ||
                                        record.created_by ||
                                        "-"}
                                </strong>
                            </div>

                            <div className={styles.detailItem}>
                                <span>Tanggal dibuat</span>
                                <strong>{formatDate(record.created_at)}</strong>
                            </div>

                            <div className={styles.detailItem}>
                                <span>Dilunasi oleh</span>
                                <strong>
                                    {record.settler?.name ||
                                        record.settler?.username ||
                                        record.settled_by ||
                                        "-"}
                                </strong>
                            </div>

                            <div className={styles.detailItem}>
                                <span>Tanggal pelunasan</span>
                                <strong>{formatDate(record.settled_at)}</strong>
                            </div>
                        </div>

                        <div className={styles.descriptionBox}>
                            <span>Keterangan</span>
                            <p>{record.description || "-"}</p>
                        </div>

                        {settled && (
                            <div className={styles.paymentBox}>
                                <div>
                                    <span>Catatan Pelunasan</span>
                                    <strong>Pelunasan Internal</strong>
                                </div>

                                <div>
                                    <span>Metode</span>
                                    <strong>
                                        {payment?.method || "internal"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Status Pembayaran</span>
                                    <strong>{payment?.status || "paid"}</strong>
                                </div>

                                <div>
                                    <span>Waktu Pembayaran</span>
                                    <strong>
                                        {formatDate(
                                            payment?.paid_at ||
                                            record.settled_at
                                        )}
                                    </strong>
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div className={styles.modalFooter}>
                    <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={onClose}
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
}