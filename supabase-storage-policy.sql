-- ============================================
-- FarmFresh – Supabase Storage Policies
-- Run this in your Supabase SQL Editor
-- ============================================

-- Allow anyone to upload files to product-images bucket
CREATE POLICY "Allow public uploads"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'product-images');

-- Allow anyone to read/view files from product-images bucket  
CREATE POLICY "Allow public reads"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'product-images');

-- Allow anyone to update files in product-images bucket
CREATE POLICY "Allow public updates"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (bucket_id = 'product-images');
