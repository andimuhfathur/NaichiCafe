"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "../components/auth/authGuard";
import AdminLayout from "../components/admin/AdminLayout";
import AdminOverview from "../components/admin/AdminOverview";
import StaffSection from "../components/admin/StaffSection";
import AreasSection from "../components/admin/AreasSection";
import TablesSection from "../components/admin/TablesSection";
import CombinationsSection from "../components/admin/CombinationsSection";
import SettingsSection from "../components/admin/SettingsSection";
import CashAdvancesSection from "../components/admin/cash-advances/CashAdvancesSection";
import { getAuthSession, clearAuthSession } from "../services/authService";
import styles from "./admin.module.css";
import AiOperationsPanel from "../components/ai/AiOperationsPanel";

function AdminContent() {
    const router = useRouter();
    const [active, setActive] = useState("overview");
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        const session = getAuthSession();
        setCurrentUser(session?.user || session?.data?.user || null);
    }, []);

    function logout() {
        clearAuthSession();
        router.replace("/login");
    }

    const pages = {
        overview: <AdminOverview user={currentUser} onNavigate={setActive} />,
        ai: <AiOperationsPanel role="admin" />,
        staff: <StaffSection />,
        areas: <AreasSection />,
        tables: <TablesSection />,
        combinations: <CombinationsSection />,
        "cash-advances": <CashAdvancesSection />,
        settings: <SettingsSection />,
    };

    return (
        <div className={styles.adminRoot}>
            <AdminLayout
                active={active}
                onNavigate={setActive}
                user={currentUser}
                onLogout={logout}
            >
                {pages[active] || pages.overview}
            </AdminLayout>
        </div>
    );
}

export default function AdminPage() {
    return (
        <AuthGuard allowedRoles={["admin"]}>
            <AdminContent />
        </AuthGuard>
    );
}