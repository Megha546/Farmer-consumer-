import { supabase } from './supabase'

/**
 * Update authenticated user's coin balance in Supabase metadata
 */
export async function updateUserCoins(coins) {
    const { error } = await supabase.auth.updateUser({
        data: { coins }
    })
    if (error) throw error
}

// ─── Products ─────────────────────────────────────────────────

/**
 * Upload an image file to Supabase Storage and return its public URL.
 */
export async function uploadProductImage(file, farmerEmail) {
    const ext = file.name.split('.').pop()
    const filePath = `${farmerEmail}/${Date.now()}.${ext}`
    const { error } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, { upsert: true })
    if (error) throw error

    const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath)
    return data.publicUrl
}

/**
 * Add a new product listing to Supabase.
 */
export async function addProduct(productData) {
    const { data, error } = await supabase
        .from('products')
        .insert([{
            name: productData.name,
            price: productData.price,
            unit: productData.unit,
            quantity: productData.quantity,
            quality: productData.quality,
            category: productData.category,
            description: productData.description,
            image_url: productData.imageUrl,
            farmer_name: productData.farmerName,
            farmer_email: productData.farmerEmail,
            grade: productData.grade || 'Grade A',
        }])
        .select()
    if (error) throw error
    return data
}

/**
 * Subscribe to all products in real-time (for consumer feed).
 * Returns an unsubscribe function.
 */
export function subscribeToProducts(callback) {
    // Initial fetch
    const fetchProducts = async () => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false })
        if (!error && data) {
            callback(data.map(normalizeProduct))
        }
    }
    fetchProducts()

    // Real-time subscription
    const channel = supabase
        .channel('products-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
            fetchProducts() // re-fetch on any change
        })
        .subscribe()

    return () => supabase.removeChannel(channel)
}

// ─── Orders ───────────────────────────────────────────────────

/**
 * Place a new order (called from consumer cart checkout).
 */
export async function addOrder(orderData) {
    const { data, error } = await supabase
        .from('orders')
        .insert([{
            items: orderData.items,
            item_details: orderData.itemDetails,
            total: orderData.total,
            consumer_name: orderData.consumerName,
            consumer_id: orderData.consumerId,
            delivery_slot: orderData.deliverySlot,
            delivery_day: orderData.deliveryDay,
            neighbourhood: orderData.neighbourhood,
            coins: orderData.coins,
            coin_discount_used: orderData.coinDiscountUsed || 0,
            status: 'Confirmed',
        }])
        .select()
    if (error) throw error
    return data
}

/**
 * Subscribe to all orders in real-time (for farmer dashboard).
 * Returns an unsubscribe function.
 */
export function subscribeToAllOrders(callback) {
    const fetchOrders = async () => {
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false })
        if (!error && data) {
            callback(data.map(normalizeOrder))
        }
    }
    fetchOrders()

    const channel = supabase
        .channel('orders-all-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
            fetchOrders()
        })
        .subscribe()

    return () => supabase.removeChannel(channel)
}

/**
 * Subscribe to orders for a specific consumer (for My Orders view).
 * Returns an unsubscribe function.
 */
export function subscribeToConsumerOrders(consumerId, callback) {
    const fetchOrders = async () => {
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('consumer_id', consumerId)
            .order('created_at', { ascending: false })
        if (!error && data) {
            callback(data.map(normalizeOrder))
        }
    }
    fetchOrders()

    const channel = supabase
        .channel(`orders-consumer-${consumerId}`)
        .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'orders',
            filter: `consumer_id=eq.${consumerId}`,
        }, () => {
            fetchOrders()
        })
        .subscribe()

    return () => supabase.removeChannel(channel)
}

/**
 * Update the status of an order (called from farmer dashboard).
 */
export async function updateOrderStatus(orderId, status) {
    const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
    if (error) {
        console.error('Supabase UPDATE error details:', error)
        throw error
    }
}

// ─── Normalizers (snake_case → camelCase) ─────────────────────

function normalizeProduct(row) {
    return {
        id: row.id,
        name: row.name,
        price: row.price,
        unit: row.unit,
        quantity: row.quantity,
        quality: row.quality,
        category: row.category,
        description: row.description,
        imageUrl: row.image_url,
        farmerName: row.farmer_name,
        farmerEmail: row.farmer_email,
        grade: row.grade,
        createdAt: row.created_at,
    }
}

function normalizeOrder(row) {
    return {
        id: row.id,
        items: row.items,
        itemDetails: row.item_details,
        total: row.total,
        consumerName: row.consumer_name,
        consumerId: row.consumer_id,
        deliverySlot: row.delivery_slot,
        deliveryDay: row.delivery_day,
        neighbourhood: row.neighbourhood,
        coins: row.coins,
        coinDiscountUsed: row.coin_discount_used,
        status: row.status,
        createdAt: row.created_at,
    }
}
