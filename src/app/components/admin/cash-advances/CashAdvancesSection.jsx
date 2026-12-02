"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminService } from "../../../services/adminService";
import CashAdvanceFormModal from "./CashAdvanceFormModal";
import CashAdvanceDetailModal from "./CashAdvanceDetailModal";
import styles from "./cashAdvance.module.css";

function formatCurrency(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

function getErrorMessage(error) {
    if (error?.status === 401) {
        return "Sesi login tidak valid. Silakan login kembali.";
    }

    return error?.message || "Terjadi kesalahan. Silakan coba kembali.";
}

export default function CashAdvancesSection() {
    const [type, setType] = useState("active");
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");

    const [records, setRecords] = useState([]);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        lastPage: 1,
        total: 0,
    });

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState("create");
    const [selectedRecord, setSelectedRecord] = useState(null);

    const [detailOpen, setDetailOpen] = useState(false);
    const [detailRecord, setDetailRecord] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    const fetchRecords = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await adminService.getCashAdvances({
                type,
                page,
            });

            // Laravel paginator: { data: [...], current_page, last_page, total }
            const rows = Array.isArray(result?.data)
                ? result.data
                : Array.isArray(result)
                    ? result
                    : [];

            setRecords(rows);

            setPagination({
                currentPage: Number(result?.current_page || page),
                lastPage: Number(result?.last_page || 1),
                total: Number(result?.total || rows.length),
            });
        } catch (err) {
            setRecords([]);
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, [type, page]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    const filteredRecords = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return records;

        return records.filter((record) => {
            return (
                String(record.username || "").toLowerCase().includes(keyword) ||
                String(record.description || "").toLowerCase().includes(keyword) ||
                String(record.status || "").toLowerCase().includes(keyword)
            );
        });
    }, [records, search]);

    function changeTab(nextType) {
        setType(nextType);
        setPage(1);
        setSearch("");
    }

    function openCreateModal() {
        setSelectedRecord(null);
        setFormMode("create");
        setFormOpen(true);
    }

    function openEditModal(record) {
        if (record.status !== "pending") return;

        setSelectedRecord(record);
        setFormMode("edit");
        setFormOpen(true);
    }

    async function handleSave(payload) {
        setActionLoading(true);

        try {
            if (formMode === "edit" && selectedRecord) {
                await adminService.updateCashAdvance(
                    selectedRecord.id,
                    payload
                );
            } else {
                await adminService.createCashAdvance(payload);
                setPage(1);
            }

            setFormOpen(false);
            setSelectedRecord(null);

            await fetchRecords();
        } finally {
            setActionLoading(false);
        }
    }

    async function handleDelete(record) {
        if (record.status !== "pending") return;

        const confirmed = window.confirm(
            `Hapus kasbon milik ${record.username} sebesar ${formatCurrency(
                record.amount
            )}?\n\nTindakan ini tidak dapat dibatalkan.`
        );

        if (!confirmed) return;

        setActionLoading(true);

        try {
            await adminService.deleteCashAdvance(record.id);
            await fetchRecords();
        } catch (err) {
            window.alert(getErrorMessage(err));
        } finally {
            setActionLoading(false);
        }
    }

    async function handleSettle(record) {
        if (record.status !== "pending") return;

        const confirmed = window.confirm(
            `Konfirmasi pelunasan kasbon ${record.username} sebesar ${formatCurrency(
                record.amount
            )}?\n\nKasbon akan ditandai lunas dan tercatat sebagai pembayaran internal.`
        );

        if (!confirmed) return;

        setActionLoading(true);

        try {
            await adminService.settleCashAdvance(record.id);
            await fetchRecords();
        } catch (err) {
            window.alert(getErrorMessage(err));
        } finally {
            setActionLoading(false);
        }
    }

    async function openDetail(record) {
        setDetailOpen(true);
        setDetailRecord(null);
        setDetailLoading(true);

        try {
            const result = await adminService.getCashAdvance(record.id);
            setDetailRecord(result);
        } catch (err) {
            setDetailRecord(null);
            window.alert(getErrorMessage(err));
            setDetailOpen(false);
        } finally {
            setDetailLoading(false);
        }
    }

    const isHistory = type === "history";

    return (
        <section className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <span className={styles.eyebrow}>
                        FINANCIAL MANAGEMENT
                    </span>

                    <h1>Manajemen Kasbon</h1>

                    <p>
                        Kelola pencatatan pinjaman dan pelunasan kasbon
                        pegawai Naichi.
                    </p>
                </div>

                {!isHistory && (
                    <button
                        type="button"
                        className={styles.primaryButton}
                        onClick={openCreateModal}
                    >
                        <span>＋</span>
                        Tambah Kasbon
                    </button>
                )}
            </div>

            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon}>◷</div>
                    <div>
                        <span>Data Ditampilkan</span>
                        <strong>{pagination.total}</strong>
                        <small>
                            {isHistory ? "Riwayat kasbon" : "Kasbon aktif"}
                        </small>
                    </div>
                </div>

                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon}>Rp</div>
                    <div>
                        <span>Total Nominal Halaman</span>
                        <strong>
                            {formatCurrency(
                                records.reduce(
                                    (total, record) =>
                                        total + Number(record.amount || 0),
                                    0
                                )
                            )}
                        </strong>
                        <small>
                            Hanya data pada halaman yang sedang dimuat
                        </small>
                    </div>
                </div>
            </div>

            <div className={styles.contentCard}>
                <div className={styles.toolbar}>
                    <div className={styles.tabs}>
                        <button
                            type="button"
                            className={`${styles.tab} ${!isHistory ? styles.activeTab : ""
                                }`}
                            onClick={() => changeTab("active")}
                        >
                            Kasbon Aktif
                        </button>

                        <button
                            type="button"
                            className={`${styles.tab} ${isHistory ? styles.activeTab : ""
                                }`}
                            onClick={() => changeTab("history")}
                        >
                            Riwayat Kasbon
                        </button>
                    </div>

                    <div className={styles.searchBox}>
                        <span>⌕</span>
                        <input
                            type="search"
                            placeholder="Cari pegawai atau keterangan..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                </div>

                {error && (
                    <div className={styles.errorBanner} role="alert">
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={fetchRecords}
                            disabled={loading}
                        >
                            Coba lagi
                        </button>
                    </div>
                )}

                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Pegawai</th>
                                <th>Nominal</th>
                                <th>Keterangan</th>
                                <th>Tanggal</th>
                                <th>Status</th>
                                <th className={styles.actionColumn}>Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6}>
                                        <div className={styles.tableMessage}>
                                            <span className={styles.spinner} />
                                            Memuat data kasbon...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredRecords.length === 0 ? (
                                <tr>
                                    <td colSpan={6}>
                                        <div className={styles.tableMessage}>
                                            <div className={styles.emptyIcon}>
                                                ◌
                                            </div>
                                            <strong>
                                                {search
                                                    ? "Data tidak ditemukan"
                                                    : "Belum ada data kasbon"}
                                            </strong>
                                            <span>
                                                {search
                                                    ? "Coba gunakan kata kunci lain."
                                                    : isHistory
                                                        ? "Riwayat pelunasan akan muncul di sini."
                                                        : "Kasbon pegawai yang belum lunas akan muncul di sini."}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredRecords.map((record) => {
                                    const settled =
                                        record.status === "settled";

                                    return (
                                        <tr key={record.id}>
                                            <td>
                                                <div className={styles.employeeCell}>
                                                    <div className={styles.avatar}>
                                                        {String(
                                                            record.username || "?"
                                                        )
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {record.username}
                                                        </strong>
                                                        <small>
                                                            ID #{record.id}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <strong className={styles.amount}>
                                                    {formatCurrency(record.amount)}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className={styles.description}>
                                                    {record.description || "-"}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={styles.date}>
                                                    {formatDate(
                                                        settled
                                                            ? record.settled_at
                                                            : record.created_at
                                                    )}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`${styles.statusBadge} ${settled
                                                            ? styles.statusSettled
                                                            : styles.statusPending
                                                        }`}
                                                >
                                                    <span />
                                                    {settled
                                                        ? "Lunas"
                                                        : "Belum Lunas"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className={styles.actions}>
                                                    <button
                                                        type="button"
                                                        className={styles.actionButton}
                                                        onClick={() =>
                                                            openDetail(record)
                                                        }
                                                        title="Lihat detail"
                                                    >
                                                        Detail
                                                    </button>

                                                    {!isHistory && !settled && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                className={styles.actionButton}
                                                                onClick={() =>
                                                                    openEditModal(record)
                                                                }
                                                                disabled={actionLoading}
                                                                title="Edit kasbon"
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className={`${styles.actionButton} ${styles.deleteAction}`}
                                                                onClick={() =>
                                                                    handleDelete(record)
                                                                }
                                                                disabled={actionLoading}
                                                                title="Hapus kasbon"
                                                            >
                                                                Hapus
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className={styles.settleButton}
                                                                onClick={() =>
                                                                    handleSettle(record)
                                                                }
                                                                disabled={actionLoading}
                                                            >
                                                                Lunasi
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <div className={styles.tableFooter}>
                    <span>
                        Halaman {pagination.currentPage} dari{" "}
                        {pagination.lastPage} · Total {pagination.total} data
                    </span>

                    <div className={styles.pagination}>
                        <button
                            type="button"
                            onClick={() => setPage((current) => current - 1)}
                            disabled={
                                loading || pagination.currentPage <= 1
                            }
                        >
                            ← Sebelumnya
                        </button>

                        <span>{pagination.currentPage}</span>

                        <button
                            type="button"
                            onClick={() => setPage((current) => current + 1)}
                            disabled={
                                loading ||
                                pagination.currentPage >= pagination.lastPage
                            }
                        >
                            Berikutnya →
                        </button>
                    </div>
                </div>
            </div>

            <CashAdvanceFormModal
                open={formOpen}
                mode={formMode}
                record={selectedRecord}
                loading={actionLoading}
                onClose={() => {
                    if (!actionLoading) setFormOpen(false);
                }}
                onSubmit={handleSave}
            />

            <CashAdvanceDetailModal
                open={detailOpen}
                record={detailRecord}
                loading={detailLoading}
                onClose={() => setDetailOpen(false)}
            />
        </section>
    );
}