import styles from "./bottomNavigation.module.css";

export default function BottomNavigation({
    activeTab,
    orderCount,
    onChangeTab,
    onCallStaff,
    onHelp,
}) {
    return (
        <nav className={styles.bottomNav}>
            <button
                type="button"
                className={
                    activeTab === "menu"
                        ? styles.navActive
                        : styles.navItem
                }
                onClick={() => onChangeTab("menu")}
            >
                <span className="material-symbols-outlined">
                    restaurant_menu
                </span>
                <small>Menu</small>
            </button>

            <button
                type="button"
                className={
                    activeTab === "pesanan"
                        ? styles.navActive
                        : styles.navItem
                }
                onClick={() => onChangeTab("pesanan")}
            >
                <span className="material-symbols-outlined">
                    receipt_long
                </span>

                <small>Pesanan</small>

                {orderCount > 0 && (
                    <span className={styles.navCount}>
                        {orderCount}
                    </span>
                )}
            </button>

            <button
                type="button"
                className={styles.navItem}
                onClick={onCallStaff}
            >
                <span className="material-symbols-outlined">
                    concierge
                </span>
                <small>Panggil Staf</small>
            </button>

            <button
                type="button"
                className={styles.navItem}
                onClick={onHelp}
            >
                <span className="material-symbols-outlined">
                    info
                </span>
                <small>Bantuan</small>
            </button>
        </nav>
    );
}