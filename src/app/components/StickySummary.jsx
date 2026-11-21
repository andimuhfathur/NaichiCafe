
import styles from "../booking/booking.module.css";
import {
    RESERVATION_DP,
    formatCurrency,
} from "../lib/booking";

export default function StickySummary({
    selectedTableIds,
    selectedTableNames,
    totalCapacity,
    guestCount,
    loading,
    error,
    hasEnoughCapacity,
    onContinue,
}) {
    return (
        <div className={styles.stickySummary}>
            <div className={styles.summaryInner}>
                <div className={styles.summaryTop}>
                    <div className={styles.summaryTable}>
                        <div className={styles.summaryIcon}>
                            <span className="material-symbols-outlined">
                                chair
                            </span>
                        </div>

                        <div>
                            <strong>
                                {selectedTableIds.length > 0
                                    ? `Meja ${selectedTableNames.join(", ")}`
                                    : "Pilih meja"}
                            </strong>

                            <span>
                                {selectedTableIds.length > 0
                                    ? `${totalCapacity} kapasitas · ${guestCount} tamu`
                                    : "Belum ada meja dipilih"}
                            </span>
                        </div>
                    </div>

                    <div className={styles.dpInfo}>
                        <span>DP Reservasi</span>
                        <strong>
                            {formatCurrency(RESERVATION_DP)}
                        </strong>
                    </div>
                </div>

                <div className={styles.preorderNotice}>
                    <span className="material-symbols-outlined">
                        redeem
                    </span>
                    Pre-order menu = Bebas DP (Rp 0)
                </div>

                <button
                    type="button"
                    className={styles.preorderButton}
                    onClick={() => onContinue("preorder")}
                    disabled={
                        loading ||
                        !!error ||
                        selectedTableIds.length === 0 ||
                        !hasEnoughCapacity
                    }
                >
                    Pre-Order Menu 

                    <span className="material-symbols-outlined">
                        arrow_forward
                    </span>
                </button>

                <button
                    type="button"
                    className={styles.reservationButton}
                    onClick={() => onContinue("reservation")}
                    disabled={
                        loading ||
                        !!error ||
                        selectedTableIds.length === 0 ||
                        !hasEnoughCapacity
                    }
                >
                    Reservasi Meja Saja (DP Rp 20.000)

                    <span className="material-symbols-outlined">
                        chevron_right
                    </span>
                </button>
            </div>
        </div>
    );
}
