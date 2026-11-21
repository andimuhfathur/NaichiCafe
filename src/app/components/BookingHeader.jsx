
import styles from "../booking/booking.module.css";

export default function BookingHeader() {
    return (
        <header className={styles.header}>
            <div className={styles.brand}>
                <div className={styles.brandLogo}>N</div>

                <div>
                    <h1>Naichi Cafe</h1>
                    <span>KAFE & RESTO</span>
                </div>
            </div>

            <div className={styles.headerActions}>
                <button
                    type="button"
                    className={styles.iconButton}
                    aria-label="Bantuan reservasi"
                    title="Bantuan reservasi"
                >
                    <span className="material-symbols-outlined">
                        info
                    </span>
                </button>

                <div className={styles.profileIcon}>
                    <span className="material-symbols-outlined">
                        person
                    </span>
                </div>
            </div>
        </header>
    );
}
