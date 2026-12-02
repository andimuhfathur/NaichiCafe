
"use client";

import { useEffect, useId, useMemo, useState } from "react";
import styles from "./table-selection.module.css";
import { getTableStatus } from "../lib/booking";

/* =========================================================
   KONFIGURASI PETA
========================================================= */

const MAP_WIDTH = 600;
const MAP_HEIGHT = 760;

const FLOOR_ASSETS = {
    1: {
        base: "/images/naichi/floor-1-base.png",
        furniture: "/images/naichi/floor-1-furniture.png",
    },
    2: {
        base: "/images/naichi/floor-2-base.png",
        furniture: "/images/naichi/floor-2-furniture.png",
    },
};

const TABLE_DIMENSIONS = {
    normal: { width: 58, height: 48 },
    long: { width: 48, height: 128 },
    large: { width: 48, height: 160 },
    lTable: { width: 48, height: 76 },
};

/* =========================================================
   NORMALISASI DATA
========================================================= */

function getTableCode(table) {
    return String(
        table.table_code ??
        table.code ??
        table.table_name ??
        table.name ??
        ""
    ).trim().toUpperCase();
}

function getCapacity(table) {
    return Number(table.capacity ?? table.max_capacity ?? 4);
}

function getFloorNumber(table, fallback = 1) {
    const value = Number(
        table.floor_number ??
        table.area?.floor_number ??
        (Number(table.area_id) === 3 ? 2 : fallback)
    );

    return Number.isFinite(value) ? value : fallback;
}

function getAreaType(table) {
    const areaId = Number(table.area_id ?? table.area?.id);

    const name = String(
        table.area_name ??
        table.area?.name ??
        (typeof table.area === "string" ? table.area : "")
    ).toLowerCase();

    const code = getTableCode(table);

    if (
        areaId === 2 ||
        name.includes("outdoor") ||
        name.includes("out door") ||
        name.includes("luar") ||
        name.includes("gazebo") ||
        name.includes("taman") ||
        /^G[1-4]$/.test(code) ||
        /^T[1-5]$/.test(code)
    ) {
        return "outdoor";
    }

    return "indoor";
}

function getAreaKey(table) {
    const areaId = table.area_id ?? table.area?.id;

    if (areaId !== undefined && areaId !== null) {
        return `area-${areaId}`;
    }

    return `area-${getAreaType(table)}`;
}

function getTablePosition(table) {
    const x = Number(
        table.position_x ??
        table.position?.x ??
        table.layout?.position?.x
    );

    const y = Number(
        table.position_y ??
        table.position?.y ??
        table.layout?.position?.y
    );

    const rotation = Number(
        table.rotation ??
        table.position?.rotation ??
        table.layout?.position?.rotation ??
        0
    );

    if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(rotation)
    ) {
        return null;
    }

    return { x, y, rotation };
}

/* =========================================================
   DIMENSI AREA KLIK MEJA

   Dimensi ini menentukan area interaksi, bukan
   menggambar furnitur asli.
========================================================= */

function getTableDimensions(table) {
    const code = getTableCode(table);

    if (/^UP[5-7]$/.test(code)) {
        return TABLE_DIMENSIONS.long;
    }

    if (code === "S1") {
        return TABLE_DIMENSIONS.large;
    }

    if (/^L[1-4]$/.test(code)) {
        return TABLE_DIMENSIONS.lTable;
    }

    return TABLE_DIMENSIONS.normal;
}

/* =========================================================
   STATUS MEJA
========================================================= */

function getTableStatusValue(table) {
    const result = getTableStatus(table);

    if (typeof result === "string") {
        return result.toLowerCase();
    }

    if (typeof result === "object" && result !== null) {
        return String(
            result.status ??
            result.value ??
            result.key ??
            ""
        ).toLowerCase();
    }

    return "";
}

function isTableAvailable(table) {
    if (table.is_active === false || Number(table.is_active) === 0) {
        return false;
    }

    if (
        table.is_reservable === false ||
        Number(table.is_reservable) === 0
    ) {
        return false;
    }

    const status = getTableStatusValue(table);

    // Jika status dari booking tersedia, gunakan status tersebut.
    if (status) {
        return [
            "available",
            "tersedia",
            "active",
            "aktif",
            "vacant",
        ].includes(status);
    }

    // Fallback jika API belum mengirim status booking.
    return true;
}

/* =========================================================
   FILTER MEJA KHUSUS
========================================================= */

