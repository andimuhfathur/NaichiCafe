import styles from "./cartDrawer.module.css";
import { formatRupiah } from "../utils/formatters";

export default function CartDrawer({
    open,
    tableNames,
    cartItems,
    cartCount,
    cartTotal,
    submitting,
    onClose,
    onDecrease,
    onAdd,
    onUpdateNotes,
    onSubmit,
}) {
    if (!open) return null;

    return (
        <div
            className={styles.modalBackdrop}
            onClick={onClose}
        >
            <section
                className={styles.cartDrawer}
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Keranjang pesanan"
            >
                <div className={styles.drawerHandle} />

                <div className={styles.drawerHeader}>
                    <div>
                        <span>NAICHI CAFE</span>
                        <h2>Keranjang Kamu</h2>

                        <p>
                            {tableNames || "Sesi meja"} • {cartCount} item
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup keranjang"
                    >
                        ×
                    </button>
                </div>

                {cartItems.length === 0 ? (
                    <div className={styles.emptyCart}>
                        <span className="material-symbols-outlined">
                            shopping_bag
                        </span>

                        <strong>Keranjang masih kosong</strong>
                        <p>Pilih menu terlebih dahulu.</p>
                    </div>
                ) : (
                    <>
                        <div className={styles.cartList}>
                            {cartItems.map((item) => (
                                <div
                                    className={styles.cartItem}
                                    key={item.menu.id}
                                >
                                    <div className={styles.cartItemTop}>
                                        <div>
                                            <strong>{item.menu.name}</strong>

                                            <span>
                                                {formatRupiah(item.menu.price)}
                                            </span>
                                        </div>

                                        <div className={styles.quantityControl}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onDecrease(item.menu.id)
                                                }
                                                aria-label={`Kurangi ${item.menu.name}`}
                                            >
                                                −
                                            </button>

                                            <span>{item.quantity}</span>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onAdd(item.menu)
                                                }
                                                aria-label={`Tambah ${item.menu.name}`}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <label className={styles.notesLabel}>
                                        Catatan untuk dapur

                                        <textarea
                                            rows={2}
                                            maxLength={500}
                                            placeholder="Contoh: tidak pedas, es sedikit..."
                                            value={item.notes}
                                            onChange={(event) =>
                                                onUpdateNotes(
                                                    item.menu.id,
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </label>

                                    <div className={styles.cartItemSubtotal}>
                                        Subtotal

                                        <strong>
                                            {formatRupiah(
                                                Number(item.menu.price) *
                                                item.quantity
                                            )}
                                        </strong>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.checkoutArea}>
                            <div className={styles.totalRow}>
                                <span>Subtotal pesanan baru</span>

                                <strong>{formatRupiah(cartTotal)}</strong>
                            </div>

                            <p>
                                Ini subtotal pesanan baru, bukan total
                                tagihan sesi. Pajak dan biaya layanan
                                dihitung oleh sistem saat settlement.
                                Pembayaran dilakukan melalui kasir.
                            </p>

                            <button
                                type="button"
                                className={styles.checkoutButton}
                                disabled={submitting || cartItems.length === 0}
                                onClick={onSubmit}
                            >
                                {submitting
                                    ? "Mengirim Pesanan..."
                                    : "Kirim Pesanan"}

                                {!submitting && (
                                    <span className="material-symbols-outlined">
                                        arrow_forward
                                    </span>
                                )}
                            </button>
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}