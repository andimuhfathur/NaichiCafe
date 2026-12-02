import {
    useCallback,
    useMemo,
    useState,
} from "react";

import { createDineInOrder } from "../../app/services/dineInService";

export function useDineInCart({
    sessionCode,
    isSessionActive,
    refreshSession,
    setError,
}) {
    const [cart, setCart] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [showCart, setShowCart] = useState(false);
    const [successOrder, setSuccessOrder] = useState(null);

    const cartItems = useMemo(
        () => Object.values(cart),
        [cart]
    );

    const cartCount = useMemo(
        () =>
            cartItems.reduce(
                (total, item) => total + item.quantity,
                0
            ),
        [cartItems]
    );

    // Ini hanya subtotal keranjang yang belum dikirim.
    const cartTotal = useMemo(
        () =>
            cartItems.reduce(
                (total, item) =>
                    total +
                    Number(item.menu.price || 0) * item.quantity,
                0
            ),
        [cartItems]
    );

    const addToCart = useCallback(
        (menu) => {
            if (!isSessionActive) return;
            if (!menu.is_active || !menu.is_available) return;

            setCart((current) => {
                const existing = current[menu.id];

                return {
                    ...current,
                    [menu.id]: {
                        menu,
                        quantity: existing
                            ? existing.quantity + 1
                            : 1,
                        notes: existing?.notes || "",
                    },
                };
            });
        },
        [isSessionActive]
    );

    const decreaseQuantity = useCallback((menuId) => {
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
    }, []);

    const updateNotes = useCallback((menuId, notes) => {
        setCart((current) => {
            if (!current[menuId]) return current;

            return {
                ...current,
                [menuId]: {
                    ...current[menuId],
                    notes,
                },
            };
        });
    }, []);

    const handleSubmitOrder = useCallback(async () => {
        if (!sessionCode) return;
        if (!cartItems.length) return;
        if (submitting || !isSessionActive) return;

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

            const result = await createDineInOrder(
                sessionCode,
                items
            );

            setSuccessOrder(result);
            setCart({});
            setShowCart(false);

            await refreshSession();

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        } catch (err) {
            console.error("Gagal membuat pesanan:", err);

            setError(
                err.message || "Pesanan gagal dibuat."
            );
        } finally {
            setSubmitting(false);
        }
    }, [
        sessionCode,
        cartItems,
        submitting,
        isSessionActive,
        refreshSession,
        setError,
    ]);

    return {
        cart,
        cartItems,
        cartCount,
        cartTotal,
        submitting,
        showCart,
        setShowCart,
        successOrder,
        setSuccessOrder,
        addToCart,
        decreaseQuantity,
        updateNotes,
        handleSubmitOrder,
    };
}