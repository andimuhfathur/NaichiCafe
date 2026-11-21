
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import styles from "./booking.module.css";

import {
    getAvailableTables,
    createBooking,
} from "../services/booking";

import {
    getList,
    createDateOptions,
    getTableGroup,
    getGroupKey,
} from "../lib/booking";

import BookingHeader from "../components/BookingHeader";
import BookingStepper from "../components/BookingStepper";
import ScheduleSection from "../components/ScheduleSection";
import TableSelection from "../components/TableSelection";
import IdentityForm from "../components/IdentityForm";
import StickySummary from "../components/StickySummary";

export default function BookingPage() {
    const router = useRouter();

    // ==========================================
    // STATE: TANGGAL DAN WAKTU
    // ==========================================

    const [dates, setDates] = useState([]);
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedTime, setSelectedTime] = useState("19:00");
    const [guestCount, setGuestCount] = useState(2);

    // ==========================================
    // STATE: MEJA
    // ==========================================

    const [tables, setTables] = useState([]);
    const [selectedTableIds, setSelectedTableIds] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState("");

    // ==========================================
    // STATE: PEMUATAN DATA
    // ==========================================

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    // ==========================================
    // STATE: BOOKING
    // ==========================================

    const [bookingMode, setBookingMode] = useState(null);
    const [currentStep, setCurrentStep] = useState("selection");

    // ==========================================
    // STATE: IDENTITAS PELANGGAN
    // ==========================================

    const [customer, setCustomer] = useState({
        customer_name: "",
        customer_email: "",
        customer_phone: "",
        notes: "",
    });

    const [submitting, setSubmitting] = useState(false);
    const [bookingError, setBookingError] = useState("");

    // ==========================================
    // INITIALIZATION
    // ==========================================

    useEffect(() => {
        const options = createDateOptions();

        setDates(options);
        setSelectedDate(options[0]?.value ?? "");
    }, []);

    // ==========================================
    // LOAD AVAILABLE TABLES
    // ==========================================

    useEffect(() => {
        if (!selectedDate) return;

        let active = true;

        async function loadTables() {
            setLoading(true);
            setError("");
            setSelectedTableIds([]);

            try {
                const response = await getAvailableTables(selectedDate);

                if (!active) return;

                setTables(getList(response));
            } catch (err) {
                if (!active) return;

                setTables([]);
                setError(
                    err.message || "Gagal memuat ketersediaan meja."
                );
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadTables();

        return () => {
            active = false;
        };
    }, [selectedDate, reloadKey]);

    // ==========================================
    // GROUP TABLES
    // ==========================================

    const groups = useMemo(() => {
        const grouped = new Map();

        tables.forEach((table) => {
            const key = getGroupKey(table);

            if (!grouped.has(key)) {
                grouped.set(key, {
                    id: key,
                    name: getTableGroup(table),
                    areaName:
                        table.area_name ??
                        table.area?.name ??
                        "Area Naichi",
                    floorNumber:
                        table.floor_number ??
                        table.area?.floor_number ??
                        null,
                    tables: [],
                });
            }

            grouped.get(key).tables.push(table);
        });

        return Array.from(grouped.values());
    }, [tables]);

    // ==========================================
    // SELECT DEFAULT GROUP
    // ==========================================

    useEffect(() => {
        if (groups.length === 0) {
            setSelectedGroup("");
            return;
        }

        const exists = groups.some(
            (group) => group.id === selectedGroup
        );

        if (!exists) {
            setSelectedGroup(groups[0].id);
        }
    }, [groups, selectedGroup]);

    const activeGroup = groups.find(
        (group) => group.id === selectedGroup
    );

    // ==========================================
    // SELECTED TABLE INFORMATION
    // ==========================================

    const selectedTables = tables.filter((table) =>
        selectedTableIds.includes(Number(table.id))
    );

    const totalCapacity = selectedTables.reduce(
        (total, table) => total + Number(table.capacity || 0),
        0
    );

    const selectedTableNames = selectedTables.map(
        (table) => table.table_code
    );

    const hasEnoughCapacity = totalCapacity >= guestCount;

    const selectedDateInfo = dates.find(
        (date) => date.value === selectedDate
    );

    // ==========================================
    // CUSTOMER FORM
    // ==========================================

    function updateCustomer(field, value) {
        setCustomer((current) => ({
            ...current,
            [field]: value,
        }));
    }

    // ==========================================
    // TABLE SELECTION
    // ==========================================

    function isTableAvailable(table) {
        return (
            (
                table.availability_status === "available" ||
                table.status === "available" ||
                table.is_available === true
            ) &&
            table.is_active !== false &&
            table.is_reservable !== false
        );
    }

    function handleSelectTable(table) {
        if (!isTableAvailable(table)) return;

        const tableId = Number(table.id);
        const alreadySelected = selectedTableIds.includes(tableId);

        if (alreadySelected) {
            setSelectedTableIds((current) =>
                current.filter((id) => id !== tableId)
            );
            return;
        }

        if (selectedTables.length > 0) {
            const selectedArea =
                selectedTables[0].area_id ??
                selectedTables[0].area_name ??
                selectedTables[0].area?.name;

            const candidateArea =
                table.area_id ??
                table.area_name ??
                table.area?.name;

            if (
                selectedArea != null &&
                candidateArea != null &&
                String(selectedArea) !== String(candidateArea)
            ) {
                alert(
                    "Meja yang dipilih harus berada dalam area yang sama."
                );
                return;
            }
        }

        setSelectedTableIds((current) => [
            ...current,
            tableId,
        ]);
    }

    // ==========================================
    // CONTINUE TO CUSTOMER IDENTITY
    // ==========================================

    function handleContinue(mode) {
        if (selectedTableIds.length === 0) {
            alert("Silakan pilih meja terlebih dahulu.");
            return;
        }

        if (!hasEnoughCapacity) {
            alert(
                "Kapasitas meja belum mencukupi jumlah tamu."
            );
            return;
        }

        if (!["reservation", "preorder"].includes(mode)) {
            alert("Mode booking tidak valid.");
            return;
        }

        setBookingMode(mode);
        setBookingError("");
        setCurrentStep("identity");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }

    // ==========================================
    // SUBMIT BOOKING
    // ==========================================

    async function submitBooking(event) {
        event.preventDefault();

        if (submitting) return;

        if (!selectedDate || !selectedTime) {
            setBookingError(
                "Tanggal dan jam kunjungan wajib dipilih."
            );
            return;
        }

        if (selectedTableIds.length === 0) {
            setBookingError(
                "Silakan pilih meja terlebih dahulu."
            );
            return;
        }

        if (!hasEnoughCapacity) {
            setBookingError(
                `Jumlah tamu melebihi kapasitas meja. Kapasitas meja yang dipilih hanya ${totalCapacity} orang.`
            );
            return;
        }

        if (!customer.customer_name.trim()) {
            setBookingError("Nama pelanggan wajib diisi.");
            return;
        }

        if (!customer.customer_email.trim()) {
            setBookingError("Email wajib diisi.");
            return;
        }

        if (!customer.customer_phone.trim()) {
            setBookingError("Nomor HP wajib diisi.");
            return;
        }

        if (!["reservation", "preorder"].includes(bookingMode)) {
            setBookingError("Mode booking tidak valid.");
            return;
        }

        setSubmitting(true);
        setBookingError("");

        const payload = {
            table_ids: selectedTableIds,

            customer_name: customer.customer_name.trim(),
            customer_phone: customer.customer_phone.trim(),
            customer_email: customer.customer_email.trim(),

            starts_at: `${selectedDate} ${selectedTime}:00`,

            party_size: guestCount,
            payment_method: "qris",
            notes: customer.notes.trim() || null,
        };

        try {
            // MODE 1: BOOKING MEJA SAJA
            if (bookingMode === "reservation") {
                sessionStorage.removeItem("naichi_booking_draft");
                sessionStorage.removeItem("naichi_preorder_draft");

                const response = await createBooking(payload);
                const booking = response?.data;

                const payment = booking?.payments?.find(
                    (item) => item.purpose === "booking_dp"
                );

                if (!payment?.payment_code) {
                    throw new Error(
                        "Booking berhasil dibuat, tetapi data pembayaran tidak ditemukan."
                    );
                }

                router.replace(
                    `/payment/${encodeURIComponent(payment.payment_code)}`
                );

                return;
            }

            // MODE 2: BOOKING DENGAN PRE-ORDER
            const draft = {
                booking: payload,

                summary: {
                    selectedDate,
                    selectedDateLabel:
                        selectedDateInfo?.label ?? selectedDate,
                    selectedTime,
                    selectedTableNames,
                    guestCount,
                    totalCapacity,
                },

                created_at: new Date().toISOString(),
            };

            sessionStorage.setItem(
                "naichi_booking_draft",
                JSON.stringify(draft)
            );

            sessionStorage.removeItem("naichi_preorder_draft");

            router.push("/preorder");

        } catch (err) {
            console.error("Proses booking gagal:", err);

            setBookingError(
                err.message ||
                "Terjadi kesalahan. Silakan coba kembali."
            );
        } finally {
            setSubmitting(false);
        }
    }

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <main className={styles.page}>
            <BookingHeader />

            <div className={styles.content}>
                <BookingStepper
                    currentStep={currentStep}
                    bookingMode={bookingMode}
                />

                {currentStep === "selection" && (
                    <>
                        <ScheduleSection
                            dates={dates}
                            selectedDate={selectedDate}
                            setSelectedDate={setSelectedDate}
                            selectedTime={selectedTime}
                            setSelectedTime={setSelectedTime}
                            guestCount={guestCount}
                            setGuestCount={setGuestCount}
                        />

                        <TableSelection
                            groups={groups}
                            activeGroup={activeGroup}
                            selectedGroup={selectedGroup}
                            setSelectedGroup={setSelectedGroup}
                            selectedTableIds={selectedTableIds}
                            handleSelectTable={handleSelectTable}
                            loading={loading}
                            error={error}
                            retry={() =>
                                setReloadKey((current) => current + 1)
                            }
                        />
                    </>
                )}

                {currentStep === "identity" && (
                    <IdentityForm
                        bookingMode={bookingMode}
                        selectedDateInfo={selectedDateInfo}
                        selectedDate={selectedDate}
                        selectedTime={selectedTime}
                        selectedTableNames={selectedTableNames}
                        guestCount={guestCount}
                        customer={customer}
                        updateCustomer={updateCustomer}
                        bookingError={bookingError}
                        submitting={submitting}
                        hasEnoughCapacity={hasEnoughCapacity}
                        selectedTableIds={selectedTableIds}
                        onSubmit={submitBooking}
                        onBack={() => {
                            setBookingError("");
                            setCurrentStep("selection");
                        }}
                    />
                )}
            </div>

            {currentStep === "selection" && (
                <StickySummary
                    selectedTableIds={selectedTableIds}
                    selectedTableNames={selectedTableNames}
                    totalCapacity={totalCapacity}
                    guestCount={guestCount}
                    loading={loading}
                    error={error}
                    hasEnoughCapacity={hasEnoughCapacity}
                    onContinue={handleContinue}
                />
            )}
        </main>
    );
}
