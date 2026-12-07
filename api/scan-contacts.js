const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const IGNORED_SENDERS = [
  'mailer-daemon', 'noreply', 'no-reply', 'donotreply', 'do-not-reply',
  'notifications@', 'support@greensm', 'payments-noreply', 'postmaster@',
  'drive-shares-dm-noreply', 'auto-confirm', 'auto-reply',
  'einvoice', 'kiemtrahoadon', 'meinvoice', 'easyinvoice',
  'crafthouse', 'mmvietnam', 'giavinhdanang',
  'admin@rugbycungnhau.com',
];

function shouldIgnore(email) {
  const e = (email || '').toLowerCase();
  return !e || IGNORED_SENDERS.some(s => e.includes(s));
}

function extractEmail(fromStr) {
  if (!fromStr) return null;
  const m = fromStr.match(/<([^>]+)>/);
  if (m) return m[1].toLowerCase().trim();
  return fromStr.toLowerCase().trim();
}

function extractName(fromStr, fallback) {
  if (!fromStr) return fallback;
  const m = fromStr.match(/^"?([^"<]+)"?\s*</);
  if (m) return m[1].trim();
  return fallback;
}

module.exports = async function handler(req, res) {
  try {
    // Tous les emails reçus sans partenaire_id
    const { data: emails, error: eErr } = await supabase
      .from('emails')
      .select('id, de, sujet, date_reception')
      .eq('type', 'recu')
      .is('partenaire_id', null)
      .order('date_reception', { ascending: false });

    if (eErr) return res.status(500).json({ error: eErr.message });

    // Contacts déjà détectés (tous, même ignorés) pour éviter doublons
    const { data: existing } = await supabase
      .from('contacts_detectes')
      .select('email');
    const existingEmails = new Set((existing || []).map(c => c.email.toLowerCase()));

    // Partenaires existants
    const { data: partenaires } = await supabase
      .from('partenaires')
      .select('contact_email');
    const partEmails = new Set((partenaires || [])
      .filter(p => p.contact_email)
      .map(p => p.contact_email.toLowerCase()));

    let inserted = 0;
    const seen = new Set();

    for (const email of (emails || [])) {
      const rawEmail = extractEmail(email.de);
      if (!rawEmail) continue;
      if (shouldIgnore(rawEmail)) continue;
      if (partEmails.has(rawEmail)) continue;       // déjà partenaire
      if (existingEmails.has(rawEmail)) continue;   // déjà détecté
      if (seen.has(rawEmail)) continue;             // doublon dans ce scan
      seen.add(rawEmail);

      const nom = extractName(email.de, rawEmail);
      const { error } = await supabase.from('contacts_detectes').insert({
        email: rawEmail,
        nom: nom,
        sujet: (email.sujet || '').substring(0, 200),
        source: 'email',
        email_id: email.id,
        date_detection: email.date_reception || new Date().toISOString(),
        ignored: false,
      });

      if (!error) {
        inserted++;
        existingEmails.add(rawEmail);
      }
    }

    return res.status(200).json({ scanned: (emails || []).length, inserted });
  } catch (err) {
    console.error('Scan error:', err);
    return res.status(500).json({ error: err.message });
  }
};
