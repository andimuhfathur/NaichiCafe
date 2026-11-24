
import Link from "next/link";
import styles from "./kitchenSidebar.module.css";

const NAVIGATION = [
    {
        station: "food",
        href: "/kitchen/food",
        label: "KDS Dapur",
        description: "Makanan",
        icon: "restaurant",
    },
    {
        station: "bar",
        href: "/kitchen/bar",
        label: "KDS Barista",
        description: "Minuman",
        icon: "local_cafe",
    },
];

export default function KitchenSidebar({ station }) {
    return (
        <aside className={styles.sidebar}>
            <div className={styles.brand}>
                <div className={styles.brandMark}>N</div>
                <div>
                    <strong>NAICHI</strong>
                    <span>Kitchen System</span>
                </div>
            </div>

            <div className={styles.sectionLabel}>WORKSPACE</div>

            <nav className={styles.navigation}>
                {NAVIGATION.map((item) => {
                    const active = station === item.station;

                    return (
                        <Link
                            key={item.station}
                            href={item.href}
                            className={active ? styles.activeLink : styles.link}
                        >
                            <span className={styles.navIcon}>
                                {item.icon === "restaurant" ? "🍳" : "☕"}
                            </span>

                            <span className={styles.navText}>
                                <strong>{item.label}</strong>
                                <small>{item.description}</small>
                            </span>

                            {active && <span className={styles.activeDot} />}
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.sidebarFooter}>
                <span className={styles.statusDot} />
                Sistem operasional
            </div>
        </aside>
    );
}
