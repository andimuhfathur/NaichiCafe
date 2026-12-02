"use client";

import { useEffect, useState } from "react";
import styles from "./cashAdvance.module.css";

const INITIAL_FORM = {
username: "",
amount: "",
description: "",
};

export default function CashAdvanceFormModal({
open,
mode = "create",
record = null,
loading = false,
onClose,
onSubmit,
}) {
const [form, setForm] = useState(INITIAL_FORM);
const [error, setError] = useState("");

useEffect(() => {
if (!open) return;

if (mode === "edit" && record) {
setForm({
username: record.username || "",
amount: String(record.amount || ""),
description: record.description || "",
});
} else {
setForm(INITIAL_FORM);
}

setError("");
}, [open, mode, record]);

if (!open) return null;

function handleChange(event) {
const { name, value } = event.target;

setForm((previous) => ({
...previous,
[name]: value,
}));
}

async function handleSubmit(event) {
event.preventDefault();
setError("");

const username = form.username.trim();
const amount = Number(form.amount);
const description = form.description.trim();

if (!username) {
setError("Nama atau username pegawai wajib diisi.");
return;
}

if (!Number.isFinite(amount) || amount <= 0) {
    setError("Nominal kasbon harus lebih besar dari nol.");
    return;
    }

    if (!description) {
    setError("Keterangan kasbon wajib diisi.");
    return;
    }

    try {
    await onSubmit({
    username,
    amount,
    description,
    });
    } catch (err) {
    setError(err.message || "Gagal menyimpan kasbon." );
    }
    }

    return (
    <div
    className={styles.modalOverlay}
    onMouseDown={(event)=> {
    if (event.target === event.currentTarget && !loading) {
    onClose();
    }
    }}
    >
    <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cash-advance-form-title">
        <div className={styles.modalHeader}>
            <div>
                <span className={styles.eyebrow}>
                    MANAJEMEN KEUANGAN
                </span>
                <h2 id="cash-advance-form-title">
                    {mode === "edit" ? "Edit Kasbon" : "Tambah Kasbon"}
                </h2>
                <p>
                    {mode === "edit"
                    ? "Perbarui informasi kasbon pegawai."
                    : "Catat pinjaman atau kasbon pegawai Naichi."}
                </p>
            </div>

            <button
                type="button"
                className={styles.iconButton}
                onClick={onClose}
                disabled={loading}
                aria-label="Tutup modal">
                ×
            </button>
        </div>

        <form onSubmit={handleSubmit}>
            <div className={styles.formBody}>
                <label className={styles.field}>
                    <span>Nama / Username Pegawai</span>
                    <input
                        type="text"
                        name="username"
                        value={form.username}
                        onChange={handleChange}
                        placeholder="Contoh: andi_kitchen"
                        maxLength={100}
                        required
                        autoFocus />
                    <small>
                        Gunakan username atau identitas pegawai yang
                        konsisten.
                    </small>
                </label>

                <label className={styles.field}>
                    <span>Nominal Kasbon (Rp)</span>
                    <input
                        type="number"
                        name="amount"
                        value={form.amount}
                        onChange={handleChange}
                        placeholder="Contoh: 150000"
                        min="1"
                        step="1"
                        required />
                </label>

                <label className={styles.field}>
                    <span>Keterangan</span>
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Tuliskan alasan atau keterangan kasbon..."
                        rows={4}
                        maxLength={1000}
                        required />
                </label>

                {error && (
                <div className={styles.formError} role="alert">
                    {error}
                </div>
                )}
            </div>

            <div className={styles.modalFooter}>
                <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={onClose}
                    disabled={loading}>
                    Batal
                </button>

                <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={loading}>
                    {loading
                    ? "Menyimpan..."
                    : mode === "edit"
                    ? "Simpan Perubahan"
                    : "Simpan Kasbon"}
                </button>
            </div>
        </form>
    </div>
    </div>
    );
    }