function shouldDisplayTable(table, floorNumber) {
    const code = getTableCode(table);

    /*
     * Konfigurasi lantai 2:
     * UP5 dan UP6 tidak ditampilkan.
     * UP7 menjadi representasi meja gabungan.
     *
     * Jika keputusan database terbaru berubah,
     * sesuaikan aturan ini bersama koordinat dan kapasitas.
     */
    if (floorNumber === 2 && ["UP5", "UP6"].includes(code)) {
        return false;
    }

    return true;
}

/* =========================================================
   IKON LANTAI
========================================================= */

function FloorIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="25"
            height="25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M3 21h18" />
            <path d="M5 21V7l7-4 7 4v14" />
            <path d="M9 11h2" />
            <path d="M14 11h2" />
            <path d="M9 15h2" />
            <path d="M14 15h2" />
            <path d="M10 21v-3h4v3" />
        </svg>
    );
}

/* =========================================================
   KOMPONEN UTAMA
========================================================= */

export default function TableSelection({
    groups,
    activeGroup,
    selectedGroup,
    setSelectedGroup,
    selectedTableIds,
    handleSelectTable,
    loading,
    error,
    retry,
}) {
    const generatedId = useId().replace(/:/g, "");

    const [activeArea, setActiveArea] = useState("all");

    const floorTables = activeGroup?.tables ?? [];

    /* NOMOR LANTAI */

    const floorNumber = useMemo(() => {
        const firstTable = floorTables[0];

        if (firstTable) {
            return getFloorNumber(
                firstTable,
                Number(activeGroup?.floor_number) || 1
            );
        }

        return Number(activeGroup?.floor_number) || 1;
    }, [floorTables, activeGroup]);

    const floorAssets = FLOOR_ASSETS[floorNumber] ?? FLOOR_ASSETS[1];

    /* FILTER MEJA BERDASARKAN LANTAI */

    const displayableTables = useMemo(() => {
        return floorTables.filter((table) =>
            shouldDisplayTable(table, floorNumber)
        );
    }, [floorTables, floorNumber]);

    /* DAFTAR AREA */

    const areaOptions = useMemo(() => {
        const uniqueAreas = new Map();

        displayableTables.forEach((table) => {
            const key = getAreaKey(table);

            if (!uniqueAreas.has(key)) {
                uniqueAreas.set(key, {
                    key,
                    label:
                        table.area_name ??
                        table.area?.name ??
                        (typeof table.area === "string"
                            ? table.area
                            : getAreaType(table) === "outdoor"
                                ? "Outdoor"
                                : "Indoor"),
                });
            }
        });

        return Array.from(uniqueAreas.values());
    }, [displayableTables]);

    /* RESET AREA SAAT LANTAI BERUBAH */

    useEffect(() => {
        if (
            activeArea !== "all" &&
            !areaOptions.some((area) => area.key === activeArea)
        ) {
            setActiveArea("all");
        }
    }, [areaOptions, activeArea]);

    /* MEJA YANG SEDANG DITAMPILKAN */

    const visibleTables = useMemo(() => {
        if (activeArea === "all") {
            return displayableTables;
        }

        return displayableTables.filter(
            (table) => getAreaKey(table) === activeArea
        );
    }, [displayableTables, activeArea]);

    /* POSISI DARI DATABASE */

    const positionedTables = useMemo(() => {
        return visibleTables
            .map((table) => ({
                table,
                position: getTablePosition(table),
            }))
            .filter((item) => item.position !== null);
    }, [visibleTables]);

    /* MEJA TANPA KOORDINAT */

    const missingPositionTables = useMemo(() => {
        return visibleTables.filter(
            (table) => getTablePosition(table) === null
        );
    }, [visibleTables]);

    /* RINGKASAN */

    const availableCount = visibleTables.filter(
        isTableAvailable
    ).length;

    const selectedCount = visibleTables.filter(
        (table) => selectedTableIds?.includes(table.id)
    ).length;

    /* LOADING */

    if (loading) {
        return (
            <div className={styles.mapLoading}>
                <div className={styles.mapLoadingSpinner} />
                <p>Memuat denah meja...</p>
            </div>
        );
    }

    /* ERROR */

    if (error) {
        return (
            <div className={styles.mapError}>
                <p>{error}</p>

                {retry && (
                    <button
                        type="button"
                        className={styles.mapRetryButton}
                        onClick={retry}
                    >
                        Coba Lagi
                    </button>
                )}
            </div>
        );
    }

    if (!groups?.length || !activeGroup) {
        return (
            <div className={styles.mapEmpty}>
                Denah meja belum tersedia.
            </div>
        );
    }

    return (
        <section className={styles.tableSelection}>
            {/* HEADER */}

            <div className={styles.mapSectionHeading}>
                <div>
                    <span className={styles.mapEyebrow}>
                        TABLE RESERVATION
                    </span>

                    <h2>Pilih Meja Anda</h2>

                    <p>
                        Pilih meja yang tersedia pada denah restoran.
                    </p>
                </div>

                <span className={styles.mapBadge}>
                    Interactive Floor Plan
                </span>
            </div>

            {/* NAVIGASI LANTAI */}

            <div className={styles.floorTabs}>
                {groups.map((group) => {
                    const isActive = selectedGroup === group.id;

                    const groupFloorNumber = getFloorNumber(
                        (group.tables ?? [])[0] ?? {},
                        Number(group.floor_number) || 1
                    );

                    const tableCount = (group.tables ?? []).filter(
                        (table) => shouldDisplayTable(
                            table,
                            groupFloorNumber
                        )
                    ).length;

                    return (
                        <button
                            key={group.id}
                            type="button"
                            className={`
                                ${styles.floorTab}
                                ${isActive ? styles.floorTabActive : ""}
                            `}
                            onClick={() => {
                                setSelectedGroup(group.id);
                                setActiveArea("all");
                            }}
                            aria-label={`Pilih ${group.name}`}
                            aria-pressed={isActive}
                            title={group.name}
                        >
                            <FloorIcon />

                            <span className={styles.floorTabInfo}>
                                {tableCount}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* FILTER AREA */}

            {areaOptions.length > 1 && (
                <div className={styles.areaTabs}>
                    <button
                        type="button"
                        className={`
                            ${styles.areaTab}
                            ${activeArea === "all" ? styles.areaTabActive : ""}
                        `}
                        onClick={() => setActiveArea("all")}
                    >
                        Semua Area
                    </button>

                    {areaOptions.map((area) => (
                        <button
                            key={area.key}
                            type="button"
                            className={`
                                ${styles.areaTab}
                                ${activeArea === area.key
                                    ? styles.areaTabActive
                                    : ""}
                            `}
                            onClick={() => setActiveArea(area.key)}
                        >
                            {area.label}
                        </button>
                    ))}
                </div>
            )}

            {/* RINGKASAN */}

            <div className={styles.mapSummary}>
                <div>
                    <span className={styles.mapSummaryLabel}>
                        Meja tersedia
                    </span>
                    <strong>{availableCount}</strong>
                </div>

                <div>
                    <span className={styles.mapSummaryLabel}>
                        Meja dipilih
                    </span>
                    <strong>{selectedCount}</strong>
                </div>

                <div>
                    <span className={styles.mapSummaryLabel}>
                        Total meja
                    </span>
                    <strong>{visibleTables.length}</strong>
                </div>
            </div>

            {/* KARTU DENAH */}

            <div className={styles.mapCard}>
                <div className={styles.mapHeader}>
                    <div>
                        <h3>
                            Denah Lantai {floorNumber}
                        </h3>

                        <p>
                            {activeArea === "all"
                                ? "Tampilan seluruh area lantai"
                                : areaOptions.find(
                                    (area) => area.key === activeArea
                                )?.label}
                        </p>
                    </div>
                </div>

                {/* VIEWPORT */}

                <div className={styles.mapViewport}>
                    <div className={styles.mapCanvas}>

                        {/* =================================
                            LAYER 1: ARSITEKTUR DASAR
                        ================================== */}

                        <img
                            src={floorAssets.base}
                            alt=""
                            className={styles.mapBaseLayer}
                            draggable="false"
                        />

                        {/* =================================
                            LAYER 2: AREA INTERAKSI SVG
                        ================================== */}

                        <svg
                            className={styles.mapInteractionLayer}
                            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                            preserveAspectRatio="none"
                            role="group"
                            aria-label={`Pilihan meja lantai ${floorNumber}`}
                        >
                            <defs>
                                <filter
                                    id={`table-glow-${generatedId}`}
                                    x="-50%"
                                    y="-50%"
                                    width="200%"
                                    height="200%"
                                >
                                    <feGaussianBlur
                                        stdDeviation="3"
                                        result="blur"
                                    />
                                    <feMerge>
                                        <feMergeNode in="blur" />
                                        <feMergeNode in="SourceGraphic" />
                                    </feMerge>
                                </filter>
                            </defs>

                            {positionedTables.map(({ table, position }) => {
                                const code = getTableCode(table);
                                const dimensions = getTableDimensions(table);

                                const isSelected =
                                    selectedTableIds?.includes(table.id);

                                const isAvailable =
                                    isTableAvailable(table);

                                const isDisabled =
                                    !isAvailable && !isSelected;

                                const capacity = getCapacity(table);

                                const tableClass = [
                                    styles.interactiveTable,
                                    isSelected
                                        ? styles.interactiveTableSelected
                                        : "",
                                    isDisabled
                                        ? styles.interactiveTableDisabled
                                        : "",
                                ]
                                    .filter(Boolean)
                                    .join(" ");

                                const label = [
                                    code,
                                    `kapasitas ${capacity} orang`,
                                    isSelected
                                        ? "dipilih"
                                        : isAvailable
                                            ? "tersedia"
                                            : "tidak tersedia",
                                ].join(", ");

                                return (
                                    <g
                                        key={table.id}
                                        className={tableClass}
                                        transform={`
                                            translate(${position.x} ${position.y})
                                            rotate(${position.rotation})
                                        `}
                                        role="button"
                                        tabIndex={
                                            isAvailable || isSelected ? 0 : -1
                                        }
                                        aria-label={label}
                                        aria-pressed={Boolean(isSelected)}
                                        aria-disabled={Boolean(isDisabled)}
                                        onClick={() => {
                                            if (isAvailable || isSelected) {
                                                handleSelectTable(table);
                                            }
                                        }}
                                        onKeyDown={(event) => {
                                            if (
                                                event.key === "Enter" ||
                                                event.key === " "
                                            ) {
                                                if (isAvailable || isSelected) {
                                                    event.preventDefault();
                                                    handleSelectTable(table);
                                                }
                                            }
                                        }}
                                    >
                                        {/* AREA KLIK TRANSPARAN */}

                                        <rect
                                            x={-dimensions.width / 2}
                                            y={-dimensions.height / 2}
                                            width={dimensions.width}
                                            height={dimensions.height}
                                            rx="5"
                                            className={styles.tableHitbox}
                                        />

                                        {/* INDIKATOR DIPILIH */}

                                        {isSelected && (
                                            <rect
                                                x={-dimensions.width / 2}
                                                y={-dimensions.height / 2}
                                                width={dimensions.width}
                                                height={dimensions.height}
                                                rx="5"
                                                className={styles.tableSelectedOutline}
                                            />
                                        )}

                                        {/* INDIKATOR TIDAK TERSEDIA */}

                                        {isDisabled && (
                                            <rect
                                                x={-dimensions.width / 2}
                                                y={-dimensions.height / 2}
                                                width={dimensions.width}
                                                height={dimensions.height}
                                                rx="5"
                                                className={styles.tableDisabledOverlay}
                                            />
                                        )}

                                        {/* LABEL KECIL */}

                                        <text
                                            x="0"
                                            y="4"
                                            textAnchor="middle"
                                            className={styles.tableCodeLabel}
                                        >
                                            {code}
                                        </text>

                                        {/* INDIKATOR CHECK */}

                                        {isSelected && (
                                            <g className={styles.tableCheck}>
                                                <circle
                                                    cx={dimensions.width / 2 - 2}
                                                    cy={-dimensions.height / 2 + 2}
                                                    r="9"
                                                />

                                                <path
                                                    d={`
                                                        M ${dimensions.width / 2 - 6}
                                                          ${-dimensions.height / 2 + 2}
                                                        l 3 3
                                                        l 5 -6
                                                    `}
                                                />
                                            </g>
                                        )}
                                    </g>
                                );
                            })}
                        </svg>

                        {/* =================================
                            LAYER 3: VISUAL FURNITUR
                            Tidak boleh menghalangi klik.
                        ================================== */}

                        <img
                            src={floorAssets.furniture}
                            alt=""
                            className={styles.mapFurnitureLayer}
                            draggable="false"
                        />

                    </div>
                </div>

                {/* PERINGATAN KOORDINAT */}

                {missingPositionTables.length > 0 && (
                    <div className={styles.coordinateWarning}>
                        <strong>Perhatian:</strong>{" "}
                        {missingPositionTables.length} meja tidak ditampilkan
                        karena belum memiliki koordinat valid:{" "}
                        {missingPositionTables
                            .map(getTableCode)
                            .join(", ")}.
                    </div>
                )}

                {/* LEGENDA */}

                <div className={styles.mapLegend}>
                    <div>
                        <span className={styles.legendAvailable} />
                        <span>Tersedia</span>
                    </div>

                    <div>
                        <span className={styles.legendSelected} />
                        <span>Dipilih</span>
                    </div>

                    <div>
                        <span className={styles.legendDisabled} />
                        <span>Tidak tersedia</span>
                    </div>
                </div>

                <div className={styles.mapFooter}>
                    <p>
                        Tekan meja pada denah untuk memilih atau
                        membatalkan pilihan meja.
                    </p>
                </div>
            </div>
        </section>
    );
}
