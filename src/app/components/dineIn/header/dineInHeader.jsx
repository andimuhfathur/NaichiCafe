import styles from "./dineInHeader.module.css";

export default function DineInHeader({
    tableNames,
    floorName,
    onCallStaff,
}) {
    return (
        <header className={styles.header}>
            <div className={styles.brand}>
                <span className={styles.brandName}>Naichi Cafe</span>

                <span className={styles.tableCaption}>
                    <span className={styles.onlineDot} />
                    {tableNames || "Sesi Meja"} • {floorName}
                </span>
            </div>

            <button
                className={styles.headerAction}
                type="button"
                aria-label="Informasi layanan"
                onClick={onCallStaff}
            >
                <span className="material-symbols-outlined">
                    room_service
                </span>
            </button>
        </header>
    );
}