'use client'
import { useRouter } from 'next/navigation'
import styles from './page.module.css'

export default function LandingPage() {
    const router = useRouter()

    return (
        <div className={styles.page}>
            {/* Background orbs */}
            <div className={styles.orb1} />
            <div className={styles.orb2} />
            <div className={styles.orb3} />

            {/* Header */}
            <header className={styles.header}>
                <div className={styles.logo}>
                    <span className={styles.logoIcon}>🌿</span>
                    <span className={styles.logoText}>Krishi Katte</span>
                </div>
                <span className={styles.tagBadge}>Direct Farm-to-You</span>
            </header>

            {/* Hero */}
            <main className={styles.main}>
                <div className={styles.heroText}>
                    <span className={styles.heroLabel}>🌾 Hyper-local. Harvest-fresh.</span>
                    <h1 className={styles.heroTitle}>
                        Fresh from the <span className={styles.heroGreen}>Farm</span>,<br />
                        Right to Your <span className={styles.heroOrange}>Door</span>
                    </h1>
                    <p className={styles.heroSubtitle}>
                        Real photos. Real farmers. Real food.
                        Order from farms within <strong>3 km</strong> of you — delivered
                        every <strong>Wednesday & Sunday</strong>.
                    </p>
                </div>

                {/* Role Cards */}
                <div className={styles.roleSection}>
                    <p className={styles.rolePrompt}>Choose your role to continue</p>
                    <div className={styles.roleCards}>

                        {/* Consumer Card */}
                        <button
                            className={`${styles.roleCard} ${styles.roleCardConsumer}`}
                            onClick={() => router.push('/login?role=consumer')}
                            id="btn-consumer"
                        >
                            <div className={styles.roleCardGlow} />
                            <div className={styles.roleCardInner}>
                                <div className={styles.roleEmoji}>🛒</div>
                                <h2 className={styles.roleTitle}>I'm a Consumer</h2>
                                <p className={styles.roleDesc}>
                                    Browse fresh produce, order seasonal hampers, earn coins, and play mini-games.
                                </p>
                                <ul className={styles.rolePerks}>
                                    <li><span>✓</span> Real farm photos</li>
                                    <li><span>✓</span> 3 km local farms</li>
                                    <li><span>✓</span> Earn & redeem coins</li>
                                    <li><span>✓</span> Wed & Sun delivery</li>
                                </ul>
                                <span className={styles.roleCta}>Get Started →</span>
                            </div>
                        </button>

                        {/* Farmer Card */}
                        <button
                            className={`${styles.roleCard} ${styles.roleCardFarmer}`}
                            onClick={() => router.push('/login?role=farmer')}
                            id="btn-farmer"
                        >
                            <div className={styles.roleCardGlowFarmer} />
                            <div className={styles.roleCardInner}>
                                <div className={styles.roleEmoji}>🚜</div>
                                <h2 className={styles.roleTitle}>I'm a Farmer</h2>
                                <p className={styles.roleDesc}>
                                    Upload live produce photos, manage orders, and see real-time demand from your neighbourhood.
                                </p>
                                <ul className={styles.rolePerks}>
                                    <li><span>✓</span> Camera-based listings</li>
                                    <li><span>✓</span> Demand analytics</li>
                                    <li><span>✓</span> Order management</li>
                                    <li><span>✓</span> Language support</li>
                                </ul>
                                <span className={`${styles.roleCta} ${styles.roleCtaOrange}`}>Get Started →</span>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className={styles.stats}>
                    <div className={styles.stat}>
                        <span className={styles.statNum}>50+</span>
                        <span className={styles.statLabel}>Local Farmers</span>
                    </div>
                    <div className={styles.statDivider} />
                    <div className={styles.stat}>
                        <span className={styles.statNum}>3 km</span>
                        <span className={styles.statLabel}>Delivery Radius</span>
                    </div>
                    <div className={styles.statDivider} />
                    <div className={styles.stat}>
                        <span className={styles.statNum}>Wed & Sun</span>
                        <span className={styles.statLabel}>Delivery Days</span>
                    </div>
                    <div className={styles.statDivider} />
                    <div className={styles.stat}>
                        <span className={styles.statNum}>100%</span>
                        <span className={styles.statLabel}>Real Photos</span>
                    </div>
                </div>
            </main>
        </div>
    )
}
