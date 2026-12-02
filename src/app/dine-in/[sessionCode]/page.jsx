"use client";

import {
    Suspense,
    useMemo,
    useState,
} from "react";

import { useParams } from "next/navigation";

import styles from "./dineIn.module.css";

// Hooks
import { useDineInSession } from "../../hooks/useDineInSession";
import { useDineInCart } from "../../hooks/useDineIncart";

// Header and session
import DineInHeader from "../../components/dineIn/header/dineInHeader";
import WelcomeCard from "../../components/dineIn/welcome/welcomeCard";
import SessionNotice from "../../components/dineIn/session/sessionNotice";

// Menu
import MenuCatalog from "../../components/dineIn/menu/menucatalog";

// Orders and billing
import OrderHistory from "../../components/dineIn/orders/orderHistory";
import RunningTotalCard from "../../components/dineIn/billing/runningTotalCard";
import SettlementInfo from "../../components/dineIn/billing/settlementInfo";

// Cart and navigation
import FloatingCart from "../../components/dineIn/cart/floatingCart";
import CartDrawer from "../../components/dineIn/cart/cartDrawer";
import BottomNavigation from "../../components/dineIn/navigation/bottomNavigation";

function DineInContent() {
    const params = useParams();
    const sessionCode = params.sessionCode;

    const [activeTab, setActiveTab] = useState("menu");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [search, setSearch] = useState("");

    // Data sesi dan katalog.
    const {
        session,
        categories,
        menus,
        loading,
        error,
        setError,
        refreshError,
        loadPage,
        refreshSession,
    } = useDineInSession(sessionCode);

    const isSessionActive = session?.status === "active";
    const isSessionCompleted = session?.status === "completed";

    // Keranjang pesanan baru.
    const cart = useDineInCart({
        sessionCode,
        isSessionActive,
        refreshSession,
        setError,
    });

    // Informasi meja.
    const tableNames = useMemo(() => {
        const tables =
            session?.tables ||
            session?.table_session_tables?.map(
                (item) => item.cafe_table
            ) ||
            [];

        return tables
            .map((table) => table?.table_code || table?.name)
            .filter(Boolean)
            .join(", ");
    }, [session]);

    const floorName = useMemo(() => {
        const tables =
            session?.tables ||
            session?.table_session_tables?.map(
                (item) => item.cafe_table
            ) ||
            [];

        const floor = tables.find(
            (table) => table?.floor_number !== undefined
        )?.floor_number;

        return floor ? `Lantai ${floor}` : "Area Naichi";
    }, [session]);

    // Data riwayat dan tagihan berasal dari backend.
    const orders = Array.isArray(session?.orders)
        ? session.orders
        : [];

    const runningTotal = session?.running_total || null;
    const settlement = session?.settlement || null;

    const handleChangeTab = (tab) => {
        setActiveTab(tab);
        cart.setShowCart(false);

        if (tab === "pesanan") {
            refreshSession();
        }
    };

    const handleCallStaff = () => {
        alert("Silakan hubungi staf Naichi secara langsung.");
    };

    const handleHelp = () => {
        alert("Untuk bantuan, silakan hubungi staf Naichi.");
    };

    // Loading awal.
    if (loading) {
        return (
            <div className={styles.centerState}>
                <div className={styles.loader} />
                <p>Menyiapkan pengalaman Naichi...</p>
            </div>
        );
    }

    // Gagal mendapatkan sesi.
    if (error && !session) {
        return (
            <div className={styles.centerState}>
                <span className={styles.stateIcon}>!</span>

                <h2>Sesi tidak dapat dibuka</h2>
                <p>{error}</p>

                <button
                    type="button"
                    onClick={loadPage}
                    className={styles.primaryButton}
                >
                    Coba Lagi
                </button>
            </div>
        );
    }

    if (!session) return null;

    return (
        <div className={styles.page}>
            <DineInHeader
                tableNames={tableNames}
                floorName={floorName}
                onCallStaff={handleCallStaff}
            />

            <main className={styles.main}>
                {/* Notifikasi pesanan berhasil */}
                {cart.successOrder && (
                    <section className={styles.successBanner}>
                        <div className={styles.successIcon}>
                            <span className="material-symbols-outlined">
                                check_circle
                            </span>
                        </div>

                        <div>
                            <strong>
                                Pesanan berhasil dikirim!
                            </strong>

                            <p>
                                Pesananmu sudah diterima. Silakan
                                tunggu proses dari dapur.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                cart.setSuccessOrder(null)
                            }
                            aria-label="Tutup notifikasi"
                        >
                            ×
                        </button>
                    </section>
                )}

                {/* Error dari proses pemesanan */}
                {error && (
                    <div className={styles.errorBanner}>
                        {error}

                        <button
                            type="button"
                            onClick={() => setError("")}
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Informasi polling */}
                {refreshError && (
                    <div className={styles.refreshNotice}>
                        <span className="material-symbols-outlined">
                            sync_problem
                        </span>

                        {refreshError}
                    </div>
                )}

                {/* Welcome */}
                <WelcomeCard
                    tableNames={tableNames}
                    floorName={floorName}
                    isSessionActive={isSessionActive}
                    isSessionCompleted={isSessionCompleted}
                />

                {/* Pemberitahuan sesi selesai */}
                {activeTab === "menu" && isSessionCompleted && (
                    <SessionNotice
                        isSessionCompleted={isSessionCompleted}
                        onOpenOrders={() => handleChangeTab("pesanan")}
                    />
                )}

                {/* Tab menu */}
                {activeTab === "menu" && isSessionActive && (
                    <MenuCatalog
                        menus={menus}
                        categories={categories}
                        selectedCategory={selectedCategory}
                        search={search}
                        cart={cart.cart}
                        onCategoryChange={setSelectedCategory}
                        onSearchChange={setSearch}
                        onAdd={cart.addToCart}
                        onDecrease={cart.decreaseQuantity}
                    />
                )}

                {/* Tab menu ketika sesi sudah selesai */}
                {activeTab === "menu" && isSessionCompleted && (
                    <section className={styles.completedMenu}>
                        <span className="material-symbols-outlined">
                            lock
                        </span>

                        <strong>Pemesanan telah ditutup</strong>

                        <p>
                            Untuk melihat pesanan dan tagihan
                            sebelumnya, buka tab Pesanan.
                        </p>

                        <button
                            type="button"
                            className={styles.primaryButton}
                            onClick={() =>
                                handleChangeTab("pesanan")
                            }
                        >
                            Lihat Riwayat Pesanan
                        </button>
                    </section>
                )}

                {/* Tab riwayat pesanan */}
                {activeTab === "pesanan" && (
                    <section className={styles.orderPage}>
                        <OrderHistory
                            orders={orders}
                            isSessionActive={isSessionActive}
                            onOpenMenu={() =>
                                handleChangeTab("menu")
                            }
                        />

                        <RunningTotalCard
                            runningTotal={runningTotal}
                            settlement={settlement}
                            isSessionActive={isSessionActive}
                            isSessionCompleted={isSessionCompleted}
                        />

                        <SettlementInfo
                            settlement={settlement}
                        />

                        {isSessionActive && (
                            <button
                                type="button"
                                className={styles.addMoreButton}
                                onClick={() =>
                                    handleChangeTab("menu")
                                }
                            >
                                <span className="material-symbols-outlined">
                                    add
                                </span>

                                Tambah Pesanan
                            </button>
                        )}
                    </section>
                )}
            </main>

            {/* Keranjang mengambang */}
            {isSessionActive && activeTab === "menu" && (
                <FloatingCart
                    cartCount={cart.cartCount}
                    cartTotal={cart.cartTotal}
                    onOpen={() => cart.setShowCart(true)}
                />
            )}

            {/* Navigasi bawah */}
            <BottomNavigation
                activeTab={activeTab}
                orderCount={orders.length}
                onChangeTab={handleChangeTab}
                onCallStaff={handleCallStaff}
                onHelp={handleHelp}
            />

            {/* Drawer keranjang */}
            <CartDrawer
                open={cart.showCart}
                tableNames={tableNames}
                cartItems={cart.cartItems}
                cartCount={cart.cartCount}
                cartTotal={cart.cartTotal}
                submitting={cart.submitting}
                onClose={() => cart.setShowCart(false)}
                onDecrease={cart.decreaseQuantity}
                onAdd={cart.addToCart}
                onUpdateNotes={cart.updateNotes}
                onSubmit={cart.handleSubmitOrder}
            />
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