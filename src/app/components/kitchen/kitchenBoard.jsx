
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { kitchenService } from "../../services/kitchen";
import OrderTicket from "./orderTicket";
import KdsToolbar from "./kdsToolbar";
import MenuAvailabilityPanel from "./menuAvabilityPanel";
import styles from "./kitchenBoard.module.css";

const ACTIVE_STATUSES = ["received", "preparing", "ready"];

export default function KitchenBoard({ station }) {
    const [orders, setOrders] = useState([]);
    const [menus, setMenus] = useState([]);
    const [filter, setFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [updatingItemIds, setUpdatingItemIds] = useState([]);
    const [lastSynced, setLastSynced] = useState(null);
    const [showMenuPanel, setShowMenuPanel] = useState(false);

    const mountedRef = useRef(false);
    const requestInProgressRef = useRef(false);

    const fetchOrders = useCallback(async (silent = false) => {
        if (requestInProgressRef.current) return;

        requestInProgressRef.current = true;

        if (silent) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        try {
            const response = await kitchenService.getOrders({
                statuses: ACTIVE_STATUSES,
                perPage: 50,
            });

            if (!mountedRef.current) return;

            setOrders(response?.data || []);
            setLastSynced(new Date());
            setError("");
        } catch (err) {
            if (mountedRef.current) {
                setError(err.message || "Gagal mengambil data pesanan.");
            }
        } finally {
            requestInProgressRef.current = false;

            if (mountedRef.current) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, []);

    const fetchMenus = useCallback(async () => {
        try {
            const result = await kitchenService.getAllMenus();

            if (mountedRef.current) {
                setMenus(result || []);
            }
        } catch (err) {
            console.error("Gagal mengambil daftar menu:", err);
        }
    }, []);

    useEffect(() => {
        mountedRef.current = true;

        fetchOrders();
        fetchMenus();

        const interval = setInterval(() => {
            fetchOrders(true);
        }, 4000);

        return () => {
            mountedRef.current = false;
            clearInterval(interval);
        };
    }, [fetchOrders, fetchMenus]);

    const stationOrders = useMemo(() => {
        return orders
            .map((order) => {
                const stationItems = (order.items || []).filter(
                    (item) => item.kitchen_station === station
                );

                return {
                    ...order,
                    stationItems,
                };
            })
            .filter((order) => order.stationItems.length > 0);
    }, [orders, station]);

    const visibleOrders = useMemo(() => {
        return stationOrders
            .map((order) => ({
                ...order,
                stationItems: order.stationItems.filter((item) => {
                    const matchesFilter =
                        filter === "all" || item.status === filter;

                    const keyword = search.trim().toLowerCase();

                    const matchesSearch =
                        !keyword ||
                        order.order_code?.toLowerCase().includes(keyword) ||
                        order.table_codes?.some((code) =>
                            code.toLowerCase().includes(keyword)
                        ) ||
                        item.menu_name?.toLowerCase().includes(keyword);

                    return matchesFilter && matchesSearch;
                }),
            }))
            .filter((order) => order.stationItems.length > 0);
    }, [stationOrders, filter, search]);

    const summary = useMemo(() => {
        const allItems = stationOrders.flatMap(
            (order) => order.stationItems
        );

        return {
            total: allItems.length,
            received: allItems.filter((item) => item.status === "received").length,
            preparing: allItems.filter((item) => item.status === "preparing").length,
            ready: allItems.filter((item) => item.status === "ready").length,
        };
    }, [stationOrders]);

    const handleUpdateStatus = async (itemId, payload) => {
        setUpdatingItemIds((current) => [...current, itemId]);

        try {
            await kitchenService.updateItemStatus(itemId, payload);

            // Ambil ulang data dari server agar status dan agregasi order
            // tetap mengikuti hasil perhitungan backend.
            await fetchOrders(true);
        } catch (err) {
            setError(err.message || "Gagal memperbarui status item.");
        } finally {
            setUpdatingItemIds((current) =>
                current.filter((id) => id !== itemId)
            );
        }
    };

    const handleAvailabilityChange = async (menuId, payload) => {
        try {
            await kitchenService.updateMenuAvailability(menuId, payload);
            await fetchMenus();
        } catch (err) {
            setError(err.message || "Gagal memperbarui ketersediaan menu.");
            throw err;
        }
    };

    return (
        <section className={styles.board}>
            <div className={styles.topSection}>
                <div>
                    <p className={styles.eyebrow}>OPERASIONAL DAPUR</p>
                    <h1 className={styles.title}>
                        {station === "food" ? "Kitchen Display" : "Barista Display"}
                    </h1>
                    <p className={styles.subtitle}>
                        Pantau dan kelola item pesanan yang masuk ke station ini.
                    </p>
                </div>

                <div className={styles.topActions}>
                    <span className={styles.syncLabel}>
                        {refreshing ? "Memperbarui..." : "Pembaruan otomatis"}
                    </span>

                    <button
                        type="button"
                        className={styles.menuButton}
                        onClick={() => setShowMenuPanel((value) => !value)}
                    >
                        {showMenuPanel ? "Tutup Menu" : "Ketersediaan Menu"}
                    </button>

                    <button
                        type="button"
                        className={styles.refreshButton}
                        disabled={refreshing}
                        onClick={() => fetchOrders(true)}
                    >
                        {refreshing ? "Memuat..." : "Refresh"}
                    </button>
                </div>
            </div>

            <div className={styles.summaryGrid}>
                <SummaryCard label="Item Aktif" value={summary.total} />
                <SummaryCard label="Pesanan Masuk" value={summary.received} />
                <SummaryCard label="Sedang Diproses" value={summary.preparing} />
                <SummaryCard label="Siap Disajikan" value={summary.ready} />
            </div>

            {error && (
                <div className={styles.error} role="alert">
                    <span>{error}</span>
                    <button type="button" onClick={() => setError("")}>
                        Tutup
                    </button>
                </div>
            )}

            {showMenuPanel && (
                <MenuAvailabilityPanel
                    menus={menus.filter(
                        (menu) => menu.kitchen_station === station
                    )}
                    onUpdateAvailability={handleAvailabilityChange}
                />
            )}

            <KdsToolbar
                filter={filter}
                onFilterChange={setFilter}
                search={search}
                onSearchChange={setSearch}
                summary={summary}
                lastSynced={lastSynced}
                onRefresh={() => fetchOrders(true)}
                refreshing={refreshing}
            />

            {loading ? (
                <div className={styles.emptyState}>Memuat pesanan...</div>
            ) : visibleOrders.length === 0 ? (
                <div className={styles.emptyState}>
                    <span className={styles.emptyIcon}>✓</span>
                    <h3>Tidak ada pesanan</h3>
                    <p>Belum ada item aktif untuk station ini.</p>
                </div>
            ) : (
                <div className={styles.orderGrid}>
                    {visibleOrders.map((order) => (
                        <OrderTicket
                            key={order.id}
                            order={order}
                            items={order.stationItems}
                            onUpdateStatus={handleUpdateStatus}
                            updatingItemIds={updatingItemIds}
                        />
                    ))}
                </div>
            )}

            <p className={styles.lastSynced}>
                {lastSynced
                    ? `Terakhir diperbarui ${lastSynced.toLocaleTimeString("id-ID")}`
                    : "Belum ada sinkronisasi"}
            </p>
        </section>
    );
}

function SummaryCard({ label, value }) {
    return (
        <div className={styles.summaryCard}>
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}
