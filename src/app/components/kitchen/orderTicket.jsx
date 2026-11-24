import OrderItemCard from "./orderItemCard";
import styles from "./orderTicket.module.css";

export default function OrderTicket({
    order,
    items,
    onUpdateStatus,
    updatingItemIds = [],
}) {
    const createdAt = new Date(order.created_at);

    const timeLabel = createdAt.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
    });

    return (
        <article className={styles.ticket}>
            <header className={styles.header}>
                <div>
                    <span className={styles.orderCode}>
                        {order.order_code}
                    </span>

                    <h3 className={styles.tableCode}>
                        {order.table_codes?.length
                            ? order.table_codes.join(" + ")
                            : "Pesanan"}
                    </h3>
                </div>

                <time className={styles.time}>{timeLabel}</time>
            </header>

            {order.notes && (
                <p className={styles.orderNotes}>{order.notes}</p>
            )}

            <div className={styles.items}>
                {items.map((item) => (
                    <OrderItemCard
                        key={item.id}
                        item={item}
                        updating={updatingItemIds.includes(item.id)}
                        onUpdateStatus={onUpdateStatus}
                    />
                ))}
            </div>

            <footer className={styles.footer}>
                <span>{items.length} jenis item</span>
                <span>
                    {items.reduce((total, item) => total + item.quantity, 0)} item
                </span>
            </footer>
        </article>
    );
}