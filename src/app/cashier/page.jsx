
"use client";

import AuthGuard from "../components/auth/authGuard";
import CashierWorkspace from "../components/cashier/cashierWorkspace";

export default function CashierPage() {
    return (
        <AuthGuard allowedRoles={["cashier"]}>
            <CashierWorkspace />
        </AuthGuard>
    );
}
