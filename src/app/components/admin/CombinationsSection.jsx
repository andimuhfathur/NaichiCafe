"use client";

import ResourceSection from "./ResourceSection";
import { adminService } from "../../services/adminService";

const fields = [
    { name: "name", label: "Nama kombinasi", required: true, placeholder: "Contoh: Indoor A1-A2" },
    { name: "table_ids", label: "ID meja", required: true, placeholder: "Contoh: 1,2", helpText: "Masukkan ID meja dipisahkan koma. Format payload perlu disesuaikan jika controller memakai struktur berbeda." },
    { name: "is_active", label: "Status kombinasi", type: "checkbox", defaultValue: true, helpText: "Kombinasi aktif" },
];
const columns = [
    { key: "name", label: "Nama kombinasi" },
    { key: "table_ids", label: "Meja", render: (row) => Array.isArray(row.tables) ? row.tables.map((table) => table.name || table.table_number || table.id).join(", ") : (Array.isArray(row.table_ids) ? row.table_ids.join(", ") : "—") },
    { key: "is_active", label: "Status", render: (row) => <span className={`na-status ${row.is_active ? "is-active" : "is-inactive"}`}>{row.is_active ? "Aktif" : "Nonaktif"}</span> },
];

function transform(payload) {
    return {
        ...payload,
        table_ids: String(payload.table_ids || "").split(",").map((id) => Number(id.trim())).filter(Number.isFinite),
    };
}

export default function CombinationsSection() {
    return <ResourceSection title="Kombinasi Meja" description="Atur beberapa meja yang dapat digunakan sebagai satu pilihan reservasi." service={{
        list: adminService.getTableCombinations,
        create: adminService.createTableCombination,
        update: adminService.updateTableCombination,
        remove: adminService.deleteTableCombination,
    }} fields={fields} columns={columns} idKey="id" allowDelete deleteLabel="kombinasi meja" transformPayload={transform} />;
}
