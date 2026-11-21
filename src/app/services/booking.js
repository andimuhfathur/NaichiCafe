
import { apiRequest } from "./api";

// Mengambil ketersediaan meja berdasarkan tanggal
export async function getAvailableTables(date) {
    const params = new URLSearchParams({
        date: date,
    });

    return apiRequest(
        `/api/availability/tables?${params.toString()}`
    );
}

// Mengambil status operasional meja
export async function getOperationalTables() {
    return apiRequest(
        "/api/availability/tables/operational"
    );
}

// Mengambil kombinasi meja
export async function getTableCombinations() {
    return apiRequest(
        "/api/table-combinations"
    );
}

// Mengambil seluruh daftar meja
export async function getTables() {
    return apiRequest(
        "/api/tables"
    );
}

export async function createBooking(payload) {
    return apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}
