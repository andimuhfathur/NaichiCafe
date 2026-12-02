import styles from "./settlementInfo.module.css";
import { formatDateTime } from "../utils/formatters";

export default function SettlementInfo({ settlement }) {
    if (!settlement) return null;

    const statusLabel = {
        paid: "Lunas",
        pending: "Menunggu pembayaran",
    };

    return (
        <section className={styles.settlementInfo}>
            <strong>Informasi pembayaran</strong>

            <span>
                Kode: {settlement.settlement_code}
            </span>

            <span>
                Status: {statusLabel[settlement.status] || settlement.status}
            </span>

            {settlement.paid_at && (
                <span>
                    Dibayar: {formatDateTime(settlement.paid_at)}
                </span>
            )}
        </section>
    );
}