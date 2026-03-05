'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import orders from '../../mock/orders.json'
import demandData from '../../mock/demand.json'
import styles from './farmer.module.css'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'

const LANGUAGES = {
    en: {
        label: '🇬🇧 English',
        dashboard: 'Farmer Dashboard',
        myListings: 'My Listings',
        orders: 'Orders',
        insights: 'Demand Insights',
        uploadBtn: 'Publish to Market',
        productName: 'Product Name',
        price: 'Price (₹)',
        quantity: 'Quantity',
        qualityTag: 'Quality Tag',
        category: 'Category',
        welcomeBack: 'Welcome back',
        todayOverview: "Today's Overview",
        totalOrders: 'Total Orders',
        totalRevenue: 'Total Revenue',
        pendingOrders: 'Pending Orders',
        wednesday: 'Wednesday Deliveries',
        sunday: 'Sunday Deliveries',
        topProducts: 'Top Demanded Products',
        trendingZones: 'Trending Zones',
        addPhoto: 'Add Produce Photo',
        capture: 'Take Photo / Upload',
        noListings: 'No listings yet. Add your first produce!',
    },
    hi: {
        label: '🇮🇳 हिंदी',
        dashboard: 'किसान डैशबोर्ड',
        myListings: 'मेरी सूची',
        orders: 'आदेश',
        insights: 'मांग अनुदर्शन',
        uploadBtn: 'बाज़ार में प्रकाशित करें',
        productName: 'उत्पाद का नाम',
        price: 'मूल्य (₹)',
        quantity: 'मात्रा',
        qualityTag: 'गुणवत्ता टैग',
        category: 'श्रेणी',
        welcomeBack: 'वापस स्वागत है',
        todayOverview: "आज का अवलोकन",
        totalOrders: 'कुल आदेश',
        totalRevenue: 'कुल आमदनी',
        pendingOrders: 'बकाया आदेश',
        wednesday: 'बुधवार की डिलीवरी',
        sunday: 'रविवार की डिलीवरी',
        topProducts: 'शीर्ष मांग उत्पाद',
        trendingZones: 'ट्रेंडिंग क्षेत्र',
        addPhoto: 'उत्पाद की फ़ोटो जोड़ें',
        capture: 'फ़ोटो लें / अपलोड करें',
        noListings: 'अभी तक कोई सूची नहीं। अपना पहला उत्पाद जोड़ें!',
    },
    kn: {
        label: '🇮🇳 ಕನ್ನಡ',
        dashboard: 'ರೈತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
        myListings: 'ನನ್ನ ಪಟ್ಟಿ',
        orders: 'ಆದೇಶಗಳು',
        insights: 'ಬೇಡಿಕೆ ಒಳನೋಟ',
        uploadBtn: 'ಮಾರುಕಟ್ಟೆಗೆ ಪ್ರಕಟಿಸಿ',
        productName: 'ಉತ್ಪನ್ನದ ಹೆಸರು',
        price: 'ಬೆಲೆ (₹)',
        quantity: 'ಪ್ರಮಾಣ',
        qualityTag: 'ಗುಣಮಟ್ಟ ಟ್ಯಾಗ್',
        category: 'ವರ್ಗ',
        welcomeBack: 'ಮರಳಿ ಸ್ವಾಗತ',
        todayOverview: "ಇಂದಿನ ಅವಲೋಕನ",
        totalOrders: 'ಒಟ್ಟು ಆದೇಶಗಳು',
        totalRevenue: 'ಒಟ್ಟು ಆದಾಯ',
        pendingOrders: 'ಬಾಕಿ ಆದೇಶಗಳು',
        wednesday: 'ಬುಧವಾರ ವಿತರಣೆ',
        sunday: 'ಭಾನುವಾರ ವಿತರಣೆ',
        topProducts: 'ಅಗ್ರ ಬೇಡಿಕೆ ಉತ್ಪನ್ನಗಳು',
        trendingZones: 'ಟ್ರೆಂಡಿಂಗ್ ವಲಯಗಳು',
        addPhoto: 'ಉತ್ಪನ್ನ ಫೋಟೋ ಸೇರಿಸಿ',
        capture: 'ಫೋಟೋ ತೆಗೆಯಿರಿ / ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
        noListings: 'ಇನ್ನೂ ಯಾವುದೇ ಪಟ್ಟಿ ಇಲ್ಲ. ನಿಮ್ಮ ಮೊದಲ ಉತ್ಪನ್ನ ಸೇರಿಸಿ!',
    }
}

const QUALITY_OPTIONS = ['Organic', 'Chemical-Free', 'Natural', 'Free-Range', 'Cold-Pressed', 'Unprocessed']

