"use client";

function displayValue(value) {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "Aktif" : "Nonaktif";
    if (Array.isArray(value)) return value.map((item) => typeof item === "object" ? (item.name || item.nama || item.id) : item).join(", ");
    if (typeof value === "object") return value.name || value.nama || value.label || JSON.stringify(value);
    return String(value);
}

export default function ResourceTable({ columns, rows, getId, onEdit, onDelete, loading, emptyText = "Belum ada data." }) {
    if (loading) return <div className="na-table-state"><span className="na-spinner" />Memuat data...</div>;
    if (!rows.length) return <div className="na-table-state">{emptyText}</div>;

    return (
        <div className="na-table-scroll">
            <table className="na-table">
                <thead><tr>
                    {columns.map((column) => <th key={column.key}>{column.label}</th>)}
                    <th className="na-action-col">Aksi</th>
                </tr></thead>
                <tbody>
                    {rows.map((row, index) => (
                        <tr key={getId(row) ?? index}>
                            {columns.map((column) => (
                                <td key={column.key}>
                                    {column.render ? column.render(row) : displayValue(column.value ? column.value(row) : row[column.key])}
                                </td>
                            ))}
                            <td>
                                <div className="na-row-actions">
                                    <button type="button" className="na-icon-button" onClick={() => onEdit(row)} aria-label="Edit">✎</button>
                                    {onDelete && <button type="button" className="na-icon-button is-danger" onClick={() => onDelete(row)} aria-label="Hapus">⌫</button>}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
