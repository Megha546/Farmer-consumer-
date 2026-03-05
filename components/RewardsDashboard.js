'use client'
import styles from './RewardsDashboard.module.css'

const TIERS = [
    { name: 'Seedling', min: 0, max: 100, emoji: '🌱', color: '#4ade80' },
    { name: 'Sprout', min: 100, max: 300, emoji: '🪴', color: '#22c55e' },
    { name: 'Harvest', min: 300, max: 600, emoji: '🌾', color: '#fb923c' },
    { name: 'Farmer\'s Choice', min: 600, max: 1000, emoji: '🏆', color: '#fbbf24' },
]

const PERKS = [
    { id: 'p1', name: '10% Off Next Order', cost: 50, emoji: '🎁', description: 'Redeem for 10% discount on your next delivery', color: '#4ade80' },
    { id: 'p2', name: 'Free Delivery', cost: 80, emoji: '🚚', description: 'Waive the delivery fee on your next order', color: '#fb923c' },
    { id: 'p3', name: 'Hamper Upgrade', cost: 150, emoji: '🧺', description: 'Upgrade any hamper to the next tier for free', color: '#a855f7' },
    { id: 'p4', name: 'Farmer\'s Special Box', cost: 200, emoji: '🌟', description: 'Exclusive curated box from your top farmer', color: '#fbbf24' },
]

export default function RewardsDashboard({ coins, setCoins, onGoToGame, showNotification, onRedeemPerk }) {
    const currentTier = TIERS.findLast(t => coins >= t.min) || TIERS[0]
    const nextTier = TIERS[TIERS.indexOf(currentTier) + 1]
    const progress = nextTier
        ? Math.min(((coins - currentTier.min) / (nextTier.min - currentTier.min)) * 100, 100)
        : 100

    const redeem = (perk) => {
        if (coins < perk.cost) {
            showNotification('Not enough coins! Play the game to earn more 🎮')
            return
        }
        if (onRedeemPerk) {
            onRedeemPerk(perk)
        } else {
            const newCoins = coins - perk.cost
            setCoins(newCoins)
            showNotification(`${perk.emoji} "${perk.name}" redeemed!`)
        }
    }

    return (
        <div className={styles.wrapper}>
            {/* Header */}
            <div className={styles.header}>
                <div>
                    <span className="section-label">🪙 Your Rewards</span>
                    <h2 className="section-title" style={{ marginTop: 6 }}>Coins & Discounts</h2>
                </div>
                <button className="btn btn-outline" onClick={onGoToGame} id="btn-go-to-game">
                    🎮 Earn More Coins
                </button>
            </div>

            {/* Tier Card */}
            <div className={styles.tierCard}>
                <div className={styles.tierLeft}>
                    <div className={styles.tierEmoji} style={{ filter: `drop-shadow(0 0 12px ${currentTier.color}60)` }}>
                        {currentTier.emoji}
                    </div>
                    <div>
                        <div className={styles.tierName} style={{ color: currentTier.color }}>{currentTier.name}</div>
                        <div className={styles.tierDesc}>Your current farming tier</div>
                    </div>
                </div>
                <div className={styles.coinCount}>
                    <span className={styles.coinNum}>{coins}</span>
                    <span className={styles.coinLabel}>🪙 coins</span>
                </div>
            </div>

            {/* Progress */}
            {nextTier && (
                <div className={styles.progressSection}>
                    <div className={styles.progressHeader}>
                        <span className={styles.progressLabel}>Progress to <strong style={{ color: nextTier.color }}>{nextTier.emoji} {nextTier.name}</strong></span>
                        <span className={styles.progressCount}>{coins} / {nextTier.min} coins</span>
                    </div>
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                </div>
            )}

            {/* Tiers */}
            <div className={styles.tiersRow}>
                {TIERS.map(tier => (
                    <div
                        key={tier.name}
                        className={`${styles.tierPill} ${coins >= tier.min ? styles.tierPillActive : ''}`}
                        style={coins >= tier.min ? { borderColor: `${tier.color}40`, background: `${tier.color}10`, color: tier.color } : {}}
                    >
                        {tier.emoji} {tier.name}
                    </div>
                ))}
            </div>

            {/* Perks */}
            <div>
                <h3 className={styles.perksTitle}>Available Rewards</h3>
                <div className={styles.perksGrid}>
                    {PERKS.map(perk => {
                        const canAfford = coins >= perk.cost
                        return (
                            <div className={`${styles.perkCard} ${!canAfford ? styles.perkDisabled : ''}`} key={perk.id} id={`perk-${perk.id}`}>
                                <div className={styles.perkEmoji} style={{ filter: `drop-shadow(0 0 8px ${perk.color}50)` }}>{perk.emoji}</div>
                                <div className={styles.perkInfo}>
                                    <div className={styles.perkName}>{perk.name}</div>
                                    <div className={styles.perkDesc}>{perk.description}</div>
                                </div>
                                <div className={styles.perkRight}>
                                    <div className={styles.perkCost} style={{ color: canAfford ? '#fbbf24' : '#5a7a68' }}>
                                        🪙 {perk.cost}
                                    </div>
                                    <button
                                        className={`btn ${canAfford ? 'btn-primary' : ''}`}
                                        style={!canAfford ? { background: 'rgba(255,255,255,0.05)', color: '#5a7a68', cursor: 'not-allowed' } : {}}
                                        onClick={() => redeem(perk)}
                                        disabled={!canAfford}
                                        id={`btn-redeem-${perk.id}`}
                                    >
                                        {canAfford ? 'Redeem' : 'Locked'}
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* How to earn */}
            <div className={styles.howToEarn}>
                <h4 className={styles.howTitle}>How to earn coins</h4>
                <div className={styles.howGrid}>
                    <div className={styles.howItem}><span>🛒</span><span>Add to cart: <strong>5 coins</strong></span></div>
                    <div className={styles.howItem}><span>📦</span><span>Place an order: <strong>10% of order value</strong></span></div>
                    <div className={styles.howItem}><span>🎮</span><span>Play mini-game: <strong>up to 40 coins</strong></span></div>
                    <div className={styles.howItem}><span>🧺</span><span>Buy a hamper: <strong>bonus 20 coins</strong></span></div>
                </div>
            </div>
        </div>
    )
}
