'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import styles from './consumer.module.css'
import Cart from '../../components/Cart'
import DeliverySlotPicker from '../../components/DeliverySlotPicker'
import RewardsDashboard from '../../components/RewardsDashboard'
import MiniGame from '../../components/MiniGame'
import ProfileDropdown from '../../components/ProfileDropdown'
import { subscribeToProducts, subscribeToConsumerOrders, updateUserCoins } from '../../lib/db'

const STATUS_COLORS = {
    Confirmed: { bg: 'rgba(74,222,128,0.12)', color: '#4ade80' },
    Preparing: { bg: 'rgba(251,146,60,0.12)', color: '#fb923c' },
    Ready: { bg: 'rgba(168,85,247,0.12)', color: '#a855f7' },
    Delivered: { bg: 'rgba(255,255,255,0.06)', color: '#5a7a68' },
}

export default function ConsumerPage() {
    const router = useRouter()
    const [tab, setTab] = useState('feed')
    const [userName, setUserName] = useState('')
    const [userEmail, setUserEmail] = useState('')
    const [coins, setCoins] = useState(0)
    const [cart, setCart] = useState([])
    const [products, setProducts] = useState([])
    const [myOrders, setMyOrders] = useState([])
    const [productsLoading, setProductsLoading] = useState(true)
    const [showCart, setShowCart] = useState(false)
    const [showSlotPicker, setShowSlotPicker] = useState(false)
    const [showMyOrders, setShowMyOrders] = useState(false)
    const [selectedSlot, setSelectedSlot] = useState('')
    const [selectedHood, setSelectedHood] = useState('')
    const [ownedPerks, setOwnedPerks] = useState([])
    const [notification, setNotification] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')
    const [selectedZone, setSelectedZone] = useState('All')
    const [dbReady, setDbReady] = useState(false)

    // Central coin updater (State + localStorage + Supabase Auth)
    const handleSetCoins = async (newCoins) => {
        setCoins(newCoins)
        localStorage.setItem('userCoins', newCoins)
        if (dbReady) {
            await updateUserCoins(newCoins).catch(console.error)
        }
    }

    // Auth guard + init
    useEffect(() => {
        const role = localStorage.getItem('role')
        if (role === 'farmer') { router.push('/farmer'); return }
        if (!role) { router.push('/login?role=consumer'); return }
        setUserName(localStorage.getItem('userName') || 'Guest')
        setUserEmail(localStorage.getItem('userEmail') || 'guest@krishikatte.in')
        const saved = parseInt(localStorage.getItem('userCoins') || '120', 10)
        setCoins(saved)

        try {
            const savedPerks = JSON.parse(localStorage.getItem('ownedPerks') || '[]')
            setOwnedPerks(savedPerks)
        } catch (e) {
            console.error('Failed to parse owned perks', e)
        }

        setDbReady(true)
    }, [router])

    // Subscribe to Firestore products (real-time)
    useEffect(() => {
        if (!dbReady) return
        const unsub = subscribeToProducts((data) => {
            setProducts(data)
            setProductsLoading(false)
        })
        return () => unsub()
    }, [dbReady])

    // Subscribe to consumer's own orders (real-time)
    useEffect(() => {
        if (!dbReady || !userEmail) return
        const unsub = subscribeToConsumerOrders(userEmail, (data) => {
            setMyOrders(data)
        })
        return () => unsub()
    }, [dbReady, userEmail])

    // Notification toast
    const showNotification = (msg, duration = 3000) => {
        setNotification(msg)
        setTimeout(() => setNotification(''), duration)
    }

    const addToCart = (product) => {
        setCart(prev => {
            const exists = prev.find(i => i.id === product.id)
            return exists
                ? prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
                : [...prev, { ...product, qty: 1 }]
        })
        handleSetCoins(coins + 5)
        showNotification(`🌿 ${product.name} added! +5 🪙`)
    }

    // Derive unique categories and zones from Firestore products
    const CATEGORIES = ['All', ...new Set(products.map(p => p.category).filter(Boolean))]
    const ZONES = ['All', ...new Set(products.map(p => p.zone).filter(Boolean))]

    const filteredProducts = products.filter(p => {
        const catOk = selectedCategory === 'All' || p.category === selectedCategory
        const zoneOk = selectedZone === 'All' || p.zone === selectedZone
        return catOk && zoneOk
    })

    const cartCount = cart.reduce((s, i) => s + i.qty, 0)

    const handleRedeemPerk = (perk) => {
        const newCoins = coins - perk.cost
        handleSetCoins(newCoins)
        const nextPerks = [...ownedPerks, perk]
        setOwnedPerks(nextPerks)
        localStorage.setItem('ownedPerks', JSON.stringify(nextPerks))
        showNotification(`🎁 "${perk.name}" added to your rewards!`)
    }

    return (
        <div className={styles.page}>
            {/* Notification Toast */}
            {notification && (
                <div className={styles.toast}>{notification}</div>
            )}

            {/* Navbar */}
            <nav className={styles.nav}>
                <div className={styles.navLeft}>
                    <button className={styles.logoNav} onClick={() => router.push('/')} id="nav-logo">
                        <span>🌿</span><span>Krishi Katte</span>
                    </button>
                    <div className={styles.locationBadge}>
                        <span>📍</span><span>Within 3 km</span>
                    </div>
                </div>
                <div className={styles.navRight}>
                    <div className={styles.coinBadge} id="coin-badge">
                        <span>🪙</span><span>{coins}</span>
                    </div>
                    <button className={styles.cartBtn} onClick={() => setShowCart(true)} id="btn-cart">
                        🛒
                        {cartCount > 0 && <span className={styles.cartCount}>{cartCount}</span>}
                    </button>
                    <ProfileDropdown
                        name={userName}
                        role="consumer"
                        accentColor="#4ade80"
                        extraItems={[
                            { icon: '📦', label: 'My Orders', onClick: () => setShowMyOrders(true) },
                        ]}
                    />
                </div>
            </nav>

            {/* Tabs */}
            <div className={styles.tabBar}>
                <div className="tabs">
                    <button className={`tab-btn ${tab === 'feed' ? 'active' : ''}`} onClick={() => setTab('feed')} id="tab-feed">🌱 Fresh Produce</button>
                    <button className={`tab-btn ${tab === 'rewards' ? 'active' : ''}`} onClick={() => setTab('rewards')} id="tab-rewards">🪙 My Rewards</button>
                    <button className={`tab-btn ${tab === 'game' ? 'active' : ''}`} onClick={() => setTab('game')} id="tab-game">🎮 Mini Game</button>
                </div>
            </div>

            <main className={styles.main}>
                {/* FEED TAB */}
                {tab === 'feed' && (
                    <div className={styles.feedSection}>
                        {/* Hero Banner */}
                        <div className={styles.heroBanner}>
                            <div>
                                <div className="section-label">🌾 THIS WEEK'S SEASONAL PICKS</div>
                                <h2 className={styles.heroTitle}>Farm to your door, twice a week</h2>
                                <p className={styles.heroSub}>Wednesday & Sunday deliveries within your 3 km zone.</p>
                            </div>
                            <button className="btn btn-primary" onClick={() => setShowSlotPicker(true)} id="btn-select-slot">
                                {selectedSlot ? `📅 ${selectedSlot}` : 'Select Delivery Slot'}
                            </button>
                        </div>

                        {/* Filters – only show if products exist */}
                        {products.length > 0 && (
                            <div className={styles.filtersRow}>
                                {ZONES.length > 1 && (
                                    <div className={styles.filterGroup}>
                                        <span className={styles.filterLabel}>Zone:</span>
                                        <div className={styles.filterChips}>
                                            {ZONES.map(z => (
                                                <button
                                                    key={z}
                                                    className={`${styles.filterChip} ${selectedZone === z ? styles.filterChipActive : ''}`}
                                                    onClick={() => setSelectedZone(z)}
                                                >{z}</button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div className={styles.filterGroup}>
                                    <span className={styles.filterLabel}>Category:</span>
                                    <div className={styles.filterChips}>
                                        {CATEGORIES.map(c => (
                                            <button
                                                key={c}
                                                className={`${styles.filterChip} ${selectedCategory === c ? styles.filterChipActive : ''}`}
                                                onClick={() => setSelectedCategory(c)}
                                            >{c}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Products grid */}
                        {productsLoading ? (
                            <div className={styles.emptyFeed}>
                                <div className={styles.spinner}>🌱</div>
                                <p>Loading fresh produce...</p>
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className={styles.emptyFeed}>
                                <div className={styles.emptyEmoji}>🌾</div>
                                <h3 className={styles.emptyTitle}>No produce yet</h3>
                                <p className={styles.emptyText}>
                                    Farmers are busy in the field! Check back soon — once a farmer uploads a product, it'll appear here in real-time.
                                </p>
                            </div>
                        ) : (
                            <div className={styles.productsGrid}>
                                {filteredProducts.map(product => (
                                    <div className={styles.productCard} key={product.id} id={`product-${product.id}`}>
                                        <div className={styles.productImageWrap}>
                                            <img src={product.imageUrl} alt={product.name} className={styles.productImage} />
                                            {product.zone && <div className={styles.distanceBadge}>📍 {product.zone}</div>}
                                            <div className={styles.productBadges}>
                                                {product.quality && <span className="badge badge-green">{product.quality}</span>}
                                                {product.seasonal && <span className="badge badge-orange">🌿 Seasonal</span>}
                                            </div>
                                        </div>
                                        <div className={styles.productInfo}>
                                            <div className={styles.farmerMeta}>
                                                <span className={styles.farmerName}>{product.farmerName || 'Local Farmer'}</span>
                                                <span className={styles.gradeTag}>{product.grade || 'Grade A'}</span>
                                            </div>
                                            <div className={styles.productName}>{product.name}</div>
                                            {product.description && <p className={styles.productDesc}>{product.description}</p>}
                                            <div className={styles.productFooter}>
                                                <div className={styles.priceBlock}>
                                                    <span className={styles.price}>₹{product.price}</span>
                                                    <span className={styles.unit}>/{product.unit || 'kg'}</span>
                                                </div>
                                                <button
                                                    className="btn btn-primary"
                                                    style={{ padding: '8px 16px', fontSize: '13px' }}
                                                    onClick={() => addToCart(product)}
                                                    id={`btn-add-${product.id}`}
                                                >
                                                    + Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* REWARDS TAB */}
                {tab === 'rewards' && (
                    <RewardsDashboard
                        coins={coins}
                        setCoins={handleSetCoins}
                        onGoToGame={() => setTab('game')}
                        showNotification={showNotification}
                        onRedeemPerk={handleRedeemPerk}
                    />
                )}

                {/* MINI GAME TAB */}
                {tab === 'game' && (
                    <MiniGame
                        coins={coins}
                        setCoins={handleSetCoins}
                    />
                )}
            </main>

            {/* Modals & Overlays */}
            {showCart && (
                <Cart
                    cart={cart}
                    setCart={setCart}
                    onClose={() => setShowCart(false)}
                    coins={coins}
                    setCoins={handleSetCoins}
                    ownedPerks={ownedPerks}
                    setOwnedPerks={(newPerks) => { setOwnedPerks(newPerks); localStorage.setItem('ownedPerks', JSON.stringify(newPerks)) }}
                    selectedSlot={selectedSlot}
                    selectedHood={selectedHood}
                    onSelectSlot={() => { setShowCart(false); setShowSlotPicker(true) }}
                    consumerName={userName}
                    consumerEmail={userEmail}
                />
            )}

            {showSlotPicker && (
                <DeliverySlotPicker
                    selectedSlot={selectedSlot}
                    onSelect={({ slot, zone }) => { setSelectedSlot(slot); setSelectedHood(zone); setShowSlotPicker(false); setShowCart(true) }}
                    onClose={() => setShowSlotPicker(false)}
                />
            )}

            {/* My Orders Modal */}
            {showMyOrders && (
                <div className={styles.ordersOverlay} onClick={() => setShowMyOrders(false)}>
                    <div className={styles.ordersModal} onClick={e => e.stopPropagation()}>
                        <div className={styles.ordersModalHeader}>
                            <h2 className={styles.ordersModalTitle}>📦 My Orders</h2>
                            <button className={styles.ordersClose} onClick={() => setShowMyOrders(false)} id="btn-close-myorders">✕</button>
                        </div>

                        {myOrders.length === 0 ? (
                            <div className={styles.ordersEmpty}>
                                <span>📭</span>
                                <p>No orders yet. Place your first order!</p>
                            </div>
                        ) : (
                            <div className={styles.ordersList}>
                                {myOrders.map(order => {
                                    const sc = STATUS_COLORS[order.status] || STATUS_COLORS.Confirmed
                                    return (
                                        <div className={styles.orderRow} key={order.id}>
                                            <div className={styles.orderRowTop}>
                                                <span className={styles.orderDelivery}>📅 {order.deliverySlot}</span>
                                                <span
                                                    className={styles.orderStatusBadge}
                                                    style={{ background: sc.bg, color: sc.color }}
                                                >
                                                    {order.status}
                                                </span>
                                            </div>
                                            <ul className={styles.orderItemList}>
                                                {order.items?.map((item, i) => <li key={i}>{item}</li>)}
                                            </ul>
                                            <div className={styles.orderRowBottom}>
                                                <span className={styles.orderRowTotal}>₹{order.total}</span>
                                                {order.coins > 0 && <span className={styles.orderRowCoins}>🪙 +{order.coins} earned</span>}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
