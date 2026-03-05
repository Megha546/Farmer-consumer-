'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import styles from './farmer.module.css'
import ProfileDropdown from '../../components/ProfileDropdown'
import {
    uploadProductImage,
    addProduct,
    subscribeToProducts,
    subscribeToAllOrders,
    updateOrderStatus,
} from '../../lib/db'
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
        addPhoto: 'Add Produce Photo',
        capture: 'Take Photo / Upload',
        noListings: 'No listings yet. Add your first produce!',
        noOrders: 'No orders placed yet.',
        totalOrders: 'Total Orders',
        totalRevenue: 'Total Revenue',
        pendingOrders: 'Pending',
        wednesday: 'Wednesday Deliveries',
        sunday: 'Sunday Deliveries',
        trendingZones: 'Trending Zones',
        topProducts: 'Top Products',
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
        addPhoto: 'उत्पाद की फ़ोटो जोड़ें',
        capture: 'फ़ोटो लें / अपलोड करें',
        noListings: 'अभी तक कोई सूची नहीं।',
        noOrders: 'अभी तक कोई आदेश नहीं।',
        totalOrders: 'कुल आदेश',
        totalRevenue: 'कुल आमदनी',
        pendingOrders: 'बकाया',
        wednesday: 'बुधवार की डिलीवरी',
        sunday: 'रविवार की डिलीवरी',
        trendingZones: 'ट्रेंडिंग क्षेत्र',
        topProducts: 'शीर्ष उत्पाद',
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
        addPhoto: 'ಉತ್ಪನ್ನ ಫೋಟೋ ಸೇರಿಸಿ',
        capture: 'ಫೋಟೋ ತೆಗೆಯಿರಿ / ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
        noListings: 'ಇನ್ನೂ ಯಾವುದೇ ಪಟ್ಟಿ ಇಲ್ಲ.',
        noOrders: 'ಇನ್ನೂ ಯಾವುದೇ ಆದೇಶಗಳಿಲ್ಲ.',
        totalOrders: 'ಒಟ್ಟು ಆದೇಶಗಳು',
        totalRevenue: 'ಒಟ್ಟು ಆದಾಯ',
        pendingOrders: 'ಬಾಕಿ',
        wednesday: 'ಬುಧವಾರ ವಿತರಣೆ',
        sunday: 'ಭಾನುವಾರ ವಿತರಣೆ',
        trendingZones: 'ಟ್ರೆಂಡಿಂಗ್ ವಲಯಗಳು',
        topProducts: 'ಅಗ್ರ ಉತ್ಪನ್ನಗಳು',
    }
}

const STATUS_OPTIONS = ['Confirmed', 'Preparing', 'Ready', 'Delivered']
const STATUS_COLORS = {
    Confirmed: { bg: 'rgba(74,222,128,0.12)', color: '#4ade80' },
    Preparing: { bg: 'rgba(251,146,60,0.12)', color: '#fb923c' },
    Ready: { bg: 'rgba(168,85,247,0.12)', color: '#a855f7' },
    Delivered: { bg: 'rgba(255,255,255,0.06)', color: '#5a7a68' },
}

const QUALITY_OPTIONS = ['Organic', 'Chemical-Free', 'Natural', 'Free-Range', 'Cold-Pressed', 'Unprocessed']
const CATEGORIES = ['Vegetables', 'Leafy Greens', 'Fruits', 'Dairy & Eggs', 'Spices', 'Herbs', 'Natural Products']

