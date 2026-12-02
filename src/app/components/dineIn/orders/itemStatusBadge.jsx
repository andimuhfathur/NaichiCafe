import styles from "./itemStatusbadge.module.css";
import { getItemStatus } from "../utils/orderStatus";

export default function ItemStatusBadge({ status }) {
    const itemStatus = getItemStatus(status);

    return (
        <div
            className={`${styles.itemStatus} ${styles[itemStatus.className]
                }`}
        >
            <span className="material-symbols-outlined">
                {itemStatus.icon}
            </span>

            {itemStatus.label}
        </div>
    );
}