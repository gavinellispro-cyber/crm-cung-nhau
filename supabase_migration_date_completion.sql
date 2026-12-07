-- Ajouter date_completion et created_at à la table taches
-- Exécuter dans Supabase > SQL Editor

-- 1. Colonne date de complétion (remplie quand statut passe à Termine)
ALTER TABLE taches ADD COLUMN IF NOT EXISTS date_completion TIMESTAMPTZ DEFAULT NULL;

-- 2. Colonne date de création (pour suivre les nouvelles tâches cette semaine)
ALTER TABLE taches ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Mettre une date de création approximative pour les tâches existantes (si null)
UPDATE taches SET created_at = NOW() WHERE created_at IS NULL;
