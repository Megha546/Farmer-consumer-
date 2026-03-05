'use client'
import { useState } from 'react'
import styles from './Cart.module.css'

export default function Cart({ cart, setCart, onClose, coins, setCoins, selectedSlot, onSelectSlot }) {
    const [coinDiscount, setCoinDiscount] = useState(false)
    const MAX_COIN_DISCOUNT = Math.min(Math.floor(coins / 10) * 10, 100)
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
    const discount = coinDiscount ? MAX_COIN_DISCOUNT : 0
    const total = Math.max(subtotal - discount, 0)

    const updateQty = (id, delta) => {
        setCart(prev => {
            const updated = prev.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i)
            return updated.filter(i => i.qty > 0)
        })
    }

    const placeOrder = () => {
        if (coinDiscount) {
            const newCoins = coins - MAX_COIN_DISCOUNT
            setCoins(newCoins)
            localStorage.setItem('userCoins', newCoins)
        }
        // Clear cart and close
        setCart([])
        onClose()
        alert(`✅ Order placed! Your delivery is confirmed for ${selectedSlot || 'Wednesday/Sunday'}. Coins earned: ${Math.floor(total * 0.05)} 🪙`)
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
                        {/* Items */}
                        <div className={styles.items}>
                            {cart.map(item => (
                                <div className={styles.cartItem} key={item.id}>
                                    <img src={item.image} alt={item.name} className={styles.itemImage} />
                                    <div className={styles.itemInfo}>
                                        <div className={styles.itemName}>{item.name}</div>
                                        <div className={styles.itemPrice}>₹{item.price}/{item.unit}</div>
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

                        {/* Delivery Slot */}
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

                        {/* Coin Discount */}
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

                        {/* Summary */}
                        <div className={styles.summary}>
                            <div className={styles.summaryLine}>
                                <span>Subtotal</span>
                                <span>₹{subtotal}</span>
                            </div>
                            {coinDiscount && (
                                <div className={styles.summaryLine} style={{ color: '#4ade80' }}>
                                    <span>🪙 Coin Discount</span>
                                    <span>−₹{discount}</span>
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
                            id="btn-place-order"
                        >
                            Place Order →
                        </button>
                        <p className={styles.orderNote}>
                            🌾 You'll earn ~{Math.floor(total * 0.05)} coins for this order
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
