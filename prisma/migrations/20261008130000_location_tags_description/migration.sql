-- Expand location tags for booking dropdowns (Tourist, Pilgrimage, Hill Station)
ALTER TYPE "LocationType" ADD VALUE IF NOT EXISTS 'TOURIST';
ALTER TYPE "LocationType" ADD VALUE IF NOT EXISTS 'PILGRIMAGE';
ALTER TYPE "LocationType" ADD VALUE IF NOT EXISTS 'HILL_STATION';

-- Optional subtitle shown under the location name in autocomplete
ALTER TABLE "Location" ADD COLUMN IF NOT EXISTS "description" TEXT;
