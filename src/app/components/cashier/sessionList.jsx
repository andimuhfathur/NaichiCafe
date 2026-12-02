
"use client";

import styles from "../../cashier/cashier.module.css";

function formatTime(value) {
    if (!value) return "-";

    return new Date(value).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function SessionList({
    sessions,
    selectedCode,
    onSelect,
    search,
    onSearch,
    loading,
}) {
    return (
        <aside className={styles.sessionPanel}>
            <div className={styles.panelHeading}>
                <div>
                    <h3>Sesi Meja</h3>
                    <p>Daftar pelanggan aktif</p>
                </div>

                <span className={styles.countBadge}>
                    {sessions.length}
                </span>
            </div>

            <div className={styles.searchBox}>
                <span>⌕</span>
                <input
                    value={search}
                    onChange={(event) => onSearch(event.target.value)}
                    placeholder="Cari nama atau kode sesi..."
                />
            </div>

            <div className={styles.sessionList}>
                {loading ? (
                    <div className={styles.listMessage}>
                        <div className={styles.loaderSmall} />
                        Memuat sesi...
                    </div>
                ) : sessions.length === 0 ? (
                    <div className={styles.listMessage}>
                        Belum ada sesi aktif.
                    </div>
                ) : (
                    sessions.map((session) => {
                        const selected =
                            selectedCode === session.session_code;

                        const paid =
                            session.settlement?.status === "paid";

                        const tableNames = (session.tables || [])
                            .map((table) => table.table_code)
                            .filter(Boolean)
                            .join(", ");

                        return (
                            <button
                                key={session.id}
                                className={`${styles.sessionCard} ${selected ? styles.sessionSelected : ""
                                    }`}
                                onClick={() => onSelect(session)}
                            >
                                <div className={styles.sessionCardTop}>
                                    <strong>
                                        {session.customer?.name || "Pelanggan"}
                                    </strong>

                                    <span
                                        className={`${styles.statusPill} ${paid
                                                ? styles.statusPaid
                                                : styles.statusPending
                                            }`}
                                    >
                                        {paid ? "Lunas" : "Belum lunas"}
                                    </span>
                                </div>

                                <div className={styles.sessionTable}>
                                    <span>▦</span>
                                    {tableNames || "Meja belum tersedia"}
                                </div>

                                <div className={styles.sessionMeta}>
                                    <span>
                                        {session.session_code}
                                    </span>
                                    <span>
                                        {session.customer?.party_size || 0} tamu
                                    </span>
                                    <span>
                                        {session.orders_count || 0} pesanan
                                    </span>
                                </div>

                                <div className={styles.sessionCardBottom}>
                                    <span>
                                        Mulai {formatTime(session.started_at)}
                                    </span>

                                    <span className={styles.arrow}>
                                        →
                                    </span>
                                </div>
                            </button>
                        );
                    })
                )}
            </div>
        </aside>
    );
}
