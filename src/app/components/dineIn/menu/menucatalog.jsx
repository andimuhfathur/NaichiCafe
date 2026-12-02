import styles from "./menucatalog.module.css";
import MenuCard from "./menuCard";

export default function MenuCatalog({
    menus,
    categories,
    selectedCategory,
    search,
    cart,
    onCategoryChange,
    onSearchChange,
    onAdd,
    onDecrease,
}) {
    const keyword = search.trim().toLowerCase();

    const filteredMenus = menus.filter((menu) => {
        const matchesCategory =
            selectedCategory === "all" ||
            String(menu.category?.id) === String(selectedCategory);

        const matchesSearch =
            !keyword ||
            menu.name?.toLowerCase().includes(keyword) ||
            menu.description?.toLowerCase().includes(keyword);

        return matchesCategory && matchesSearch;
    });

    return (
        <>
            <section className={styles.catalog}>
                <div className={styles.searchBox}>
                    <span className="material-symbols-outlined">
                        search
                    </span>

                    <input
                        type="search"
                        placeholder="Cari kopi, makanan, snack..."
                        value={search}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
                            aria-label="Hapus pencarian"
                        >
                            ×
                        </button>
                    )}
                </div>

                <div className={styles.categoryScroller}>
                    <button
                        type="button"
                        className={
                            selectedCategory === "all"
                                ? styles.categoryActive
                                : styles.categoryButton
                        }
                        onClick={() => onCategoryChange("all")}
                    >
                        Semua Menu
                    </button>

                    {categories.map((category) => (
                        <button
                            type="button"
                            key={category.id}
                            className={
                                String(selectedCategory) ===
                                    String(category.id)
                                    ? styles.categoryActive
                                    : styles.categoryButton
                            }
                            onClick={() =>
                                onCategoryChange(category.id)
                            }
                        >
                            {category.name}
                        </button>
                    ))}
                </div>
            </section>

            <section className={styles.menuSection}>
                <div className={styles.sectionHeading}>
                    <h2>Pilihan Santapan</h2>
                    <span>{filteredMenus.length} Menu</span>
                </div>

                {filteredMenus.length === 0 ? (
                    <div className={styles.emptyState}>
                        <span className="material-symbols-outlined">
                            restaurant
                        </span>

                        <strong>Menu tidak ditemukan</strong>

                        <p>
                            Coba kata kunci atau kategori lainnya.
                        </p>
                    </div>
                ) : (
                    <div className={styles.menuList}>
                        {filteredMenus.map((menu) => (
                            <MenuCard
                                key={menu.id}
                                menu={menu}
                                quantity={cart[menu.id]?.quantity || 0}
                                onAdd={onAdd}
                                onDecrease={onDecrease}
                            />
                        ))}
                    </div>
                )}
            </section>

            <section className={styles.extraSection}>
                <div className={styles.wifiCard}>
                    <div className={styles.wifiInfo}>
                        <div className={styles.wifiIcon}>
                            <span className="material-symbols-outlined">
                                wifi
                            </span>
                        </div>

                        <div>
                            <span>WI-FI TAMU</span>
                            <strong>Naichi_Guest</strong>
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.wifiPassword}
                        onClick={async () => {
                            try {
                                await navigator.clipboard.writeText(
                                    "naichikissaten"
                                );
                                alert("Password Wi-Fi berhasil disalin.");
                            } catch {
                                alert("Tidak dapat menyalin password.");
                            }
                        }}
                    >
                        naichikissaten

                        <span className="material-symbols-outlined">
                            content_copy
                        </span>
                    </button>
                </div>
            </section>
        </>
    );
}