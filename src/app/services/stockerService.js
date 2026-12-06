import { getAuthSession } from "./authService";

const API_URL = (process.env.NEXT_PUBLIC_LARAVEL_API_URL || "").replace(/\/+$/, "");

async function request(path, options = {}) {
    const session = getAuthSession();
    if (!API_URL) throw new Error("NEXT_PUBLIC_LARAVEL_API_URL belum dikonfigurasi.");
    if (!session?.token) throw new Error("Sesi login tidak ditemukan.");
    const response = await fetch(`${API_URL}/api${path}`, {
        ...options,
        cache: "no-store",
        headers: {
            Accept: "application/json",
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            Authorization: `Bearer ${session.token}`,
            ...options.headers,
        },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
        const messages = result.errors ? Object.values(result.errors).flat().join(" ") : "";
        const error = new Error(messages || result.message || `Permintaan gagal (${response.status}).`);
        error.status = response.status;
        error.errors = result.errors || null;
        throw error;
    }
    return result;
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });
export const stockerService = {
    request,
    units: () => request("/inventory/units"),
    ingredients: () => request("/inventory/ingredients?per_page=100"),
    stocks: () => request("/inventory/stocks"),
    movements: () => request("/inventory/movements"),
    shortages: () => request("/inventory/shortages"),
    suppliers: () => request("/inventory/suppliers"),
    locations: () => request("/inventory/purchase-locations"),
    purchases: () => request("/inventory/purchases"),
    purchase: (id) => request(`/inventory/purchases/${id}`),
    receipts: (id) => request(`/inventory/purchases/${id}/receipts`),
    createUnit: (data) => request("/inventory/units", json("POST", data)),
    updateUnit: (id, data) => request(`/inventory/units/${id}`, json("PUT", data)),
    updateIngredient: (id, data) => request(`/inventory/ingredients/${id}`, json("PUT", data)),
    updateSupplier: (id, data) => request(`/inventory/suppliers/${id}`, json("PUT", data)),
    updateLocation: (id, data) => request(`/inventory/purchase-locations/${id}`, json("PUT", data)),
    createIngredient: (data) => request("/inventory/ingredients", json("POST", data)),
    createSupplier: (data) => request("/inventory/suppliers", json("POST", data)),
    createLocation: (data) => request("/inventory/purchase-locations", json("POST", data)),
    createPurchase: (data) => request("/inventory/purchases", json("POST", data)),
    receive: (id, data, key) => request(`/inventory/purchases/${id}/receipts`, {
        ...json("POST", data), headers: { "Idempotency-Key": key },
    }),
    adjust: (data) => request("/inventory/stock-adjustments", json("POST", data)),
    aiHealth: () => request("/ai/health"),
    aiForecasts: () => request("/ai/forecasts"),
    aiForecast: (target_date) => request("/ai/forecasts", json("POST", { target_date })),
    aiPrediction: (id) => request(`/ai/forecasts/${id}`),
    aiApprove: (id) => request(`/ai/forecast-items/${id}/approve`, json("POST", {})),
    aiActual: (id, data) => request(`/ai/forecast-items/${id}/actual`, json("PATCH", data)),
    aiAudits: () => request("/ai/stocker/audits"),
    aiNotifications: () => request("/ai/stocker/notifications?unread=1"),
    aiReadNotification: (id) => request(`/ai/stocker/notifications/${id}/read`, json("PATCH", {})),
};
