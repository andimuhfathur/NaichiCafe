
"use client";

import AuthGuard from "../../components/auth/authGuard";
import KitchenLayout from "../../components/kitchen/kitchenLayout";
import KitchenBoard from "../../components/kitchen/kitchenBoard";
import { KITCHEN_ALLOWED_ROLES } from "../../components/kitchen/kitchenRoles";
import styles from "./page.module.css";

export default function KitchenBarPage() {
    return (
        <AuthGuard allowedRoles={KITCHEN_ALLOWED_ROLES}>
            <div className={styles.page}>
                <KitchenLayout station="bar">
                    <KitchenBoard station="bar" />
                </KitchenLayout>
            </div>
        </AuthGuard>
    );
}
