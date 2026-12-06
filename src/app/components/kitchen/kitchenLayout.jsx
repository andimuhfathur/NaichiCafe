
import KitchenSidebar from "./kitchenSidebar";
import KitchenHeader from "./kitchenHeader";
import styles from "./kitchenLayout.module.css";
import AiOperationsPanel from "../ai/AiOperationsPanel";

export default function KitchenLayout({ station, children }) {
    return (
        <div className={styles.layout}>
            <KitchenSidebar station={station} />

            <div className={styles.mainArea}>
                <KitchenHeader station={station} />

                <main className={styles.content}>
                    {children}
                    <AiOperationsPanel role="kitchen" />
                </main>
            </div>
        </div>
    );
}
