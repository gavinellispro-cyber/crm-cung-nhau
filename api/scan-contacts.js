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
    console.log('[scan-contacts] start, SUPABASE_URL:', process.env.SUPABASE_URL ? 'ok' : 'MISSING');

    // Tous les emails reçus sans partenaire_id
    const { data: emails, error: eErr } = await supabase
      .from('emails')
      .select('id, de, sujet, date_reception')
      .eq('type', 'recu')
      .is('partenaire_id', null)
      .order('date_reception', { ascending: false });

    console.log('[scan-contacts] emails found:', (emails || []).length, 'error:', eErr?.message);
    if (eErr) return res.status(500).json({ error: eErr.message });

    // Contacts déjà détectés (tous, même ignorés) pour éviter doublons
    const { data: existing, error: cdErr } = await supabase
      .from('contacts_detectes')
      .select('email');
    console.log('[scan-contacts] existing contacts_detectes:', (existing || []).length, 'error:', cdErr?.message);
    const existingEmails = new Set((existing || []).map(c => c.email.toLowerCase()));

    // Partenaires existants
    const { data: partenaires } = await supabase
      .from('partenaires')
      .select('contact_email');
    const partEmails = new Set((partenaires || [])
      .filter(p => p.contact_email)
      .map(p => p.contact_email.toLowerCase()));

    let inserted = 0;
    let skipped = 0;
    const seen = new Set();

    for (const email of (emails || [])) {
      const rawEmail = extractEmail(email.de);
      if (!rawEmail) { skipped++; continue; }
      if (shouldIgnore(rawEmail)) { skipped++; continue; }
      if (partEmails.has(rawEmail)) { skipped++; continue; }
      if (existingEmails.has(rawEmail)) { skipped++; continue; }
      if (seen.has(rawEmail)) { skipped++; continue; }
      seen.add(rawEmail);

      const nom = extractName(email.de, rawEmail);
      console.log('[scan-contacts] inserting:', rawEmail, nom);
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
      } else {
        console.log('[scan-contacts] insert error:', error.message, 'for', rawEmail);
      }
    }

    console.log('[scan-contacts] done — inserted:', inserted, 'skipped:', skipped);
    return res.status(200).json({ scanned: (emails || []).length, inserted, skipped });
  } catch (err) {
    console.error('[scan-contacts] catch error:', err);
    return res.status(500).json({ error: err.message });
  }
};
