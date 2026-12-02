"use client";

import ResourceSection from "./ResourceSection";
import { adminService } from "../../services/adminService";

const fields = [
    { name: "name", label: "Nama area", required: true, placeholder: "Contoh: Indoor" },
    { name: "description", label: "Deskripsi", type: "textarea", placeholder: "Keterangan area", omitIfEmpty: true },
    { name: "floor", label: "Lantai", type: "number", min: 1, omitIfEmpty: true, placeholder: "1" },
    { name: "is_active", label: "Status area", type: "checkbox", defaultValue: true, helpText: "Area aktif" },
];
const columns = [
    { key: "name", label: "Nama area" },
    { key: "description", label: "Deskripsi" },
    { key: "floor", label: "Lantai" },
    { key: "is_active", label: "Status", render: (row) => <span className={`na-status ${row.is_active ? "is-active" : "is-inactive"}`}>{row.is_active ? "Aktif" : "Nonaktif"}</span> },
];

export default function AreasSection() {
    return <ResourceSection title="Area Kafe" description="Atur area seperti Indoor, Outdoor, dan lantai operasional." service={{
        list: adminService.getAreas, create: adminService.createArea, update: adminService.updateArea,
    }} fields={fields} columns={columns} idKey="id" />;
}
