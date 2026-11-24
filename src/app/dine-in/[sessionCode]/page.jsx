
"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import styles from "./dineIn.module.css";

import {
    getTableSession,
    getMenuCategories,
    getMenus,
    createDineInOrder,
} from "@/app/services/dineInService";

const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

function getImageUrl(path) {
    if (!path) return null;

    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }

    const apiUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL;

    if (!apiUrl) return null;

    return `${apiUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

function getList(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    return [];
}

function DineInContent() {
    const params = useParams();
    const sessionCode = params.sessionCode;

    const [session, setSession] = useState(null);
    const [categories, setCategories] = useState([]);
    const [menus, setMenus] = useState([]);

    const [selectedCategory, setSelectedCategory] = useState("all");
    const [search, setSearch] = useState("");

    // Cart: { [menuId]: { menu, quantity, notes } }
    const [cart, setCart] = useState({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [showCart, setShowCart] = useState(false);
    const [activeTab, setActiveTab] = useState("menu");
    const [successOrder, setSuccessOrder] = useState(null);

    const loadPage = useCallback(async () => {
        if (!sessionCode) return;

        setLoading(true);
        setError("");

        try {
            const [sessionResult, categoryResult, menuResult] =
                await Promise.all([
                    getTableSession(sessionCode),
                    getMenuCategories(),
                    getMenus(),
                ]);

            setSession(sessionResult);
            setCategories(getList(categoryResult));
            setMenus(getList(menuResult));
        } catch (err) {
            console.error("Gagal memuat halaman dine-in:", err);
            setError(err.message || "Gagal memuat data. Silakan coba lagi.");
        } finally {
            setLoading(false);
        }
    }, [sessionCode]);

    useEffect(() => {
        loadPage();
    }, [loadPage]);

    const tableNames = useMemo(() => {
        const tables =
            session?.tables ||
            session?.table_session_tables?.map((item) => item.cafe_table) ||
            [];

        return tables
            .map((table) => table?.table_code || table?.name)
            .filter(Boolean)
            .join(", ");
    }, [session]);

    const floorName = useMemo(() => {
        const tables =
            session?.tables ||
            session?.table_session_tables?.map((item) => item.cafe_table) ||
            [];

        const floor = tables.find(
            (table) => table?.floor_number !== undefined
        )?.floor_number;

        return floor ? `Lantai ${floor}` : "Area Naichi";
    }, [session]);

    const filteredMenus = useMemo(() => {
        return menus.filter((menu) => {
            const matchesCategory =
                selectedCategory === "all" ||
                String(menu.category?.id) === String(selectedCategory);

            const keyword = search.trim().toLowerCase();

            const matchesSearch =
                !keyword ||
                menu.name?.toLowerCase().includes(keyword) ||
                menu.description?.toLowerCase().includes(keyword);

            return matchesCategory && matchesSearch;
        });
    }, [menus, selectedCategory, search]);

    const cartItems = useMemo(() => Object.values(cart), [cart]);

    const cartCount = useMemo(
        () =>
            cartItems.reduce((total, item) => total + item.quantity, 0),
        [cartItems]
    );

    const cartTotal = useMemo(
        () =>
            cartItems.reduce(
                (total, item) =>
                    total + Number(item.menu.price || 0) * item.quantity,
                0
            ),
        [cartItems]
    );

    const addToCart = (menu) => {
        if (!menu.is_active || !menu.is_available) return;

        setCart((current) => {
            const existing = current[menu.id];

            return {
                ...current,
                [menu.id]: {
                    menu,
                    quantity: existing ? existing.quantity + 1 : 1,
                    notes: existing?.notes || "",
                },
            };
        });
    };

    const decreaseQuantity = (menuId) => {
        setCart((current) => {
            const existing = current[menuId];

            if (!existing) return current;

            if (existing.quantity <= 1) {
                const next = { ...current };
                delete next[menuId];
                return next;
            }

            return {
                ...current,
                [menuId]: {
                    ...existing,
                    quantity: existing.quantity - 1,
                },
            };
        });
    };

    const updateNotes = (menuId, notes) => {
        setCart((current) => ({
            ...current,
            [menuId]: {
                ...current[menuId],
                notes,
            },
        }));
    };

    const handleSubmitOrder = async () => {
        if (!cartItems.length || submitting) return;

        setSubmitting(true);
        setError("");

        try {
            const items = cartItems.map((item) => ({
                menu_id: Number(item.menu.id),
                quantity: Number(item.quantity),
                ...(item.notes.trim()
                    ? { notes: item.notes.trim() }
                    : {}),
            }));

            const result = await createDineInOrder(sessionCode, items);

            setSuccessOrder(result);
            setCart({});
            setShowCart(false);
            setActiveTab("menu");

            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
            console.error("Gagal membuat pesanan:", err);
            setError(err.message || "Pesanan gagal dibuat.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.centerState}>
                <div className={styles.loader} />
                <p>Menyiapkan pengalaman Naichi...</p>
            </div>
        );
    }

    if (error && !session) {
        return (
            <div className={styles.centerState}>
                <span className={styles.stateIcon}>!</span>
                <h2>Sesi tidak dapat dibuka</h2>
                <p>{error}</p>
                <button onClick={loadPage} className={styles.primaryButton}>
                    Coba Lagi
                </button>
            </div>
        );
    }

    if (!session) return null;

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.brand}>
                    <span className={styles.brandName}>Naichi Cafe</span>
                    <span className={styles.tableCaption}>
                        <span className={styles.onlineDot} />
                        {tableNames || "Sesi Meja"} • {floorName}
                    </span>
                </div>

                <button
                    className={styles.headerAction}
                    type="button"
                    aria-label="Informasi layanan"
                    onClick={() =>
                        alert("Silakan hubungi staf Naichi secara langsung.")
                    }
                >
                    <span className="material-symbols-outlined">
                        room_service
                    </span>
                </button>
            </header>

            <main className={styles.main}>
                {successOrder && (
                    <section className={styles.successBanner}>
                        <div className={styles.successIcon}>
                            <span className="material-symbols-outlined">
                                check_circle
                            </span>
                        </div>
                        <div>
                            <strong>Pesanan berhasil dikirim!</strong>
                            <p>
                                Pesananmu sudah diterima. Silakan tunggu
                                proses dari dapur.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSuccessOrder(null)}
                            aria-label="Tutup notifikasi"
                        >
                            ×
                        </button>
                    </section>
                )}

                {error && (
                    <div className={styles.errorBanner}>
                        {error}
                        <button onClick={() => setError("")}>×</button>
                    </div>
                )}

                <section className={styles.welcomeCard}>
                    <div className={styles.welcomeTop}>
                        <span className={styles.activeBadge}>
                            <span className={styles.onlineDot} />
                            Sesi Aktif • QR Meja
                        </span>
                        <span className={styles.areaText}>{floorName}</span>
                    </div>

                    <p className={styles.welcomeLabel}>
                        SELAMAT DATANG DI
                    </p>

                    <div className={styles.welcomeTitleRow}>
                        <h1>Naichi Kafe</h1>
                        <span className={styles.tableBadge}>
                            {tableNames || "Meja"}
                        </span>
                    </div>

                    <p className={styles.welcomeDescription}>
                        Nikmati waktu santaimu. Pilih hidangan favorit
                        dan kami akan menyiapkannya untukmu.
                    </p>
                </section>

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
                                setSearch(event.target.value)
                            }
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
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
                            onClick={() => setSelectedCategory("all")}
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
                                    setSelectedCategory(category.id)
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
                            <p>Coba kata kunci atau kategori lainnya.</p>
                        </div>
                    ) : (
                        <div className={styles.menuList}>
                            {filteredMenus.map((menu) => {
                                const quantity = cart[menu.id]?.quantity || 0;
                                const unavailable =
                                    !menu.is_active || !menu.is_available;

                                return (
                                    <article
                                        className={styles.menuCard}
                                        key={menu.id}
                                    >
                                        <div className={styles.menuImage}>
                                            {menu.image_path ? (
                                                <img
                                                    src={getImageUrl(
                                                        menu.image_path
                                                    )}
                                                    alt={menu.name}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div
                                                    className={
                                                        styles.imagePlaceholder
                                                    }
                                                >
                                                    <span className="material-symbols-outlined">
                                                        restaurant
                                                    </span>
                                                </div>
                                            )}

                                            {unavailable && (
                                                <span
                                                    className={
                                                        styles.soldOutOverlay
                                                    }
                                                >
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

                                            <div
                                                className={
                                                    styles.menuBottom
                                                }
                                            >
                                                <strong>
                                                    {formatRupiah(menu.price)}
                                                </strong>

                                                {unavailable ? (
                                                    <span
                                                        className={
                                                            styles.unavailableText
                                                        }
                                                    >
                                                        Tidak tersedia
                                                    </span>
                                                ) : quantity > 0 ? (
                                                    <div
                                                        className={
                                                            styles.quantityControl
                                                        }
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                decreaseQuantity(
                                                                    menu.id
                                                                )
                                                            }
                                                            aria-label={`Kurangi ${menu.name}`}
                                                        >
                                                            −
                                                        </button>
                                                        <span>{quantity}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                addToCart(menu)
                                                            }
                                                            aria-label={`Tambah ${menu.name}`}
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className={
                                                            styles.addButton
                                                        }
                                                        onClick={() =>
                                                            addToCart(menu)
                                                        }
                                                    >
                                                        + Tambah
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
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
            </main>

            {cartCount > 0 && (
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

                    <button
                        type="button"
                        onClick={() => setShowCart(true)}
                    >
                        Lihat Pesanan
                        <span className="material-symbols-outlined">
                            arrow_forward
                        </span>
                    </button>
                </div>
            )}

            <nav className={styles.bottomNav}>
                <button
                    type="button"
                    className={
                        activeTab === "menu"
                            ? styles.navActive
                            : styles.navItem
                    }
                    onClick={() => {
                        setActiveTab("menu");
                        setShowCart(false);
                    }}
                >
                    <span className="material-symbols-outlined">
                        restaurant_menu
                    </span>
                    <small>Menu</small>
                </button>

                <button
                    type="button"
                    className={
                        activeTab === "pesanan"
                            ? styles.navActive
                            : styles.navItem
                    }
                    onClick={() => {
                        setActiveTab("pesanan");
                        setShowCart(true);
                    }}
                >
                    <span className="material-symbols-outlined">
                        shopping_bag
                    </span>
                    <small>Pesanan</small>
                    {cartCount > 0 && (
                        <span className={styles.navCount}>{cartCount}</span>
                    )}
                </button>

                <button
                    type="button"
                    className={styles.navItem}
                    onClick={() =>
                        alert(
                            "Silakan hubungi staf Naichi secara langsung."
                        )
                    }
                >
                    <span className="material-symbols-outlined">
                        concierge
                    </span>
                    <small>Panggil Staf</small>
                </button>

                <button
                    type="button"
                    className={styles.navItem}
                    onClick={() =>
                        alert(
                            "Untuk bantuan, silakan hubungi staf Naichi."
                        )
                    }
                >
                    <span className="material-symbols-outlined">
                        info
                    </span>
                    <small>Bantuan</small>
                </button>
            </nav>

            {showCart && (
                <div
                    className={styles.modalBackdrop}
                    onClick={() => setShowCart(false)}
                >
                    <section
                        className={styles.cartDrawer}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className={styles.drawerHandle} />

                        <div className={styles.drawerHeader}>
                            <div>
                                <span>NAICHI CAFE</span>
                                <h2>Pesanan Kamu</h2>
                                <p>
                                    {tableNames || "Sesi meja"} •{" "}
                                    {cartCount} item
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCart(false)}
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
                                            <div
                                                className={
                                                    styles.cartItemTop
                                                }
                                            >
                                                <div>
                                                    <strong>
                                                        {item.menu.name}
                                                    </strong>
                                                    <span>
                                                        {formatRupiah(
                                                            item.menu.price
                                                        )}
                                                    </span>
                                                </div>

                                                <div
                                                    className={
                                                        styles.quantityControl
                                                    }
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            decreaseQuantity(
                                                                item.menu.id
                                                            )
                                                        }
                                                    >
                                                        −
                                                    </button>
                                                    <span>
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            addToCart(
                                                                item.menu
                                                            )
                                                        }
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>

                                            <label
                                                className={styles.notesLabel}
                                            >
                                                Catatan untuk dapur
                                                <textarea
                                                    rows={2}
                                                    maxLength={500}
                                                    placeholder="Contoh: tidak pedas, es sedikit..."
                                                    value={item.notes}
                                                    onChange={(event) =>
                                                        updateNotes(
                                                            item.menu.id,
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            </label>

                                            <div
                                                className={
                                                    styles.cartItemSubtotal
                                                }
                                            >
                                                Subtotal
                                                <strong>
                                                    {formatRupiah(
                                                        Number(
                                                            item.menu.price
                                                        ) * item.quantity
                                                    )}
                                                </strong>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className={styles.checkoutArea}>
                                    <div className={styles.totalRow}>
                                        <span>Subtotal pesanan</span>
                                        <strong>
                                            {formatRupiah(cartTotal)}
                                        </strong>
                                    </div>
                                    <p>
                                        Pajak dan biaya layanan, jika
                                        berlaku, akan dihitung oleh sistem
                                        saat proses pembayaran.
                                    </p>
                                    <button
                                        type="button"
                                        className={styles.checkoutButton}
                                        disabled={submitting}
                                        onClick={handleSubmitOrder}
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
            )}
        </div>
    );
}

function DineInFallback() {
    return (
        <div className={styles.centerState}>
            <div className={styles.loader} />
            <p>Memuat halaman Naichi...</p>
        </div>
    );
}

export default function DineInPage() {
    return (
        <Suspense fallback={<DineInFallback />}>
            <DineInContent />
        </Suspense>
    );
}
