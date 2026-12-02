import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    getTableSession,
    getMenuCategories,
    getMenus,
} from "../../app/services/dineInService";

import { getList } from "../components/dineIn/utils/menuHelpers";

export function useDineInSession(sessionCode) {
    const [session, setSession] = useState(null);
    const [categories, setCategories] = useState([]);
    const [menus, setMenus] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshError, setRefreshError] = useState("");

    const refreshInFlight = useRef(false);
    const mountedRef = useRef(false);

    // Memuat data awal sesi dan katalog.
    const loadPage = useCallback(async () => {
        if (!sessionCode) return;

        setLoading(true);
        setError("");

        try {
            const [
                sessionResult,
                categoryResult,
                menuResult,
            ] = await Promise.all([
                getTableSession(sessionCode),
                getMenuCategories(),
                getMenus(),
            ]);

            if (!mountedRef.current) return;

            setSession(sessionResult);
            setCategories(getList(categoryResult));
            setMenus(getList(menuResult));
        } catch (err) {
            console.error("Gagal memuat halaman dine-in:", err);

            if (mountedRef.current) {
                setError(
                    err.message ||
                    "Gagal memuat data. Silakan coba lagi."
                );
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false);
            }
        }
    }, [sessionCode]);

    // Refresh hanya sesi, order, dan running total.
    const refreshSession = useCallback(async () => {
        if (!sessionCode) return;
        if (refreshInFlight.current) return;
        if (document.visibilityState === "hidden") return;

        refreshInFlight.current = true;

        try {
            const result = await getTableSession(sessionCode);

            if (!mountedRef.current) return;

            setSession(result);
            setRefreshError("");
        } catch (err) {
            console.error("Gagal memperbarui sesi:", err);

            if (mountedRef.current) {
                setRefreshError(
                    "Pembaruan pesanan tertunda. Sistem akan mencoba kembali."
                );
            }
        } finally {
            refreshInFlight.current = false;
        }
    }, [sessionCode]);

    // Menandai komponen masih terpasang.
    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    // Load awal.
    useEffect(() => {
        loadPage();
    }, [loadPage]);

    // Polling hanya selama sesi aktif.
    useEffect(() => {
        if (session?.status !== "active") return;

        const intervalId = window.setInterval(() => {
            refreshSession();
        }, 5000);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [session?.status, refreshSession]);

    return {
        session,
        setSession,
        categories,
        menus,
        loading,
        error,
        setError,
        refreshError,
        loadPage,
        refreshSession,
    };
}