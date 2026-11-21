
"use client";

import styles from "../../preorder/preorder.module.css";
import {
    calculateCartQuantity,
    calculateCartSubtotal,
    formatRupiah,
} from "../../lib/preorder";

export default function OrderSummary({
    cart,
    onIncrease,
    onDecrease,
    onContinue,
}) {
    const totalQuantity = calculateCartQuantity(cart);
    const subtotal = calculateCartSubtotal(cart);

    return (
        <section className={styles.summary}>
            <div className={styles.summaryTop}>
                <div>
                    <span className={styles.eyebrow}>
                        PESANAN KAMU
                    </span>

                    <h3>Ringkasan Pre-Order</h3>
                </div>

                <span className={styles.itemCount}>
                    {totalQuantity} item
                </span>
            </div>

            {cart.length === 0 ? (
                <div className={styles.emptyCart}>
                    <span>🛒</span>
                    <p>Belum ada menu yang dipilih.</p>
                    <small>Pilih hidangan favoritmu terlebih dahulu.</small>
                </div>
            ) : (
                <div className={styles.cartList}>
                    {cart.map((item) => (
                        <div
                            key={item.cart_key}
                            className={styles.cartItem}
                        >
                            <div className={styles.cartItemInfo}>
                                <strong>{item.name}</strong>

                                {item.selected_options.length > 0 && (
                                    <small>
                                        {item.selected_options
                                            .map((option) => option.name)
                                            .join(", ")}
                                    </small>
                                )}

                                <span>
                                    {formatRupiah(item.unit_price)}
                                </span>
                            </div>

                            <div className={styles.cartQuantity}>
                                <button
                                    type="button"
                                    onClick={() =>
                                        onDecrease(item.cart_key)
                                    }
                                    aria-label="Kurangi jumlah"
                                >
                                    −
                                </button>

                                <span>{item.quantity}</span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        onIncrease(item.cart_key)
                                    }
                                    aria-label="Tambah jumlah"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className={styles.summaryDivider} />

            <div className={styles.subtotalRow}>
                <span>Subtotal Menu</span>
                <strong>{formatRupiah(subtotal)}</strong>
            </div>

            <p className={styles.summaryNote}>
                Harga subtotal belum termasuk biaya lain yang mungkin
                diterapkan saat checkout.
            </p>

            <button
                type="button"
                className={styles.continueButton}
                disabled={cart.length === 0}
                onClick={onContinue}
            >
                Lanjutkan ke Konfirmasi
                <span>→</span>
            </button>
        </section>
    );
}
