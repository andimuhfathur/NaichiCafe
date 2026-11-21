
"use client";

import styles from "../../preorder/preorder.module.css";

export default function CategoryFilter({
    categories,
    activeCategory,
    onChange,
}) {
    return (
        <div className={styles.categoryWrapper}>
            <button
                type="button"
                className={`${styles.categoryButton} ${activeCategory === "all" ? styles.categoryActive : ""
                    }`}
                onClick={() => onChange("all")}
            >
                Semua Menu
            </button>

            {categories.map((category) => (
                <button
                    key={category.id}
                    type="button"
                    className={`${styles.categoryButton} ${activeCategory === category.id
                            ? styles.categoryActive
                            : ""
                        }`}
                    onClick={() => onChange(category.id)}
                >
                    {category.name}
                </button>
            ))}
        </div>
    );
}
