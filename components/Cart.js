'use client'
import { useState } from 'react'
import styles from './Cart.module.css'
import { addOrder } from '../lib/db'

export default function Cart({ cart, setCart, onClose, coins, setCoins, ownedPerks = [], setOwnedPerks, selectedSlot, selectedHood, onSelectSlot, consumerName, consumerEmail }) {
    const [selectedPerkIndex, setSelectedPerkIndex] = useState(-1)
    const [coinDiscount, setCoinDiscount] = useState(false)
    const [placing, setPlacing] = useState(false)
    const MAX_COIN_DISCOUNT = Math.min(Math.floor(coins / 10) * 10, 100)
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
    const activePerk = selectedPerkIndex >= 0 ? ownedPerks[selectedPerkIndex] : null

    let baseDiscount = coinDiscount ? MAX_COIN_DISCOUNT : 0
    let perkDiscount = 0
    let deliveryFee = cart.length > 0 ? 40 : 0

    if (activePerk?.id === 'p1') {
        perkDiscount = Math.floor(subtotal * 0.1) // 10% off
    }
    if (activePerk?.id === 'p2') {
        deliveryFee = 0 // Free delivery
    }

    const totalDiscount = baseDiscount + perkDiscount
    const total = Math.max(subtotal - totalDiscount, 0) + deliveryFee
    const earnedCoins = Math.floor(total * 0.05)

    const updateQty = (id, delta) => {
        setCart(prev => {
            const updated = prev.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i)
            return updated.filter(i => i.qty > 0)
        })
    }

    const placeOrder = async () => {
        if (!selectedSlot) {
            onSelectSlot()
            return
        }
        setPlacing(true)
        try {
            const finalItems = cart.map(i => `${i.name} x${i.qty}`)
            const finalItemDetails = cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty }))

            if (activePerk?.id === 'p3') {
                finalItems.push("(Bonus) Hamper Upgrade")
                finalItemDetails.push({ id: 'p3', name: 'Bonus: Hamper Upgrade', price: 0, qty: 1 })
            }
            if (activePerk?.id === 'p4') {
                finalItems.push("(Bonus) Farmer's Special Box")
                finalItemDetails.push({ id: 'p4', name: "Bonus: Farmer's Special Box", price: 0, qty: 1 })
            }

            await addOrder({
                items: finalItems,
                itemDetails: finalItemDetails,
                total,
                consumerName: consumerName || 'Guest',
                consumerId: consumerEmail || 'guest',
                deliverySlot: selectedSlot,
                deliveryDay: selectedSlot.includes('Wednesday') ? 'Wednesday' : 'Sunday',
                neighbourhood: selectedHood,
                coins: earnedCoins,
                coinDiscountUsed: baseDiscount,
                perkUsed: activePerk?.name || null
            })

            // Remove used perk
            if (activePerk && setOwnedPerks) {
                const nextPerks = [...ownedPerks]
                nextPerks.splice(selectedPerkIndex, 1)
                setOwnedPerks(nextPerks)
            }

            // Update coins
            if (coinDiscount) {
                setCoins(coins - MAX_COIN_DISCOUNT + earnedCoins)
            } else {
                setCoins(coins + earnedCoins)
            }

            setCart([])
            onClose()
            alert(`✅ Order placed! Delivery on ${selectedSlot}.\n🪙 You earned ${earnedCoins} coins!`)
        } catch (err) {
            console.error('Order error:', err)
            alert('⚠️ Failed to place order. Please check your Supabase setup.')
        } finally {
            setPlacing(false)
        }
    }

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.drawer} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2 className={styles.title}>🛒 Your Cart</h2>
                    <button className={styles.closeBtn} onClick={onClose} id="btn-cart-close">✕</button>
                </div>

                {cart.length === 0 ? (
                    <div className={styles.emptyCart}>
                        <div className={styles.emptyEmoji}>🌿</div>
                        <p>Your cart is empty</p>
                        <p className={styles.emptyHint}>Add fresh produce from the feed!</p>
                    </div>
                ) : (
                    <div className={styles.content}>
                        <div className={styles.items}>
                            {cart.map(item => (
                                <div className={styles.cartItem} key={item.id}>
                                    <img src={item.image} alt={item.name} className={styles.itemImage} />
                                    <div className={styles.itemInfo}>
                                        <div className={styles.itemName}>{item.name}</div>
                                        <div className={styles.itemPrice}>₹{item.price}/{item.unit || 'kg'}</div>
                                    </div>
                                    <div className={styles.qtyControl}>
                                        <button className={styles.qtyBtn} onClick={() => updateQty(item.id, -1)} id={`qty-minus-${item.id}`}>−</button>
                                        <span className={styles.qty}>{item.qty}</span>
                                        <button className={styles.qtyBtn} onClick={() => updateQty(item.id, 1)} id={`qty-plus-${item.id}`}>+</button>
                                    </div>
                                    <div className={styles.itemTotal}>₹{item.price * item.qty}</div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.slotSection}>
                            <div className={styles.slotLabel}>📅 Delivery Slot</div>
                            {selectedSlot ? (
                                <div className={styles.slotSelected}>
                                    <span>{selectedSlot}</span>
                                    <button className={styles.changeSlot} onClick={onSelectSlot}>Change</button>
                                </div>
                            ) : (
                                <button className="btn btn-outline" style={{ width: '100%' }} onClick={onSelectSlot} id="btn-select-slot-cart">
                                    Select Delivery Day
                                </button>
                            )}
                        </div>

                        {ownedPerks && ownedPerks.length > 0 && (
                            <div className={styles.slotSection} style={{ marginTop: 12 }}>
                                <div className={styles.slotLabel}>🎁 Your Rewards</div>
                                <select
                                    className="input-field"
                                    style={{ width: '100%', marginTop: 8, borderColor: 'rgba(168,85,247,0.3)' }}
                                    value={selectedPerkIndex}
                                    onChange={e => setSelectedPerkIndex(Number(e.target.value))}
                                >
                                    <option value={-1}>Don't apply any reward</option>
                                    {ownedPerks.map((p, i) => (
                                        <option key={i} value={i}>{p.emoji} {p.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {coins >= 10 && (
                            <div className={styles.coinSection}>
                                <div className={styles.coinLabel}>
                                    <span>🪙 Use coins for discount</span>
                                    <span className={styles.coinAvail}>{coins} coins available</span>
                                </div>
                                <div className={styles.coinToggle}>
                                    <span className={styles.coinSaving}>Save ₹{MAX_COIN_DISCOUNT} (use {MAX_COIN_DISCOUNT} coins)</span>
                                    <button
                                        className={`${styles.toggle} ${coinDiscount ? styles.toggleOn : ''}`}
                                        onClick={() => setCoinDiscount(v => !v)}
                                        id="btn-toggle-coins"
                                    >
                                        <span className={styles.toggleKnob} />
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className={styles.summary}>
                            <div className={styles.summaryLine}>
                                <span>Subtotal</span>
                                <span>₹{subtotal}</span>
                            </div>
                            <div className={styles.summaryLine}>
                                <span>Delivery Fee</span>
                                <span>{deliveryFee === 0 ? <><span style={{ textDecoration: 'line-through', color: '#5a7a68', marginRight: 6 }}>₹40</span><span style={{ color: '#4ade80' }}>Free</span></> : '₹40'}</span>
                            </div>
                            {perkDiscount > 0 && (
                                <div className={styles.summaryLine} style={{ color: '#4ade80' }}>
                                    <span>🎁 10% Off Reward</span>
                                    <span>−₹{perkDiscount}</span>
                                </div>
                            )}
                            {coinDiscount && (
                                <div className={styles.summaryLine} style={{ color: '#4ade80' }}>
                                    <span>🪙 Coin Discount</span>
                                    <span>−₹{baseDiscount}</span>
                                </div>
                            )}
                            <div className={`${styles.summaryLine} ${styles.summaryTotal}`}>
                                <span>Total</span>
                                <span>₹{total}</span>
                            </div>
                        </div>

                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '14px', fontSize: '16px' }}
                            onClick={placeOrder}
                            disabled={placing}
                            id="btn-place-order"
                        >
                            {placing ? '⏳ Placing...' : `Place Order →`}
                        </button>
                        <p className={styles.orderNote}>
                            🌾 You'll earn ~{earnedCoins} coins for this order
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
