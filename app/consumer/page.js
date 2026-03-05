'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import products from '../../mock/products.json'
import hampers from '../../mock/hampers.json'
import styles from './consumer.module.css'
import MiniGame from '../../components/MiniGame'
import RewardsDashboard from '../../components/RewardsDashboard'
import Cart from '../../components/Cart'
import DeliverySlotPicker from '../../components/DeliverySlotPicker'

const NEIGHBOURHOODS = ['All', 'Koramangala', 'Indiranagar', 'HSR Layout', 'BTM Layout', 'Jayanagar']
const CATEGORIES = ['All', 'Vegetables', 'Leafy Greens', 'Fruits', 'Dairy & Eggs', 'Spices', 'Herbs', 'Natural Products']

export default function ConsumerPage() {
    const router = useRouter()
    const [tab, setTab] = useState('feed')
    const [userName, setUserName] = useState('Consumer')
    const [coins, setCoins] = useState(120)
    const [cart, setCart] = useState([])
    const [cartOpen, setCartOpen] = useState(false)
    const [selectedZone, setSelectedZone] = useState('All')
    const [selectedCategory, setSelectedCategory] = useState('All')
    const [selectedSlot, setSelectedSlot] = useState(null)
    const [showSlotPicker, setShowSlotPicker] = useState(false)
    const [notification, setNotification] = useState(null)

    useEffect(() => {
        const role = localStorage.getItem('role')
        if (role === 'farmer') { router.push('/farmer'); return }
        setUserName(localStorage.getItem('userName') || 'Anita')
        setCoins(parseInt(localStorage.getItem('userCoins') || '120'))
    }, [router])

    const addCoins = (amount) => {
        const newCoins = coins + amount
        setCoins(newCoins)
        localStorage.setItem('userCoins', newCoins)
        showNotification(`+${amount} coins earned! 🪙`)
    }

    const showNotification = (msg) => {
        setNotification(msg)
        setTimeout(() => setNotification(null), 2500)
    }

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === product.id)
            if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
            return [...prev, { ...product, qty: 1 }]
        })
        addCoins(5)
    }

    const filteredProducts = products.filter(p => {
        const catMatch = selectedCategory === 'All' || p.category === selectedCategory
        return catMatch
    })

    const cartCount = cart.reduce((s, i) => s + i.qty, 0)
    const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0)

    return (
        <div className={styles.page}>
            {/* Notification Toast */}
            {notification && (
                <div className={styles.toast}>
                    {notification}
                </div>
            )}

            {/* Cart Drawer */}
            {cartOpen && (
                <Cart
                    cart={cart}
                    setCart={setCart}
                    onClose={() => setCartOpen(false)}
                    coins={coins}
                    setCoins={setCoins}
                    selectedSlot={selectedSlot}
                    onSelectSlot={() => { setCartOpen(false); setShowSlotPicker(true) }}
                />
            )}

            {/* Delivery Slot Picker Modal */}
            {showSlotPicker && (
                <DeliverySlotPicker
                    selectedSlot={selectedSlot}
                    onSelect={(slot) => { setSelectedSlot(slot); setShowSlotPicker(false) }}
                    onClose={() => setShowSlotPicker(false)}
                />
            )}

            {/* Navbar */}
            <nav className={styles.nav}>
                <div className={styles.navLeft}>
                    <button className={styles.logoNav} onClick={() => router.push('/')} id="nav-logo">
                        <span>🌿</span>
                        <span>FarmFresh</span>
                    </button>
                    <div className={styles.locationBadge} onClick={() => setShowSlotPicker(true)} id="btn-location">
                        <span>📍</span>
                        <span>Within 3 km</span>
                    </div>
                </div>
                <div className={styles.navRight}>
                    {selectedSlot && (
                        <div className={styles.slotBadge} onClick={() => setShowSlotPicker(true)}>
                            📅 {selectedSlot}
                        </div>
                    )}
                    <div className={styles.coinBadge}>
                        <span>🪙</span>
                        <span>{coins}</span>
                    </div>
                    <button className={styles.cartBtn} onClick={() => setCartOpen(true)} id="btn-cart">
                        🛒
                        {cartCount > 0 && <span className={styles.cartCount}>{cartCount}</span>}
                    </button>
                    <div className={styles.avatar}>{userName.charAt(0)}</div>
                </div>
            </nav>

            {/* Tabs */}
            <div className={styles.tabsRow}>
                <div className="tabs">
                    <button className={`tab-btn ${tab === 'feed' ? 'active' : ''}`} onClick={() => setTab('feed')} id="tab-feed">🌱 Fresh Produce</button>
                    <button className={`tab-btn ${tab === 'hampers' ? 'active' : ''}`} onClick={() => setTab('hampers')} id="tab-hampers">🧺 Seasonal Hampers</button>
                    <button className={`tab-btn ${tab === 'rewards' ? 'active' : ''}`} onClick={() => setTab('rewards')} id="tab-rewards">🪙 My Rewards</button>
                    <button className={`tab-btn ${tab === 'game' ? 'active' : ''}`} onClick={() => setTab('game')} id="tab-game">🎮 Mini Game</button>
                </div>
            </div>

            {/* Content */}
            <main className={styles.main}>

                {/* FEED TAB */}
                {tab === 'feed' && (
                    <div className={styles.feedSection}>
                        {/* Filters */}
                        <div className={styles.filterRow}>
                            <div className={styles.filterGroup}>
                                <span className={styles.filterLabel}>Zone:</span>
                                {NEIGHBOURHOODS.map(zone => (
                                    <button
                                        key={zone}
                                        className={`${styles.filterChip} ${selectedZone === zone ? styles.filterChipActive : ''}`}
                                        onClick={() => setSelectedZone(zone)}
                                    >
                                        {zone}
                                    </button>
                                ))}
                            </div>
                            <div className={styles.filterGroup}>
                                <span className={styles.filterLabel}>Category:</span>
                                <div className={styles.categoryScroll}>
                                    {CATEGORIES.map(cat => (
                                        <button
                                            key={cat}
                                            className={`${styles.filterChip} ${selectedCategory === cat ? styles.filterChipActive : ''}`}
                                            onClick={() => setSelectedCategory(cat)}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Hero Banner */}
                        <div className={styles.heroBanner}>
                            <div className={styles.heroBannerText}>
                                <span className={styles.heroBannerLabel}>🌿 This Week's Seasonal Picks</span>
                                <h2 className={styles.heroBannerTitle}>Farm to your door, twice a week</h2>
                                <p>Wednesday & Sunday deliveries within your 3 km zone.</p>
                                <button className="btn btn-primary" onClick={() => setShowSlotPicker(true)} id="btn-select-slot">
                                    Select Delivery Slot
                                </button>
                            </div>
                            <div className={styles.heroBannerEmojis}>
                                🍅🥬🥚🍯🥭
                            </div>
                        </div>

                        {/* Product Grid */}
                        <div className={styles.productGrid}>
                            {filteredProducts.map((product, i) => (
                                <div className={styles.productCard} key={product.id} style={{ animationDelay: `${i * 0.05}s` }} id={`product-${product.id}`}>
                                    <div className={styles.productImageWrap}>
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className={styles.productImage}
                                            loading="lazy"
                                        />
                                        <div className={styles.productBadges}>
                                            <span className={`badge badge-green`}>{product.quality}</span>
                                            {product.seasonal && <span className={`badge badge-orange`}>🌿 Seasonal</span>}
                                        </div>
                                        <div className={styles.distanceBadge}>
                                            📍 {product.distance} km
                                        </div>
                                    </div>
                                    <div className={styles.productInfo}>
                                        <div className={styles.productMeta}>
                                            <span className={styles.farmerName}>{product.farmer}</span>
                                            <span className={styles.gradeBadge}>{product.grade}</span>
                                        </div>
                                        <h3 className={styles.productName}>{product.name}</h3>
                                        <p className={styles.productDesc}>{product.description}</p>
                                        <div className={styles.productFooter}>
                                            <div className={styles.productPrice}>
                                                <span className={styles.priceAmt}>₹{product.price}</span>
                                                <span className={styles.priceUnit}>/{product.unit}</span>
                                            </div>
                                            <button
                                                className={styles.addToCartBtn}
                                                onClick={() => addToCart(product)}
                                                id={`btn-cart-${product.id}`}
                                            >
                                                + Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* HAMPERS TAB */}
                {tab === 'hampers' && (
                    <div className={styles.hampersSection}>
                        <div className={styles.sectionHeader}>
                            <span className="section-label">🧺 Handcrafted by farmers</span>
                            <h2 className="section-title">Seasonal Hampers</h2>
                            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                                Curated boxes of seasonal fresh produce, handcrafted by your local farmers.
                            </p>
                        </div>
                        <div className={styles.hamperGrid}>
                            {hampers.map((hamper, i) => (
                                <div className={styles.hamperCard} key={hamper.id} style={{ animationDelay: `${i * 0.1}s` }} id={`hamper-${hamper.id}`}>
                                    <div className={styles.hamperImageWrap}>
                                        <img src={hamper.image} alt={hamper.name} className={styles.hamperImage} loading="lazy" />
                                        <span className={styles.hamperBadge} style={{ background: hamper.badgeColor }}>
                                            {hamper.badge}
                                        </span>
                                        {hamper.handcrafted && (
                                            <span className={styles.handcraftedBadge}>🤲 Handcrafted</span>
                                        )}
                                    </div>
                                    <div className={styles.hamperInfo}>
                                        <div className={styles.hamperSeason}>{hamper.seasonal} Collection</div>
                                        <h3 className={styles.hamperName}>{hamper.name}</h3>
                                        <p className={styles.hamperTagline}>{hamper.tagline}</p>
                                        <div className={styles.hamperContents}>
                                            <span className={styles.contentsLabel}>What's inside:</span>
                                            <ul className={styles.contentsList}>
                                                {hamper.contents.map((item, j) => (
                                                    <li key={j}><span>✓</span> {item}</li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div className={styles.hamperFooter}>
                                            <div>
                                                <div className={styles.hamperPrice}>₹{hamper.price}</div>
                                                <div className={styles.hamperOriginalPrice}>₹{hamper.originalPrice} <span className={styles.savingTag}>Save {Math.round((1 - hamper.price / hamper.originalPrice) * 100)}%</span></div>
                                            </div>
                                            <button
                                                className="btn btn-primary"
                                                onClick={() => addToCart({ ...hamper, unit: 'hamper', category: 'Hamper' })}
                                                id={`btn-hamper-${hamper.id}`}
                                            >
                                                Add to Cart
                                            </button>
                                        </div>
                                        <div className={styles.farmerCredit}>
                                            By {hamper.farmer} · {hamper.farmName}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* REWARDS TAB */}
                {tab === 'rewards' && (
                    <RewardsDashboard
                        coins={coins}
                        setCoins={setCoins}
                        onGoToGame={() => setTab('game')}
                        showNotification={showNotification}
                    />
                )}

                {/* GAME TAB */}
                {tab === 'game' && (
                    <MiniGame onCoinsEarned={addCoins} />
                )}
            </main>
        </div>
    )
}
