import styles from "./orderHistory.module.css";
import OrderCard from "./orderCard";

export default function OrderHistory({
    orders = [],
    isSessionActive,
    onOpenMenu,
}) {
    return (
        <section className={styles.orderPage}>
            <div className={styles.sectionHeading}>
                <h2>Pesanan Kamu</h2>
                <span>{orders.length} Order</span>
            </div>

            <div className={styles.orderRefreshInfo}>
                <span className="material-symbols-outlined">
                    {isSessionActive ? "sync" : "history"}
                </span>

                {isSessionActive
                    ? "Status pesanan diperbarui otomatis setiap 5 detik."
                    : "Berikut riwayat pesanan pada sesi meja ini."}
            </div>

            {orders.length === 0 ? (
                <div className={styles.emptyOrders}>
                    <span className="material-symbols-outlined">
                        receipt_long
                    </span>

                    <strong>Belum ada pesanan</strong>

                    <p>
                        Pesanan yang kamu kirim akan muncul di halaman ini.
                    </p>

                    {isSessionActive && (
                        <button
                            type="button"
                            className={styles.primaryButton}
                            onClick={onOpenMenu}
                        >
                            Lihat Menu
                        </button>
                    )}
                </div>
            ) : (
                <div className={styles.orderList}>
                    {orders.map((order) => (
                        <OrderCard key={order.id} order={order} />
                    ))}
                </div>
            )}
        </section>
    );
}