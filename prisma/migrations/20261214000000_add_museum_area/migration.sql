-- 美術館の行しか無い館を、エリアガイドに出すための街区(Attraction.area と同じ値)。
--
-- 観光側に対になる行がある館には入れない(その館の街区は Attraction.area が持つ)。
-- 値の付与は scripts/assign-museum-areas.ts。
--
-- 1表だけのロックなので、lock_timeout を付けて1回で当てる(prod-migration-locking)。
SET lock_timeout = '5s';

ALTER TABLE "Museum" ADD COLUMN "area" TEXT;

CREATE INDEX "Museum_area_idx" ON "Museum"("area");
