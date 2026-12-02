"use client";

import ResourceSection from "./ResourceSection";
import { adminService } from "../../services/adminService";

const fields = [
    { name: "area_id", label: "ID Area", type: "number", required: true, min: 1, placeholder: "ID area dari data Area Kafe" },
    { name: "name", label: "Nama / kode meja", required: true, placeholder: "Contoh: A1" },
    { name: "capacity", label: "Kapasitas", type: "number", required: true, min: 1, placeholder: "2" },
    { name: "is_active", label: "Status meja", type: "checkbox", defaultValue: true, helpText: "Meja aktif" },
];
const columns = [
    { key: "table_code", label: "Kode meja" },
    { key: "area_id", label: "ID Area" },
    { key: "capacity", label: "Kapasitas" },
    { key: "is_active", label: "Status", render: (row) => <span className={`na-status ${row.is_active ? "is-active" : "is-inactive"}`}>{row.is_active ? "Aktif" : "Nonaktif"}</span> },
];

export default function TablesSection() {
    return <ResourceSection title="Meja Kafe" description="Kelola kode meja, kapasitas pelanggan, dan area penempatan." service={{
        list: adminService.getTables, create: adminService.createTable, update: adminService.updateTable,
    }} fields={fields} columns={columns} idKey="id" />;
}
