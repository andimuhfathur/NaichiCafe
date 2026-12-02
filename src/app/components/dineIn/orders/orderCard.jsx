import styles from "./ordercard.module.css";
import OrderItem from "./orderItem";
import { formatDateTime, formatRupiah } from "../utils/formatters";

export default function OrderCard({ order }) {
    return (
        <article className={styles.orderCard}>
            <div className={styles.orderCardHeader}>
                <div>
                    <span>ORDER</span>
                    <strong>{order.order_code}</strong>
                </div>

                <time>{formatDateTime(order.created_at)}</time>
            </div>

            <div className={styles.orderItems}>
                {(order.items || []).map((item) => (
                    <OrderItem key={item.id} item={item} />
                ))}
            </div>

            <div className={styles.orderCardFooter}>
                <span>Total order</span>
                <strong>
                    {formatRupiah(order.summary?.total)}
                </strong>
            </div>
        </article>
    );
}