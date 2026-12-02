"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import ResourceTable from "./ResourceTable";
import ResourceModal from "./ResourceModal";

export default function ResourceSection({
    title, description, service, fields, columns, idKey = "id",
    allowDelete = false, deleteLabel = "data ini", transformPayload,
}) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const { list, create, update, remove } = service;

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await list();

            const records = Array.isArray(result)
                ? result
                : (result?.data || result?.items || []);

            setRows(records);
        } catch (err) {
            setError(err.message || "Gagal memuat data.");
        } finally {
            setLoading(false);
        }
    }, [list]);

    useEffect(() => { load(); }, [load]);

    const modalFields = useMemo(() => fields, [fields]);

    function openCreate() {
        setEditing(null);
        setModalOpen(true);
        setNotice("");
    }

    function openEdit(row) {
        setEditing(row);
        setModalOpen(true);
        setNotice("");
    }

    async function handleSubmit(payload) {
        setSaving(true);
        setError("");
        setNotice("");
        try {
            const data = transformPayload ? transformPayload(payload) : payload;
            if (editing) await update(editing[idKey], data);
            else await create(data);
            setModalOpen(false);
            setNotice(editing ? "Data berhasil diperbarui." : "Data berhasil ditambahkan.");
            await load();
        } catch (err) {
            setError(err.message || "Gagal menyimpan data.");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(row) {
        const id = row[idKey];
        if (!window.confirm(`Hapus ${deleteLabel} ini? Tindakan ini tidak dapat dibatalkan.`)) return;
        setError("");
        setNotice("");
        try {
            await remove(id);
            setNotice("Data berhasil dihapus.");
            await load();
        } catch (err) {
            setError(err.message || "Gagal menghapus data.");
        }
    }

    return (
        <section className="na-section">
            <div className="na-page-heading">
                <div><span className="na-eyebrow">PENGELOLAAN DATA</span><h1>{title}</h1><p>{description}</p></div>
                <button className="na-button na-button-primary" onClick={openCreate} type="button"><span>＋</span> Tambah data</button>
            </div>

            {(error || notice) && <div className={`na-alert ${error ? "is-error" : "is-success"}`}>{error || notice}</div>}

            <div className="na-panel">
                <div className="na-panel-heading">
                    <div><h2>Daftar {title}</h2><p>{rows.length} data tercatat</p></div>
                    <button className="na-button na-button-light na-button-small" onClick={load} type="button">↻ Muat ulang</button>
                </div>
                <ResourceTable
                    columns={columns}
                    rows={rows}
                    getId={(row) => row[idKey]}
                    onEdit={openEdit}
                    onDelete={allowDelete ? handleDelete : null}
                    loading={loading}
                />
            </div>

            <ResourceModal
                open={modalOpen}
                title={editing ? `Edit ${title}` : `Tambah ${title}`}
                fields={modalFields}
                initialData={editing}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                saving={saving}
            />
        </section>
    );
}

