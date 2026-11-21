
import styles from "../booking/booking.module.css";
import { TIME_SLOTS } from "../lib/booking";

export default function ScheduleSection({
    dates,
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    guestCount,
    setGuestCount,
}) {
    return (
        <section className={styles.scheduleSection}>
            <div className={styles.sectionTitleRow}>
                <h2>Pilih Tanggal Kunjungan</h2>

                <span className={styles.calendarLabel}>
                    <span className="material-symbols-outlined">
                        calendar_month
                    </span>
                    7 Hari
                </span>
            </div>

            <div className={styles.datePicker}>
                {dates.map((date) => (
                    <button
                        type="button"
                        key={date.value}
                        onClick={() => setSelectedDate(date.value)}
                        className={`${styles.dateChip} ${selectedDate === date.value
                                ? styles.dateChipActive
                                : ""
                            }`}
                    >
                        <span>{date.marker}</span>
                        <strong>{date.date}</strong>
                        <span>{date.month}</span>
                    </button>
                ))}
            </div>

            <div className={styles.scheduleCard}>
                <div className={styles.guestRow}>
                    <div>
                        <h3>Jumlah Tamu</h3>
                        <p>Kapasitas meja disesuaikan</p>
                    </div>

                    <div className={styles.counter}>
                        <button
                            type="button"
                            onClick={() =>
                                setGuestCount((value) =>
                                    Math.max(1, value - 1)
                                )
                            }
                            disabled={guestCount <= 1}
                            aria-label="Kurangi tamu"
                        >
                            <span className="material-symbols-outlined">
                                remove
                            </span>
                        </button>

                        <strong>{guestCount}</strong>

                        <button
                            type="button"
                            onClick={() =>
                                setGuestCount((value) =>
                                    Math.min(20, value + 1)
                                )
                            }
                            disabled={guestCount >= 20}
                            aria-label="Tambah tamu"
                        >
                            <span className="material-symbols-outlined">
                                add
                            </span>
                        </button>
                    </div>
                </div>

                <div className={styles.timeSection}>
                    <h3>Pilih Jam</h3>

                    <div className={styles.timeGrid}>
                        {TIME_SLOTS.map((time) => (
                            <button
                                type="button"
                                key={time}
                                onClick={() => setSelectedTime(time)}
                                className={`${styles.timeButton
                                    } ${selectedTime === time
                                        ? styles.timeButtonActive
                                        : ""
                                    }`}
                            >
                                {time}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
