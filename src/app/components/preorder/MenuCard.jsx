
"use client";

import styles from "../../preorder/preorder.module.css";
import {
    formatRupiah,
    resolveMenuImage,
} from "../../lib/preorder";

export default function MenuCard({
    menu,
    cart,
    onAdd,
    onDecrease,
}) {
    const image = resolveMenuImage(menu.image_path);

    const cartItems = cart.filter(
        (item) => item.menu_id === menu.id
    );

    const quantity = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const hasOptions = (menu.option_groups || []).length > 0;

    const isAvailable =
        menu.is_active === true &&
        menu.is_available === true;

    return (
        <article className={styles.menuCard}>
            <div className={styles.menuImageWrapper}>
                {image ? (
                    <img
                        src={image}
                        alt={menu.name}
                        className={styles.menuImage}
                    />
                ) : (
                    <div className={styles.imageFallback}>
                        <span>🍽️</span>
                        <small>Naichi Cafe</small>
                    </div>
                )}

                {!isAvailable && (
                    <div className={styles.unavailableOverlay}>
                        <span>Habis</span>
                    </div>
                )}
            </div>

            <div className={styles.menuInfo}>
                <div>
                    <h3 className={styles.menuName}>
                        {menu.name}
                    </h3>

                    <p className={styles.menuDescription}>
                        {menu.description || "Hidangan pilihan Naichi Cafe."}
                    </p>
                </div>

                <div className={styles.menuBottom}>
                    <strong className={styles.menuPrice}>
                        {formatRupiah(menu.price)}
                    </strong>

                    {isAvailable ? (
                        hasOptions ? (
                            <button
                                type="button"
                                className={styles.addButton}
                                onClick={() => onAdd(menu)}
                            >
                                {quantity > 0 ? "Tambah lagi" : "Pilih"}
                            </button>
                        ) : (
                            <div className={styles.quantityControl}>
                                {quantity > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => onDecrease(menu.id)}
                                        aria-label={`Kurangi ${menu.name}`}
                                    >
                                        −
                                    </button>
                                )}

                                <span>{quantity || "+"}</span>

                                <button
                                    type="button"
                                    onClick={() => onAdd(menu)}
                                    aria-label={`Tambah ${menu.name}`}
                                >
                                    +
                                </button>
                            </div>
                        )
                    ) : (
                        <span className={styles.unavailableText}>
                            Tidak tersedia
                        </span>
                    )}
                </div>

                {hasOptions && isAvailable && (
                    <small className={styles.optionHint}>
                        Memiliki pilihan tambahan
                    </small>
                )}
            </div>
        </article>
    );
}
