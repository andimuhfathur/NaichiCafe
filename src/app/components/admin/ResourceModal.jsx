"use client";

import { useEffect, useState } from "react";

export default function ResourceModal({ open, title, fields, initialData, onClose, onSubmit, saving }) {
    const [form, setForm] = useState({});

    useEffect(() => {
        if (!open) return;
        const next = {};
        fields.forEach((field) => {
            const value = initialData?.[field.name];
            next[field.name] = value ?? field.defaultValue ?? (field.type === "checkbox" ? false : "");
        });
        setForm(next);
    }, [open, initialData, fields]);

    if (!open) return null;

    function update(name, value) {
        setForm((current) => ({ ...current, [name]: value }));
    }

    function submit(event) {
        event.preventDefault();
        const payload = {};
        fields.forEach((field) => {
            let value = form[field.name];
            if (field.type === "number" && value !== "") value = Number(value);
            if (field.type === "checkbox") value = Boolean(value);
            if (field.omitIfEmpty && (value === "" || value === null || value === undefined)) return;
            payload[field.name] = value;
        });
        onSubmit(payload);
    }

    return (
        <div className="na-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
            <section className="na-modal" role="dialog" aria-modal="true" aria-labelledby="na-modal-title">
                <div className="na-modal-head">
                    <div><span className="na-eyebrow">FORM PENGELOLAAN</span><h2 id="na-modal-title">{title}</h2></div>
                    <button type="button" className="na-close" onClick={onClose}>×</button>
                </div>
                <form onSubmit={submit}>
                    <div className="na-modal-body">
                        {fields.map((field) => (
                            <label className="na-field" key={field.name}>
                                <span>{field.label}{field.required && <i> *</i>}</span>
                                {field.type === "textarea" ? (
                                    <textarea value={form[field.name] ?? ""} required={field.required} placeholder={field.placeholder || ""} onChange={(e) => update(field.name, e.target.value)} rows={3} />
                                ) : field.type === "select" ? (
                                    <select value={form[field.name] ?? ""} required={field.required} onChange={(e) => update(field.name, e.target.value)}>
                                        <option value="">Pilih {field.label.toLowerCase()}</option>
                                        {(field.options || []).map((option) => <option key={String(option.value)} value={option.value}>{option.label}</option>)}
                                    </select>
                                ) : field.type === "checkbox" ? (
                                    <span className="na-checkbox-line"><input type="checkbox" checked={Boolean(form[field.name])} onChange={(e) => update(field.name, e.target.checked)} />{field.helpText || "Aktif"}</span>
                                ) : (
                                    <input
                                        type={field.type || "text"}
                                        value={form[field.name] ?? ""}
                                        required={field.required}
                                        min={field.min}
                                        placeholder={field.placeholder || ""}
                                        onChange={(e) => update(field.name, e.target.value)}
                                    />
                                )}
                                {field.helpText && field.type !== "checkbox" && <small>{field.helpText}</small>}
                            </label>
                        ))}
                    </div>
                    <div className="na-modal-actions">
                        <button type="button" className="na-button na-button-light" onClick={onClose}>Batal</button>
                        <button type="submit" className="na-button na-button-primary" disabled={saving}>{saving ? "Menyimpan..." : "Simpan perubahan"}</button>
                    </div>
                </form>
            </section>
        </div>
    );
}
