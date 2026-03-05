-- ============================================
-- FarmFresh Marketplace – Supabase Setup SQL
-- Run this in your Supabase SQL Editor
-- ============================================

-- 1. Products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  unit TEXT DEFAULT 'kg',
  quantity TEXT,
  quality TEXT DEFAULT 'Organic',
  category TEXT DEFAULT 'Vegetables',
  description TEXT,
  image_url TEXT,
  farmer_name TEXT,
  farmer_email TEXT,
  grade TEXT DEFAULT 'Grade A',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Orders table
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  items JSONB,
  item_details JSONB,
  total NUMERIC DEFAULT 0,
  consumer_name TEXT,
  consumer_id TEXT,
  delivery_slot TEXT,
  delivery_day TEXT,
  neighbourhood TEXT,
  coins INTEGER DEFAULT 0,
  coin_discount_used INTEGER DEFAULT 0,
  status TEXT DEFAULT 'Confirmed',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Enable Row Level Security (permissive for now)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (tighten in production)
CREATE POLICY "Allow all on products" ON products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on orders" ON orders FOR ALL USING (true) WITH CHECK (true);

-- 4. Enable Realtime for both tables
ALTER PUBLICATION supabase_realtime ADD TABLE products;
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