export default function FarmerPage() {
    const router = useRouter()
    const [tab, setTab] = useState('listings')
    const [lang, setLang] = useState('en')
    const [farmerName, setFarmerName] = useState('Ravi Kumar')
    const [farmerEmail, setFarmerEmail] = useState('')
    const [listings, setListings] = useState([])
    const [orders, setOrders] = useState([])
    const [listingsLoading, setListingsLoading] = useState(true)
    const [ordersLoading, setOrdersLoading] = useState(true)
    const [showUploader, setShowUploader] = useState(false)
    const [publishing, setPublishing] = useState(false)
    const [form, setForm] = useState({ name: '', price: '', unit: 'kg', quantity: '', quality: 'Organic', category: 'Vegetables', description: '' })
    const [previewImage, setPreviewImage] = useState(null)
    const [imageFile, setImageFile] = useState(null)
    const [updatingStatus, setUpdatingStatus] = useState(null)
    const fileInputRef = useRef()
    const t = LANGUAGES[lang]

    // Auth guard
    useEffect(() => {
        const role = localStorage.getItem('role')
        if (role === 'consumer') { router.push('/consumer'); return }
        if (!role) { router.push('/login?role=farmer'); return }
        setFarmerName(localStorage.getItem('userName') || 'Ravi Kumar')
        setFarmerEmail(localStorage.getItem('userEmail') || 'farmer@krishikatte.in')
    }, [router])

    // Subscribe to Firestore products (farmer sees all their uploads)
    useEffect(() => {
        const unsub = subscribeToProducts((data) => {
            setListings(data)
            setListingsLoading(false)
        })
        return () => unsub()
    }, [])

    // Subscribe to all orders from consumers (real-time)
    useEffect(() => {
        const unsub = subscribeToAllOrders((data) => {
            setOrders(data)
            setOrdersLoading(false)
        })
        return () => unsub()
    }, [])

    const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0)
    const pendingCount = orders.filter(o => o.status === 'Confirmed' || o.status === 'Preparing').length
    const wedOrders = orders.filter(o => o.deliveryDay === 'Wednesday')
    const sunOrders = orders.filter(o => o.deliveryDay === 'Sunday')

    const handleImageSelect = (e) => {
        const file = e.target.files[0]
        if (!file) return
        setImageFile(file)
        setPreviewImage(URL.createObjectURL(file))
    }

    const handlePublish = async (e) => {
        e.preventDefault()
        if (!form.name || !form.price) return
        if (!imageFile) {
            alert('Please add a product photo first.')
            return
        }
        setPublishing(true)
        try {
            // Upload image to Supabase Storage
            const imageUrl = await uploadProductImage(imageFile, farmerEmail || 'farmer')
            // Write product doc to Firestore
            await addProduct({
                name: form.name,
                price: parseFloat(form.price),
                unit: form.unit || 'kg',
                quantity: form.quantity,
                quality: form.quality,
                category: form.category,
                description: form.description,
                imageUrl,
                farmerName,
                farmerEmail,
                grade: 'Grade A',
            })
            setForm({ name: '', price: '', unit: 'kg', quantity: '', quality: 'Organic', category: 'Vegetables', description: '' })
            setPreviewImage(null)
            setImageFile(null)
            setShowUploader(false)
            alert('✅ Product published! It is now live on the consumer feed.')
        } catch (err) {
            console.error('Publish error:', err)
            alert('⚠️ Failed to publish. Please check your Supabase setup and .env.local keys.')
        } finally {
            setPublishing(false)
        }
    }

    const handleStatusChange = async (orderId, newStatus) => {
        setUpdatingStatus(orderId)
        try {
            await updateOrderStatus(orderId, newStatus)
        } catch (err) {
            console.error('Status update error:', err)
            alert(`Failed to update status. Error: ${err.message || JSON.stringify(err)}`)
        } finally {
            setUpdatingStatus(null)
        }
    }

    // Build demand data from real orders
    const productDemand = listings.map(p => ({
        name: p.name.length > 12 ? p.name.slice(0, 12) + '…' : p.name,
        orders: orders.filter(o => o.itemDetails?.some(i => i.id === p.id)).length,
    })).filter(p => p.orders > 0)

    const zoneDemand = Object.entries(
        orders.reduce((acc, o) => {
            acc[o.neighbourhood || 'Unknown'] = (acc[o.neighbourhood || 'Unknown'] || 0) + 1
            return acc
        }, {})
    ).map(([zone, count]) => ({ zone, orders: count })).sort((a, b) => b.orders - a.orders)

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload?.length) {
            return (
                <div style={{ background: '#122019', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 14px', fontSize: 13 }}>
                    <div style={{ color: '#9db8a8', marginBottom: 4 }}>{label}</div>
                    {payload.map(p => (
                        <div key={p.dataKey} style={{ color: p.color, fontWeight: 700 }}>{p.name}: {p.value}</div>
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
                        <span>🌿</span><span>Krishi Katte</span>
                    </button>
                    <span className={styles.farmerBadge}>🚜 {t.dashboard}</span>
                </div>
                <div className={styles.navRight}>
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
                    <ProfileDropdown
                        name={farmerName}
                        role="farmer"
                        accentColor="#fb923c"
                        extraItems={[
                            { icon: '📦', label: t.orders, onClick: () => setTab('orders') },
                        ]}
                    />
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

                {/* ─── LISTINGS TAB ─── */}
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

                        {showUploader && (
                            <div className={styles.uploader}>
                                <h3 className={styles.uploaderTitle}>📸 {t.addPhoto}</h3>

                                <div className={styles.imageDropArea} onClick={() => fileInputRef.current?.click()} id="btn-image-upload">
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

                                <form className={styles.uploaderForm} onSubmit={handlePublish}>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.productName}</label>
                                            <input className="input-field" placeholder="e.g. Heirloom Tomatoes" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required id="input-product-name" />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.price} / unit</label>
                                            <input className="input-field" type="number" placeholder="80" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required id="input-price" />
                                        </div>
                                    </div>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>Unit</label>
                                            <select className="input-field" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} id="select-unit">
                                                {['kg', 'g', 'dozen', 'piece', 'bunch', 'litre', '250ml', '500ml'].map(u => <option key={u} value={u}>{u}</option>)}
                                            </select>
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.quantity} available</label>
                                            <input className="input-field" placeholder="e.g. 50 kg" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} id="input-quantity" />
                                        </div>
                                    </div>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.qualityTag}</label>
                                            <select className="input-field" value={form.quality} onChange={e => setForm({ ...form, quality: e.target.value })} id="select-quality">
                                                {QUALITY_OPTIONS.map(q => <option key={q} value={q}>{q}</option>)}
                                            </select>
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label className={styles.formLabel}>{t.category}</label>
                                            <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} id="select-category">
                                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.formLabel}>Description (optional)</label>
                                        <input className="input-field" placeholder="Freshly picked this morning..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} id="input-desc" />
                                    </div>
                                    <button type="submit" className="btn btn-orange" style={{ width: '100%' }} disabled={publishing} id="btn-publish">
                                        {publishing ? '⏳ Publishing...' : `🌾 ${t.uploadBtn}`}
                                    </button>
                                </form>
                            </div>
                        )}

                        {listingsLoading ? (
                            <div className={styles.emptyState}><span className={styles.emptyEmoji}>🌱</span><p>Loading...</p></div>
                        ) : listings.length === 0 ? (
                            <div className={styles.emptyState}>
                                <span className={styles.emptyEmoji}>🌱</span>
                                <p>{t.noListings}</p>
                                <button className="btn btn-orange" onClick={() => setShowUploader(true)}>+ Add Your First Produce</button>
                            </div>
                        ) : (
                            <div className={styles.listingsGrid}>
                                {listings.map(listing => (
                                    <div className={styles.listingCard} key={listing.id} id={`listing-${listing.id}`}>
                                        <div className={styles.listingImageWrap}>
                                            <img src={listing.imageUrl} alt={listing.name} className={styles.listingImage} />
                                        </div>
                                        <div className={styles.listingInfo}>
                                            <div className={styles.listingMeta}>
                                                <span className="badge badge-green">{listing.quality}</span>
                                                <span className="badge badge-orange">{listing.category}</span>
                                            </div>
                                            <div className={styles.listingName}>{listing.name}</div>
                                            <div className={styles.listingDetails}>
                                                <span className={styles.listingPrice}>₹{listing.price}/{listing.unit}</span>
                                                {listing.quantity && <span className={styles.listingQty}>{listing.quantity} available</span>}
                                            </div>
                                        </div>
                                        <div className={styles.listingActions}>
                                            <span className={styles.liveIndicator}>🟢 Live on consumer feed</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ─── ORDERS TAB ─── */}
                {tab === 'orders' && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div>
                                <span className="section-label">Consumer Orders</span>
                                <h2 className="section-title" style={{ marginTop: 4 }}>{t.orders}</h2>
                            </div>
                            <span className={styles.ordersBadge}>{orders.length} total</span>
                        </div>

                        {ordersLoading ? (
                            <div className={styles.emptyState}><span className={styles.emptyEmoji}>📦</span><p>Loading orders...</p></div>
                        ) : orders.length === 0 ? (
                            <div className={styles.emptyState}>
                                <span className={styles.emptyEmoji}>📭</span>
                                <p>{t.noOrders}</p>
                                <p style={{ fontSize: 13, color: '#5a7a68' }}>Orders placed by consumers will appear here in real-time.</p>
                            </div>
                        ) : (
                            <div className={styles.ordersGrid}>
                                {/* Wednesday Column */}
                                <div className={styles.orderColumn}>
                                    <div className={styles.orderColumnHeader} style={{ borderColor: 'rgba(74,222,128,0.3)', color: '#4ade80' }}>
                                        📦 {t.wednesday} <span className={styles.orderCount}>{wedOrders.length}</span>
                                    </div>
                                    <div className={styles.orderCards}>
                                        {wedOrders.length === 0 ? (
                                            <div className={styles.columnEmpty}>No orders for this slot yet</div>
                                        ) : wedOrders.map(order => (
                                            <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} updatingStatus={updatingStatus} />
                                        ))}
                                    </div>
                                </div>

                                {/* Sunday Column */}
                                <div className={styles.orderColumn}>
                                    <div className={styles.orderColumnHeader} style={{ borderColor: 'rgba(251,191,36,0.3)', color: '#fbbf24' }}>
                                        🌟 {t.sunday} <span className={styles.orderCount}>{sunOrders.length}</span>
                                    </div>
                                    <div className={styles.orderCards}>
                                        {sunOrders.length === 0 ? (
                                            <div className={styles.columnEmpty}>No orders for this slot yet</div>
                                        ) : sunOrders.map(order => (
                                            <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} updatingStatus={updatingStatus} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ─── INSIGHTS TAB ─── */}
                {tab === 'insights' && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div>
                                <span className="section-label">Analytics</span>
                                <h2 className="section-title" style={{ marginTop: 4 }}>{t.insights}</h2>
                            </div>
                        </div>

                        <div className={styles.insightsGrid}>
                            {/* Product Demand */}
                            <div className={styles.insightCard}>
                                <h3 className={styles.insightTitle}>{t.topProducts} by Orders</h3>
                                {productDemand.length === 0 ? (
                                    <div className={styles.insightEmpty}>📊 Data will appear as orders come in</div>
                                ) : (
                                    <ResponsiveContainer width="100%" height={220}>
                                        <BarChart data={productDemand} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                            <XAxis dataKey="name" tick={{ fill: '#9db8a8', fontSize: 11 }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fill: '#9db8a8', fontSize: 11 }} axisLine={false} tickLine={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Bar dataKey="orders" name="Orders" fill="#4ade80" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>

                            {/* Zone Demand */}
                            <div className={styles.insightCard}>
                                <h3 className={styles.insightTitle}>{t.trendingZones}</h3>
                                {zoneDemand.length === 0 ? (
                                    <div className={styles.insightEmpty}>📍 Zone data will appear as orders come in</div>
                                ) : (
                                    <div className={styles.zonesInsightList}>
                                        {zoneDemand.map((zone, i) => {
                                            const pct = (zone.orders / zoneDemand[0].orders) * 100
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
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}

// ─── Order Card sub-component ─────────────────────────────────────
function OrderCard({ order, onStatusChange, updatingStatus }) {
    const sc = STATUS_COLORS[order.status] || STATUS_COLORS.Confirmed
    const isUpdating = updatingStatus === order.id

    return (
        <div className={styles.orderCard} id={`order-${order.id}`}>
            <div className={styles.orderTop}>
                <span className={styles.orderConsumer}>{order.consumerName}</span>
                <div className={styles.statusDropdownWrap}>
                    <select
                        value={order.status}
                        onChange={e => onStatusChange(order.id, e.target.value)}
                        className={styles.statusDropdown}
                        style={{
                            background: sc.bg,
                            color: sc.color,
                            borderColor: `${sc.color}40`,
                        }}
                        disabled={isUpdating}
                        id={`status-${order.id}`}
                    >
                        {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s} style={{ background: '#122019', color: '#f0faf4' }}>{s}</option>
                        ))}
                    </select>
                    {isUpdating && <span className={styles.statusUpdating}>⏳</span>}
                </div>
            </div>
            <div className={styles.orderZone}>📍 {order.neighbourhood || 'Unknown zone'}</div>
            <ul className={styles.orderItems}>
                {order.items?.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
            <div className={styles.orderBottom}>
                <span className={styles.orderTotal}>₹{order.total}</span>
                <span className={styles.orderCoins}>🪙 +{order.coins} earned</span>
            </div>
        </div>
    )
}
