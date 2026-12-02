
import { getAuthSession } from "./authService";

const API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL;

async function request(endpoint, options = {}) {
    const session = getAuthSession();

    if (!session?.token) {
        const error = new Error("Sesi login tidak ditemukan.");
        error.status = 401;
        throw error;
    }

    const response = await fetch(`${API_URL}/api${endpoint}`, {
        ...options,
        cache: "no-store",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`,
            ...options.headers,
        },
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(
            result.message || "Permintaan ke server gagal."
        );

        error.status = response.status;
        error.errors = result.errors || null;

        throw error;
    }

    return result;
}

export const cashierService = {
    // Daftar sesi meja yang masih aktif
    async getSessions(search = "") {
        const params = new URLSearchParams();

        if (search.trim()) {
            params.set("search", search.trim());
        }

        const query = params.toString();

        return request(
            `/admin/cashier/table-sessions${query ? `?${query}` : ""}`
        );
    },

    // Detail sesi, pesanan, settlement, dan running total
    async getSessionDetail(sessionCode) {
        return request(
            `/table-sessions/${encodeURIComponent(sessionCode)}`
        );
    },

    // Membuat settlement untuk satu sesi
    async createSettlement(sessionId) {
        return request(
            `/admin/table-sessions/${sessionId}/settlement`,
            {
                method: "POST",
                body: JSON.stringify({}),
            }
        );
    },

    // Pembayaran tunai
    async payCash(settlementId, payload = {}) {
        return request(
            `/admin/settlements/${settlementId}/payments/cash`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    // Pembayaran QRIS melalui Midtrans
    async payQris(settlementId) {
        return request(
            `/admin/settlements/${settlementId}/payments/qris`,
            {
                method: "POST",
                body: JSON.stringify({}),
            }
        );
    },

    // Pembayaran transfer bank
    async payTransfer(settlementId, payload) {
        return request(
            `/admin/settlements/${settlementId}/payments/transfer`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    // Menyelesaikan sesi dan melepaskan meja
    async completeSession(sessionId) {
        return request(
            `/admin/table-sessions/${sessionId}/complete`,
            {
                method: "POST",
                body: JSON.stringify({}),
            }
        );
    },
};
