import styles from "./floatingCart.module.css";
import { formatRupiah } from "../utils/formatters";

export default function FloatingCart({
    cartCount,
    cartTotal,
    onOpen,
}) {
    if (cartCount <= 0) return null;

    return (
        <div className={styles.cartFloating}>
            <div className={styles.cartSummary}>
                <div className={styles.cartIcon}>
                    <span className="material-symbols-outlined">
                        shopping_bag
                    </span>

                    <span>{cartCount}</span>
                </div>

                <div>
                    <small>{cartCount} Menu Dipilih</small>
                    <strong>{formatRupiah(cartTotal)}</strong>
                </div>
            </div>

            <button type="button" onClick={onOpen}>
                Lihat Keranjang

                <span className="material-symbols-outlined">
                    arrow_forward
                </span>
            </button>
        </div>
    );
}