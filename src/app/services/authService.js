
const API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL;

const SESSION_KEY = "naichi_auth";

function getApiUrl() {
    if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi.");
    }

    return API_URL.replace(/\/+$/, "");
}

export function getAuthSession() {
    if (typeof window === "undefined") return null;

    try {
        const session = sessionStorage.getItem(SESSION_KEY);
        return session ? JSON.parse(session) : null;
    } catch {
        return null;
    }
}

export function saveAuthSession(data) {
    if (typeof window === "undefined") return;

    sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
            token: data.token,
            user: data.user,
        })
    );
}

export function clearAuthSession() {
    if (typeof window === "undefined") return;

    sessionStorage.removeItem(SESSION_KEY);
}

export async function loginUser(credentials) {
    const response = await fetch(`${getApiUrl()}/api/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify(credentials),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        const validationMessage = result.errors
            ? Object.values(result.errors).flat().join(" ")
            : null;

        throw new Error(
            validationMessage ||
            result.message ||
            "Login gagal. Periksa kembali email dan password."
        );
    }

    const token = result.data?.token;
    const user = result.data?.user;

    if (!token || !user || !user.role) {
        throw new Error("Respons autentikasi dari server tidak valid.");
    }

    const allowedRoles = ["admin", "cashier", "kitchen", "stocker"];

    if (!allowedRoles.includes(user.role)) {
        throw new Error("Role akun tidak dikenali.");
    }

    saveAuthSession({ token, user });

    return { token, user };
}

export async function getCurrentUser() {
    const session = getAuthSession();

    if (!session?.token) {
        throw new Error("Sesi login tidak ditemukan.");
    }

    const response = await fetch(`${getApiUrl()}/api/auth/me`, {
        method: "GET",
        headers: {
            Accept: "application/json",
            Authorization: `Bearer ${session.token}`,
        },
        cache: "no-store",
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        if (response.status === 401) {
            clearAuthSession();
        }

        const error = new Error(
            result.message || "Gagal memverifikasi sesi login."
        );

        error.status = response.status;

        throw error;
    }

    const user = result.user;

    if (!user) {
        clearAuthSession();
        throw new Error("Data pengguna tidak ditemukan.");
    }

    // Perbarui data pengguna berdasarkan respons backend.
    saveAuthSession({
        token: session.token,
        user,
    });

    return user;
}

export async function logoutUser() {
    const session = getAuthSession();

    try {
        if (session?.token) {
            await fetch(`${getApiUrl()}/api/auth/logout`, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${session.token}`,
                },
            });
        }
    } finally {
        clearAuthSession();
    }
}

export function getRoleRedirect(role) {
    const redirects = {
        admin: "/admin",
        cashier: "/cashier",
        kitchen: "/kitchen/food",
        stocker: "/stocker",
    };

    return redirects[role] || "/login";
}
