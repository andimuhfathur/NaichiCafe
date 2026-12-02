import styles from "./sessionNotice.module.css";

export default function SessionNotice({
    isSessionCompleted,
    onOpenOrders,
}) {
    if (!isSessionCompleted) return null;

    return (
        <>
            <section className={styles.completedNotice}>
                <span className="material-symbols-outlined">
                    check_circle
                </span>

                <div>
                    <strong>Sesi meja telah selesai</strong>

                    <p>
                        Pesanan pada sesi ini sudah ditutup. Riwayat
                        dan ringkasan tagihan tetap dapat dilihat.
                    </p>
                </div>
            </section>

            <section className={styles.completedMenu}>
                <span className="material-symbols-outlined">
                    lock
                </span>

                <strong>Pemesanan telah ditutup</strong>

                <p>
                    Untuk melihat pesanan dan tagihan sebelumnya,
                    buka tab Pesanan.
                </p>

                <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={onOpenOrders}
                >
                    Lihat Riwayat Pesanan
                </button>
            </section>
        </>
    );
}