export default function FarmerPage() {
    const router = useRouter()
    const [tab, setTab] = useState('listings')
    const [lang, setLang] = useState('en')
    const [farmerName, setFarmerName] = useState('Ravi Kumar')
    const [listings, setListings] = useState([])
    const [showUploader, setShowUploader] = useState(false)
    const [form, setForm] = useState({ name: '', price: '', quantity: '', quality: 'Organic', category: 'Vegetables' })
    const [previewImage, setPreviewImage] = useState(null)
    const [imageFile, setImageFile] = useState(null)
    const fileInputRef = useRef()
    const t = LANGUAGES[lang]

    useEffect(() => {
        const role = localStorage.getItem('role')
        if (role === 'consumer') { router.push('/consumer'); return }
        setFarmerName(localStorage.getItem('userName') || 'Ravi Kumar')
    }, [router])

    const wedOrders = orders.filter(o => o.deliveryDay === 'Wednesday')
    const sunOrders = orders.filter(o => o.deliveryDay === 'Sunday')
    const totalRevenue = orders.reduce((s, o) => s + o.total, 0)
    const pendingCount = orders.filter(o => o.status === 'Preparing').length

    const handleImageSelect = (e) => {
        const file = e.target.files[0]
        if (!file) return
        setImageFile(file)
        const url = URL.createObjectURL(file)
        setPreviewImage(url)
    }

    const handlePublish = (e) => {
        e.preventDefault()
        if (!form.name || !form.price) return
        const newListing = {
            id: Date.now(),
            name: form.name,
            price: parseFloat(form.price),
            quantity: form.quantity,
            quality: form.quality,
            category: form.category,
            image: previewImage || 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&q=80',
            createdAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        }
        setListings(prev => [newListing, ...prev])
        setForm({ name: '', price: '', quantity: '', quality: 'Organic', category: 'Vegetables' })
        setPreviewImage(null)
        setImageFile(null)
        setShowUploader(false)
    }

    const removeListing = (id) => setListings(prev => prev.filter(l => l.id !== id))

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload?.length) {
            return (
                <div style={{ background: '#122019', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 14px', fontSize: 13 }}>
                    <div style={{ color: '#9db8a8', marginBottom: 4 }}>{label}</div>
                    {payload.map(p => (
                        <div key={p.dataKey} style={{ color: p.color, fontWeight: 700 }}>
                            {p.name}: {p.value}
                        </div>
                    ))}
                </div>
            )
        }
        return null
    }

    return (
        <div className={styles.page}>
            {/* Navbar */}
            <nav className={styles.nav}>
                <div className={styles.navLeft}>
                    <button className={styles.logoNav} onClick={() => router.push('/')} id="nav-logo">
                        <span>🌿</span>
                        <span>FarmFresh</span>
                    </button>
                    <span className={styles.farmerBadge}>🚜 {t.dashboard}</span>
                </div>
                <div className={styles.navRight}>
                    {/* Language Selector */}
                    <div className={styles.langSelect}>
                        {Object.entries(LANGUAGES).map(([code, l]) => (
                            <button
                                key={code}
                                className={`${styles.langBtn} ${lang === code ? styles.langActive : ''}`}
                                onClick={() => setLang(code)}
                                id={`lang-${code}`}
                            >
                                {l.label}
                            </button>
                        ))}
                    </div>
                    <div className={styles.farmerAvatar}>
                        <span>{farmerName.charAt(0)}</span>
                    </div>
                </div>
            </nav>

            {/* Stats Row */}
            <div className={styles.statsRow}>
                <div className={styles.statCard}>
                    <span className={styles.statIcon}>📦</span>
                    <div>
                        <div className={styles.statValue}>{orders.length}</div>
                        <div className={styles.statLabel}>{t.totalOrders}</div>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statIcon}>💰</span>
                    <div>
                        <div className={styles.statValue}>₹{totalRevenue.toLocaleString()}</div>
                        <div className={styles.statLabel}>{t.totalRevenue}</div>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statIcon}>⏳</span>
                    <div>
                        <div className={styles.statValue}>{pendingCount}</div>
                        <div className={styles.statLabel}>{t.pendingOrders}</div>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statIcon}>🌱</span>
                    <div>
                        <div className={styles.statValue}>{listings.length}</div>
                        <div className={styles.statLabel}>{t.myListings}</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className={styles.tabsRow}>
                <div className="tabs">
                    <button className={`tab-btn ${tab === 'listings' ? 'active' : ''}`} onClick={() => setTab('listings')} id="tab-listings">🌱 {t.myListings}</button>
                    <button className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')} id="tab-orders">📦 {t.orders}</button>
                    <button className={`tab-btn ${tab === 'insights' ? 'active' : ''}`} onClick={() => setTab('insights')} id="tab-insights">📊 {t.insights}</button>
                </div>
            </div>

            <main className={styles.main}>

                {/* LISTINGS TAB */}
                {tab === 'listings' && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div>
                                <span className="section-label">Your Produce</span>
                                <h2 className="section-title" style={{ marginTop: 4 }}>{t.myListings}</h2>
                            </div>
                            <button className="btn btn-primary" onClick={() => setShowUploader(!showUploader)} id="btn-toggle-uploader">
                                {showUploader ? '✕ Close' : `+ ${t.addPhoto}`}
                            </button>
                        </div>

                        {/* Uploader */}
                        {showUploader && (
                            <div className={styles.uploader}>
                                <h3 className={styles.uploaderTitle}>📸 {t.addPhoto}</h3>

                                {/* Image Area */}
                                <div
                                    className={styles.imageDropArea}
                                    onClick={() => fileInputRef.current?.click()}
                                    id="btn-image-upload"
                                >
                                    {previewImage ? (
                                        <img src={previewImage} alt="Preview" className={styles.previewImg} />
                                    ) : (
                                        <div className={styles.imagePlaceholder}>
                                            <span className={styles.cameraIcon}>📷</span>
                                            <span className={styles.imageHint}>{t.capture}</span>
                                            <span className={styles.imageSubHint}>Show real size, colour and freshness</span>
                                        </div>
                                    )}
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    style={{ display: 'none' }}
                                    onChange={handleImageSelect}
                                    id="input-image"
                                />

                                {/* Form */}
                                <form className={styles.uploaderForm} onSubmit={handlePublish}>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.productName}</label>
                                            <input
                                                className="input-field"
                                                placeholder="e.g. Heirloom Tomatoes"
                                                value={form.name}
                                                onChange={e => setForm({ ...form, name: e.target.value })}
                                                required
                                                id="input-product-name"
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.price} / unit</label>
                                            <input
                                                className="input-field"
                                                type="number"
                                                placeholder="80"
                                                value={form.price}
                                                onChange={e => setForm({ ...form, price: e.target.value })}
                                                required
                                                id="input-price"
                                            />
                                        </div>
                                    </div>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.quantity}</label>
                                            <input
                                                className="input-field"
                                                placeholder="e.g. 50 kg"
                                                value={form.quantity}
                                                onChange={e => setForm({ ...form, quantity: e.target.value })}
                                                id="input-quantity"
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.qualityTag}</label>
                                            <select
                                                className="input-field"
                                                value={form.quality}
                                                onChange={e => setForm({ ...form, quality: e.target.value })}
                                                id="select-quality"
                                            >
                                                {QUALITY_OPTIONS.map(q => <option key={q} value={q}>{q}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <button type="submit" className="btn btn-orange" style={{ width: '100%' }} id="btn-publish">
                                        🌾 {t.uploadBtn}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Listings Grid */}
                        {listings.length === 0 ? (
                            <div className={styles.emptyState}>
                                <span className={styles.emptyEmoji}>🌱</span>
                                <p>{t.noListings}</p>
                                <button className="btn btn-orange" onClick={() => setShowUploader(true)}>
                                    + Add Your First Produce
                                </button>
                            </div>
                        ) : (
                            <div className={styles.listingsGrid}>
                                {listings.map(listing => (
                                    <div className={styles.listingCard} key={listing.id} id={`listing-${listing.id}`}>
                                        <div className={styles.listingImageWrap}>
                                            <img src={listing.image} alt={listing.name} className={styles.listingImage} />
                                            <div className={styles.listingTime}>🕐 {listing.createdAt}</div>
                                        </div>
                                        <div className={styles.listingInfo}>
                                            <div className={styles.listingMeta}>
                                                <span className="badge badge-green">{listing.quality}</span>
                                                <span className="badge badge-orange">{listing.category}</span>
                                            </div>
                                            <div className={styles.listingName}>{listing.name}</div>
                                            <div className={styles.listingDetails}>
                                                <span className={styles.listingPrice}>₹{listing.price}</span>
                                                {listing.quantity && <span className={styles.listingQty}>{listing.quantity}</span>}
                                            </div>
                                        </div>
                                        <div className={styles.listingActions}>
                                            <span className={styles.liveIndicator}>🟢 Live</span>
                                            <button className={styles.removeBtn} onClick={() => removeListing(listing.id)} id={`btn-remove-${listing.id}`}>
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ORDERS TAB */}
                {tab === 'orders' && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div>
                                <span className="section-label">Incoming Orders</span>
                                <h2 className="section-title" style={{ marginTop: 4 }}>{t.orders}</h2>
                            </div>
                        </div>
                        <div className={styles.ordersGrid}>
                            {/* Wednesday */}
                            <div className={styles.orderColumn}>
                                <div className={styles.orderColumnHeader} style={{ borderColor: 'rgba(74,222,128,0.3)', color: '#4ade80' }}>
                                    📦 {t.wednesday}
                                    <span className={styles.orderCount}>{wedOrders.length}</span>
                                </div>
                                <div className={styles.orderCards}>
                                    {wedOrders.map(order => (
                                        <div className={styles.orderCard} key={order.id} id={`order-${order.id}`}>
                                            <div className={styles.orderTop}>
                                                <span className={styles.orderConsumer}>{order.consumer}</span>
                                                <span className={`${styles.orderStatus} ${order.status === 'Confirmed' ? styles.statusConfirmed : styles.statusPreparing}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <div className={styles.orderZone}>📍 {order.neighbourhood}</div>
                                            <ul className={styles.orderItems}>
                                                {order.items.map((item, i) => <li key={i}>{item}</li>)}
                                            </ul>
                                            <div className={styles.orderBottom}>
                                                <span className={styles.orderTotal}>₹{order.total}</span>
                                                <span className={styles.orderCoins}>🪙 {order.coins} consumer coins</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Sunday */}
                            <div className={styles.orderColumn}>
                                <div className={styles.orderColumnHeader} style={{ borderColor: 'rgba(251,191,36,0.3)', color: '#fbbf24' }}>
                                    🌟 {t.sunday}
                                    <span className={styles.orderCount}>{sunOrders.length}</span>
                                </div>
                                <div className={styles.orderCards}>
                                    {sunOrders.map(order => (
                                        <div className={styles.orderCard} key={order.id} id={`order-${order.id}`}>
                                            <div className={styles.orderTop}>
                                                <span className={styles.orderConsumer}>{order.consumer}</span>
                                                <span className={`${styles.orderStatus} ${order.status === 'Confirmed' ? styles.statusConfirmed : styles.statusPreparing}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <div className={styles.orderZone}>📍 {order.neighbourhood}</div>
                                            <ul className={styles.orderItems}>
                                                {order.items.map((item, i) => <li key={i}>{item}</li>)}
                                            </ul>
                                            <div className={styles.orderBottom}>
                                                <span className={styles.orderTotal}>₹{order.total}</span>
                                                <span className={styles.orderCoins}>🪙 {order.coins} consumer coins</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* INSIGHTS TAB */}
                {tab === 'insights' && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div>
                                <span className="section-label">Analytics</span>
                                <h2 className="section-title" style={{ marginTop: 4 }}>{t.insights}</h2>
                            </div>
                        </div>

                        <div className={styles.insightsGrid}>
                            {/* Top Products Chart */}
                            <div className={styles.insightCard}>
                                <h3 className={styles.insightTitle}>{t.topProducts}</h3>
                                <ResponsiveContainer width="100%" height={260}>
                                    <BarChart data={demandData.topProducts} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="name" tick={{ fill: '#9db8a8', fontSize: 12 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: '#9db8a8', fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Bar dataKey="orders" name="Orders" fill="#4ade80" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="cartAdds" name="Cart Adds" fill="#fb923c" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Weekly Trend */}
                            <div className={styles.insightCard}>
                                <h3 className={styles.insightTitle}>Weekly Interest Trend</h3>
                                <ResponsiveContainer width="100%" height={260}>
                                    <BarChart data={demandData.weeklyTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="day" tick={{ fill: '#9db8a8', fontSize: 12 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: '#9db8a8', fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Bar dataKey="interest" name="Interest" fill="#a855f7" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Neighbourhood Demand */}
                            <div className={styles.insightCard} style={{ gridColumn: '1 / -1' }}>
                                <h3 className={styles.insightTitle}>{t.trendingZones}</h3>
                                <div className={styles.zonesInsightList}>
                                    {demandData.neighbourhoodDemand.map((zone, i) => {
                                        const maxOrders = demandData.neighbourhoodDemand[0].orders
                                        const pct = (zone.orders / maxOrders) * 100
                                        return (
                                            <div className={styles.zoneRow} key={zone.zone}>
                                                <div className={styles.zoneRank}>#{i + 1}</div>
                                                <div className={styles.zoneDetails}>
                                                    <div className={styles.zoneInfo}>
                                                        <span className={styles.zoneName}>{zone.zone}</span>
                                                        <span className={styles.zoneOrders}>{zone.orders} orders</span>
                                                    </div>
                                                    <div className="progress-bar">
                                                        <div className="progress-fill" style={{ width: `${pct}%`, background: i === 0 ? 'linear-gradient(90deg, #4ade80, #22c55e)' : i === 1 ? 'linear-gradient(90deg, #fb923c, #ea580c)' : 'linear-gradient(90deg, #a855f7, #7c3aed)' }} />
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
