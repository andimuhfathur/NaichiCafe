
import styles from "../booking/booking.module.css";
import { getTableStatus } from "../lib/booking";

export default function TableSelection({
    groups,
    activeGroup,
    selectedGroup,
    setSelectedGroup,
    selectedTableIds,
    handleSelectTable,
    loading,
    error,
    retry,
}) {
    return (
        <section className={styles.groupSection}>
            <div className={styles.groupHeading}>
                <h2>Pilih Zona & Kelompok Meja</h2>
                <span>Lt. 1 & Lt. 2</span>
            </div>

            {loading ? (
                <div className={styles.messageState}>
                    Memuat kelompok meja...
                </div>
            ) : error ? (
                <div className={styles.errorState}>
                    <p>{error}</p>

                    <button type="button" onClick={retry}>
                        Coba lagi
                    </button>
                </div>
            ) : groups.length === 0 ? (
                <div className={styles.messageState}>
                    Tidak ada meja yang tersedia untuk tanggal ini.
                </div>
            ) : (
                <>
                    <div className={styles.groupTabs}>
                        {groups.map((group) => (
                            <button
                                type="button"
                                key={group.id}
                                onClick={() => setSelectedGroup(group.id)}
                                className={`${styles.groupTab} ${selectedGroup === group.id
                                        ? styles.groupTabActive
                                        : ""
                                    }`}
                            >
                                <span className="material-symbols-outlined">
                                    {group.name
                                        .toLowerCase()
                                        .includes("vip")
                                        ? "meeting_room"
                                        : "chair"}
                                </span>

                                {group.name}
                            </button>
                        ))}
                    </div>

                    {activeGroup && (
                        <div className={styles.tableGroupCard}>
                            <div className={styles.tableGroupHeading}>
                                <div>
                                    <h3>{activeGroup.name}</h3>
                                    <p>{activeGroup.areaName}</p>
                                </div>

                                <span className={styles.floorBadge}>
                                    {activeGroup.floorNumber
                                        ? `Lantai ${activeGroup.floorNumber}`
                                        : "Naichi Cafe"}
                                </span>
                            </div>

                            <div className={styles.tableList}>
                                {activeGroup.tables.map((table) => {
                                    const status = getTableStatus(table);

                                    const selected =
                                        selectedTableIds.includes(
                                            Number(table.id)
                                        );

                                    return (
                                        <article
                                            key={table.id}
                                            className={`${styles.tableCard
                                                } ${selected
                                                    ? styles.tableCardSelected
                                                    : ""
                                                } ${status !== "available"
                                                    ? styles.tableCardDisabled
                                                    : ""
                                                }`}
                                        >
                                            <div className={styles.tableInfo}>
                                                <div
                                                    className={`${styles.tableCode
                                                        } ${selected
                                                            ? styles.tableCodeSelected
                                                            : ""
                                                        }`}
                                                >
                                                    {table.table_code}
                                                </div>

                                                <div
                                                    className={styles.tableDetails}
                                                >
                                                    <div
                                                        className={
                                                            styles.tableNameRow
                                                        }
                                                    >
                                                        <strong>
                                                            Meja{" "}
                                                            {table.table_code}
                                                        </strong>

                                                        <span
                                                            className={`${styles.statusBadge
                                                                } ${styles[
                                                                `status_${status}`
                                                                ]
                                                                }`}
                                                        >
                                                            {status === "available"
                                                                ? selected
                                                                    ? "Terpilih"
                                                                    : "Tersedia"
                                                                : status === "occupied"
                                                                    ? "Terisi"
                                                                    : status === "inactive"
                                                                        ? "Nonaktif"
                                                                        : "Tidak tersedia"}
                                                        </span>
                                                    </div>

                                                    <span>
                                                        Kapasitas{" "}
                                                        {table.capacity} Tamu
                                                    </span>
                                                </div>
                                            </div>

                                            {status === "available" ? (
                                                <button
                                                    type="button"
                                                    className={`${styles.selectButton
                                                        } ${selected
                                                            ? styles.selectButtonActive
                                                            : ""
                                                        }`}
                                                    onClick={() =>
                                                        handleSelectTable(table)
                                                    }
                                                >
                                                    {selected
                                                        ? "Dipilih ✓"
                                                        : "Pilih"}
                                                </button>
                                            ) : (
                                                <span className={styles.fullLabel}>
                                                    Penuh
                                                </span>
                                            )}
                                        </article>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
