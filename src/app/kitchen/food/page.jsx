
"use client";

import AuthGuard from "../../components/auth/authGuard";
import KitchenLayout from "../../components/kitchen/kitchenLayout";
import KitchenBoard from "../../components/kitchen/kitchenBoard";
import { KITCHEN_ALLOWED_ROLES } from "../../components/kitchen/kitchenRoles";
import styles from "./page.module.css";

export default function KitchenFoodPage() {
    return (
        <AuthGuard allowedRoles={KITCHEN_ALLOWED_ROLES}>
            <div className={styles.page}>
                <KitchenLayout station="food">
                    <KitchenBoard station="food" />
                </KitchenLayout>
            </div>
        </AuthGuard>
    );
}
