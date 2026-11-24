
export const ORDER_ITEM_STATUS = {
    RECEIVED: "received",
    PREPARING: "preparing",
    READY: "ready",
    SERVED: "served",
    CANCELLED: "cancelled",
};

export const STATUS_LABELS = {
    received: "Pesanan Masuk",
    preparing: "Sedang Diproses",
    ready: "Siap Disajikan",
    served: "Selesai",
    cancelled: "Dibatalkan",
};

export const STATUS_TRANSITIONS = {
    received: ["preparing", "cancelled"],
    preparing: ["ready", "cancelled"],
    ready: ["served", "cancelled"],
    served: [],
    cancelled: [],
};

export function getNextStatuses(status) {
    return STATUS_TRANSITIONS[status] || [];
}

export function isActiveStatus(status) {
    return ["received", "preparing", "ready"].includes(status);
}
