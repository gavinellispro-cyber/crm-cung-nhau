-- Table pour stocker les nouveaux contacts détectés automatiquement lors du sync Gmail
-- À exécuter dans Supabase > SQL Editor

CREATE TABLE IF NOT EXISTS contacts_detectes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  nom TEXT,
  sujet TEXT,
  source TEXT DEFAULT 'email', -- 'email' ou 'action'
  email_id UUID REFERENCES emails(id) ON DELETE SET NULL,
  date_detection TIMESTAMPTZ DEFAULT NOW(),
  ignored BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour éviter les doublons par email
CREATE UNIQUE INDEX IF NOT EXISTS contacts_detectes_email_unique ON contacts_detectes(email) WHERE ignored = FALSE;

-- RLS : accès via anon key (même politique que le reste du CRM)
ALTER TABLE contacts_detectes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_all" ON contacts_detectes FOR ALL USING (true) WITH CHECK (true);
