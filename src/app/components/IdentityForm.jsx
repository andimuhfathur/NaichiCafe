
import styles from "../booking/booking.module.css";

export default function IdentityForm({
    bookingMode,
    selectedDateInfo,
    selectedDate,
    selectedTime,
    selectedTableNames,
    guestCount,
    customer,
    updateCustomer,
    bookingError,
    submitting,
    hasEnoughCapacity,
    selectedTableIds,
    onSubmit,
    onBack,
}) {
    return (
        <section className={styles.scheduleSection}>
            <div className={styles.sectionTitleRow}>
                <h2>Identitas Pelanggan</h2>
            </div>

            <p>
                Lengkapi informasi berikut untuk melanjutkan booking.
            </p>

            <div className={styles.scheduleCard}>
                <h3>Ringkasan Kunjungan</h3>

                <div className={styles.formField}>
                    <label>Jenis Booking</label>
                    <input
                        type="text"
                        value={
                            bookingMode === "preorder"
                                ? "Pre-Order Menu"
                                : "Reservasi Meja"
                        }
                        readOnly
                    />
                </div>

                <div className={styles.formField}>
                    <label>Tanggal Kunjungan</label>
                    <input
                        type="text"
                        value={selectedDateInfo?.label ?? selectedDate}
                        readOnly
                    />
                </div>

                <div className={styles.formField}>
                    <label>Jam Kunjungan</label>
                    <input
                        type="text"
                        value={selectedTime}
                        readOnly
                    />
                </div>

                <div className={styles.formField}>
                    <label>Meja Dipilih</label>
                    <input
                        type="text"
                        value={selectedTableNames.join(", ")}
                        readOnly
                    />
                </div>

                <div className={styles.formField}>
                    <label>Jumlah Tamu</label>
                    <input
                        type="text"
                        value={`${guestCount} orang`}
                        readOnly
                    />
                </div>
            </div>

            <form onSubmit={onSubmit}>
                <div className={styles.scheduleCard}>
                    <div className={styles.formField}>
                        <label htmlFor="customer_name">
                            Nama Lengkap
                        </label>

                        <input
                            id="customer_name"
                            type="text"
                            placeholder="Masukkan nama lengkap"
                            value={customer.customer_name}
                            onChange={(event) =>
                                updateCustomer(
                                    "customer_name",
                                    event.target.value
                                )
                            }
                            maxLength={150}
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="customer_email">
                            Email
                        </label>

                        <input
                            id="customer_email"
                            type="email"
                            placeholder="nama@email.com"
                            value={customer.customer_email}
                            onChange={(event) =>
                                updateCustomer(
                                    "customer_email",
                                    event.target.value
                                )
                            }
                            maxLength={255}
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="customer_phone">
                            Nomor HP
                        </label>

                        <input
                            id="customer_phone"
                            type="tel"
                            placeholder="08xxxxxxxxxx"
                            value={customer.customer_phone}
                            onChange={(event) =>
                                updateCustomer(
                                    "customer_phone",
                                    event.target.value
                                )
                            }
                            maxLength={25}
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="notes">
                            Catatan (Opsional)
                        </label>

                        <textarea
                            id="notes"
                            placeholder="Tambahkan catatan untuk pihak kafe..."
                            value={customer.notes}
                            onChange={(event) =>
                                updateCustomer(
                                    "notes",
                                    event.target.value
                                )
                            }
                            maxLength={1000}
                        />
                    </div>

                    {bookingError && (
                        <div
                            className={styles.errorMessage}
                            role="alert"
                        >
                            <span className={styles.errorIcon}>!</span>
                            <p>{bookingError}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={
                            submitting ||
                            selectedTableIds.length === 0 ||
                            !hasEnoughCapacity
                        }
                        className={styles.preorderButton}
                    >
                        {submitting
                            ? "Memproses..."
                            : "Lanjutkan"}
                    </button>

                    <button
                        type="button"
                        className={styles.preorderButton}
                        onClick={onBack}
                        disabled={submitting}
                    >
                        Kembali ke Pemilihan Meja
                    </button>
                </div>
            </form>
        </section>
    );
}
