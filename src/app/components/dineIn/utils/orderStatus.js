export const ITEM_STATUS = {
    received: {
        label: "Menunggu Dapur",
        icon: "schedule",
        className: "statusReceived",
    },

    preparing: {
        label: "Sedang Disiapkan",
        icon: "cooking",
        className: "statusPreparing",
    },

    ready: {
        label: "Siap Disajikan",
        icon: "room_service",
        className: "statusReady",
    },

    served: {
        label: "Sudah Disajikan",
        icon: "check_circle",
        className: "statusServed",
    },

    cancelled: {
        label: "Dibatalkan",
        icon: "cancel",
        className: "statusCancelled",
    },
};

export function getItemStatus(status) {
    return ITEM_STATUS[status] || {
        label: status || "Belum diketahui",
        icon: "help",
        className: "statusUnknown",
    };
}