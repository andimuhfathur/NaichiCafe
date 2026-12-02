
"use client";

import styles from "../../cashier/cashier.module.css";

function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

export default function SessionDetail({
    detail,
    rupiah,
    onCreateSettlement,
    processing,
}) {
    const settlement = detail.settlement;
    const summary = settlement?.summary || {};

    const orders = detail.orders || [];

    const canCreateSettlement =
        !settlement &&
        detail.status === "active";

    const isPaid = settlement?.status === "paid";

    return (
        <section className={styles.detailPanel}>
            <div className={styles.detailHeading}>
                <div>
                    <span className={styles.eyebrow}>
                        DETAIL TRANSAKSI
                    </span>

                    <h3>{detail.session_code}</h3>

                    <p>
                        Dimulai {formatDate(detail.started_at)}
                    </p>
                </div>

                <span
                    className={`${styles.statusPill} ${isPaid
                            ? styles.statusPaid
                            : styles.statusPending
                        }`}
                >
                    {isPaid
                        ? "Pembayaran lunas"
                        : settlement
                            ? "Menunggu pembayaran"
                            : "Belum settlement"}
                </span>
            </div>

            <div className={styles.customerInfo}>
                <div>
                    <span>Pelanggan</span>
                    <strong>
                        {detail.booking?.customer_name ||
                            detail.customer?.name ||
                            "Pelanggan dine-in"}
                    </strong>
                </div>

                <div>
                    <span>Jumlah tamu</span>
                    <strong>
                        {detail.booking?.party_size ||
                            detail.customer?.party_size ||
                            "-"} orang
                    </strong>
                </div>

                <div>
                    <span>Meja</span>
                    <strong>
                        {(detail.tables || [])
                            .map((table) => table.table_code)
                            .filter(Boolean)
                            .join(", ") || "-"}
                    </strong>
                </div>
            </div>

            <div className={styles.sectionTitle}>
                <div>
                    <h4>Rincian pesanan</h4>
                    <p>{orders.length} transaksi pesanan</p>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className={styles.noOrders}>
                    Belum ada pesanan pada sesi ini.
                </div>
            ) : (
                <div className={styles.orderList}>
                    {orders.map((order) => (
                        <div
                            className={styles.orderGroup}
                            key={order.id}
                        >
                            <div className={styles.orderHeader}>
                                <strong>
                                    {order.order_code ||
                                        `Order #${order.id}`}
                                </strong>

                                <span>
                                    {order.status || "Pesanan"}
                                </span>
                            </div>

                            {(order.items || []).map((item) => {
                                const cancelled =
                                    item.status === "cancelled";

                                const options =
                                    item.options ||
                                    item.order_item_options ||
                                    [];

                                return (
                                    <div
                                        className={styles.orderItem}
                                        key={item.id}
                                    >
                                        <div className={styles.itemMain}>
                                            <strong>
                                                {item.menu?.name ||
                                                    item.menu_name ||
                                                    item.name ||
                                                    "Menu"}
                                            </strong>

                                            <span>
                                                {item.quantity || 1} ×{" "}
                                                {rupiah(
                                                    item.unit_price ??
                                                    item.price
                                                )}
                                            </span>

                                            {options.map((option, index) => (
                                                <small key={option.id || index}>
                                                    +{" "}
                                                    {option.option?.name ||
                                                        option.name ||
                                                        option.option_name ||
                                                        "Tambahan"}
                                                </small>
                                            ))}
                                        </div>

                                        <div className={styles.itemRight}>
                                            <strong>
                                                {cancelled
                                                    ? "Dibatalkan"
                                                    : rupiah(
                                                        item.subtotal ??
                                                        item.total_price ??
                                                        (
                                                            Number(item.unit_price || item.price || 0) *
                                                            Number(item.quantity || 1)
                                                        )
                                                    )}
                                            </strong>

                                            <span
                                                className={
                                                    cancelled
                                                        ? styles.cancelledText
                                                        : styles.itemStatus
                                                }
                                            >
                                                {item.status || "received"}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            )}

            <div className={styles.runningTotal}>
                <div>
                    <span>Estimasi berjalan</span>
                    <strong>
                        {rupiah(
                            detail.running_total?.amount_due ??
                            detail.running_total?.gross_amount ??
                            detail.running_total
                        )}
                    </strong>
                </div>

                <small>
                    Nilai ini merupakan estimasi backend sebelum settlement.
                </small>
            </div>

            <div className={styles.sectionTitle}>
                <div>
                    <h4>Ringkasan pembayaran</h4>
                    <p>Perhitungan resmi dari backend</p>
                </div>
            </div>

            {settlement ? (
                <div className={styles.settlementBox}>
                    <div className={styles.settlementCode}>
                        <span>Kode settlement</span>
                        <strong>{settlement.settlement_code}</strong>
                    </div>

                    <div className={styles.moneyRow}>
                        <span>Subtotal</span>
                        <strong>{rupiah(summary.subtotal)}</strong>
                    </div>

                    <div className={styles.moneyRow}>
                        <span>
                            Pajak ({summary.tax?.rate ?? 0}%)
                        </span>
                        <strong>
                            {rupiah(summary.tax?.amount)}
                        </strong>
                    </div>

                    <div className={styles.moneyRow}>
                        <span>
                            Service charge (
                            {summary.service_charge?.rate ?? 0}%)
                        </span>
                        <strong>
                            {rupiah(summary.service_charge?.amount)}
                        </strong>
                    </div>

                    <div className={styles.moneyRow}>
                        <span>Total kotor</span>
                        <strong>
                            {rupiah(summary.gross_amount)}
                        </strong>
                    </div>

                    <div className={styles.moneyRow}>
                        <span>Kredit DP booking</span>
                        <strong className={styles.creditValue}>
                            - {rupiah(summary.booking_dp_credit)}
                        </strong>
                    </div>

                    <div className={styles.grandTotal}>
                        <span>Total harus dibayar</span>
                        <strong>{rupiah(summary.amount_due)}</strong>
                    </div>

                    <div className={styles.settlementStatus}>
                        Status: <strong>{settlement.status}</strong>
                    </div>
                </div>
            ) : (
                <div className={styles.createSettlementBox}>
                    <div>
                        <strong>Settlement belum dibuat</strong>
                        <p>
                            Buat settlement untuk mengunci total transaksi
                            dan memulai proses pembayaran.
                        </p>
                    </div>

                    <button
                        className={styles.primaryButton}
                        onClick={onCreateSettlement}
                        disabled={processing || orders.length === 0}
                    >
                        {processing
                            ? "Memproses..."
                            : "Buat Settlement"}
                    </button>
                </div>
            )}
        </section>
    );
}
