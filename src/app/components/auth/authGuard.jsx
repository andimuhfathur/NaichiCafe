
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    getAuthSession,
    getCurrentUser,
    clearAuthSession,
} from "../../services/authService";

export default function AuthGuard({ children, allowedRoles = [] }) {
    const router = useRouter();

    const [authorized, setAuthorized] = useState(false);
    const [checking, setChecking] = useState(true);
    const [verificationError, setVerificationError] = useState("");

    const rolesKey = allowedRoles.join(",");

    useEffect(() => {
        let active = true;

        async function verifySession() {
            try {
                const session = getAuthSession();

                if (!session?.token) {
                    router.replace("/login");
                    return;
                }

                const user = await getCurrentUser();

                if (!active) return;

                const permittedRoles = rolesKey
                    ? rolesKey.split(",")
                    : [];

                if (
                    permittedRoles.length > 0 &&
                    !permittedRoles.includes(user.role)
                ) {
                    router.replace("/login");
                    return;
                }

                setAuthorized(true);
            } catch (error) {
                if (!active) return;

                if (error.status === 401) {
                    router.replace("/login");
                    return;
                }

                setVerificationError(
                    error.message || "Gagal menghubungi server."
                );
            } finally {
                if (active) {
                    setChecking(false);
                }
            } 
        }

        verifySession();

        return () => {
            active = false;
        };
    }, [router, rolesKey]);

    if (checking) {
        return (
            <div
                style={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: "12px",
                    background: "#fcf9f4",
                    color: "#14422d",
                    fontFamily: "sans-serif",
                }}
            >
                <div
                    style={{
                        width: "28px",
                        height: "28px",
                        border: "3px solid #dce8df",
                        borderTopColor: "#14422d",
                        borderRadius: "50%",
                        animation: "naichi-spin 0.7s linear infinite",
                    }}
                />

                <span style={{ fontSize: "13px" }}>
                    Memeriksa sesi akun...
                </span>

                <style>{`
                    @keyframes naichi-spin {
                        to {
                            transform: rotate(360deg);
                        }
                    }
                `}</style>
            </div>
        );
    }

    if (verificationError) {
        return (
            <div style={{ padding: "32px", textAlign: "center" }}>
                <h3>Gagal memverifikasi sesi</h3>
                <p>{verificationError}</p>

                <button
                    onClick={() => window.location.reload()}
                >
                    Coba Lagi
                </button>
            </div>
        );
    }

    if (!authorized) {
        return null;
    }

    return children;
}
