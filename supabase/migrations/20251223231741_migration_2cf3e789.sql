-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own projects" ON video_projects;
DROP POLICY IF EXISTS "Users can insert their own projects" ON video_projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON video_projects;
DROP POLICY IF EXISTS "Users can delete their own projects" ON video_projects;

-- Create new policies that allow both authenticated and anonymous users
CREATE POLICY "Anyone can view their own projects" ON video_projects
  FOR SELECT USING (
    auth.uid() = user_id OR user_id IS NULL
  );

CREATE POLICY "Anyone can insert projects" ON video_projects
  FOR INSERT WITH CHECK (
    auth.uid() = user_id OR user_id IS NULL
  );

CREATE POLICY "Anyone can update their own projects" ON video_projects
  FOR UPDATE USING (
    auth.uid() = user_id OR user_id IS NULL
  );

CREATE POLICY "Anyone can delete their own projects" ON video_projects
  FOR DELETE USING (
    auth.uid() = user_id OR user_id IS NULL
  );