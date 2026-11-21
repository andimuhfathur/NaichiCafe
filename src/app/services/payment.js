
import { apiRequest } from "./api";

export async function getPaymentStatus(paymentCode) {
    return apiRequest(
        `/api/payments/${encodeURIComponent(paymentCode)}/status`
    );
}

export async function createSnapPayment(paymentId) {
    return apiRequest(`/api/payments/${paymentId}/snap`, {
        method: "POST",
    });
}
