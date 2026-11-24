import { apiRequest } from "./api";

export async function startDineIn(tableCode) {
    const result = await apiRequest("/api/dine-in/start", {
        method: "POST",
        body: JSON.stringify({ table_code: tableCode }),
    });

    return result.data;
}

export async function checkInBooking(bookingCode, tableCode) {
    const result = await apiRequest("/api/bookings/check-in", {
        method: "POST",
        body: JSON.stringify({
            booking_code: bookingCode,
            table_code: tableCode,
        }),
    });

    return result.data;
}

// Mengambil detail sesi meja berdasarkan session_code.
export async function getTableSession(sessionCode) {
    const result = await apiRequest(
        `/api/table-sessions/${encodeURIComponent(sessionCode)}`
    );

    return result.data;
}

// Mengambil kategori menu aktif.
export async function getMenuCategories() {
    const result = await apiRequest("/api/menu-categories");

    return result.data;
}

// Mengambil daftar menu.
export async function getMenus() {
    const result = await apiRequest("/api/menus");

    return result.data;
}

// Membuat order baru untuk sesi meja.
export async function createDineInOrder(sessionCode, items) {
    const result = await apiRequest(
        `/api/table-sessions/${encodeURIComponent(sessionCode)}/orders`,
        {
            method: "POST",
            body: JSON.stringify({ items }),
        }
    );

    return result.data;
}