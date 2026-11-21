
import styles from "../booking/booking.module.css";

export default function BookingSuccess({
    bookingCode,
    bookingStatus,
    customerName,
    selectedDateInfo,
    selectedDate,
    selectedTime,
    selectedTableNames,
    guestCount,
}) {
    return (
        <section className={styles.scheduleSection}>
            <div className={styles.scheduleCard}>
                <div className={styles.sectionTitleRow}>
                    <h2>Booking Berhasil</h2>
                </div>

                <div className={styles.messageState}>
                    <span className="material-symbols-outlined">
                        check_circle
                    </span>

                    <h3>Booking berhasil dikirim!</h3>

                    <p>
                        Data booking telah diterima oleh Naichi Cafe.
                    </p>
                </div>

                <div className={styles.formField}>
                    <label>Kode Booking</label>
                    <input
                        type="text"
                        value={
                            bookingCode
                                ? String(bookingCode)
                                : "Tidak tersedia pada respons API"
                        }
                        readOnly
                    />
                </div>

                {bookingStatus && (
                    <div className={styles.formField}>
                        <label>Status Booking</label>
                        <input
                            type="text"
                            value={bookingStatus}
                            readOnly
                        />
                    </div>
                )}

                <div className={styles.formField}>
                    <label>Nama Pelanggan</label>
                    <input
                        type="text"
                        value={customerName}
                        readOnly
                    />
                </div>

                <div className={styles.formField}>
                    <label>Tanggal dan Jam</label>
                    <input
                        type="text"
                        value={`${selectedDateInfo?.label ?? selectedDate
                            } - ${selectedTime}`}
                        readOnly
                    />
                </div>

                <div className={styles.formField}>
                    <label>Meja</label>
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
        </section>
    );
}
