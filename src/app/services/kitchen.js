import { getAuthSession } from "./authService";

const API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL?.replace(/\/+$/, "");

async function apiRequest(endpoint, options = {}) {
 if (!API_URL) {
        throw new Error(
            "NEXT_PUBLIC_LARAVEL_API_URL belum dikonfigurasi."
        );
    }

    const session = getAuthSession();

    if (!session?.token) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
    }

    const response = await fetch(`${API_URL}/api${endpoint}`, {
        ...options,
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`,
            ...options.headers,
        },
        cache: "no-store",
    });

    const contentType = response.headers.get("content-type");
    const result = contentType?.includes("application/json")
        ? await response.json()
        : null;

    if (!response.ok) {
        const validationErrors = result?.errors
            ? Object.values(result.errors).flat().join(" ")
            : null;

        throw new Error(
            validationErrors ||
            result?.message ||
            `Request gagal dengan status ${response.status}.`
        );
    }

    return result;
}

export const kitchenService = {
    // Mengambil daftar pesanan untuk KDS.
    async getOrders({
        statuses = ["received", "preparing", "ready"],
        perPage = 50,
        page = 1,
    } = {}) {
        const params = new URLSearchParams();

        statuses.forEach((status) => {
            params.append("status[]", status);
        });

        params.set("per_page", String(perPage));
        params.set("page", String(page));

        return apiRequest(`/orders?${params.toString()}`);
    },

    // Mengambil detail satu pesanan.
    async getOrder(orderId) {
        return apiRequest(`/orders/${orderId}`);
    },

    // Mengubah status satu item pesanan.
    async updateItemStatus(itemId, payload) {
        return apiRequest(`/order-items/${itemId}/status`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        });
    },

    // Mengambil riwayat perubahan status item.
    async getItemLogs(itemId, page = 1) {
        return apiRequest(`/order-items/${itemId}/logs?page=${page}`);
    },

    // Mengambil satu halaman menu.
    async getMenus(page = 1) {
        return apiRequest(`/menus?page=${page}`);
    },

    // Mengambil seluruh halaman menu.
    async getAllMenus() {
        const firstPage = await this.getMenus(1);
        const allMenus = [...(firstPage?.data || [])];
        const lastPage = firstPage?.meta?.last_page || 1;

        for (let page = 2; page <= lastPage; page += 1) {
            const result = await this.getMenus(page);
            allMenus.push(...(result?.data || []));
        }

        return allMenus;
    },

    // Mengubah ketersediaan menu.
    async updateMenuAvailability(menuId, payload) {
        return apiRequest(`/menus/${menuId}/availability`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        });
    },
};
