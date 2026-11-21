
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import styles from "./preorder.module.css";

import CategoryFilter from "../components/preorder/CategoryFilter";
import MenuCard from "../components/preorder/MenuCard";
import OptionModal from "../components/preorder/OptionModal";
import OrderSummary from "../components/preorder/OrderSummary";

import {
    getMenuCategories,
    getMenus,
} from "../services/menu";

import {
    createBooking,
} from "../services/booking";

import {
    createCartItem,
    mapCartToPreorderItems,
} from "../lib/preorder";

export default function PreOrderPage() {
    const router = useRouter();

    // =====================================================
    // 1. STATE DATA MENU
    // =====================================================

    const [categories, setCategories] = useState([]);
    const [menus, setMenus] = useState([]);
    const [cart, setCart] = useState([]);

    // =====================================================
    // 2. STATE FILTER DAN MODAL
    // =====================================================

    const [activeCategory, setActiveCategory] = useState("all");
    const [selectedMenu, setSelectedMenu] = useState(null);

    // =====================================================
    // 3. STATE HALAMAN
    // =====================================================

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    // =====================================================
    // 4. STATE DRAFT BOOKING
    // =====================================================

    const [bookingDraft, setBookingDraft] = useState(null);
    const [draftChecked, setDraftChecked] = useState(false);
    const [draftError, setDraftError] = useState("");

    // =====================================================
    // 5. STATE SUBMIT
    // =====================================================

    const [submitting, setSubmitting] = useState(false);
    const submittingRef = useRef(false);

    // =====================================================
    // 6. MEMBACA DRAFT BOOKING
    // =====================================================

    useEffect(() => {
        try {
            const rawDraft = sessionStorage.getItem(
                "naichi_booking_draft"
            );

            if (!rawDraft) {
                setDraftError(
                    "Data booking tidak ditemukan. Silakan lakukan pemilihan meja dan isi data pelanggan terlebih dahulu."
                );

                return;
            }

            const parsedDraft = JSON.parse(rawDraft);

            if (
                !parsedDraft.booking ||
                !parsedDraft.summary
            ) {
                throw new Error(
                    "Format data booking tidak valid."
                );
            }

            setBookingDraft(parsedDraft);

        } catch (err) {
            setDraftError(
                err.message || "Gagal membaca data booking."
            );
        } finally {
            setDraftChecked(true);
        }
    }, []);

    // =====================================================
    // 7. MENGAMBIL DATA KATEGORI DAN MENU
    // =====================================================

    useEffect(() => {
        let isMounted = true;

        async function loadData() {
            try {
                setLoading(true);
                setError("");

                const [
                    categoryData,
                    menuData,
                ] = await Promise.all([
                    getMenuCategories(),
                    getMenus(),
                ]);

                if (!isMounted) return;

                const activeCategories = categoryData
                    .filter(
                        (category) => category.is_active === true
                    )
                    .sort(
                        (a, b) =>
                            (a.sort_order || 0) -
                            (b.sort_order || 0)
                    );

                const activeMenus = menuData
                    .filter(
                        (menu) =>
                            menu.is_active === true &&
                            menu.is_available === true
                    )
                    .sort((a, b) =>
                        a.name.localeCompare(b.name)
                    );

                setCategories(activeCategories);
                setMenus(activeMenus);

            } catch (err) {
                if (isMounted) {
                    console.error(
                        "Gagal mengambil kategori dan menu:",
                        err
                    );

                    setError(
                        err.message ||
                        "Gagal mengambil data menu dari server."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadData();

        return () => {
            isMounted = false;
        };
    }, [reloadKey]);

    // =====================================================
    // 8. FILTER MENU BERDASARKAN KATEGORI
    // =====================================================

    const filteredMenus = useMemo(() => {
        if (activeCategory === "all") {
            return menus;
        }

        return menus.filter(
            (menu) =>
                Number(menu.category?.id) ===
                Number(activeCategory)
        );
    }, [menus, activeCategory]);

    // =====================================================
    // 9. MENAMBAHKAN MENU SEDERHANA
    // =====================================================

    function addSimpleMenu(menu) {
        const newItem = createCartItem(menu, []);

        setCart((current) => {
            const existing = current.find(
                (item) => item.cart_key === newItem.cart_key
            );

            if (existing) {
                return current.map((item) =>
                    item.cart_key === newItem.cart_key
                        ? {
                            ...item,
                            quantity: item.quantity + 1,
                        }
                        : item
                );
            }

            return [...current, newItem];
        });
    }

    // =====================================================
    // 10. KLIK TAMBAH MENU
    // =====================================================

    function handleAddMenu(menu) {
        const hasOptions =
            (menu.option_groups || []).length > 0;

        if (hasOptions) {
            setSelectedMenu(menu);
            return;
        }

        addSimpleMenu(menu);
    }

    // =====================================================
    // 11. KONFIRMASI PILIHAN OPSI MENU
    // =====================================================

    function handleConfirmOptions(selectedOptions) {
        if (!selectedMenu) return;

        const newItem = createCartItem(
            selectedMenu,
            selectedOptions
        );

        setCart((current) => {
            const existing = current.find(
                (item) => item.cart_key === newItem.cart_key
            );

            if (existing) {
                return current.map((item) =>
                    item.cart_key === newItem.cart_key
                        ? {
                            ...item,
                            quantity: item.quantity + 1,
                        }
                        : item
                );
            }

            return [...current, newItem];
        });

        setSelectedMenu(null);
    }

    // =====================================================
    // 12. MENAMBAH JUMLAH ITEM
    // =====================================================

    function increaseCartItem(cartKey) {
        setCart((current) =>
            current.map((item) =>
                item.cart_key === cartKey
                    ? {
                        ...item,
                        quantity: item.quantity + 1,
                    }
                    : item
            )
        );
    }

    // =====================================================
    // 13. MENGURANGI JUMLAH ITEM
    // =====================================================

    function decreaseCartItem(cartKey) {
        setCart((current) =>
            current
                .map((item) =>
                    item.cart_key === cartKey
                        ? {
                            ...item,
                            quantity: item.quantity - 1,
                        }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    }

    // =====================================================
    // 14. TOMBOL MINUS PADA KARTU MENU SEDERHANA
    // =====================================================

    function decreaseMenu(menuId) {
        const target = cart.find(
            (item) =>
                item.menu_id === menuId &&
                item.selected_options.length === 0
        );

        if (target) {
            decreaseCartItem(target.cart_key);
        }
    }

    // =====================================================
    // 15. SUBMIT BOOKING + PRE-ORDER KE LARAVEL
    // =====================================================

    async function handleContinue() {
        if (submittingRef.current) return;

        // Pastikan draft booking tersedia.
        if (!bookingDraft?.booking) {
            setError(
                "Data booking tidak ditemukan. Silakan ulangi proses booking."
            );
            return;
        }

        // Pastikan keranjang tidak kosong.
        if (cart.length === 0) {
            setError(
                "Silakan pilih minimal satu menu untuk pre-order."
            );
            return;
        }

        // Pastikan menu yang dikirim valid.
        const preorderItems = mapCartToPreorderItems(cart);

        if (
            !Array.isArray(preorderItems) ||
            preorderItems.length === 0
        ) {
            setError(
                "Data pre-order tidak valid. Silakan periksa kembali keranjang."
            );
            return;
        }

        submittingRef.current = true;
        setSubmitting(true);
        setError("");

        // Gabungkan data booking dengan pre-order.
        const payload = {
            ...bookingDraft.booking,
            preorder_items: preorderItems,
        };

        try {
            // Satu request untuk membuat booking dan pre-order.
            const response = await createBooking(payload);

            // Respons BookingResource Laravel.
            const bookingData = response?.data;

            if (!bookingData?.booking_code) {
                throw new Error(
                    "Respons booking tidak valid dari server."
                );
            }

            // Ambil pembayaran DP booking.
            const payment = bookingData?.payments?.find(
                (item) => item.purpose === "booking_dp"
            );

            if (!payment?.payment_code) {
                throw new Error(
                    "Booking berhasil dibuat, tetapi kode pembayaran DP tidak ditemukan."
                );
            }

            // Hapus draft setelah respons booking valid.
            sessionStorage.removeItem(
                "naichi_booking_draft"
            );

            sessionStorage.removeItem(
                "naichi_preorder_draft"
            );

            // Arahkan pengguna ke halaman pembayaran.
            router.replace(
                `/payment/${encodeURIComponent(payment.payment_code)}`
            );

        } catch (err) {
            console.error(
                "Gagal membuat booking dengan pre-order:",
                err
            );

            setError(
                err.message ||
                "Booking dengan pre-order gagal dibuat. Silakan coba kembali."
            );

        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    }

    // =====================================================
    // 16. MENUNGGU PEMERIKSAAN DRAFT
    // =====================================================

    if (!draftChecked) {
        return (
            <main className={styles.page}>
                <div className={styles.statusMessage}>
                    <div className={styles.loader} />
                    <p>Memeriksa data booking...</p>
                </div>
            </main>
        );
    }

    // =====================================================
    // 17. DRAFT BOOKING TIDAK DITEMUKAN
    // =====================================================

    if (draftError) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <section className={styles.statusMessage}>
                        <h2>Data booking tidak ditemukan</h2>

                        <p>{draftError}</p>

                        <button
                            type="button"
                            onClick={() => router.replace("/booking")}
                        >
                            Kembali ke Booking
                        </button>
                    </section>
                </div>
            </main>
        );
    }

    // =====================================================
    // 18. HALAMAN UTAMA PRE-ORDER
    // =====================================================

    return (
        <main className={styles.page}>
            {/* HEADER */}
            <header className={styles.header}>
                <button
                    type="button"
                    className={styles.backButton}
                    onClick={() => router.back()}
                    aria-label="Kembali"
                    disabled={submitting}
                >
                    ←
                </button>

                <div className={styles.brand}>
                    <span className={styles.brandMark}>
                        N
                    </span>

                    <div>
                        <h1>NAICHI CAFE</h1>
                        <small>Kissaten & Bakery</small>
                    </div>
                </div>

                <span className={styles.headerStep}>
                    03 / 04
                </span>
            </header>

            <div className={styles.container}>
                {/* STEPPER */}
                <section className={styles.stepper}>
                    <div className={styles.stepCompleted}>
                        <span>✓</span>
                        <small>Jadwal & Meja</small>
                    </div>

                    <div className={styles.stepCompleted}>
                        <span>✓</span>
                        <small>Data Diri</small>
                    </div>

                    <div className={styles.stepActive}>
                        <span>03</span>
                        <small>Pre-Order</small>
                    </div>

                    <div className={styles.stepPending}>
                        <span>04</span>
                        <small>Pembayaran</small>
                    </div>
                </section>

                {/* INTRO */}
                <section className={styles.intro}>
                    <span className={styles.eyebrow}>
                        NAICHI DINING EXPERIENCE
                    </span>

                    <h2>
                        Siapkan hidangan
                        <br />
                        <em>favoritmu.</em>
                    </h2>

                    <p>
                        Pilih menu yang ingin kamu nikmati saat
                        berkunjung ke Naichi Cafe.
                    </p>
                </section>

                {/* PROMO BANNER */}
                <section className={styles.promoBanner}>
                    <div className={styles.promoIcon}>
                        ✦
                    </div>

                    <div>
                        <strong>
                            Pesan lebih awal, nikmati lebih nyaman.
                        </strong>

                        <p>
                            Pilih hidangan favoritmu sebelum tiba
                            di Naichi Cafe.
                        </p>
                    </div>
                </section>

                {/* MENU SECTION */}
                <section className={styles.menuSection}>
                    <div className={styles.sectionHeading}>
                        <div>
                            <span className={styles.eyebrow}>
                                OUR MENU
                            </span>

                            <h2>Jelajahi Menu</h2>
                        </div>

                        <span className={styles.menuCount}>
                            {menus.length} menu
                        </span>
                    </div>

                    <CategoryFilter
                        categories={categories}
                        activeCategory={activeCategory}
                        onChange={setActiveCategory}
                    />

                    {/* LOADING */}
                    {loading && (
                        <div className={styles.statusMessage}>
                            <div className={styles.loader} />

                            <p>
                                Menyiapkan menu Naichi...
                            </p>
                        </div>
                    )}

                    {/* ERROR */}
                    {!loading && error && (
                        <div className={styles.errorMessage}>
                            <strong>Proses gagal</strong>

                            <p>{error}</p>

                            <button
                                type="button"
                                onClick={() => {
                                    setError("");
                                    setReloadKey((current) => current + 1);
                                }}
                                disabled={submitting}
                            >
                                Coba lagi
                            </button>
                        </div>
                    )}

                    {/* EMPTY MENU */}
                    {!loading &&
                        !error &&
                        filteredMenus.length === 0 && (
                            <div className={styles.statusMessage}>
                                <p>
                                    Belum ada menu pada kategori ini.
                                </p>
                            </div>
                        )}

                    {/* MENU GRID */}
                    {!loading &&
                        !error &&
                        filteredMenus.length > 0 && (
                            <div className={styles.menuGrid}>
                                {filteredMenus.map((menu) => (
                                    <MenuCard
                                        key={menu.id}
                                        menu={menu}
                                        cart={cart}
                                        onAdd={handleAddMenu}
                                        onDecrease={decreaseMenu}
                                    />
                                ))}
                            </div>
                        )}
                </section>
            </div>

            {/* CART SUMMARY */}
            <OrderSummary
                cart={cart}
                onIncrease={increaseCartItem}
                onDecrease={decreaseCartItem}
                onContinue={handleContinue}
                submitting={submitting}
            />

            {/* OPTION MODAL */}
            {selectedMenu && (
                <OptionModal
                    menu={selectedMenu}
                    onClose={() => setSelectedMenu(null)}
                    onConfirm={handleConfirmOptions}
                />
            )}
        </main>
    );
}
