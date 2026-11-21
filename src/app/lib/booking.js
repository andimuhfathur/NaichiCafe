
export const TIME_SLOTS = [
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "17:00",
    "18:00",
    "19:00",
    "20:00",
];

export const RESERVATION_DP = 20000;

export function getList(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.data)) return response.data.data;

    return [];
}

export function getLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function createDateOptions() {
    const result = [];
    const today = new Date();

    for (let index = 0; index < 7; index++) {
        const date = new Date(today);
        date.setDate(today.getDate() + index);

        result.push({
            value: getLocalDate(date),

            day: date.toLocaleDateString("id-ID", {
                weekday: "short",
            }),

            date: date.getDate(),

            month: date.toLocaleDateString("id-ID", {
                month: "short",
            }),

            label: date.toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
            }),

            marker:
                index === 0
                    ? "HARI INI"
                    : index === 1
                        ? "BESOK"
                        : date.toLocaleDateString("id-ID", {
                            weekday: "long",
                        }).toUpperCase(),
        });
    }

    return result;
}

export function getTableGroup(table) {
    const explicitGroup =
        table.group_name ??
        table.table_group ??
        table.zone_name ??
        table.group;

    if (explicitGroup) {
        return String(explicitGroup);
    }

    const code = String(table.table_code ?? "").trim();
    const prefix = code.match(/^[A-Za-z]+/)?.[0]?.toUpperCase();

    if (!prefix) return "Lainnya";

    if (prefix === "VIP" || prefix === "T") {
        return "VIP / Tatami";
    }

    return `Kelompok ${prefix}`;
}

export function getGroupKey(table) {
    const areaId = table.area_id ?? table.area_name ?? "area";

    return `${areaId}-${getTableGroup(table)}`;
}

export function formatCurrency(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(value);
}

export function getTableStatus(table) {
    const status = String(
        table.availability_status ?? table.status ?? ""
    ).toLowerCase();

    if (table.is_active === false || status === "inactive") {
        return "inactive";
    }

    if (table.is_reservable === false) {
        return "unavailable";
    }

    if (status === "occupied" || status === "booked") {
        return "occupied";
    }

    if (status === "available" || table.is_available === true) {
        return "available";
    }

    return "unavailable";
}
