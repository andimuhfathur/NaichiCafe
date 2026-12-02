import styles from "./welcomeCard.module.css";

export default function WelcomeCard({
    tableNames,
    floorName,
    isSessionActive,
    isSessionCompleted,
}) {
    return (
        <section className={styles.welcomeCard}>
            <div className={styles.welcomeTop}>
                <span className={styles.activeBadge}>
                    <span className={styles.onlineDot} />

                    {isSessionActive
                        ? "Sesi Aktif • QR Meja"
                        : isSessionCompleted
                            ? "Sesi Selesai"
                            : "Informasi Sesi"}
                </span>

                <span className={styles.areaText}>{floorName}</span>
            </div>

            <p className={styles.welcomeLabel}>
                SELAMAT DATANG DI
            </p>

            <div className={styles.welcomeTitleRow}>
                <h1>Naichi Kafe</h1>

                <span className={styles.tableBadge}>
                    {tableNames || "Meja"}
                </span>
            </div>

            <p className={styles.welcomeDescription}>
                {isSessionCompleted
                    ? "Terima kasih telah berkunjung ke Naichi Cafe. Semoga harimu menyenangkan."
                    : "Nikmati waktu santaimu. Pilih hidangan favorit dan kami akan menyiapkannya untukmu."}
            </p>
        </section>
    );
}