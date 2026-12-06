import { apiRequest } from "./api";

export async function getPaymentStatus(paymentCode) {
    return apiRequest(
        `/api/payments/${encodeURIComponent(paymentCode)}/status`
    );
}

export async function createCoreQrisPayment(paymentId) {
    return apiRequest(`/api/payments/${paymentId}/qris`, {
        method: "POST",
        body: JSON.stringify({}),
    });
}
