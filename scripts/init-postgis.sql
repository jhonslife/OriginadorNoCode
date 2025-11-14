-- Initialize PostGIS extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Verify PostGIS installation
SELECT postgis_version();
SELECT postgis_lib_version();

-- Log initialization
DO $$
BEGIN
  RAISE NOTICE 'PostGIS extensions initialized successfully';
END $$;
