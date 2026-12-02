import styles from "./orderItem.module.css";
import ItemStatusBadge from "./itemStatusBadge";
import { formatRupiah } from "../utils/formatters";

export default function OrderItem({ item }) {
    const options = item.options || [];

    const optionTotal = options.reduce(
        (total, option) =>
            total +
            Number(option.additional_price || 0) *
            Number(option.quantity || 1),
        0
    );

    const itemTotal =
        (Number(item.unit_price || 0) + optionTotal) *
        Number(item.quantity || 0);

    return (
        <div className={styles.orderItem}>
            <div className={styles.orderItemMain}>
                <div>
                    <strong>{item.menu_name}</strong>

                    <span>
                        {item.quantity} × {formatRupiah(item.unit_price)}
                    </span>

                    {options.length > 0 && (
                        <div className={styles.orderItemOptions}>
                            {options.map((option) => (
                                <span key={option.id}>
                                    + {option.name}
                                    {Number(option.quantity) > 1
                                        ? ` (${option.quantity}x)`
                                        : ""}
                                </span>
                            ))}
                        </div>
                    )}

                    {item.notes && (
                        <p className={styles.orderItemNotes}>
                            Catatan: {item.notes}
                        </p>
                    )}
                </div>

                <strong>{formatRupiah(itemTotal)}</strong>
            </div>

            <ItemStatusBadge status={item.status} />
        </div>
    );
}