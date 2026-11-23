-- 旧 AttractionSection(観光スポットの自由見出しの節、1,018行)を表ごと消す。
--
-- 2026-11 に詳細ページが AttractionStory を読むように切り替わってから、
-- この表はどこからも読まれていない(components/sightseeing/sections.ts も未使用)。
-- それでも「次回開催は2025年11月以降予定」のような過ぎた記述が残っていた。
-- 中身は 2026-11-23 の backup-db(just-rondon-20261123-*.json.gz)に残っている。
--
-- 1表だけのロックなので、lock_timeout を付けて1回で当てる(prod-migration-locking)。
SET lock_timeout = '5s';

DROP TABLE "AttractionSection";
