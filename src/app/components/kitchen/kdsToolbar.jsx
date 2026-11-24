
import styles from "./kdsToolbar.module.css";

const FILTERS = [
    { value: "all", label: "Semua" },
    { value: "received", label: "Masuk" },
    { value: "preparing", label: "Diproses" },
    { value: "ready", label: "Siap" },
];

export default function KdsToolbar({
    filter,
    onFilterChange,
    search,
    onSearchChange,
    lastSynced,
}) {
    return (
        <div className={styles.toolbar}>
            <div className={styles.filters}>
                {FILTERS.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        className={
                            filter === item.value
                                ? styles.activeFilter
                                : styles.filterButton
                        }
                        onClick={() => onFilterChange(item.value)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <div className={styles.searchArea}>
                <input
                    type="search"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Cari pesanan, meja, atau menu..."
                    aria-label="Cari pesanan"
                />

                <span className={styles.syncTime}>
                    {lastSynced
                        ? `Update ${lastSynced.toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                        })}`
                        : "Menunggu data"}
                </span>
            </div>
        </div>
    );
}
