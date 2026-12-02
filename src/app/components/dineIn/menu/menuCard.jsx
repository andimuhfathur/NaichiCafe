import styles from "./menuCard.module.css";
import { formatRupiah } from "../utils/formatters";
import { getImageUrl } from "../utils/menuHelpers";

export default function MenuCard({
    menu,
    quantity = 0,
    onAdd,
    onDecrease,
}) {
    const unavailable = !menu.is_active || !menu.is_available;
    const imageUrl = getImageUrl(menu.image_path);

    return (
        <article className={styles.menuCard}>
            <div className={styles.menuImage}>
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={menu.name}
                        loading="lazy"
                    />
                ) : (
                    <div className={styles.imagePlaceholder}>
                        <span className="material-symbols-outlined">
                            restaurant
                        </span>
                    </div>
                )}

                {unavailable && (
                    <span className={styles.soldOutOverlay}>
                        Habis
                    </span>
                )}
            </div>

            <div className={styles.menuDetails}>
                <div>
                    <h3>{menu.name}</h3>

                    <p>
                        {menu.description ||
                            "Hidangan pilihan Naichi Cafe."}
                    </p>
                </div>

                <div className={styles.menuBottom}>
                    <strong>{formatRupiah(menu.price)}</strong>

                    {unavailable ? (
                        <span className={styles.unavailableText}>
                            Tidak tersedia
                        </span>
                    ) : quantity > 0 ? (
                        <div className={styles.quantityControl}>
                            <button
                                type="button"
                                onClick={() => onDecrease(menu.id)}
                                aria-label={`Kurangi ${menu.name}`}
                            >
                                −
                            </button>

                            <span>{quantity}</span>

                            <button
                                type="button"
                                onClick={() => onAdd(menu)}
                                aria-label={`Tambah ${menu.name}`}
                            >
                                +
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            className={styles.addButton}
                            onClick={() => onAdd(menu)}
                        >
                            + Tambah
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}