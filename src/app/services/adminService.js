import { apiRequest } from "./api";
import { getAuthSession } from "./authService";

async function adminRequest(endpoint, options = {}) {
    const session = getAuthSession();
    if (!session?.token) {
        const error = new Error("Sesi login tidak ditemukan. Silakan login kembali.");
        error.status = 401;
        throw error;
    }

    return apiRequest(endpoint, {
        ...options,
        headers: {
            Authorization: `Bearer ${session.token}`,
            ...options.headers,
        },
    });
}

const json = (method, payload) => ({
    method,
    body: JSON.stringify(payload),
});

function unwrap(result) {
    // Mendukung format Laravel { data: [...] } maupun response langsung.
    return result?.data ?? result;
}

export const adminService = {
    async getUsers() {
        return unwrap(await adminRequest("/api/admin/users"));
    },
    async getUser(id) {
        return unwrap(await adminRequest(`/api/admin/users/${id}`));
    },
    async createUser(payload) {
        return unwrap(await adminRequest("/api/admin/users", json("POST", payload)));
    },
    async updateUser(id, payload) {
        return unwrap(await adminRequest(`/api/admin/users/${id}`, json("PUT", payload)));
    },
    async deleteUser(id) {
        return adminRequest(`/api/admin/users/${id}`, { method: "DELETE" });
    },

    async getAreas() {
        return unwrap(await adminRequest("/api/admin/areas"));
    },
    async createArea(payload) {
        return unwrap(await adminRequest("/api/admin/areas", json("POST", payload)));
    },
    async updateArea(id, payload) {
        return unwrap(await adminRequest(`/api/admin/areas/${id}`, json("PUT", payload)));
    },

    async getTables() {
        return unwrap(await adminRequest("/api/admin/tables"));
    },
    async createTable(payload) {
        return unwrap(await adminRequest("/api/admin/tables", json("POST", payload)));
    },
    async updateTable(id, payload) {
        return unwrap(await adminRequest(`/api/admin/tables/${id}`, json("PUT", payload)));
    },

    async getTableCombinations() {
        return unwrap(await adminRequest("/api/admin/table-combinations"));
    },
    async createTableCombination(payload) {
        return unwrap(await adminRequest("/api/admin/table-combinations", json("POST", payload)));
    },
    async updateTableCombination(id, payload) {
        return unwrap(await adminRequest(`/api/admin/table-combinations/${id}`, json("PUT", payload)));
    },
    async deleteTableCombination(id) {
        return adminRequest(`/api/admin/table-combinations/${id}`, { method: "DELETE" });
    },

    // ==========================================
    // CASH ADVANCES / KASBON
    // ==========================================

    async getCashAdvances({ type = "active", page = 1 } = {}) {
        const params = new URLSearchParams();

        if (type === "history") {
            params.set("type", "history");
        }

        params.set("page", String(page));

        return unwrap(
            await adminRequest(
                `/api/admin/cash-advances?${params.toString()}`
            )
        );
    },

    async getCashAdvance(id) {
        return unwrap(
            await adminRequest(`/api/admin/cash-advances/${id}`)
        );
    },

    async createCashAdvance(payload) {
        return unwrap(
            await adminRequest(
                "/api/admin/cash-advances",
                json("POST", payload)
            )
        );
    },

    async updateCashAdvance(id, payload) {
        return unwrap(
            await adminRequest(
                `/api/admin/cash-advances/${id}`,
                json("PUT", payload)
            )
        );
    },

    async deleteCashAdvance(id) {
        return adminRequest(
            `/api/admin/cash-advances/${id}`,
            { method: "DELETE" }
        );
    },

    async settleCashAdvance(id) {
        return unwrap(
            await adminRequest(
                `/api/admin/cash-advances/${id}/settle`,
                { method: "POST" }
            )
        );
    },

    async getCafeSettings() {
        return unwrap(await adminRequest("/api/admin/cafe-settings"));
    },
    async updateCafeSettings(payload) {
        return unwrap(await adminRequest("/api/admin/cafe-settings", json("PUT", payload)));
    },
};
