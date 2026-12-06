"use client";

import ResourceSection from "./ResourceSection";
import { adminService } from "../../services/adminService";

const fields = [
    { name: "name", label: "Nama lengkap", required: true, placeholder: "Nama staf" },
    { name: "email", label: "Email", type: "email", required: true, placeholder: "nama@email.com" },
    { name: "role", label: "Role", type: "select", required: true, options: [
        { value: "admin", label: "Admin" }, { value: "cashier", label: "Cashier" }, { value: "kitchen", label: "Kitchen" },{ value: "stocker", label: "Stocker" },
    ]},
    { name: "password", label: "Password", type: "password", required: false, omitIfEmpty: true, placeholder: "Isi saat membuat akun atau mengganti password", helpText: "Saat edit, kosongkan jika password tidak ingin diubah." },
];

const columns = [
    { key: "name", label: "Nama" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role", render: (row) => <span className="na-role-tag">{row.role || "—"}</span> },
    { key: "created_at", label: "Dibuat" },
];

export default function StaffSection() {
    return <ResourceSection
        title="Manajemen Staf"
        description="Kelola akun pengguna dan hak akses berdasarkan peran operasional."
        service={{
            list: adminService.getUsers,
            create: adminService.createUser,
            update: adminService.updateUser,
            remove: adminService.deleteUser,
        }}
        fields={fields} columns={columns} idKey="id" allowDelete deleteLabel="akun staf"
    />;
}
