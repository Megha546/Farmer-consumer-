import {
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    doc,
    updateDoc,
    serverTimestamp,
    where,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from './firebase'

// ─── Products ─────────────────────────────────────────────────

/**
 * Upload an image file to Firebase Storage and return its download URL.
 */
export async function uploadProductImage(file, farmerEmail) {
    const ext = file.name.split('.').pop()
    const path = `products/${farmerEmail}/${Date.now()}.${ext}`
    const storageRef = ref(storage, path)
    await uploadBytes(storageRef, file)
    return getDownloadURL(storageRef)
}

/**
 * Add a new product listing to Firestore.
 */
export async function addProduct(productData) {
    return addDoc(collection(db, 'products'), {
        ...productData,
        createdAt: serverTimestamp(),
    })
}

/**
 * Subscribe to all products in real-time (for consumer feed).
 * Returns an unsubscribe function.
 */
export function subscribeToProducts(callback) {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'))
    return onSnapshot(q, (snapshot) => {
        const products = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        callback(products)
    })
}

// ─── Orders ───────────────────────────────────────────────────

/**
 * Place a new order (called from consumer cart checkout).
 */
export async function addOrder(orderData) {
    return addDoc(collection(db, 'orders'), {
        ...orderData,
        status: 'Confirmed',
        createdAt: serverTimestamp(),
    })
}

/**
 * Subscribe to all orders in real-time (for farmer dashboard).
 * Returns an unsubscribe function.
 */
export function subscribeToAllOrders(callback) {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
    return onSnapshot(q, (snapshot) => {
        const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        callback(orders)
    })
}

/**
 * Subscribe to orders for a specific consumer (for My Orders view).
 * Returns an unsubscribe function.
 */
export function subscribeToConsumerOrders(consumerId, callback) {
    const q = query(
        collection(db, 'orders'),
        where('consumerId', '==', consumerId),
        orderBy('createdAt', 'desc')
    )
    return onSnapshot(q, (snapshot) => {
        const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        callback(orders)
    })
}

/**
 * Update the status of an order (called from farmer dashboard).
 */
export async function updateOrderStatus(orderId, status) {
    const orderRef = doc(db, 'orders', orderId)
    return updateDoc(orderRef, { status })
}
