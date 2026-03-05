import { useState } from 'react'
import styles from './DeliverySlotPicker.module.css'

function getUpcomingSlots() {
    const slots = []
    const today = new Date()
    let current = new Date(today)
    while (slots.length < 8) {
        const day = current.getDay()
        if (day === 3 || day === 0) { // Wednesday (3) or Sunday (0)
            const label = current.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })
            const dayName = day === 3 ? 'Wednesday' : 'Sunday'
            slots.push({ label, dayName, date: new Date(current) })
        }
        current.setDate(current.getDate() + 1)
    }
    return slots
}

const ZONES = [
    { name: 'Koramangala', distance: '1.2 km', farmers: 8 },
    { name: 'Indiranagar', distance: '2.1 km', farmers: 5 },
    { name: 'HSR Layout', distance: '0.8 km', farmers: 11 },
    { name: 'BTM Layout', distance: '2.7 km', farmers: 6 },
    { name: 'Jayanagar', distance: '1.5 km', farmers: 4 },
]

export default function DeliverySlotPicker({ selectedSlot, onSelect, onClose }) {
    const slots = getUpcomingSlots()
    const [selectedZone, setSelectedZone] = useState('Koramangala')

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2 className={styles.title}>📅 Choose Delivery Slot</h2>
                    <button className={styles.closeBtn} onClick={onClose} id="btn-slot-close">✕</button>
                </div>

                <p className={styles.subtitle}>
                    We deliver within your <strong>3 km neighbourhood</strong> on Wednesdays & Sundays.
                </p>

                {/* Neighbourhood Zones */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>🏘️ Your Nearby Zones</div>
                    <div className={styles.zonesGrid}>
                        {ZONES.map(zone => (
                            <div
                                className={`${styles.zoneChip} ${selectedZone === zone.name ? styles.zoneActive : ''}`}
                                key={zone.name}
                                onClick={() => setSelectedZone(zone.name)}
                                style={{
                                    cursor: 'pointer',
                                    border: selectedZone === zone.name ? '2px solid #4ade80' : '1px solid rgba(255,255,255,0.1)',
                                    background: selectedZone === zone.name ? 'rgba(74,222,128,0.1)' : 'rgba(255,255,255,0.03)'
                                }}
                            >
                                <span className={styles.zoneName}>{zone.name}</span>
                                <span className={styles.zoneMeta}>{zone.distance} · {zone.farmers} farmers</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Available Slots */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>Available Delivery Days</div>
                    <div className={styles.slotsGrid}>
                        {slots.map((slot, i) => (
                            <button
                                key={i}
                                className={`${styles.slotBtn} ${slot.dayName === 'Wednesday' ? styles.slotWed : styles.slotSun} ${selectedSlot === slot.label ? styles.slotSelected : ''}`}
                                onClick={() => onSelect({ slot: slot.label, zone: selectedZone })}
                                id={`slot-${i}`}
                            >
                                <span className={styles.slotDay}>{slot.dayName === 'Wednesday' ? '📦' : '🌟'} {slot.dayName}</span>
                                <span className={styles.slotDate}>{slot.label.split(',')[1]?.trim() || slot.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className={styles.note}>
                    🕐 Orders must be placed by <strong>midnight on Tuesday</strong> (for Wed) or <strong>Friday</strong> (for Sun).
                </div>
            </div>
        </div>
    )
}
