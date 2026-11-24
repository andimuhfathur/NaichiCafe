
import styles from "./kitchenHeader.module.css";

export default function KitchenHeader({ station }) {
    const isFood = station === "food";

    return (
        <header className={styles.header}>
            <div>
                <span className={styles.breadcrumb}>
                    NAICHI / KITCHEN
                </span>

                <h2>{isFood ? "Dapur" : "Barista"}</h2>
            </div>

            <div className={styles.right}>
                <div className={styles.stationInfo}>
                    <span className={styles.dot} />
                    <span>{isFood ? "Food Station" : "Beverage Station"}</span>
                </div>

                <div className={styles.avatar}>
                    {isFood ? "D" : "B"}
                </div>
            </div>
        </header>
    );
}
