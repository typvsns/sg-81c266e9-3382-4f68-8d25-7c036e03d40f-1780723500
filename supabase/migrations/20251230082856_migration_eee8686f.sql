-- Create RLS policies for the 'general' storage bucket

-- Policy 1: Allow authenticated users to INSERT (upload) files
CREATE POLICY "Users can upload files to general bucket"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'general');

-- Policy 2: Allow authenticated users to SELECT (read) their own files
CREATE POLICY "Users can read files from general bucket"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'general');

-- Policy 3: Allow public SELECT (read) access to files in general bucket
CREATE POLICY "Public can read files from general bucket"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'general');

-- Policy 4: Allow authenticated users to UPDATE their own files
CREATE POLICY "Users can update their files in general bucket"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'general' AND auth.uid()::text = owner::text)
WITH CHECK (bucket_id = 'general');

-- Policy 5: Allow authenticated users to DELETE their own files
CREATE POLICY "Users can delete their files in general bucket"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'general' AND auth.uid()::text = owner::text);