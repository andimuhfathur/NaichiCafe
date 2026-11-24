
"use client";

import { useState } from "react";
import styles from "./menuAvabilityTable.module.css";

export default function MenuAvailabilityPanel({
    menus = [],
    onUpdateAvailability,
}) {
    const [updatingIds, setUpdatingIds] = useState([]);
    const [error, setError] = useState("");

    async function toggleAvailability(menu) {
        const isAvailable = !menu.is_available;

        let reason = "";

        if (!isAvailable) {
            reason = window.prompt(
                `Alasan ${menu.name} tidak tersedia:`,
                "Stok habis"
            );

            if (!reason?.trim()) return;
        }

        setUpdatingIds((current) => [...current, menu.id]);
        setError("");

        try {
            await onUpdateAvailability(menu.id, {
                is_available: isAvailable,
                ...(isAvailable
                    ? {}
                    : { unavailable_reason: reason.trim() }),
            });
        } catch (err) {
            setError(err.message || "Gagal memperbarui menu.");
        } finally {
            setUpdatingIds((current) =>
                current.filter((id) => id !== menu.id)
            );
        }
    }

    return (
        <section className={styles.panel}>
            <div className={styles.panelHeader}>
                <div>
                    <h2>Ketersediaan Menu</h2>
                    <p>Kelola menu yang dapat dipesan pelanggan.</p>
                </div>

                <span>{menus.length} menu</span>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            {menus.length === 0 ? (
                <div className={styles.empty}>
                    Tidak ada menu untuk station ini.
                </div>
            ) : (
                <div className={styles.menuList}>
                    {menus.map((menu) => {
                        const updating = updatingIds.includes(menu.id);

                        return (
                            <article className={styles.menuItem} key={menu.id}>
                                <div className={styles.menuInfo}>
                                    <strong>{menu.name}</strong>

                                    <span>
                                        {menu.is_available
                                            ? "Tersedia"
                                            : menu.unavailable_reason || "Tidak tersedia"}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    disabled={updating}
                                    className={
                                        menu.is_available
                                            ? styles.disableButton
                                            : styles.enableButton
                                    }
                                    onClick={() => toggleAvailability(menu)}
                                >
                                    {updating
                                        ? "Memproses..."
                                        : menu.is_available
                                            ? "Tandai Habis"
                                            : "Aktifkan"}
                                </button>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
