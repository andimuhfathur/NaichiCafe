
import styles from "../booking/booking.module.css";

export default function BookingStepper({
    currentStep,
    bookingMode,
}) {
    const stepIndex = {
        selection: 0,
        identity: 2,
        success: 3,
    }[currentStep] ?? 0;

    const stepLabels = [
        "Meja & Waktu",
        bookingMode === "preorder"
            ? "Pre-Order"
            : "Reservasi",
        "Identitas",
        "Selesai",
    ];

    return (
        <section className={styles.stepper}>
            {stepLabels.map((label, index) => (
                <div className={styles.stepItem} key={label}>
                    <div
                        className={`${styles.stepCircle} ${index <= stepIndex
                                ? styles.stepActive
                                : ""
                            }`}
                    >
                        {index + 1}
                    </div>

                    <span
                        className={
                            index === stepIndex
                                ? styles.stepLabelActive
                                : ""
                        }
                    >
                        {label}
                    </span>
                </div>
            ))}
        </section>
    );
}
