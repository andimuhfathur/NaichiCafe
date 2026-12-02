import styles from "./runningTotalCard.module.css";
import { formatRupiah } from "../utils/formatters";

export default function RunningTotalCard({
    runningTotal,
    settlement,
    isSessionActive,
    isSessionCompleted,
}) {
    const isPaid = settlement?.status === "paid";

    return (
        <section className={styles.runningTotalCard}>
            <div className={styles.runningTotalHeader}>
                <div>
                    <span>NAICHI CAFE</span>
                    <h3>Ringkasan Tagihan</h3>
                </div>

                <span
                    className={
                        isPaid || isSessionCompleted
                            ? styles.settlementCompleted
                            : styles.settlementPending
                    }
                >
                    {isPaid
                        ? "Lunas"
                        : isSessionCompleted
                            ? "Sesi Selesai"
                            : "Berjalan"}
                </span>
            </div>

            {runningTotal ? (
                <>
                    <div className={styles.runningTotalRows}>
                        <div>
                            <span>Subtotal pesanan</span>
                            <strong>
                                {formatRupiah(runningTotal.subtotal)}
                            </strong>
                        </div>

                        <div>
                            <span>
                                Pajak ({runningTotal.tax?.rate || "0"}%)
                            </span>
                            <strong>
                                {formatRupiah(runningTotal.tax?.amount)}
                            </strong>
                        </div>

                        <div>
                            <span>
                                Biaya layanan (
                                {runningTotal.service_charge?.rate || "0"}%)
                            </span>
                            <strong>
                                {formatRupiah(
                                    runningTotal.service_charge?.amount
                                )}
                            </strong>
                        </div>

                        <div className={styles.grossTotalRow}>
                            <span>Total sebelum DP</span>
                            <strong>
                                {formatRupiah(runningTotal.gross_amount)}
                            </strong>
                        </div>

                        <div className={styles.dpCreditRow}>
                            <span>Kredit DP booking</span>
                            <strong>
                                − {formatRupiah(
                                    runningTotal.booking_dp_credit
                                )}
                            </strong>
                        </div>
                    </div>

                    <div className={styles.amountDueRow}>
                        <div>
                            <span>
                                {isPaid ? "Total dibayar" : "Sisa pembayaran"}
                            </span>

                            <strong>
                                {formatRupiah(runningTotal.amount_due)}
                            </strong>
                        </div>

                        <p>
                            {isSessionActive
                                ? "Pembayaran dilakukan melalui kasir setelah selesai makan."
                                : isPaid
                                    ? "Pembayaran sesi ini telah dikonfirmasi."
                                    : "Sesi ini telah ditutup."}
                        </p>
                    </div>
                </>
            ) : (
                <p className={styles.noRunningTotal}>
                    Ringkasan tagihan belum tersedia.
                </p>
            )}
        </section>
    );
}