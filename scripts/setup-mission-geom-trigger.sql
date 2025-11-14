-- Create trigger function to populate geom from latitude/longitude
CREATE OR REPLACE FUNCTION populate_mission_geom()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    -- Create POINT geometry in WGS84 (EPSG:4326)
    -- Note: PostGIS uses (longitude, latitude) order
    NEW.geom := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS trg_populate_mission_geom ON "Mission";

-- Create trigger on INSERT
CREATE TRIGGER trg_populate_mission_geom
BEFORE INSERT OR UPDATE ON "Mission"
FOR EACH ROW
EXECUTE FUNCTION populate_mission_geom();

-- Populate geom for existing missions
UPDATE "Mission" 
SET geom = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
WHERE latitude IS NOT NULL AND longitude IS NOT NULL AND geom IS NULL;

-- Verify
SELECT COUNT(*) as missions_with_geom
FROM "Mission"
WHERE geom IS NOT NULL;
