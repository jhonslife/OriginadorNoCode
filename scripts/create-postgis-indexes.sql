-- Create GiST index for spatial queries
-- This enables fast ST_DWithin queries for proximity search
CREATE INDEX IF NOT EXISTS idx_mission_geom_gist 
ON "Mission" USING GIST (geom);

-- Create composite index for status + geometry
-- Useful for filtering OPEN missions by location
CREATE INDEX IF NOT EXISTS idx_mission_status_geom 
ON "Mission" (status) 
INCLUDE (geom)
WHERE status = 'OPEN';

-- Create partial index for active missions (not DRAFT)
CREATE INDEX IF NOT EXISTS idx_mission_active_geom 
ON "Mission" USING GIST (geom)
WHERE status != 'DRAFT' AND status != 'CANCELLED';

-- Create index for geohash queries (future heatmap)
-- Using expression-based index on ST_GeoHash
CREATE INDEX IF NOT EXISTS idx_mission_geohash 
ON "Mission" (ST_GeoHash(geom, 6))
WHERE status = 'OPEN';

-- Create BRIN index for temporal queries (if querying by time + location)
CREATE INDEX IF NOT EXISTS idx_mission_created_geom_brin 
ON "Mission" USING BRIN (createdAt, geom);

-- Verify indices
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename = 'Mission'
AND indexname LIKE 'idx_mission%'
ORDER BY indexname;
