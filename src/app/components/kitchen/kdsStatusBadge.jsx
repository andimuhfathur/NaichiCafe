import styles from "./KdsStatusBadge.module.css";
import { STATUS_LABELS } from "./kitchenStatus";

export default function KdsStatusBadge({ status }) {
    const className = styles[status] || styles.default;

    return (
        <span className={`${styles.badge} ${className}`}>
            {STATUS_LABELS[status] || status}
        </span>
    );
}