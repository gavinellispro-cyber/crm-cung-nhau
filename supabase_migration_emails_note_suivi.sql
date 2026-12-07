-- Ajouter note et en_suivi à la table emails
-- Exécuter dans Supabase > SQL Editor

-- Note libre sur un email (visible dans le modal détail)
ALTER TABLE emails ADD COLUMN IF NOT EXISTS note TEXT DEFAULT NULL;

-- Drapeau "garder visible" même si l'email est marqué lu
ALTER TABLE emails ADD COLUMN IF NOT EXISTS en_suivi BOOLEAN DEFAULT FALSE;
