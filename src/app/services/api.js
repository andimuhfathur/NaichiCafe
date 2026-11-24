
const API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL;

export async function apiRequest(endpoint, options = {}) {
    if (!API_URL) {
        throw new Error(
            "NEXT_PUBLIC_LARAVEL_API_URL belum dikonfigurasi."
        );
    }

    const startedAt = performance.now();
    const method = options.method || "GET";

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                Accept: "application/json",
                ...(options.body ? { "Content-Type": "application/json" } : {}),
                ...options.headers,
            },
            cache: "no-store",
        });

        const result = await response.json().catch(() => ({}));

        const duration = performance.now() - startedAt;

        console.info(
            `[API] ${method} ${endpoint}: ${duration.toFixed(0)} ms`
        );

        if (!response.ok) {
            const validationErrors = result.errors
                ? Object.values(result.errors)
                    .flat()
                    .filter((message) => typeof message === "string")
                : [];

            const error = new Error(
                validationErrors[0] ||
                result.message ||
                `Terjadi kesalahan (${response.status})`
            );

            error.status = response.status;
            error.code = result.code || null;
            error.errors = result.errors || null;
            error.data = result.data || null;

            throw error;
        }

        return result;

    } catch (error) {
        const duration = performance.now() - startedAt;

        // TABLE_BOOKED adalah respons bisnis yang memang diharapkan.
        // Jangan catat sebagai API ERROR.
        if (
            error.status === 409 &&
            error.code === "TABLE_BOOKED"
        ) {
            console.info(
                `[API] ${method} ${endpoint}: ${duration.toFixed(0)} ms - TABLE_BOOKED`
            );
        } else {
            console.error(
                `[API ERROR] ${method} ${endpoint}: ${duration.toFixed(0)} ms`,
                error
            );
        }

        throw error;
    }


}