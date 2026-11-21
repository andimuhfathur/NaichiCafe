
"use client";

import { useEffect, useState } from "react";
import styles from "../../preorder/preorder.module.css";
import {
    formatRupiah,
    getMenuUnitPrice,
    validateMenuOptions,
} from "../../lib/preorder";

export default function OptionModal({
    menu,
    onClose,
    onConfirm,
}) {
    const [selectedOptions, setSelectedOptions] = useState([]);

    useEffect(() => {
        setSelectedOptions([]);
    }, [menu?.id]);

    if (!menu) return null;

    const groups = [...(menu.option_groups || [])].sort(
        (a, b) => a.sort_order - b.sort_order
    );

    function toggleOption(group, option) {
        setSelectedOptions((current) => {
            const alreadySelected = current.some(
                (item) =>
                    item.groupId === group.id &&
                    item.id === option.id
            );

            if (alreadySelected) {
                return current.filter(
                    (item) =>
                        !(
                            item.groupId === group.id &&
                            item.id === option.id
                        )
                );
            }

            const groupSelections = current.filter(
                (item) => item.groupId === group.id
            );

            const max = Number(group.max_select) || 0;

            if (max > 0 && groupSelections.length >= max) {
                if (max === 1) {
                    return [
                        ...current.filter(
                            (item) => item.groupId !== group.id
                        ),
                        {
                            ...option,
                            groupId: group.id,
                            groupName: group.name,
                        },
                    ];
                }

                return current;
            }

            return [
                ...current,
                {
                    ...option,
                    groupId: group.id,
                    groupName: group.name,
                },
            ];
        });
    }

    const validationError = validateMenuOptions(
        menu,
        selectedOptions
    );

    const unitPrice = getMenuUnitPrice(
        menu,
        selectedOptions
    );

    return (
        <div
            className={styles.modalBackdrop}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                className={styles.optionModal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="option-modal-title"
            >
                <div className={styles.modalHeader}>
                    <div>
                        <span className={styles.eyebrow}>
                            KUSTOMISASI MENU
                        </span>

                        <h2 id="option-modal-title">
                            {menu.name}
                        </h2>
                    </div>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={onClose}
                        aria-label="Tutup"
                    >
                        ×
                    </button>
                </div>

                <div className={styles.optionContent}>
                    {groups.map((group) => {
                        const options = (group.options || [])
                            .filter((option) => option.is_available === true)
                            .sort(
                                (a, b) =>
                                    a.sort_order - b.sort_order
                            );

                        const selectedCount = selectedOptions.filter(
                            (option) => option.groupId === group.id
                        ).length;

                        return (
                            <section
                                key={group.id}
                                className={styles.optionGroup}
                            >
                                <div className={styles.optionGroupHeader}>
                                    <div>
                                        <h3>{group.name}</h3>
                                        <small>
                                            {Number(group.min_select) > 0
                                                ? `Wajib pilih minimal ${group.min_select}`
                                                : "Opsional"}
                                        </small>
                                    </div>

                                    <span>
                                        {selectedCount}
                                        {group.max_select > 0
                                            ? `/${group.max_select}`
                                            : " dipilih"}
                                    </span>
                                </div>

                                {options.length === 0 ? (
                                    <p className={styles.emptyOptions}>
                                        Belum ada pilihan tersedia.
                                    </p>
                                ) : (
                                    options.map((option) => {
                                        const checked =
                                            selectedOptions.some(
                                                (item) =>
                                                    item.groupId === group.id &&
                                                    item.id === option.id
                                            );

                                        return (
                                            <label
                                                key={option.id}
                                                className={`${styles.optionItem} ${checked
                                                        ? styles.optionSelected
                                                        : ""
                                                    }`}
                                            >
                                                <input
                                                    type={
                                                        Number(group.max_select) === 1
                                                            ? "radio"
                                                            : "checkbox"
                                                    }
                                                    name={`group-${group.id}`}
                                                    checked={checked}
                                                    onChange={() =>
                                                        toggleOption(group, option)
                                                    }
                                                />

                                                <span>{option.name}</span>

                                                <strong>
                                                    {Number(option.additional_price) > 0
                                                        ? `+${formatRupiah(option.additional_price)}`
                                                        : "Gratis"}
                                                </strong>
                                            </label>
                                        );
                                    })
                                )}
                            </section>
                        );
                    })}
                </div>

                <div className={styles.modalFooter}>
                    <div>
                        <small>Harga per porsi</small>
                        <strong>{formatRupiah(unitPrice)}</strong>
                    </div>

                    <button
                        type="button"
                        className={styles.primaryButton}
                        disabled={Boolean(validationError)}
                        onClick={() => onConfirm(selectedOptions)}
                    >
                        Tambahkan ke Pesanan
                    </button>
                </div>

                {validationError && (
                    <p className={styles.validationMessage}>
                        {validationError}
                    </p>
                )}
            </div>
        </div>
    );
}
