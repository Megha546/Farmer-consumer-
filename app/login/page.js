'use client'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import styles from './login.module.css'
import { Suspense } from 'react'

function LoginContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const role = searchParams.get('role') || 'consumer'
    const [mode, setMode] = useState('signin')
    const [form, setForm] = useState({ name: '', email: '', password: '' })
    const [loading, setLoading] = useState(false)

    const isFarmer = role === 'farmer'
    const accentColor = isFarmer ? '#fb923c' : '#4ade80'

    const handleSubmit = (e) => {
        e.preventDefault()
        setLoading(true)
        // Simulate auth delay
        setTimeout(() => {
            localStorage.setItem('role', role)
            localStorage.setItem('userName', form.name || 'Anita Menon')
            localStorage.setItem('userCoins', '120')
            router.push(isFarmer ? '/farmer' : '/consumer')
        }, 800)
    }

    return (
        <div className={styles.page}>
            <div className={styles.orb1} style={{ background: isFarmer ? 'radial-gradient(circle, rgba(251,146,60,0.12) 0%, transparent 70%)' : 'radial-gradient(circle, rgba(74,222,128,0.12) 0%, transparent 70%)' }} />
            <div className={styles.orb2} />

            {/* Back */}
            <button className={styles.backBtn} onClick={() => router.push('/')} id="btn-back">
                ← Back
            </button>

            <div className={styles.card}>
                {/* Role indicator */}
                <div className={styles.roleChip} style={{ borderColor: `${accentColor}40`, background: `${accentColor}15`, color: accentColor }}>
                    {isFarmer ? '🚜 Farmer Portal' : '🛒 Consumer Portal'}
                </div>

                {/* Title */}
                <h1 className={styles.title}>
                    {mode === 'signin' ? 'Welcome back' : 'Create account'}
                </h1>
                <p className={styles.subtitle}>
                    {mode === 'signin'
                        ? `Sign in to your ${isFarmer ? 'farmer' : 'consumer'} account`
                        : `Join FarmFresh as a ${isFarmer ? 'farmer' : 'consumer'}`}
                </p>

                {/* Toggle */}
                <div className={styles.toggleRow}>
                    <button
                        className={`${styles.toggleBtn} ${mode === 'signin' ? styles.toggleActive : ''}`}
                        onClick={() => setMode('signin')}
                        style={mode === 'signin' ? { background: accentColor, color: isFarmer ? '#fff' : '#0d1f15' } : {}}
                    >
                        Sign In
                    </button>
                    <button
                        className={`${styles.toggleBtn} ${mode === 'signup' ? styles.toggleActive : ''}`}
                        onClick={() => setMode('signup')}
                        style={mode === 'signup' ? { background: accentColor, color: isFarmer ? '#fff' : '#0d1f15' } : {}}
                    >
                        Sign Up
                    </button>
                </div>

                {/* Form */}
                <form className={styles.form} onSubmit={handleSubmit}>
                    {mode === 'signup' && (
                        <div className={styles.field}>
                            <label className={styles.label}>Full Name</label>
                            <input
                                className={`input-field ${styles.input}`}
                                type="text"
                                placeholder="Your full name"
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                required
                                id="input-name"
                                style={{ '--focus-color': accentColor }}
                            />
                        </div>
                    )}
                    <div className={styles.field}>
                        <label className={styles.label}>Email</label>
                        <input
                            className={`input-field ${styles.input}`}
                            type="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            required
                            id="input-email"
                        />
                    </div>
                    <div className={styles.field}>
                        <label className={styles.label}>Password</label>
                        <input
                            className={`input-field ${styles.input}`}
                            type="password"
                            placeholder="••••••••"
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            required
                            id="input-password"
                        />
                    </div>

                    <button
                        type="submit"
                        className={styles.submitBtn}
                        disabled={loading}
                        id="btn-submit"
                        style={{
                            background: isFarmer
                                ? 'linear-gradient(135deg, #fb923c, #ea580c)'
                                : 'linear-gradient(135deg, #4ade80, #22c55e)',
                            color: isFarmer ? '#fff' : '#0d1f15',
                            boxShadow: `0 4px 15px ${accentColor}40`,
                        }}
                    >
                        {loading ? (
                            <span className={styles.spinner} />
                        ) : (
                            mode === 'signin' ? 'Sign In →' : 'Create Account →'
                        )}
                    </button>
                </form>

                <p className={styles.hint}>
                    {isFarmer
                        ? '🌾 Farmers: Your dashboard includes multi-language support'
                        : '🪙 Consumers: Earn coins and unlock discounts on every order'}
                </p>
            </div>
        </div>
    )
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div style={{ background: '#0d1f15', minHeight: '100vh' }} />}>
            <LoginContent />
        </Suspense>
    )
}
