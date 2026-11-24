"use client";

import KdsStatusBadge from "./kdsStatusBadge";
import { getNextStatuses, STATUS_LABELS } from "./kitchenStatus";
import styles from "./orderItemCard.module.css";

export default function OrderItemCard({
    item,
    onUpdateStatus,
    updating = false,
}) {
    const nextStatuses = getNextStatuses(item.status);

    const handleStatusChange = (status) => {
        if (updating) return;

        if (status === "cancelled") {
            const reason = window.prompt("Masukkan alasan pembatalan:");

            if (!reason?.trim()) return;

            onUpdateStatus(item.id, {
                status,
                cancellation_reason: reason.trim(),
            });

            return;
        }

        onUpdateStatus(item.id, { status });
    };

    return (
        <article className={styles.item}>
            <div className={styles.top}>
                <div className={styles.itemInfo}>
                    <span className={styles.quantity}>×{item.quantity}</span>

                    <div>
                        <h4 className={styles.name}>{item.menu_name}</h4>

                        {item.options?.length > 0 && (
                            <ul className={styles.options}>
                                {item.options.map((option) => (
                                    <li key={option.id}>
                                        {option.option_name}
                                        {option.quantity > 1 && ` ×${option.quantity}`}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                <KdsStatusBadge status={item.status} />
            </div>

            {item.notes && (
                <div className={styles.notes}>
                    <strong>Catatan:</strong> {item.notes}
                </div>
            )}

            {item.cancellation?.reason && (
                <div className={styles.cancelReason}>
                    Alasan pembatalan: {item.cancellation.reason}
                </div>
            )}

            {nextStatuses.length > 0 && (
                <div className={styles.actions}>
                    {nextStatuses.map((status) => (
                        <button
                            key={status}
                            type="button"
                            disabled={updating}
                            className={
                                status === "cancelled"
                                    ? styles.cancelButton
                                    : styles.actionButton
                            }
                            onClick={() => handleStatusChange(status)}
                        >
                            {updating ? "Memproses..." : STATUS_LABELS[status]}
                        </button>
                    ))}
                </div>
            )}
        </article>
    );
}