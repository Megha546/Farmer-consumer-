'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './ProfileDropdown.module.css'
import { supabase } from '../lib/supabase'

/**
 * Shared profile avatar + dropdown for both Consumer and Farmer.
 * Props:
 *  - name: string
 *  - role: 'consumer' | 'farmer'
 *  - accentColor: css color string
 *  - extraItems: array of { label, icon, onClick }
 */
export default function ProfileDropdown({ name, role, accentColor = '#4ade80', extraItems = [] }) {
    const [open, setOpen] = useState(false)
    const ref = useRef(null)
    const router = useRouter()

    // Close on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        localStorage.removeItem('role')
        localStorage.removeItem('userName')
        localStorage.removeItem('userEmail')
        localStorage.removeItem('userCoins')
        router.push('/')
    }

    return (
        <div className={styles.wrapper} ref={ref}>
            <button
                className={styles.avatar}
                style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}99)` }}
                onClick={() => setOpen(v => !v)}
                id="btn-profile-avatar"
                aria-label="Profile menu"
            >
                {name?.charAt(0)?.toUpperCase() || '?'}
            </button>

            {open && (
                <div className={styles.dropdown}>
                    {/* User info header */}
                    <div className={styles.dropdownHeader}>
                        <div className={styles.dropdownAvatar} style={{ background: `${accentColor}22`, color: accentColor }}>
                            {name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                            <div className={styles.dropdownName}>{name}</div>
                            <div className={styles.dropdownRole} style={{ color: accentColor }}>
                                {role === 'farmer' ? '🚜 Farmer' : '🛒 Consumer'}
                            </div>
                        </div>
                    </div>

                    <div className={styles.divider} />

                    {/* Extra items (role-specific) */}
                    {extraItems.map((item, i) => (
                        <button
                            key={i}
                            className={styles.dropdownItem}
                            onClick={() => { item.onClick(); setOpen(false) }}
                            id={`profile-item-${i}`}
                        >
                            <span className={styles.itemIcon}>{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}

                    {extraItems.length > 0 && <div className={styles.divider} />}

                    {/* Logout */}
                    <button
                        className={`${styles.dropdownItem} ${styles.logoutItem}`}
                        onClick={handleLogout}
                        id="btn-logout"
                    >
                        <span className={styles.itemIcon}>🚪</span>
                        <span>Log Out</span>
                    </button>
                </div>
            )}
        </div>
    )
}
