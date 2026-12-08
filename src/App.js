import React, { useState, useEffect } from "react";

const SUPABASE_URL = "https://sxgxuvrqteewihtqdaga.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4Z3h1dnJxdGVld2lodHFkYWdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2NDIzMDMsImV4cCI6MjA5NzIxODMwM30.7g9VtwMLRoAczu0NZbgAylHR67dVgA06nhqEDZ4cKDM";

async function sbFetch(table, options) {
  var opts = options || {};
  var url = SUPABASE_URL + "/rest/v1/" + table;
  var params = [];
  if (opts.select) params.push("select=" + opts.select);
  if (opts.filter) params.push(opts.filter);
  if (opts.order) params.push("order=" + opts.order);
  if (opts.limit) params.push("limit=" + opts.limit);
  if (params.length) url += "?" + params.join("&");
  var res = await fetch(url, { headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY, "Content-Type": "application/json" } });
  if (!res.ok) throw new Error("Supabase error " + res.status);
  return res.json();
}

async function sbInsert(table, data) {
  var res = await fetch(SUPABASE_URL + "/rest/v1/" + table, {
    method: "POST",
    headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY, "Content-Type": "application/json", "Prefer": "return=representation" },
    body: JSON.stringify(data),
  });
  if (!res.ok) { var err = await res.text(); throw new Error(err); }
  return res.json();
}

async function sbInsertMany(table, rows) {
  if (!rows.length) return [];
  var res = await fetch(SUPABASE_URL + "/rest/v1/" + table, {
    method: "POST",
    headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY, "Content-Type": "application/json", "Prefer": "return=representation" },
    body: JSON.stringify(rows),
  });
  if (!res.ok) { var err = await res.text(); throw new Error(err); }
  return res.json();
}

async function sbUpdate(table, id, data) {
  var res = await fetch(SUPABASE_URL + "/rest/v1/" + table + "?id=eq." + id, {
    method: "PATCH",
    headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY, "Content-Type": "application/json", "Prefer": "return=representation" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Update error " + res.status);
  return res.json();
}

const vnd = function(n) { return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(n || 0); };

const TYPE_COLOR = { ONG: "#1D9E75", Shelter: "#9B1C1C", Ecole: "#BA7517", Sponsor: "#C8102E" };
const TYPE_ICON = { ONG: "🤝", Shelter: "🏠", Ecole: "🏫", Sponsor: "💼" };
const STATUT_COLOR = {
  Actif: "#1D9E75", "A relancer": "#BA7517", Inactif: "#888780", Prospect: "#378ADD",
  Planifie: "#C8102E", "En cours": "#9B1C1C", Termine: "#1D9E75", Annule: "#A32D2D",
  "A faire": "#888780", Urgente: "#A32D2D", Haute: "#BA7517", Moyenne: "#C8102E",
  Basse: "#888780", Occasionnel: "#BA7517", "En pause": "#888780",
};

function Badge(props) {
  var color = STATUT_COLOR[props.s] || "#888";
  return <span style={{ background: color + "22", color: color, padding: "2px 8px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{props.s}</span>;
}

function TypeBadge(props) {
  var color = TYPE_COLOR[props.t] || "#888";
  return <span style={{ background: color + "22", color: color, padding: "2px 8px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{TYPE_ICON[props.t]} {props.t}</span>;
}

function KpiCard(props) {
  return (
    <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: 1 }}>{props.label}</span>
      <span style={{ fontSize: 22, fontWeight: 700, color: props.color || "#C8102E", lineHeight: 1.2 }}>{props.value}</span>
      {props.sub && <span style={{ fontSize: 12, color: "#aaa" }}>{props.sub}</span>}
    </div>
  );
}

function SectionTitle(props) {
  return <h3 style={{ fontSize: 12, fontWeight: 600, color: "#999", textTransform: "uppercase", letterSpacing: 1.2, margin: "8px 0 0" }}>{props.children}</h3>;
}

function Spinner() { return <div style={{ textAlign: "center", padding: 40, color: "#aaa" }}>Chargement...</div>; }
function Empty(props) { return <div style={{ textAlign: "center", padding: 40, color: "#aaa", fontSize: 14 }}>{props.msg}</div>; }

function TableUI(props) {
  return (
    <div style={{ overflowX: "auto", borderRadius: 10, border: "1px solid #e0e0e0", background: "#fff" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead><tr style={{ background: "#f4f4f4" }}>
          {props.headers.map(function(h) { return <th key={h} style={{ padding: "10px 12px", fontSize: 12, fontWeight: 500, color: "#888", textAlign: "left", borderBottom: "1px solid #e0e0e0" }}>{h}</th>; })}
        </tr></thead>
        <tbody>{props.children}</tbody>
      </table>
    </div>
  );
}

function Modal(props) {
  if (!props.open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: "100%", maxWidth: 540, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 12px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{props.title}</h2>
          <button onClick={props.onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#aaa" }}>×</button>
        </div>
        {props.children}
      </div>
    </div>
  );
}

function Field(props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 14 }}>
      <label style={{ fontSize: 12, fontWeight: 500, color: "#444" }}>{props.label}</label>
      {props.children}
    </div>
  );
}

var inp = { padding: "8px 10px", borderRadius: 8, border: "1px solid #d0d0d0", fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box" };
var sel = { padding: "8px 10px", borderRadius: 8, border: "1px solid #d0d0d0", fontSize: 14, background: "#fff", width: "100%", boxSizing: "border-box" };
var btnP = { padding: "8px 20px", borderRadius: 8, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 500 };
var btnS = { padding: "8px 16px", borderRadius: 8, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 14 };
var btnA = { padding: "7px 16px", borderRadius: 8, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 500 };

// ── MULTI-SELECT PARTENAIRES (accordéon) ─────────────────────
function PartenaireMultiSelect(props) {
  var partenaires = props.partenaires;
  var selected = props.selected;
  var onChange = props.onChange;
  var type = props.type;
  var openState = useState(false); var open = openState[0]; var setOpen = openState[1];
  var filtered = partenaires.filter(function(p) { return p.type === type; });
  var color = TYPE_COLOR[type] || "#888";
  var nbSel = selected.length;
  return (
    <div style={{ border: "1px solid " + (nbSel > 0 ? color : "#e0e0e0"), borderRadius: 10, overflow: "hidden", marginBottom: 8 }}>
      {/* Header cliquable */}
      <div onClick={function() { setOpen(!open); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: nbSel > 0 ? color + "11" : "#fafafa", cursor: "pointer", userSelect: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14 }}>{TYPE_ICON[type]}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: nbSel > 0 ? color : "#444" }}>{type}</span>
          {nbSel > 0 && <span style={{ background: color, color: "#fff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>{nbSel} sélectionné{nbSel > 1 ? "s" : ""}</span>}
          {!filtered.length && <span style={{ fontSize: 11, color: "#aaa" }}>(aucun)</span>}
        </div>
        <span style={{ fontSize: 16, color: "#888", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
      </div>
      {/* Liste déroulante */}
      {open && (
        <div style={{ borderTop: "1px solid #e0e0e0", background: "#fff" }}>
          {!filtered.length ? (
            <div style={{ padding: "10px 14px", fontSize: 12, color: "#aaa" }}>Aucun {type} — ajoutez-en dans l'onglet Partenaires</div>
          ) : (
            <div style={{ maxHeight: 200, overflowY: "auto" }}>
              {filtered.map(function(p) {
                var isSelected = selected.indexOf(p.id) !== -1;
                return (
                  <label key={p.id} onClick={function() {
                    if (isSelected) onChange(selected.filter(function(id) { return id !== p.id; }));
                    else onChange(selected.concat(p.id));
                  }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", cursor: "pointer", background: isSelected ? color + "0d" : "transparent", borderBottom: "1px solid #f4f4f4" }}
                    onMouseEnter={function(e) { if (!isSelected) e.currentTarget.style.background = "#f9f9f9"; }}
                    onMouseLeave={function(e) { e.currentTarget.style.background = isSelected ? color + "0d" : "transparent"; }}>
                    <div style={{ width: 16, height: 16, borderRadius: 4, border: "2px solid " + (isSelected ? color : "#ccc"), background: isSelected ? color : "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all .15s" }}>
                      {isSelected && <span style={{ color: "#fff", fontSize: 11, lineHeight: 1, fontWeight: 700 }}>✓</span>}
                    </div>
                    <span style={{ fontSize: 13, fontWeight: isSelected ? 600 : 400, color: isSelected ? color : "#333", flex: 1 }}>{p.nom}</span>
                    {p.contact_nom && <span style={{ fontSize: 11, color: "#aaa" }}>{p.contact_nom}</span>}
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── DASH EVENT CARD ───────────────────────────────────────────
function DashEvtCard(props) {
  var e = props.e; var onGo = props.onGo;
  var CONF_COLOR = props.CONF_COLOR; var TYPE_EVT_COLOR = props.TYPE_EVT_COLOR; var MOIS_FR = props.MOIS_FR;
  var dateStr = e.date_debut ? e.date_debut.split("T")[0] : "—";
  var parts = dateStr !== "—" ? dateStr.split("-") : ["","",""];
  var jour = parts[2]; var moisIdx = parseInt(parts[1], 10) - 1;
  var confColor = CONF_COLOR[e.confirmation_statut] || "#888";
  var statColor = TYPE_EVT_COLOR[e.statut] || "#888";
  return (
    <div onClick={onGo} style={{ background: "#fff", border: "1px solid #e0e0e0", borderLeft: "4px solid " + statColor, borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 16, cursor: "pointer", transition: "box-shadow .15s" }}
      onMouseEnter={function(el) { el.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,0.08)"; }}
      onMouseLeave={function(el) { el.currentTarget.style.boxShadow="none"; }}>
      {/* Badge date */}
      <div style={{ flexShrink: 0, textAlign: "center", background: "#1a1a1a", color: "#fff", borderRadius: 10, padding: "8px 12px", minWidth: 50 }}>
        <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>{jour}</div>
        <div style={{ fontSize: 10, fontWeight: 600, opacity: 0.7, marginTop: 2 }}>{MOIS_FR[moisIdx] ? MOIS_FR[moisIdx].slice(0,3).toUpperCase() : ""}</div>
      </div>
      {/* Contenu */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1a1a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.titre}</div>
        <div style={{ fontSize: 12, color: "#888", marginTop: 3 }}>{e.type}{e.lieu ? " · " + e.lieu : ""}</div>
        {e.notes && <div style={{ fontSize: 11, color: "#aaa", marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.notes}</div>}
      </div>
      {/* Méta droite */}
      <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
        {e.confirmation_statut && <span style={{ fontSize: 11, fontWeight: 600, color: confColor, background: confColor + "18", padding: "2px 8px", borderRadius: 20 }}>{e.confirmation_statut}</span>}
        <span style={{ fontSize: 11, fontWeight: 600, color: statColor, background: statColor + "15", padding: "2px 8px", borderRadius: 20 }}>{e.statut}</span>
        {e.nombre_enfants_presents > 0 && <span style={{ fontSize: 11, color: "#1D9E75", fontWeight: 600 }}>👦 {e.nombre_enfants_presents} enfants</span>}
      </div>
      <div style={{ flexShrink: 0, fontSize: 16, color: "#ccc" }}>→</div>
    </div>
  );
}

// ── WEEKLY REPORT ─────────────────────────────────────────────
function WeeklyReport(props) {
  var taches = props.taches || [];
  var partenaires = props.partenaires || [];

  // ── États — déclarés EN PREMIER avant tout calcul ──────────────
  var [filterThemeReport, setFilterThemeReport] = React.useState("Tous");
  var [groupMode, setGroupMode] = React.useState("theme");
  var [expandedGroups, setExpandedGroups] = React.useState({});

  // Calcul des bornes de la semaine (lundi–dimanche)
  var now = new Date();
  var dayOfWeek = now.getDay(); // 0=dim, 1=lun...
  var diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  var monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);
  var sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  var mondayStr = monday.toISOString().split("T")[0];
  var sundayStr = sunday.toISOString().split("T")[0];

  // Enrichir toutes les tâches avec les métadonnées parsées (commentaires, theme, etc.)
  var todayStr = now.toISOString().split("T")[0];
  var tachesEnrichies = taches.map(function(t) {
    var meta = {};
    if (t.description) { try { meta = JSON.parse(t.description); if (typeof meta !== "object" || !meta) meta = {}; } catch(e) { meta = {}; } }
    // Si description n'est pas du JSON, c'est du texte libre → on le garde comme commentaire brut
    var descIsJson = t.description && t.description.trim().startsWith("{");
    var commentairesBruts = !descIsJson ? (t.description || null) : null;
    var theme = meta.theme || t._theme || autoDetectTheme(t.titre, t.description) || "Autre";
    return Object.assign({}, t, {
      _commentaires: meta.commentaires || commentairesBruts || null,
      _theme: theme,
      _interlocuteur: meta.interlocuteur || null,
    });
  });

  // Filtre thème appliqué à toutes les listes (vues React + PDF)
  function matchTheme(t) {
    if (filterThemeReport === "Tous") return true;
    return (t._theme || "Autre") === filterThemeReport;
  }

  // Tâches terminées cette semaine (date_completion dans la semaine)
  var terminesCetteSemaine = tachesEnrichies.filter(function(t) {
    if (!matchTheme(t)) return false;
    if (t.statut !== "Termine" || !t.date_completion) return false;
    var d = t.date_completion.split("T")[0];
    return d >= mondayStr && d <= sundayStr;
  });

  // Tâches en cours (non terminées, non en retard)
  var enCours = tachesEnrichies.filter(function(t) {
    if (!matchTheme(t)) return false;
    return t.statut !== "Termine" && t.statut !== "Annule" && (!t.date_echeance || t.date_echeance >= todayStr);
  });

  // Tâches en retard
  var enRetard = tachesEnrichies.filter(function(t) {
    if (!matchTheme(t)) return false;
    return t.statut !== "Termine" && t.statut !== "Annule" && t.date_echeance && t.date_echeance < todayStr;
  });

  // Nouvelles tâches créées cette semaine
  var nouvellesCetteSemaine = tachesEnrichies.filter(function(t) {
    if (!matchTheme(t)) return false;
    if (!t.created_at) return false;
    var d = t.created_at.split("T")[0];
    return d >= mondayStr && d <= sundayStr;
  });

  // Avancement par thème
  var THEMES_RCN = ["Partenariats","Programmes","Communication","Coachs","Gouvernance","Administration","Impact social","Finance et conformité","Protection et assurances","Autre"];
  var byTheme = {};
  THEMES_RCN.forEach(function(th) {
    var total = taches.filter(function(t) { return t._theme === th || (t.description && t.description.includes('"theme":"' + th + '"')); });
    var done = total.filter(function(t) { return t.statut === "Termine"; });
    if (total.length > 0) byTheme[th] = { total: total.length, done: done.length };
  });

  function getNom(t) {
    var p = partenaires.find(function(x) { return x.id === t.partenaire_id; });
    return p ? p.nom : null;
  }

  function getCommentaire(t) {
    // Utilise _commentaires si déjà parsé, sinon parse description
    if (t._commentaires) return t._commentaires;
    if (!t.description) return null;
    try { var d = JSON.parse(t.description); return (d && d.commentaires) ? d.commentaires : null; } catch(e) { return null; }
  }

  // Calcul avancement : terminé=100%, steps si présents, commentaire=30%, sinon 0%
  function getAvancement(t) {
    if (t.statut === "Termine") return 100;
    var prog = getStepsProgress(t);
    if (prog && prog.total > 0) return Math.round(prog.done / prog.total * 100);
    if (getCommentaire(t)) return 30;
    return 0;
  }

  function formatDate(str) {
    if (!str) return "—";
    var d = new Date(str);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  }

  function escHtml(s) {
    return (s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }

  // Regrouper TOUTES les tâches actives par partenaire (respecte le filtre thème)
  var tachesActives = tachesEnrichies.filter(function(t) { return t.statut !== "Annule" && matchTheme(t); });
  var byPartenaire = {};
  tachesActives.forEach(function(t) {
    var key = t.partenaire_id || "__sans__";
    if (!byPartenaire[key]) byPartenaire[key] = [];
    byPartenaire[key].push(t);
  });
  // Trier : partenaires avec le plus de tâches en premier, "__sans__" à la fin
  var partKeys = Object.keys(byPartenaire).filter(function(k) { return k !== "__sans__"; })
    .sort(function(a, b) { return byPartenaire[b].length - byPartenaire[a].length; });
  if (byPartenaire["__sans__"]) partKeys.push("__sans__");

  function tacheRowHTML(t, showPartenaire) {
    var comm = getCommentaire(t);
    var avc = getAvancement(t);
    var avcColor = avc === 100 ? "#1D9E75" : avc > 0 ? "#F59E0B" : "#e0e0e0";
    var avcFill = avc === 100 ? "#1D9E75" : avc > 0 ? "#F59E0B" : "#ccc";
    var statBadge = t.statut === "Termine"
      ? '<span class="badge ok">Terminé</span>'
      : (t.date_echeance && t.date_echeance < todayStr ? '<span class="badge retard">En retard</span>' : '<span class="badge encours">En cours</span>');
    var row = '<tr>';
    row += '<td><strong>' + escHtml(t.titre || "Sans titre") + '</strong>';
    if (comm) row += '<div class="comment">' + escHtml(comm) + '</div>';
    row += '</td>';
    if (showPartenaire) row += '<td>' + escHtml(getNom(t) || "—") + '</td>';
    row += '<td>' + escHtml(t._theme || "—") + '</td>';
    row += '<td>' + formatDate(t.date_echeance) + '</td>';
    row += '<td>' + statBadge + '</td>';
    row += '<td><div class="pct-wrap"><div class="pct-bar"><div class="pct-fill" style="width:' + avc + '%;background:' + avcFill + ';"></div></div><span class="pct-label">' + avc + '%</span></div></td>';
    row += '</tr>';
    return row;
  }

  function printReport() {
    var w = window.open("", "_blank");
    var semaine = "Semaine du " + formatDate(mondayStr) + " au " + formatDate(sundayStr);
    var css = [
      'body{font-family:Arial,sans-serif;max-width:900px;margin:40px auto;color:#1a1a1a;font-size:13px;}',
      'h1{color:#C8102E;font-size:22px;margin-bottom:4px;}',
      '.subtitle{color:#888;font-size:13px;margin-bottom:28px;}',
      'h2{font-size:15px;color:#C8102E;border-bottom:2px solid #C8102E;padding-bottom:4px;margin-top:32px;}',
      'h3{font-size:14px;color:#1a1a1a;margin:20px 0 8px;padding:8px 12px;background:#f5f5f5;border-left:3px solid #C8102E;border-radius:0 6px 6px 0;}',
      'table{width:100%;border-collapse:collapse;margin-top:4px;}',
      'th{background:#f9f9f9;text-align:left;padding:7px 10px;font-size:11px;color:#555;border-bottom:2px solid #e0e0e0;white-space:nowrap;}',
      'td{padding:8px 10px;border-bottom:1px solid #f0f0f0;font-size:12px;vertical-align:top;}',
      'tr:last-child td{border-bottom:none;}',
      '.badge{display:inline-block;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;}',
      '.retard{background:#FEE2E2;color:#A32D2D;}',
      '.ok{background:#D1FAE5;color:#1D9E75;}',
      '.new{background:#FEF3C7;color:#92400E;}',
      '.encours{background:#DBEAFE;color:#1D4ED8;}',
      '.comment{font-size:11px;color:#555;margin-top:4px;padding:4px 8px;background:#f8f8f8;border-left:2px solid #C8102E;border-radius:2px;font-style:italic;}',
      '.pct-wrap{display:flex;align-items:center;gap:6px;}',
      '.pct-bar{background:#e0e0e0;border-radius:4px;height:7px;width:80px;flex-shrink:0;}',
      '.pct-fill{border-radius:4px;height:7px;}',
      '.pct-label{font-size:11px;color:#555;white-space:nowrap;}',
      '.part-meta{font-size:11px;color:#888;margin-bottom:4px;}',
      '@media print{button{display:none;}.no-break{page-break-inside:avoid;}}',
    ].join('');

    var html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Report RCN – ' + semaine + '</title><style>' + css + '</style></head><body>';
    html += '<button onclick="window.print()" style="float:right;padding:8px 18px;background:#C8102E;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px;">🖨 Imprimer</button>';
    html += '<h1>📋 Report hebdomadaire – Rugby Cung Nhau</h1>';
    var subtitleTheme = filterThemeReport !== "Tous" ? ' · <strong style="color:#C8102E">Thème : ' + escHtml(filterThemeReport) + '</strong>' : '';
    html += '<div class="subtitle">' + semaine + subtitleTheme + ' · Généré le ' + now.toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }) + '</div>';

    // ── KPI résumé
    html += '<h2>📊 Résumé de la semaine</h2>';
    html += '<table><tr><th>Terminées cette semaine</th><th>En retard</th><th>En cours</th><th>Nouvelles</th></tr>';
    html += '<tr>';
    html += '<td><span class="badge ok">' + terminesCetteSemaine.length + '</span></td>';
    html += '<td><span class="badge retard">' + enRetard.length + '</span></td>';
    html += '<td><span class="badge encours">' + enCours.length + '</span></td>';
    html += '<td><span class="badge new">' + nouvellesCetteSemaine.length + '</span></td>';
    html += '</tr></table>';

    // ── Section 1 : Terminées cette semaine
    html += '<h2>✅ Tâches terminées cette semaine (' + terminesCetteSemaine.length + ')</h2>';
    if (terminesCetteSemaine.length === 0) {
      html += '<p style="color:#888;font-style:italic">Aucune tâche terminée cette semaine.</p>';
    } else {
      html += '<table><tr><th>Tâche / Commentaire</th><th>Partenaire</th><th>Thème</th><th>Terminée le</th></tr>';
      terminesCetteSemaine.forEach(function(t) {
        var comm = getCommentaire(t);
        html += '<tr><td><strong>' + escHtml(t.titre || "Sans titre") + '</strong>';
        if (comm) html += '<div class="comment">' + escHtml(comm) + '</div>';
        html += '</td><td>' + escHtml(getNom(t) || "—") + '</td><td>' + escHtml(t._theme || "—") + '</td><td><span class="badge ok">' + formatDate(t.date_completion) + '</span></td></tr>';
      });
      html += '</table>';
    }

    // ── Section 2 : En retard
    html += '<h2>🔴 Tâches en retard (' + enRetard.length + ')</h2>';
    if (enRetard.length === 0) {
      html += '<p style="color:#888;font-style:italic">Aucun retard 🎉</p>';
    } else {
      html += '<table><tr><th>Tâche / Commentaire</th><th>Partenaire</th><th>Thème</th><th>Échéance</th><th>Avancement</th></tr>';
      enRetard.forEach(function(t) { html += tacheRowHTML(t, true); });
      html += '</table>';
    }

    // ── Section 3 : En cours
    html += '<h2>🔵 Tâches en cours (' + enCours.length + ')</h2>';
    if (enCours.length === 0) {
      html += '<p style="color:#888;font-style:italic">Aucune tâche en cours.</p>';
    } else {
      html += '<table><tr><th>Tâche / Commentaire</th><th>Partenaire</th><th>Thème</th><th>Échéance</th><th>Statut</th><th>Avancement</th></tr>';
      enCours.forEach(function(t) { html += tacheRowHTML(t, true); });
      html += '</table>';
    }

    // ── Section 4 : Nouvelles cette semaine
    html += '<h2>🆕 Nouvelles tâches cette semaine (' + nouvellesCetteSemaine.length + ')</h2>';
    if (nouvellesCetteSemaine.length === 0) {
      html += '<p style="color:#888;font-style:italic">Aucune nouvelle tâche créée cette semaine.</p>';
    } else {
      html += '<table><tr><th>Tâche / Commentaire</th><th>Partenaire</th><th>Thème</th><th>Créée le</th></tr>';
      nouvellesCetteSemaine.forEach(function(t) {
        var comm = getCommentaire(t);
        html += '<tr><td><strong>' + escHtml(t.titre || "Sans titre") + '</strong>';
        if (comm) html += '<div class="comment">' + escHtml(comm) + '</div>';
        html += '</td><td>' + escHtml(getNom(t) || "—") + '</td><td>' + escHtml(t._theme || "—") + '</td><td><span class="badge new">' + formatDate(t.created_at) + '</span></td></tr>';
      });
      html += '</table>';
    }

    // ── Section 5 : Par partenaire
    html += '<h2>🏢 Tâches par partenaire</h2>';
    partKeys.forEach(function(key) {
      var list = byPartenaire[key];
      var p = key === "__sans__" ? null : partenaires.find(function(x) { return x.id === key; });
      var partNom = p ? p.nom : "⚠️ Sans partenaire assigné";
      var partType = p ? p.type : "";
      var partStatut = p ? p.statut : "";
      var termCount = list.filter(function(t) { return t.statut === "Termine"; }).length;
      var totalCount = list.length;
      var partPct = totalCount > 0 ? Math.round(termCount / totalCount * 100) : 0;
      html += '<div class="no-break"><h3>' + escHtml(partNom);
      if (partType) html += ' <span style="font-size:12px;color:#888;font-weight:400;">— ' + escHtml(partType) + '</span>';
      if (partStatut) html += ' <span style="font-size:11px;color:#888;font-weight:400;margin-left:8px;">' + escHtml(partStatut) + '</span>';
      html += '</h3>';
      html += '<div class="part-meta">' + termCount + '/' + totalCount + ' tâches terminées · avancement global ' + partPct + '%</div>';
      html += '<table><tr><th>Tâche / Commentaire</th><th>Thème</th><th>Échéance</th><th>Statut</th><th>Avancement</th></tr>';
      list.forEach(function(t) { html += tacheRowHTML(t, false); });
      html += '</table></div>';
    });

    // ── Section 6 : Avancement par thème
    html += '<h2>📊 Avancement par thème</h2>';
    var themeKeys = Object.keys(byTheme);
    if (themeKeys.length === 0) {
      html += '<p style="color:#888;font-style:italic">Aucune donnée par thème.</p>';
    } else {
      html += '<table><tr><th>Thème</th><th>Terminées / Total</th><th>Avancement</th></tr>';
      themeKeys.forEach(function(th) {
        var d = byTheme[th];
        var pct = d.total > 0 ? Math.round(d.done / d.total * 100) : 0;
        html += '<tr><td>' + escHtml(th) + '</td><td>' + d.done + ' / ' + d.total + '</td><td>' +
          '<div class="pct-wrap"><div class="pct-bar"><div class="pct-fill" style="width:' + pct + '%;background:#1D9E75;"></div></div>' +
          '<span class="pct-label">' + pct + '%</span></div></td></tr>';
      });
      html += '</table>';
    }

    html += '</body></html>';
    w.document.write(html);
    w.document.close();
  }

  var THEME_COLORS = {
    "Partenariats": "#C8102E", "Programmes": "#1D9E75", "Communication": "#3B82F6",
    "Coachs": "#F59E0B", "Gouvernance": "#8B5CF6", "Administration": "#6B7280",
    "Impact social": "#10B981", "Finance et conformité": "#EF4444",
    "Protection et assurances": "#F97316", "Autre": "#9CA3AF"
  };

  var STATUT_COLORS = { "Termine": "#1D9E75", "A faire": "#3B82F6", "Confirme": "#8B5CF6" };

  // (états déplacés en tête de composant)

  function toggleGroup(key) {
    setExpandedGroups(function(prev) {
      var next = Object.assign({}, prev);
      next[key] = !next[key];
      return next;
    });
  }

  // Toutes les tâches actives (non annulées) pour l'affichage groupé — utilise tachesEnrichies
  var tachesDisplay = tachesEnrichies.filter(function(t) {
    if (t.statut === "Annule") return false;
    if (filterThemeReport !== "Tous") {
      var th = t._theme || "Autre";
      if (th !== filterThemeReport) return false;
    }
    return true;
  });

  // Construire les groupes selon le mode choisi
  function buildGroups(mode) {
    var groups = {};
    tachesDisplay.forEach(function(t) {
      var key;
      if (mode === "theme") {
        key = t._theme || "Autre";
      } else if (mode === "partenaire") {
        var p = partenaires.find(function(x) { return x.id === t.partenaire_id; });
        key = p ? p.nom : "⚠️ Sans partenaire";
      } else { // statut
        if (t.date_echeance && t.date_echeance < todayStr && t.statut !== "Termine") key = "🔴 En retard";
        else if (t.statut === "Termine") key = "✅ Terminées";
        else key = "🔵 En cours";
      }
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    return groups;
  }

  var groups = buildGroups(groupMode);
  // Ordre des groupes
  var groupOrder;
  if (groupMode === "statut") {
    groupOrder = ["🔴 En retard", "🔵 En cours", "✅ Terminées"].filter(function(k) { return groups[k]; });
  } else if (groupMode === "theme") {
    var THEMES_ORDER = ["Partenariats","Programmes","Communication","Coachs","Gouvernance","Administration","Impact social","Finance et conformité","Protection et assurances","Autre"];
    groupOrder = THEMES_ORDER.filter(function(th) { return groups[th]; });
    Object.keys(groups).forEach(function(k) { if (groupOrder.indexOf(k) === -1) groupOrder.push(k); });
  } else {
    groupOrder = Object.keys(groups).filter(function(k) { return k !== "⚠️ Sans partenaire"; })
      .sort(function(a, b) { return groups[b].length - groups[a].length; });
    if (groups["⚠️ Sans partenaire"]) groupOrder.push("⚠️ Sans partenaire");
  }

  function tacheRowUI(t) {
    var comm = getCommentaire(t);
    var avc = getAvancement(t);
    var avcColor = avc === 100 ? "#1D9E75" : avc > 0 ? "#F59E0B" : "#e0e0e0";
    var isLate = t.date_echeance && t.date_echeance < todayStr && t.statut !== "Termine";
    var partNom = (function() { var p = partenaires.find(function(x) { return x.id === t.partenaire_id; }); return p ? p.nom : null; })();
    var meta = (function() { try { return JSON.parse(t.description || "{}"); } catch(e) { return {}; } })();
    var theme = meta.theme || t._theme || null;
    return React.createElement("div", { key: t.id, style: { borderBottom: "1px solid #f0f0f0", padding: "12px 0", display: "flex", gap: 12, alignItems: "flex-start" } },
      // Barre de progression verticale
      React.createElement("div", { style: { width: 4, borderRadius: 4, background: avcColor, alignSelf: "stretch", flexShrink: 0, minHeight: 36 } }),
      React.createElement("div", { style: { flex: 1, minWidth: 0 } },
        // Titre + badges
        React.createElement("div", { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginBottom: comm ? 4 : 0 } },
          React.createElement("span", { style: { fontWeight: 600, fontSize: 13, color: "#1a1a1a" } }, t.titre || "Sans titre"),
          isLate && React.createElement("span", { style: { background: "#FEE2E2", color: "#A32D2D", fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 10 } }, "EN RETARD"),
          (function() { var s = getTacheStatutAffiche(t); return React.createElement("span", { style: { background: s.bg, color: s.color, fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 10 } }, s.label.toUpperCase()); })()
        ),
        // Commentaire
        comm && React.createElement("div", { style: { fontSize: 12, color: "#555", fontStyle: "italic", padding: "4px 8px", background: "#fafafa", borderLeft: "2px solid #C8102E", borderRadius: 2, marginBottom: 6 } }, comm),
        // Checklist steps
        (function() {
          var steps = meta.steps || [];
          if (!steps.length) return null;
          return React.createElement("div", { style: { margin: "4px 0 6px 0", display: "flex", flexDirection: "column", gap: 2 } },
            steps.map(function(s) {
              return React.createElement("div", { key: s.id, style: { display: "flex", alignItems: "center", gap: 6, fontSize: 12 } },
                React.createElement("span", { style: { color: s.done ? "#1D9E75" : "#ccc", fontSize: 13, flexShrink: 0 } }, s.done ? "☑" : "☐"),
                React.createElement("span", { style: { color: s.done ? "#aaa" : "#555", textDecoration: s.done ? "line-through" : "none" } }, s.text)
              );
            })
          );
        })(),
        // Méta : partenaire, thème, date
        React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 10, fontSize: 11, color: "#888", marginTop: 2 } },
          groupMode !== "partenaire" && partNom && React.createElement("span", null, "🏢 " + partNom),
          theme && React.createElement("span", { style: { background: "#f0f0f0", padding: "1px 6px", borderRadius: 8 } }, "🏷 " + theme),
          t.date_echeance && React.createElement("span", { style: { color: isLate ? "#A32D2D" : "#888" } }, "📅 " + formatDate(t.date_echeance))
        )
      ),
      // Avancement
      React.createElement("div", { style: { flexShrink: 0, textAlign: "center", width: 50 } },
        React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: avcColor } }, avc + "%"),
        React.createElement("div", { style: { background: "#e8e8e8", borderRadius: 4, height: 4, marginTop: 3 } },
          React.createElement("div", { style: { background: avcColor, borderRadius: 4, height: 4, width: avc + "%", transition: "width .3s" } })
        )
      )
    );
  }

  return React.createElement("div", { style: { padding: "24px 20px" } },
    // Header
    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 } },
      React.createElement("div", null,
        React.createElement("h2", { style: { margin: 0, fontSize: 20, fontWeight: 700, color: "#1a1a1a" } }, "📋 Report hebdomadaire"),
        React.createElement("div", { style: { fontSize: 13, color: "#888", marginTop: 4 } },
          "Semaine du " + formatDate(mondayStr) + " au " + formatDate(sundayStr)
        )
      ),
      React.createElement("button", {
        onClick: printReport,
        style: { padding: "10px 20px", background: "#C8102E", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 }
      }, "🖨 Imprimer / PDF")
    ),

    // KPIs rapides
    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 } },
      [
        { label: "Terminées", val: terminesCetteSemaine.length, color: "#1D9E75", sub: "cette semaine" },
        { label: "En retard", val: enRetard.length, color: "#A32D2D", sub: "total" },
        { label: "En cours", val: enCours.length, color: "#3B82F6", sub: "total" },
        { label: "Nouvelles", val: nouvellesCetteSemaine.length, color: "#F59E0B", sub: "cette semaine" },
      ].map(function(k) {
        return React.createElement("div", { key: k.label, style: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: "14px 16px" } },
          React.createElement("div", { style: { fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: 1 } }, k.label),
          React.createElement("div", { style: { fontSize: 28, fontWeight: 700, color: k.color, lineHeight: 1.2 } }, k.val),
          React.createElement("div", { style: { fontSize: 10, color: "#bbb" } }, k.sub)
        );
      })
    ),

    // Barre filtres + toggle
    React.createElement("div", { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 20 } },
      // Sélecteur de thème
      React.createElement("select", {
        value: filterThemeReport,
        onChange: function(e) { setFilterThemeReport(e.target.value); },
        style: { padding: "7px 12px", borderRadius: 20, border: "1px solid #e0e0e0", fontSize: 13, background: filterThemeReport !== "Tous" ? "#C8102E11" : "#fff", color: filterThemeReport !== "Tous" ? "#C8102E" : "#555", fontWeight: filterThemeReport !== "Tous" ? 700 : 400, cursor: "pointer" }
      },
        React.createElement("option", { value: "Tous" }, "🏷 Tous les thèmes"),
        ["Partenariats","Programmes","Communication","Coachs","Gouvernance","Administration","Impact social","Finance et conformité","Protection et assurances","Autre"].map(function(th) {
          return React.createElement("option", { key: th, value: th }, th);
        })
      ),
      filterThemeReport !== "Tous" && React.createElement("button", {
        onClick: function() { setFilterThemeReport("Tous"); },
        style: { padding: "6px 12px", borderRadius: 20, border: "1px solid #e0e0e0", background: "#fff", fontSize: 12, color: "#888", cursor: "pointer" }
      }, "✕ Réinitialiser"),
      // Séparateur
      React.createElement("span", { style: { color: "#e0e0e0", fontSize: 18 } }, "|"),
      // Toggle groupement
      React.createElement("div", { style: { display: "flex", background: "#f5f5f5", borderRadius: 10, padding: 4, gap: 2 } },
        [
          { key: "theme", label: "Par thème" },
          { key: "partenaire", label: "Par partenaire" },
          { key: "statut", label: "Par statut" },
        ].map(function(opt) {
          var active = groupMode === opt.key;
          return React.createElement("button", {
            key: opt.key,
            onClick: function() { setGroupMode(opt.key); setExpandedGroups({}); },
            style: {
              padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: active ? 700 : 400,
              background: active ? "#fff" : "transparent", color: active ? "#C8102E" : "#555",
              boxShadow: active ? "0 1px 4px rgba(0,0,0,0.1)" : "none", transition: "all .15s"
            }
          }, opt.label);
        })
      )
    ),

    // Groupes de tâches
    React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 12 } },
      groupOrder.map(function(gKey) {
        var list = groups[gKey] || [];
        var isOpen = expandedGroups[gKey] !== false; // ouvert par défaut
        var doneCount = list.filter(function(t) { return t.statut === "Termine"; }).length;
        var lateCount = list.filter(function(t) { return t.date_echeance && t.date_echeance < todayStr && t.statut !== "Termine"; }).length;
        var themeColor = groupMode === "theme" ? (THEME_COLORS[gKey] || "#888") : null;
        var headerColor = gKey.startsWith("🔴") ? "#A32D2D" : gKey.startsWith("✅") ? "#1D9E75" : gKey.startsWith("🔵") ? "#3B82F6" : themeColor || "#1a1a1a";
        var pct = list.length > 0 ? Math.round(doneCount / list.length * 100) : 0;
        return React.createElement("div", { key: gKey, style: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" } },
          // Header du groupe (cliquable pour plier/déplier)
          React.createElement("div", {
            onClick: function() { toggleGroup(gKey); },
            style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", cursor: "pointer", borderLeft: "4px solid " + headerColor, background: isOpen ? "#fafafa" : "#fff" }
          },
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
              React.createElement("span", { style: { fontSize: 14, fontWeight: 700, color: headerColor } }, gKey),
              React.createElement("span", { style: { fontSize: 12, color: "#888" } }, list.length + " tâche" + (list.length > 1 ? "s" : "")),
              lateCount > 0 && React.createElement("span", { style: { background: "#FEE2E2", color: "#A32D2D", fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 10 } }, lateCount + " en retard"),
              doneCount > 0 && React.createElement("span", { style: { background: "#D1FAE5", color: "#1D9E75", fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 10 } }, doneCount + " terminée" + (doneCount > 1 ? "s" : ""))
            ),
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
              React.createElement("div", { style: { width: 80, background: "#e0e0e0", borderRadius: 4, height: 6 } },
                React.createElement("div", { style: { background: headerColor, borderRadius: 4, height: 6, width: pct + "%", opacity: 0.8 } })
              ),
              React.createElement("span", { style: { fontSize: 11, color: "#888", width: 32, textAlign: "right" } }, pct + "%"),
              React.createElement("span", { style: { color: "#bbb", fontSize: 14 } }, isOpen ? "▲" : "▼")
            )
          ),
          // Liste des tâches (pliable)
          isOpen && React.createElement("div", { style: { padding: "0 16px 8px" } },
            list.map(function(t) { return tacheRowUI(t); })
          )
        );
      })
    ),

    // Avancement par thème (barres)
    Object.keys(byTheme).length > 0 && React.createElement("div", { style: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: "16px 18px", marginTop: 20 } },
      React.createElement("div", { style: { fontSize: 13, fontWeight: 700, marginBottom: 14, color: "#1a1a1a" } }, "📊 Avancement par thème"),
      React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } },
        Object.keys(byTheme).map(function(th) {
          var d = byTheme[th];
          var pct = d.total > 0 ? Math.round(d.done / d.total * 100) : 0;
          var color = THEME_COLORS[th] || "#888";
          return React.createElement("div", { key: th },
            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 4 } },
              React.createElement("span", { style: { fontSize: 13, fontWeight: 600 } }, th),
              React.createElement("span", { style: { fontSize: 12, color: "#888" } }, d.done + "/" + d.total + " · " + pct + "%")
            ),
            React.createElement("div", { style: { background: "#e0e0e0", borderRadius: 4, height: 6 } },
              React.createElement("div", { style: { background: color, borderRadius: 4, height: 6, width: pct + "%", transition: "width .3s" } })
            )
          );
        })
      )
    )
  );
}

// ── CONTACTS VIEW ─────────────────────────────────────────────
function ContactsView(props) {
  var contacts = props.contacts || [];
  var onDataUpdate = props.onDataUpdate || function() {};
  var onCreerFiche = props.onCreerFiche || function() {};
  var onIgnorer = props.onIgnorer || function() {};
  var scanningS = useState(false); var scanning = scanningS[0]; var setScanning = scanningS[1];
  var scanDoneS = useState(false); var scanDone = scanDoneS[0]; var setScanDone = scanDoneS[1];

  function doScan() {
    setScanning(true);
    fetch("/api/scan-contacts", { method: "POST" })
      .then(function(r) { return r.json(); })
      .then(function(result) {
        console.log("[scan-contacts] résultat:", result);
        return sbFetch("contacts_detectes", { select: "*", filter: "ignored=eq.false", order: "date_detection.desc" });
      })
      .then(function(cd) {
        console.log("[scan-contacts] contacts récupérés:", (cd||[]).length);
        onDataUpdate(cd || []);
        setScanDone(true);
      })
      .catch(function(err) { alert("Erreur scan: " + err.message); })
      .finally(function() { setScanning(false); });
  }

  useEffect(function() { if (contacts.length === 0 && !scanDone) { doScan(); } }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionTitle>👤 Contacts à valider</SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {contacts.length > 0 && <span style={{ fontSize: 13, color: "#888" }}>{contacts.length} contact{contacts.length > 1 ? "s" : ""} détecté{contacts.length > 1 ? "s" : ""}</span>}
          <button onClick={doScan} disabled={scanning} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #e0e0e0", background: "#fff", cursor: "pointer", fontSize: 12, color: scanning ? "#aaa" : "#555" }}>{scanning ? "⟳ Scan…" : "🔍 Scanner les emails"}</button>
        </div>
      </div>
      {contacts.length === 0 ? (
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e0e0e0", padding: "40px 24px", textAlign: "center" }}>
          {scanning ? (
            <div>
              <div style={{ fontSize: 32, marginBottom: 8 }}>⟳</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#185FA5" }}>Scan en cours…</div>
              <div style={{ fontSize: 13, color: "#888", marginTop: 4 }}>Analyse de tous tes emails pour trouver les nouveaux contacts</div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#1D9E75" }}>Aucun nouveau contact à valider</div>
              <div style={{ fontSize: 13, color: "#888", marginTop: 4 }}>Clique "Scanner les emails" pour relancer la détection</div>
            </div>
          )}
        </div>
      ) : contacts.map(function(c) {
        return <ContactValidationCard key={c.id} contact={c}
          onCreer={function(payload) { onCreerFiche(c, payload); }}
          onIgnorer={function() { onIgnorer(c); }} />;
      })}
    </div>
  );
}

// ── CONTACT VALIDATION CARD ───────────────────────────────────
function ContactValidationCard(props) {
  var c = props.contact;
  var onCreer = props.onCreer;
  var onIgnorer = props.onIgnorer;
  var expandedS = useState(false); var expanded = expandedS[0]; var setExpanded = expandedS[1];
  var savingS = useState(false); var saving = savingS[0]; var setSaving = savingS[1];
  var formS = useState({
    nom: c.nom || c.email || "",
    type: "Sponsor",
    contact_nom: c.nom || "",
    contact_email: c.email || "",
    contact_tel: "",
    ville: "",
    adresse: "",
    statut: "Prospect",
    notes: c.sujet ? "Détecté depuis email : " + c.sujet : "Détecté automatiquement depuis emails",
    nombre_enfants: "",
    montant_annuel: "",
  });
  var form = formS[0]; var setForm = formS[1];
  function set(k, v) { setForm(function(prev) { return Object.assign({}, prev, { [k]: v }); }); }

  var typeColors = { "Sponsor": "#1D9E75", "ONG": "#185FA5", "Ecole": "#C8102E", "Shelter": "#7B2D8B" };
  var inp = { width: "100%", padding: "7px 10px", borderRadius: 7, border: "1px solid #e0e0e0", fontSize: 13, boxSizing: "border-box", background: "#fafafa" };
  var dateStr = c.date_detection ? c.date_detection.split("T")[0] : "";

  return (
    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e0e0e0", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", cursor: "pointer", borderBottom: expanded ? "1px solid #f0f0f0" : "none" }} onClick={function() { setExpanded(!expanded); }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>👤</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: "#1a1a1a" }}>{c.nom && c.nom !== c.email ? c.nom : "(nom inconnu)"}</div>
          <div style={{ fontSize: 12, color: "#C8102E" }}>✉️ {c.email}</div>
          {c.sujet && <div style={{ fontSize: 11, color: "#888", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>"{c.sujet.substring(0, 70)}"</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
          {dateStr && <span style={{ fontSize: 11, color: "#aaa" }}>📅 {dateStr}</span>}
          <span style={{ fontSize: 11, color: expanded ? "#C8102E" : "#888" }}>{expanded ? "▲ Réduire" : "▼ Renseigner"}</span>
        </div>
      </div>

      {/* Formulaire inline */}
      {expanded && (
        <div style={{ padding: "16px 18px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Nom / Organisation *</label>
              <input value={form.nom} onChange={function(e) { set("nom", e.target.value); }} style={inp} placeholder="ex: Belgo, Alliance Française…" />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Type *</label>
              <select value={form.type} onChange={function(e) { set("type", e.target.value); }} style={inp}>
                <option value="Sponsor">💼 Sponsor / Entreprise</option>
                <option value="ONG">🤝 ONG</option>
                <option value="Ecole">🏫 École</option>
                <option value="Shelter">🏠 Shelter</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Nom du contact</label>
              <input value={form.contact_nom} onChange={function(e) { set("contact_nom", e.target.value); }} style={inp} placeholder="Prénom Nom" />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Téléphone</label>
              <input value={form.contact_tel} onChange={function(e) { set("contact_tel", e.target.value); }} style={inp} placeholder="+84 …" />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Email</label>
              <input value={form.contact_email} onChange={function(e) { set("contact_email", e.target.value); }} style={Object.assign({}, inp, { background: "#f0f0f0" })} />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Statut</label>
              <select value={form.statut} onChange={function(e) { set("statut", e.target.value); }} style={inp}>
                <option value="Prospect">Prospect</option>
                <option value="Actif">Actif</option>
                <option value="A relancer">À relancer</option>
              </select>
            </div>
            {form.type === "Sponsor" && (
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Montant annuel (VND)</label>
                <input type="number" value={form.montant_annuel} onChange={function(e) { set("montant_annuel", e.target.value); }} style={inp} placeholder="0" />
              </div>
            )}
            {form.type !== "Sponsor" && (
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Nb enfants</label>
                <input type="number" value={form.nombre_enfants} onChange={function(e) { set("nombre_enfants", e.target.value); }} style={inp} placeholder="0" />
              </div>
            )}
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#555", display: "block", marginBottom: 3 }}>Notes</label>
            <textarea value={form.notes} onChange={function(e) { set("notes", e.target.value); }} style={Object.assign({}, inp, { resize: "vertical", minHeight: 55 })} />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button onClick={onIgnorer} style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #e0e0e0", background: "#fff", color: "#888", cursor: "pointer", fontSize: 13 }}>🚫 Ignorer</button>
            <button disabled={saving || !form.nom.trim()} onClick={function() {
              if (!form.nom.trim()) { alert("Le nom est requis"); return; }
              setSaving(true);
              var payload = {
                nom: form.nom.trim(), type: form.type,
                contact_nom: form.contact_nom, contact_email: form.contact_email,
                contact_tel: form.contact_tel, statut: form.statut,
                notes: form.notes, ville: form.ville || null,
                nombre_enfants: form.nombre_enfants ? parseInt(form.nombre_enfants) : null,
                montant_annuel: form.montant_annuel ? parseFloat(form.montant_annuel) : 0,
              };
              onCreer(payload);
            }} style={{ padding: "7px 16px", borderRadius: 8, border: "none", background: saving ? "#aaa" : "#C8102E", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              {saving ? "Création…" : "✅ Créer la fiche"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── PROJETS VIEW ──────────────────────────────────────────────
function ProjetsView(props) {
  var projets = props.projets || [];
  var taches = props.taches || [];
  var partenaires = props.partenaires || [];
  var onProjetCreated = props.onProjetCreated || function() {};
  var onProjetUpdated = props.onProjetUpdated || function() {};
  var onProjetDeleted = props.onProjetDeleted || function() {};
  var onTacheUpdated = props.onTacheUpdated || function() {};

  var editProjetS = useState(null); var editProjet = editProjetS[0]; var setEditProjet = editProjetS[1];
  var newProjetS = useState(false); var newProjet = newProjetS[0]; var setNewProjet = newProjetS[1];
  var openProjetS = useState(null); var openProjet = openProjetS[0]; var setOpenProjet = openProjetS[1];
  var filterStatutS = useState("En cours"); var filterStatut = filterStatutS[0]; var setFilterStatut = filterStatutS[1];
  var editTacheS = useState(null); var editTache = editTacheS[0]; var setEditTache = editTacheS[1];

  var STATUTS = ["En cours", "En pause", "Terminé", "Tous"];
  var STATUT_COLORS = { "En cours": "#3B82F6", "En pause": "#F59E0B", "Terminé": "#1D9E75", "Archivé": "#9CA3AF" };

  function getTachesProjet(projetId) {
    return taches.filter(function(t) { return t.projet_id === projetId; });
  }

  function getAvancementProjet(projetId) {
    var ts = getTachesProjet(projetId);
    if (!ts.length) return 0;
    var done = ts.filter(function(t) { return t.statut === "Termine"; }).length;
    return Math.round(done / ts.length * 100);
  }

  var projetsFiltres = projets.filter(function(p) {
    if (filterStatut === "Tous") return true;
    return (p.statut || "En cours") === filterStatut;
  });

  // Projet ouvert (détail)
  var projetDetail = openProjet ? projets.find(function(p) { return p.id === openProjet; }) : null;
  var tachesDetail = projetDetail ? getTachesProjet(projetDetail.id) : [];
  var tachesSansProjet = taches.filter(function(t) { return !t.projet_id && t.statut !== "Termine" && t.statut !== "Annule"; });

  if (projetDetail) {
    // ── VUE DÉTAIL D'UN PROJET ──
    var avct = getAvancementProjet(projetDetail.id);
    var part = projetDetail.partenaire_id ? partenaires.find(function(p) { return p.id === projetDetail.partenaire_id; }) : null;
    var tachesEnCours = tachesDetail.filter(function(t) { return t.statut !== "Termine" && t.statut !== "Annule"; });
    var tachesTerminees = tachesDetail.filter(function(t) { return t.statut === "Termine"; });
    var today = new Date().toISOString().split("T")[0];
    return React.createElement("div", { style: { padding: "20px" } },
      // Header
      React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 20 } },
        React.createElement("button", { onClick: function() { setOpenProjet(null); }, style: { background: "none", border: "1px solid #e0e0e0", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13, color: "#555" } }, "← Retour"),
        React.createElement("div", { style: { flex: 1 } },
          React.createElement("h2", { style: { margin: 0, fontSize: 18, fontWeight: 700 } }, projetDetail.nom),
          projetDetail.description && React.createElement("div", { style: { fontSize: 13, color: "#888", marginTop: 2 } }, projetDetail.description)
        ),
        React.createElement("button", { onClick: function() { setEditProjet(projetDetail); }, style: { padding: "7px 14px", borderRadius: 8, border: "1px solid #e0e0e0", background: "#fff", cursor: "pointer", fontSize: 13 } }, "✏️ Modifier"),
        React.createElement("button", { onClick: function() {
          if (!window.confirm("Supprimer ce projet ? Les tâches associées ne seront pas supprimées.")) return;
          sbUpdate("projets", projetDetail.id, { _deleted: true });
          Promise.all(tachesDetail.map(function(t) { return sbUpdate("taches", t.id, { projet_id: null }); }))
            .then(function() { return fetch(SUPABASE_URL + "/rest/v1/projets?id=eq." + projetDetail.id, { method: "DELETE", headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY } }); })
            .then(function() { onProjetDeleted(projetDetail.id); setOpenProjet(null); })
            .catch(function(e) { alert(e.message); });
        }, style: { padding: "7px 14px", borderRadius: 8, border: "1px solid #FCA5A5", background: "#FFF5F5", color: "#A32D2D", cursor: "pointer", fontSize: 13 } }, "🗑 Supprimer")
      ),
      // Méta
      React.createElement("div", { style: { display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 16, fontSize: 13, color: "#555" } },
        React.createElement("span", { style: { background: (STATUT_COLORS[projetDetail.statut] || "#888") + "18", color: STATUT_COLORS[projetDetail.statut] || "#888", padding: "3px 10px", borderRadius: 20, fontWeight: 700 } }, projetDetail.statut || "En cours"),
        projetDetail.theme && React.createElement("span", { style: { background: "#f0f0f0", padding: "3px 10px", borderRadius: 20 } }, "🏷 " + projetDetail.theme),
        part && React.createElement("span", { style: { background: "#f0f0f0", padding: "3px 10px", borderRadius: 20 } }, "🏢 " + part.nom),
        projetDetail.responsable && React.createElement("span", null, "👤 " + projetDetail.responsable),
        projetDetail.date_cible && React.createElement("span", null, "📅 Cible : " + new Date(projetDetail.date_cible).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }))
      ),
      // Barre avancement
      React.createElement("div", { style: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 10, padding: "12px 16px", marginBottom: 16 } },
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 } },
          React.createElement("span", { style: { fontWeight: 600 } }, "Avancement global"),
          React.createElement("span", { style: { fontWeight: 700, color: avct === 100 ? "#1D9E75" : "#C8102E" } }, avct + "%")
        ),
        React.createElement("div", { style: { background: "#e0e0e0", borderRadius: 6, height: 8 } },
          React.createElement("div", { style: { background: avct === 100 ? "#1D9E75" : "#C8102E", borderRadius: 6, height: 8, width: avct + "%", transition: "width .4s" } })
        ),
        React.createElement("div", { style: { fontSize: 11, color: "#aaa", marginTop: 4 } }, tachesTerminees.length + " / " + tachesDetail.length + " tâches terminées")
      ),
      // Tâches en cours
      React.createElement("div", { style: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 10, marginBottom: 12, overflow: "hidden" } },
        React.createElement("div", { style: { padding: "12px 16px", fontWeight: 700, fontSize: 13, borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" } },
          React.createElement("span", null, "🔵 En cours (" + tachesEnCours.length + ")"),
          // Ajouter tâche existante à ce projet
          React.createElement("select", {
            value: "",
            onChange: function(e) {
              var tid = e.target.value;
              if (!tid) return;
              sbUpdate("taches", tid, { projet_id: projetDetail.id }).then(function() {
                var t = tachesSansProjet.find(function(x) { return x.id === tid; });
                if (t) onTacheUpdated(Object.assign({}, t, { projet_id: projetDetail.id }));
              });
            },
            style: { fontSize: 12, padding: "4px 8px", borderRadius: 6, border: "1px solid #e0e0e0", cursor: "pointer", maxWidth: 220 }
          },
            React.createElement("option", { value: "" }, "+ Ajouter une tâche existante"),
            tachesSansProjet.map(function(t) {
              return React.createElement("option", { key: t.id, value: t.id }, t.titre.length > 50 ? t.titre.slice(0, 50) + "…" : t.titre);
            })
          )
        ),
        tachesEnCours.length === 0
          ? React.createElement("div", { style: { padding: "14px 16px", color: "#bbb", fontSize: 13, fontStyle: "italic" } }, "Aucune tâche en cours")
          : tachesEnCours.map(function(t) {
              var isLate = t.date_echeance && t.date_echeance < today;
              var prog = getStepsProgress(t);
            var statAff = getTacheStatutAffiche(t);
            return React.createElement("div", { key: t.id, style: { display: "flex", alignItems: "center", gap: 10, padding: "9px 16px", borderBottom: "1px solid #f8f8f8", background: isLate ? "#FFF5F5" : "#fff" } },
                React.createElement("div", { onClick: function() { setEditTache(t); }, style: { flex: 1, cursor: "pointer" } },
                  React.createElement("div", { style: { fontSize: 13, color: isLate ? "#A32D2D" : "#1a1a1a" } }, (isLate ? "⚠️ " : "") + t.titre),
                  prog && React.createElement(StepsBar, { prog: prog })
                ),
                React.createElement("span", { style: { fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 10, background: statAff.bg, color: statAff.color, whiteSpace: "nowrap" } }, statAff.label),
                t.priorite && React.createElement("span", { style: { fontSize: 11, color: "#888", background: "#f0f0f0", padding: "1px 7px", borderRadius: 8 } }, t.priorite),
                t.date_echeance && React.createElement("span", { style: { fontSize: 11, color: isLate ? "#A32D2D" : "#aaa" } }, new Date(t.date_echeance).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })),
                React.createElement("button", { onClick: function() { setEditTache(t); }, title: "Modifier", style: { background: "none", border: "1px solid #e0e0e0", borderRadius: 6, cursor: "pointer", fontSize: 12, padding: "1px 6px", color: "#555" } }, "✏️"),
                React.createElement("button", { onClick: function() { sbUpdate("taches", t.id, { projet_id: null }).then(function() { onTacheUpdated(Object.assign({}, t, { projet_id: null })); }); }, title: "Retirer du projet", style: { background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 14, padding: "0 4px" } }, "×")
              );
            })
      ),
      // Tâches terminées
      tachesTerminees.length > 0 && React.createElement("div", { style: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 10, overflow: "hidden" } },
        React.createElement("div", { style: { padding: "12px 16px", fontWeight: 700, fontSize: 13, borderBottom: "1px solid #f0f0f0", color: "#1D9E75" } }, "✅ Terminées (" + tachesTerminees.length + ")"),
        tachesTerminees.map(function(t) {
          return React.createElement("div", { key: t.id, style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", borderBottom: "1px solid #f8f8f8", opacity: 0.6 } },
            React.createElement("span", { style: { fontSize: 13, flex: 1, textDecoration: "line-through", color: "#888" } }, t.titre)
          );
        })
      ),
      // Modal edit tâche (vue détail projet)
      editTache && React.createElement(TacheEditModal, {
        tache: editTache,
        partenaires: partenaires,
        projets: projets,
        onClose: function() { setEditTache(null); },
        onSave: function(updated) { onTacheUpdated(updated); setEditTache(null); },
        onToggle: function(t) { onTacheUpdated(t); }
      })
    );
  }

  // ── VUE LISTE DES PROJETS ──
  var tachesSansProjetActives = taches.filter(function(t) { return !t.projet_id && t.statut !== "Termine" && t.statut !== "Annule"; });
  var today2 = new Date().toISOString().split("T")[0];
  return React.createElement("div", { style: { padding: "20px" } },
    // Header
    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 } },
      React.createElement("h2", { style: { margin: 0, fontSize: 18, fontWeight: 700 } },
        "🗂 Projets",
        React.createElement("span", { style: { marginLeft: 8, background: "#C8102E22", color: "#C8102E", borderRadius: 20, padding: "2px 10px", fontSize: 13 } }, projets.length)
      ),
      React.createElement("button", { onClick: function() { setNewProjet(true); }, style: { padding: "8px 18px", borderRadius: 8, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 } }, "+ Nouveau projet")
    ),
    // Filtres statut
    React.createElement("div", { style: { display: "flex", gap: 6, marginBottom: 16 } },
      STATUTS.map(function(s) {
        return React.createElement("button", { key: s, onClick: function() { setFilterStatut(s); }, style: { padding: "5px 14px", borderRadius: 20, border: "1px solid " + (filterStatut === s ? "#C8102E" : "#e0e0e0"), background: filterStatut === s ? "#C8102E" : "#fff", color: filterStatut === s ? "#fff" : "#555", fontSize: 12, cursor: "pointer", fontWeight: filterStatut === s ? 700 : 400 } }, s);
      })
    ),
    // Grille projets
    projetsFiltres.length === 0
      ? React.createElement("div", { style: { textAlign: "center", padding: "30px 40px", color: "#bbb", fontSize: 14 } }, "Aucun projet. Créez votre premier projet !")
      : React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 } },
          projetsFiltres.map(function(p) {
            var avc = getAvancementProjet(p.id);
            var ts = getTachesProjet(p.id);
            var late = ts.filter(function(t) { return t.statut !== "Termine" && t.date_echeance && t.date_echeance < new Date().toISOString().split("T")[0]; }).length;
            var part = p.partenaire_id ? partenaires.find(function(x) { return x.id === p.partenaire_id; }) : null;
            var sColor = STATUT_COLORS[p.statut] || "#888";
            return React.createElement("div", {
              key: p.id,
              onClick: function() { setOpenProjet(p.id); },
              style: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: "16px", cursor: "pointer", transition: "box-shadow .15s", borderTop: "3px solid " + sColor },
              onMouseEnter: function(e) { e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.1)"; },
              onMouseLeave: function(e) { e.currentTarget.style.boxShadow = "none"; }
            },
              React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 } },
                React.createElement("div", { style: { fontWeight: 700, fontSize: 14, color: "#1a1a1a", lineHeight: 1.3, flex: 1, marginRight: 8 } }, p.nom),
                React.createElement("button", { onClick: function(e) { e.stopPropagation(); setEditProjet(p); }, style: { background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 15, padding: "0 2px", flexShrink: 0 } }, "✏️")
              ),
              p.description && React.createElement("div", { style: { fontSize: 12, color: "#888", marginBottom: 10, lineHeight: 1.4 } }, p.description.length > 80 ? p.description.slice(0, 80) + "…" : p.description),
              // Tags
              React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 } },
                React.createElement("span", { style: { background: sColor + "18", color: sColor, fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 10 } }, p.statut || "En cours"),
                p.theme && React.createElement("span", { style: { background: "#f0f0f0", fontSize: 11, padding: "2px 8px", borderRadius: 10 } }, p.theme),
                part && React.createElement("span", { style: { background: "#f0f0f0", fontSize: 11, padding: "2px 8px", borderRadius: 10 } }, "🏢 " + part.nom),
                late > 0 && React.createElement("span", { style: { background: "#FEE2E2", color: "#A32D2D", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 10 } }, "⚠️ " + late + " en retard")
              ),
              // Barre avancement
              React.createElement("div", null,
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 11, color: "#888", marginBottom: 3 } },
                  React.createElement("span", null, ts.length + " tâche" + (ts.length !== 1 ? "s" : "")),
                  React.createElement("span", { style: { fontWeight: 700, color: avc === 100 ? "#1D9E75" : "#555" } }, avc + "%")
                ),
                React.createElement("div", { style: { background: "#e8e8e8", borderRadius: 4, height: 5 } },
                  React.createElement("div", { style: { background: avc === 100 ? "#1D9E75" : sColor, borderRadius: 4, height: 5, width: avc + "%", transition: "width .3s" } })
                )
              )
            );
          })
        ),
    // ── TÂCHES SANS PROJET ──
    tachesSansProjetActives.length > 0 && React.createElement("div", { style: { marginTop: 24, background: "#fff", border: "1px solid #e8e8e8", borderRadius: 12, overflow: "hidden" } },
      React.createElement("div", { style: { padding: "12px 16px", fontWeight: 700, fontSize: 14, borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#FAFAFA" } },
        React.createElement("span", null, "📌 Tâches sans projet (" + tachesSansProjetActives.length + ")"),
        React.createElement("span", { style: { fontSize: 12, color: "#aaa", fontWeight: 400 } }, "Assignez-les à un projet via le modal d'édition")
      ),
      React.createElement("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: 13 } },
        React.createElement("thead", null,
          React.createElement("tr", { style: { background: "#F5F5F5" } },
            React.createElement("th", { style: { padding: "8px 16px", textAlign: "left", fontWeight: 600, color: "#555", fontSize: 12 } }, "Tâche"),
            React.createElement("th", { style: { padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#555", fontSize: 12 } }, "Thème"),
            React.createElement("th", { style: { padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#555", fontSize: 12 } }, "Assigné à"),
            React.createElement("th", { style: { padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#555", fontSize: 12 } }, "Échéance"),
            React.createElement("th", { style: { padding: "8px 12px", textAlign: "center", fontWeight: 600, color: "#555", fontSize: 12 } }, "→ Projet")
          )
        ),
        React.createElement("tbody", null,
          tachesSansProjetActives.map(function(t) {
            var parsed = (function() { try { return JSON.parse(t.description || "{}"); } catch(e) { return {}; } })();
            var theme = parsed.theme || "";
            var isLate = t.date_echeance && t.date_echeance < today2;
            var prog2 = getStepsProgress(t);
            var statAff2 = getTacheStatutAffiche(t);
            return React.createElement("tr", { key: t.id, style: { borderBottom: "1px solid #f5f5f5", background: isLate ? "#FFF8F8" : "#fff" } },
              React.createElement("td", { style: { padding: "9px 16px", color: isLate ? "#A32D2D" : "#1a1a1a", maxWidth: 280, cursor: "pointer" }, onClick: function() { setEditTache(t); } },
                React.createElement("div", { style: { fontWeight: 500, lineHeight: 1.3 } }, (isLate ? "⚠️ " : "") + t.titre),
                React.createElement("span", { style: { fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 10, background: statAff2.bg, color: statAff2.color, display: "inline-block", marginTop: 2 } }, statAff2.label),
                prog2 && React.createElement(StepsBar, { prog: prog2 })
              ),
              React.createElement("td", { style: { padding: "9px 12px" } },
                theme ? React.createElement("span", { style: { background: "#f0f0f0", fontSize: 11, padding: "2px 8px", borderRadius: 10, whiteSpace: "nowrap" } }, theme) : React.createElement("span", { style: { color: "#ddd" } }, "—")
              ),
              React.createElement("td", { style: { padding: "9px 12px", fontSize: 12, color: "#666" } }, t.assigne_a || "—"),
              React.createElement("td", { style: { padding: "9px 12px", fontSize: 12, color: isLate ? "#A32D2D" : "#888", whiteSpace: "nowrap" } },
                t.date_echeance ? new Date(t.date_echeance).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) : "—"
              ),
              React.createElement("td", { style: { padding: "9px 12px", textAlign: "center" } },
                React.createElement("button", { onClick: function() { setEditTache(t); }, title: "Modifier la tâche", style: { background: "none", border: "1px solid #e0e0e0", borderRadius: 6, cursor: "pointer", fontSize: 13, padding: "2px 7px", color: "#555", marginRight: 6 } }, "✏️"),
                React.createElement("select", {
                  value: "",
                  onChange: function(e) {
                    var pid = e.target.value;
                    if (!pid) return;
                    sbUpdate("taches", t.id, { projet_id: pid }).then(function() {
                      onTacheUpdated(Object.assign({}, t, { projet_id: pid }));
                    });
                  },
                  style: { fontSize: 11, padding: "4px 6px", borderRadius: 6, border: "1px solid #e0e0e0", cursor: "pointer", maxWidth: 160, background: "#fff" }
                },
                  React.createElement("option", { value: "" }, "Choisir…"),
                  projets.filter(function(p) { return p.statut !== "Terminé"; }).map(function(p) {
                    return React.createElement("option", { key: p.id, value: p.id }, p.nom.length > 30 ? p.nom.slice(0, 30) + "…" : p.nom);
                  })
                )
              )
            );
          })
        )
      )
    ),
    // Modal edit tâche sans projet
    editTache && React.createElement(TacheEditModal, {
      tache: editTache,
      partenaires: partenaires,
      projets: projets,
      onClose: function() { setEditTache(null); },
      onSave: function(updated) { onTacheUpdated(updated); setEditTache(null); },
      onToggle: function(t) { onTacheUpdated(t); }
    }),
    // Modal nouveau/edit projet
    (newProjet || editProjet) && React.createElement(ProjetModal, {
      projet: editProjet,
      partenaires: partenaires,
      onClose: function() { setNewProjet(false); setEditProjet(null); },
      onSave: function(p) {
        if (editProjet) { onProjetUpdated(p); }
        else { onProjetCreated(p); }
        setNewProjet(false); setEditProjet(null);
      }
    })
  );
}

function ProjetModal(props) {
  var projet = props.projet || null;
  var partenaires = props.partenaires || [];
  var onClose = props.onClose;
  var onSave = props.onSave;
  var EMPTY = { nom: "", description: "", theme: "", statut: "En cours", priorite: "Moyenne", partenaire_id: "", responsable: "", date_cible: "" };
  var fs = useState(projet ? { nom: projet.nom || "", description: projet.description || "", theme: projet.theme || "", statut: projet.statut || "En cours", priorite: projet.priorite || "Moyenne", partenaire_id: projet.partenaire_id || "", responsable: projet.responsable || "", date_cible: projet.date_cible || "" } : EMPTY);
  var form = fs[0]; var setForm = fs[1];
  var savingS = useState(false); var saving = savingS[0]; var setSaving = savingS[1];
  function set(k, v) { setForm(function(prev) { return Object.assign({}, prev, {[k]: v}); }); }

  function handleSave() {
    if (!form.nom.trim()) return;
    setSaving(true);
    var payload = { nom: form.nom, description: form.description || null, theme: form.theme || null, statut: form.statut, priorite: form.priorite, partenaire_id: form.partenaire_id || null, responsable: form.responsable || null, date_cible: form.date_cible || null };
    var p = projet
      ? sbUpdate("projets", projet.id, payload).then(function() { return Object.assign({}, projet, payload); })
      : sbInsert("projets", payload).then(function(rows) { return rows[0]; });
    p.then(function(saved) { setSaving(false); onSave(saved); })
     .catch(function(e) { setSaving(false); alert(e.message); });
  }

  return React.createElement(Modal, { open: true, onClose: onClose, title: projet ? "✏️ Modifier le projet" : "🗂 Nouveau projet" },
    React.createElement(Field, { label: "Nom du projet *" },
      React.createElement("input", { style: inp, value: form.nom, onChange: function(e) { set("nom", e.target.value); }, placeholder: "Ex: Recrutement coachs 2027, Partenariat Andros…" })
    ),
    React.createElement(Field, { label: "Description" },
      React.createElement("textarea", { style: Object.assign({}, inp, { resize: "vertical", minHeight: 60, fontFamily: "inherit" }), value: form.description, onChange: function(e) { set("description", e.target.value); }, placeholder: "Objectif, contexte, résultat attendu…" })
    ),
    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 } },
      React.createElement(Field, { label: "Thème" },
        React.createElement("select", { style: sel, value: form.theme, onChange: function(e) { set("theme", e.target.value); } },
          React.createElement("option", { value: "" }, "— Sélectionner —"),
          THEMES_RCN.map(function(t) { return React.createElement("option", { key: t, value: t }, t); })
        )
      ),
      React.createElement(Field, { label: "Statut" },
        React.createElement("select", { style: sel, value: form.statut, onChange: function(e) { set("statut", e.target.value); } },
          ["En cours", "En pause", "Terminé", "Archivé"].map(function(s) { return React.createElement("option", { key: s, value: s }, s); })
        )
      )
    ),
    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 } },
      React.createElement(Field, { label: "Partenaire lié (optionnel)" },
        React.createElement("select", { style: sel, value: form.partenaire_id, onChange: function(e) { set("partenaire_id", e.target.value); } },
          React.createElement("option", { value: "" }, "— Aucun (projet interne) —"),
          partenaires.map(function(p) { return React.createElement("option", { key: p.id, value: p.id }, p.nom); })
        )
      ),
      React.createElement(Field, { label: "Responsable" },
        React.createElement("select", { style: sel, value: form.responsable, onChange: function(e) { set("responsable", e.target.value); } },
          React.createElement("option", { value: "" }, "—"),
          MEMBRES.map(function(m) { return React.createElement("option", { key: m, value: m }, m); })
        )
      )
    ),
    React.createElement(Field, { label: "Date cible" },
      React.createElement("input", { type: "date", style: inp, value: form.date_cible, onChange: function(e) { set("date_cible", e.target.value); } })
    ),
    React.createElement("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 } },
      React.createElement("button", { onClick: onClose, style: btnS }, "Annuler"),
      React.createElement("button", { onClick: handleSave, disabled: saving || !form.nom.trim(), style: Object.assign({}, btnP, { opacity: (saving || !form.nom.trim()) ? 0.5 : 1 }) }, saving ? "Enregistrement…" : "Enregistrer")
    )
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────
function Dashboard(props) {
  var setTab = props.setTab || function() {};
  var setOpenTacheModal = props.setOpenTacheModal || function() {};
  var dashView = props.dashView || "general";
  var setDashView = props.setDashView || function() {};
  var s = useState(null); var data = s[0]; var setData = s[1];
  var ls = useState(true); var loading = ls[0]; var setLoading = ls[1];
  var dashFicheState = useState(null); var dashFicheId = dashFicheState[0]; var setDashFicheId = dashFicheState[1];
  var dashEvtState = useState(null); var dashEvtId = dashEvtState[0]; var setDashEvtId = dashEvtState[1];

  useEffect(function() {
    var todayStr = new Date().toISOString().split("T")[0];
    // Sync Gmail en arrière-plan au chargement (capte les réponses envoyées depuis Gmail)
    fetch("/api/gmail-sync", { method: "POST" })
      .then(function() {
        // Recharger les contacts_detectes après sync
        sbFetch("contacts_detectes", { select: "*", filter: "ignored=eq.false", order: "date_detection.desc" })
          .then(function(cd) { setData(function(prev) { return prev ? Object.assign({}, prev, { contactsDetectes: cd || [] }) : prev; }); })
          .catch(function() {});
      })
      .catch(function() {});
    Promise.all([
      sbFetch("evenements", { select: "*" }),
      sbFetch("depenses", { select: "*" }),
      sbFetch("revenus", { select: "*" }),
      sbFetch("coaches", { select: "*", filter: "statut=eq.Actif" }),
      sbFetch("partenaires", { select: "*" }),
      sbFetch("taches", { select: "*", filter: "statut=neq.Termine", order: "date_echeance.asc" }),
      sbFetch("taches", { select: "*", filter: "statut=eq.Termine", order: "date_completion.desc" }),
      sbFetch("actions_partenaires", { select: "*", filter: "statut=eq.En+attente", order: "date_prevue.asc" }),
      sbFetch("emails", { select: "id,de,a,sujet,date_reception,lu,type,importance,partenaire_id,note,en_suivi", filter: "type=eq.recu", order: "date_reception.desc" }),
      sbFetch("actions_partenaires", { select: "id,partenaire_id,date_prevue,statut", filter: "statut=eq.Confirme", order: "date_prevue.desc" }),
      sbFetch("contacts_detectes", { select: "*", filter: "ignored=eq.false", order: "date_detection.desc" }),
      sbFetch("projets", { select: "*", order: "created_at.desc" }),
    ]).then(function(r) {
      var allTaches = r[5];
      var tachesTerminees = r[6] || [];
      var tachesGenerales = allTaches.filter(function(t) { return !t.evenement_id; });
      var tachesEvenements = allTaches.filter(function(t) { return !!t.evenement_id; });
      var allParts = r[4] || [];
      var allActionsConfirm = r[9] || [];
      var allEmails = r[8] || [];
      // Calculer relances: partenaires actifs/prospect/à relancer sans contact depuis 14j
      var limit14 = new Date(); limit14.setDate(limit14.getDate() - 14);
      var limit14Str = limit14.toISOString().split("T")[0];
      var partsActifs = allParts.filter(function(p) {
        return p.statut === "Actif" || p.statut === "A relancer" || p.statut === "Prospect";
      });
      var relancesDash = partsActifs.map(function(p) {
        var lastAction = allActionsConfirm.filter(function(a) { return a.partenaire_id === p.id; })[0];
        var lastEmail = allEmails.filter(function(e) { return e.partenaire_id === p.id; })[0];
        var lastActionDate = lastAction ? lastAction.date_prevue : null;
        var lastEmailDate = lastEmail ? (lastEmail.date_reception || "").split("T")[0] : null;
        var lastContact = null;
        if (lastActionDate && lastEmailDate) lastContact = lastActionDate > lastEmailDate ? lastActionDate : lastEmailDate;
        else lastContact = lastActionDate || lastEmailDate;
        var joursDepuis = lastContact ? Math.floor((new Date(todayStr) - new Date(lastContact)) / 86400000) : null;
        return Object.assign({}, p, { lastContact: lastContact, joursDepuis: joursDepuis });
      }).filter(function(p) {
        return !p.lastContact || p.lastContact <= limit14Str;
      }).sort(function(a, b) {
        if (a.joursDepuis === null && b.joursDepuis === null) return a.nom > b.nom ? 1 : -1;
        if (a.joursDepuis === null) return -1;
        if (b.joursDepuis === null) return 1;
        return b.joursDepuis - a.joursDepuis;
      });
      setData({ evenements: r[0], depenses: r[1], revenus: r[2], coaches: r[3], partenaires: allParts, taches: tachesGenerales, tachesEvt: tachesEvenements, tachesTerminees: tachesTerminees, actions: r[7], emails: allEmails, relances: relancesDash, contactsDetectes: r[10] || [], projets: r[11] || [] });
      setLoading(false);
    }).catch(function() { setLoading(false); });
  }, []);

  var dashToggleTache = useState([]); var toggledTaches = dashToggleTache[0]; var setToggledTaches = dashToggleTache[1];

  function handleDashToggle(t) {
    console.log("[toggle] id=", t.id, "statut=", t.statut, "type=", typeof t.id);
    if (!t.id || typeof t.id !== "string") { console.error("[toggle] id invalide", t); return; }
    // Mise à jour optimiste : retirer la tâche de la liste
    setData(function(prev) {
      var newTaches = (prev.taches || []).filter(function(x) { return x.id !== t.id; });
      console.log("[toggle] avant:", prev.taches ? prev.taches.length : 0, "après:", newTaches.length);
      return Object.assign({}, prev, { taches: newTaches });
    });
    sbUpdate("taches", t.id, { statut: "Termine", date_completion: new Date().toISOString() })
      .then(function() { console.log("[toggle] Supabase OK"); })
      .catch(function(err) {
        console.error("[toggle] Supabase erreur:", err.message);
        setData(function(prev) { return Object.assign({}, prev, { taches: (prev.taches || []).concat(t) }); });
        alert("Erreur : " + (err.message || err));
      });
  }

  function handleDashToggleAction(a) {
    setData(function(prev) { return Object.assign({}, prev, { actions: (prev.actions || []).filter(function(x) { return x.id !== a.id; }) }); });
    sbUpdate("actions_partenaires", a.id, { statut: "Confirme" });
  }

  function handleDashToggleEvtTask(t) {
    setData(function(prev) { return Object.assign({}, prev, { tachesEvt: (prev.tachesEvt || []).filter(function(x) { return x.id !== t.id; }) }); });
    sbUpdate("taches", t.id, { statut: "Confirme" });
  }

  // Modal nouvelle tâche (géré dans le Dashboard)
  var tModal = useState(false); var tacheModal = tModal[0]; var setTacheModal = tModal[1];
  var TEMPTY = { titre: "", description: "", theme: "", interlocuteur: "", priorite: "Haute", date_echeance: "", assigne_par: "", assigne_a: "Gavin", partenaire_id: "", partenaire_nom_temp: "", commentaires: "" };
  var tForm = useState(TEMPTY); var tacheForm = tForm[0]; var setTacheForm = tForm[1];
  var tSearch = useState(""); var partSearch = tSearch[0]; var setPartSearch = tSearch[1];
  var tDrop = useState(false); var showDrop = tDrop[0]; var setShowDrop = tDrop[1];
  function tset(k, v) { setTacheForm(Object.assign({}, tacheForm, { [k]: v })); }
  function handleAddTache() {
    var meta = JSON.stringify({ theme: tacheForm.theme || null, interlocuteur: tacheForm.interlocuteur || null, priorite_code: { Urgente:"P1", Haute:"P1", Moyenne:"P2", Basse:"P3" }[tacheForm.priorite] || "P2", commentaires: tacheForm.commentaires || null });
    var payload = { titre: tacheForm.titre, description: meta, priorite: tacheForm.priorite, statut: "A faire", date_echeance: tacheForm.date_echeance || null, assigne_par: tacheForm.assigne_par, assigne_a: tacheForm.assigne_a, partenaire_id: tacheForm.partenaire_id || null, partenaire_nom_temp: tacheForm.partenaire_nom_temp || null };
    sbInsert("taches", payload).then(function(rows) {
      setData(Object.assign({}, data, { taches: [rows[0]].concat(data.taches || []) }));
      setTacheModal(false); setTacheForm(TEMPTY); setPartSearch("");
    }).catch(function(e) { alert(e.message); });
  }
  var filteredParts = (data ? data.partenaires || [] : []).filter(function(p) { return partSearch.length >= 2 && p.nom.toLowerCase().indexOf(partSearch.toLowerCase()) !== -1; });

  var aattState = useState(0); var actionsEnAttente = aattState[0]; var setActionsEnAttente = aattState[1];
  useEffect(function() {
    var tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    sbFetch("actions_partenaires", {
      select: "id",
      filter: "statut=eq.En+attente&date_prevue=lte." + tomorrow,
    }).then(function(rows) { setActionsEnAttente(rows.length); }).catch(function() {});
  }, []);

  if (loading || !data) return <Spinner />;

  var now = new Date();
  var moisDebut = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  var moisFin = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();
  var anneeDebut = new Date(now.getFullYear(), 0, 1).toISOString();
  var revMois = data.revenus.filter(function(r) { return r.date_reception >= moisDebut; }).reduce(function(s, r) { return s + Number(r.montant); }, 0);
  var depMois = data.depenses.filter(function(d) { return d.date_depense >= moisDebut; }).reduce(function(s, d) { return s + Number(d.montant); }, 0);
  var evtMoisList = data.evenements.filter(function(e) { return e.date_debut >= moisDebut && e.date_debut <= moisFin; }).sort(function(a,b){ return a.date_debut > b.date_debut ? 1 : -1; });
  var evtMois = evtMoisList.length;
  var evtAnneeList = data.evenements.filter(function(e) { return e.date_debut >= anneeDebut; });
  var evtAnnee = evtAnneeList.length;
  var enfants = data.evenements.reduce(function(s, e) { return s + (Number(e.nombre_enfants_presents) || 0); }, 0);
  var tachesRetard = data.taches.filter(function(t) { return t.statut !== "Termine" && t.date_echeance && t.date_echeance < now.toISOString().split("T")[0]; }).length;
  var byType = function(t) { return data.partenaires.filter(function(p) { return p.type === t && p.statut === "Actif"; }).length; };
  var sponsors = data.partenaires.filter(function(p) { return p.type === "Sponsor"; });
  var valeur = sponsors.filter(function(s) { return s.statut === "Actif"; }).reduce(function(sum, s) { return sum + Number(s.montant_annuel || 0); }, 0);
  var totalPending = (data.taches || []).length + (data.actions || []).length + (data.tachesEvt || []).length;
  var nbRelances = (data.relances || []).length;
  var nbTachesRetard = (data.taches || []).filter(function(t) { return t.statut !== "Termine" && t.statut !== "Annule" && t.date_echeance && t.date_echeance < todayStr; }).length;

  // Prochains événements : à venir + confirmés (les 5 prochains)
  var todayStr = now.toISOString().split("T")[0];
  var prochains = data.evenements
    .filter(function(e) { return e.date_debut && e.date_debut.split("T")[0] >= todayStr && (e.confirmation_statut === "Confirmé" || e.confirmation_statut === "Confirme"); })
    .sort(function(a,b){ return a.date_debut > b.date_debut ? 1 : -1; })
    .slice(0, 5);

  var MOIS_FR = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
  var CONF_COLOR = { "Confirmé": "#1D9E75", "Confirme": "#1D9E75", "En attente": "#BA7517", "Annulé": "#A32D2D" };
  var TYPE_EVT_COLOR = { Planifie: "#C8102E", "En cours": "#9B1C1C", Termine: "#1D9E75", Annule: "#A32D2D" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 4, background: "#2a2a2a", borderRadius: 10, padding: 4, alignSelf: "flex-start" }}>
        <button onClick={function() { setDashView("general"); }} style={{ padding: "7px 20px", borderRadius: 7, border: "none", background: dashView === "general" ? "#C8102E" : "transparent", color: dashView === "general" ? "#fff" : "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 14, fontWeight: dashView === "general" ? 600 : 400 }}>📊 Vue générale</button>
        <button onClick={function() { setDashView("taches"); }} style={{ position: "relative", padding: "7px 20px", borderRadius: 7, border: "none", background: dashView === "taches" ? "#C8102E" : "transparent", color: dashView === "taches" ? "#fff" : "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 14, fontWeight: dashView === "taches" ? 600 : 400 }}>
          📋 Tâches{totalPending > 0 ? " (" + totalPending + ")" : ""}
          {nbTachesRetard > 0 && <span style={{ position: "absolute", top: 2, right: 2, background: "#E24B4A", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 10, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>{nbTachesRetard > 9 ? "9+" : nbTachesRetard}</span>}
        </button>
        <button onClick={function() { setDashView("relances"); }} style={{ position: "relative", padding: "7px 20px", borderRadius: 7, border: "none", background: dashView === "relances" ? "#C8102E" : "transparent", color: dashView === "relances" ? "#fff" : "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 14, fontWeight: dashView === "relances" ? 600 : 400 }}>
          🔁 Relances
          {nbRelances > 0 && <span style={{ position: "absolute", top: 2, right: 2, background: "#E24B4A", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 10, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>{nbRelances > 9 ? "9+" : nbRelances}</span>}
        </button>
        <button onClick={function() { setDashView("contacts"); }} style={{ position: "relative", padding: "7px 20px", borderRadius: 7, border: "none", background: dashView === "contacts" ? "#C8102E" : "transparent", color: dashView === "contacts" ? "#fff" : "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 14, fontWeight: dashView === "contacts" ? 600 : 400 }}>
          👤 Contacts
          {(data.contactsDetectes || []).length > 0 && <span style={{ position: "absolute", top: 2, right: 2, background: "#F59E0B", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 10, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>{(data.contactsDetectes || []).length > 9 ? "9+" : (data.contactsDetectes || []).length}</span>}
        </button>
        <button onClick={function() { setDashView("projets"); }} style={{ position: "relative", padding: "7px 20px", borderRadius: 7, border: "none", background: dashView === "projets" ? "#C8102E" : "transparent", color: dashView === "projets" ? "#fff" : "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 14, fontWeight: dashView === "projets" ? 600 : 400 }}>
          🗂 Projets{data && data.projets && data.projets.length > 0 ? " (" + data.projets.length + ")" : ""}
          {nbTachesRetard > 0 && <span style={{ position: "absolute", top: 2, right: 2, background: "#E24B4A", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 10, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>{nbTachesRetard > 9 ? "9+" : nbTachesRetard}</span>}
        </button>
        <button onClick={function() { setDashView("report"); }} style={{ padding: "7px 20px", borderRadius: 7, border: "none", background: dashView === "report" ? "#C8102E" : "transparent", color: dashView === "report" ? "#fff" : "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 14, fontWeight: dashView === "report" ? 600 : 400 }}>📋 Report</button>
      </div>
      <div style={{ display: dashView === "taches" ? "block" : "none" }}>
        <TachesWidget taches={data.taches || []} partenaires={data.partenaires || []} projets={data.projets || []} actions={data.actions || []} tachesEvt={data.tachesEvt || []} evenements={data.evenements || []} emails={(data.emails || []).filter(function(e) { if (e.lu && !e.en_suivi) return false; var d = e.date_reception ? e.date_reception.split("T")[0] : null; return d && d >= "2026-11-15"; })} onAdd={function() { setTacheModal(true); }} onToggle={handleDashToggle} onToggleAction={handleDashToggleAction} onToggleEvtTask={handleDashToggleEvtTask} setTab={setTab} onOpenFiche={function(id) { setDashFicheId(id); }} onOpenEvt={function(id) { setDashEvtId(id); }} onUpdateTache={function(updated) { setData(function(prev) { return Object.assign({}, prev, { taches: (prev.taches || []).map(function(t) { return t.id === updated.id ? updated : t; }) }); }); }} onPartenaireCreated={function(newP) { setData(function(prev) { return Object.assign({}, prev, { partenaires: (prev.partenaires || []).concat(newP) }); }); }} onToggleEmail={function(emailId) { setData(function(prev) { return Object.assign({}, prev, { emails: (prev.emails || []).map(function(e) { return e.id === emailId ? Object.assign({}, e, { lu: true }) : e; }) }); }); sbUpdate("emails", emailId, { lu: true }).catch(function(err) { alert("Erreur: " + err.message); }); }} onRefreshEmails={function(cb) { fetch("/api/gmail-sync", { method: "POST" }).then(function() { return sbFetch("emails", { select: "id,de,a,sujet,date_reception,lu,type,importance,partenaire_id,note,en_suivi", filter: "type=eq.recu", order: "date_reception.desc" }); }).then(function(emails) { setData(function(prev) { return Object.assign({}, prev, { emails: emails }); }); if (cb) cb(); }).catch(function(err) { alert("Erreur sync: " + err.message); if (cb) cb(); }); }} />
      </div>

      {/* ── VUE RELANCES PARTENAIRES ── */}
      <div style={{ display: dashView === "relances" ? "flex" : "none", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <SectionTitle>🔁 Relances partenaires à faire</SectionTitle>
          {nbRelances > 0 && <span style={{ fontSize: 13, color: "#888" }}>{nbRelances} partenaire{nbRelances > 1 ? "s" : ""} sans contact depuis 14+ jours</span>}
        </div>
        {nbRelances === 0 ? (
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e0e0e0", padding: "32px 24px", textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#1D9E75" }}>Tous les partenaires sont à jour !</div>
            <div style={{ fontSize: 13, color: "#aaa", marginTop: 4 }}>Aucun partenaire sans contact depuis plus de 14 jours.</div>
          </div>
        ) : (
          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            {(data.relances || []).map(function(p, idx) {
              var urgence = !p.lastContact ? "jamais" : p.joursDepuis >= 30 ? "critique" : "relance";
              var couleur = urgence === "jamais" ? "#7B2D8B" : urgence === "critique" ? "#C8102E" : "#BA7517";
              var MOIS_SH = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];
              function fDate(d) { if (!d) return null; var p2=d.split("-"); return parseInt(p2[2],10) + " " + MOIS_SH[parseInt(p2[1],10)-1]; }
              return (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderBottom: idx < (data.relances||[]).length - 1 ? "1px solid #f4f4f4" : "none" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: couleur, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a" }}>{p.nom}</div>
                    <div style={{ fontSize: 12, color: "#aaa", marginTop: 1 }}>
                      {p.type}{p.contact_nom ? " · " + p.contact_nom : ""}{p.ville ? " · " + p.ville : ""}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 12, color: couleur, fontWeight: 700 }}>
                      {!p.lastContact ? "⚠️ Jamais contacté" : "Dernier contact : " + fDate(p.lastContact) + " (" + p.joursDepuis + "j)"}
                    </div>
                    <span style={{ fontSize: 11, background: couleur + "18", color: couleur, border: "1px solid " + couleur + "44", borderRadius: 20, padding: "2px 10px", display: "inline-block", marginTop: 4 }}>
                      {urgence === "jamais" ? "Jamais contacté" : urgence === "critique" ? "⚠️ Critique (30j+)" : "🔁 À relancer"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── VUE CONTACTS À VALIDER ── */}
      {dashView === "contacts" && <ContactsView contacts={data.contactsDetectes || []} onDataUpdate={function(cd) { setData(function(prev) { return Object.assign({}, prev, { contactsDetectes: cd }); }); }} onCreerFiche={function(c, payload) { sbInsert("partenaires", payload).then(function(rows) { var newP = rows && rows[0]; if (!newP) return; sbUpdate("contacts_detectes", c.id, { ignored: true }); setData(function(prev) { return Object.assign({}, prev, { partenaires: (prev.partenaires || []).concat(newP), contactsDetectes: (prev.contactsDetectes || []).filter(function(x) { return x.id !== c.id; }) }); }); setDashFicheId(newP.id); }).catch(function(err) { alert("Erreur: " + err.message); }); }} onIgnorer={function(c) { sbUpdate("contacts_detectes", c.id, { ignored: true }); setData(function(prev) { return Object.assign({}, prev, { contactsDetectes: (prev.contactsDetectes || []).filter(function(x) { return x.id !== c.id; }) }); }); }} />}
      {dashView === "projets" && <ProjetsView projets={data.projets || []} taches={(data.taches || []).concat(data.tachesTerminees || [])} partenaires={data.partenaires || []} onProjetCreated={function(p) { setData(function(prev) { return Object.assign({}, prev, { projets: [p].concat(prev.projets || []) }); }); }} onProjetUpdated={function(p) { setData(function(prev) { return Object.assign({}, prev, { projets: (prev.projets || []).map(function(x) { return x.id === p.id ? p : x; }) }); }); }} onProjetDeleted={function(id) { setData(function(prev) { return Object.assign({}, prev, { projets: (prev.projets || []).filter(function(x) { return x.id !== id; }) }); }); }} onTacheUpdated={function(updated) { setData(function(prev) { return Object.assign({}, prev, { taches: (prev.taches || []).map(function(t) { return t.id === updated.id ? updated : t; }) }); }); }} />}
      {dashView === "report" && <WeeklyReport taches={(data.taches || []).concat(data.tachesTerminees || [])} partenaires={data.partenaires || []} />}

      <div style={{ display: ["general","evtMois","evtAnnee","part_ONG","part_Shelter","part_Ecole","part_Sponsor","coaches","retard","actions","relances"].indexOf(dashView) >= 0 ? "flex" : "none", flexDirection: "column", gap: 20 }}>

        {/* ── ACTIVITÉS ── */}
        <SectionTitle>Activités</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {/* KPI Ce mois — toggle inline */}
          <div onClick={function() { setDashView(dashView === "evtMois" ? "general" : "evtMois"); }} style={{ background: dashView === "evtMois" ? "#1a1a1a" : "#fff", border: "1px solid " + (dashView === "evtMois" ? "#1a1a1a" : "#e0e0e0"), borderRadius: 12, padding: "16px 18px", cursor: "pointer", transition: "all .15s" }}>
            <span style={{ fontSize: 11, color: dashView === "evtMois" ? "rgba(255,255,255,0.6)" : "#888", textTransform: "uppercase", letterSpacing: 1 }}>Événements ce mois · {MOIS_FR[now.getMonth()]}</span>
            <div style={{ fontSize: 32, fontWeight: 700, color: dashView === "evtMois" ? "#fff" : "#C8102E", lineHeight: 1.2, marginTop: 4 }}>{evtMois}</div>
            <div style={{ fontSize: 11, color: dashView === "evtMois" ? "rgba(255,255,255,0.7)" : "#C8102E", marginTop: 6, fontWeight: 500 }}>{dashView === "evtMois" ? "▲ Masquer" : "▼ Voir le détail"}</div>
          </div>
          {/* KPI Année — toggle inline */}
          <div onClick={function() { setDashView(dashView === "evtAnnee" ? "general" : "evtAnnee"); }} style={{ background: dashView === "evtAnnee" ? "#1a1a1a" : "#fff", border: "1px solid " + (dashView === "evtAnnee" ? "#1a1a1a" : "#e0e0e0"), borderRadius: 12, padding: "16px 18px", cursor: "pointer", transition: "all .15s" }}>
            <span style={{ fontSize: 11, color: dashView === "evtAnnee" ? "rgba(255,255,255,0.6)" : "#888", textTransform: "uppercase", letterSpacing: 1 }}>Cette année · {now.getFullYear()}</span>
            <div style={{ fontSize: 32, fontWeight: 700, color: dashView === "evtAnnee" ? "#fff" : "#C8102E", lineHeight: 1.2, marginTop: 4 }}>{evtAnnee}</div>
            <div style={{ fontSize: 11, color: dashView === "evtAnnee" ? "rgba(255,255,255,0.7)" : "#C8102E", marginTop: 6, fontWeight: 500 }}>{dashView === "evtAnnee" ? "▲ Masquer" : "▼ Voir le détail"}</div>
          </div>
          <KpiCard label="Enfants touchés" value={enfants.toLocaleString()} color="#1D9E75" />
        </div>

        {/* Détail événements du mois — inline sous les KPI */}
        {dashView === "evtMois" && (
          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #f0f0f0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a" }}>Événements de {MOIS_FR[now.getMonth()]} {now.getFullYear()}</span>
              <span style={{ fontSize: 12, color: "#888" }}>{evtMois} événement{evtMois > 1 ? "s" : ""}</span>
            </div>
            <div style={{ padding: "12px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
              {evtMoisList.length === 0 ? <div style={{ fontSize: 13, color: "#aaa", padding: "8px 0" }}>Aucun événement ce mois-ci</div> : evtMoisList.map(function(e) {
                return <DashEvtCard key={e.id} e={e} onGo={function() {}} CONF_COLOR={CONF_COLOR} TYPE_EVT_COLOR={TYPE_EVT_COLOR} MOIS_FR={MOIS_FR} />;
              })}
            </div>
          </div>
        )}

        {/* Détail événements de l'année — inline sous les KPI */}
        {dashView === "evtAnnee" && (
          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #f0f0f0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a" }}>Événements {now.getFullYear()}</span>
              <span style={{ fontSize: 12, color: "#888" }}>{evtAnnee} événement{evtAnnee > 1 ? "s" : ""}</span>
            </div>
            <div style={{ padding: "12px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
              {evtAnneeList.length === 0 ? <div style={{ fontSize: 13, color: "#aaa", padding: "8px 0" }}>Aucun événement cette année</div> : evtAnneeList.map(function(e) {
                return <DashEvtCard key={e.id} e={e} onGo={function() {}} CONF_COLOR={CONF_COLOR} TYPE_EVT_COLOR={TYPE_EVT_COLOR} MOIS_FR={MOIS_FR} />;
              })}
            </div>
          </div>
        )}

        {/* ── PROCHAINS ÉVÉNEMENTS CONFIRMÉS ── */}
        <SectionTitle>Prochains événements confirmés</SectionTitle>
        {prochains.length === 0 ? (
          <div style={{ fontSize: 13, color: "#aaa", padding: "12px 0" }}>Aucun événement confirmé à venir</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {prochains.map(function(e) {
              var dateStr = e.date_debut ? e.date_debut.split("T")[0] : "—";
              var isPast = dateStr < todayStr;
              var daysLeft = Math.ceil((new Date(dateStr) - now) / 86400000);
              return (
                <div key={e.id} onClick={function() { setTab("evenements"); }} style={{ background: "#fff", border: "1px solid #e0e0e0", borderLeft: "4px solid #1D9E75", borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", transition: "box-shadow .15s" }}
                  onMouseEnter={function(el) { el.currentTarget.style.boxShadow="0 2px 12px rgba(0,0,0,0.08)"; }}
                  onMouseLeave={function(el) { el.currentTarget.style.boxShadow="none"; }}>
                  {/* Date badge */}
                  <div style={{ flexShrink: 0, textAlign: "center", background: "#C8102E", color: "#fff", borderRadius: 8, padding: "6px 10px", minWidth: 44 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1 }}>{dateStr.split("-")[2]}</div>
                    <div style={{ fontSize: 10, fontWeight: 500, opacity: 0.85 }}>{MOIS_FR[parseInt(dateStr.split("-")[1],10)-1].slice(0,3).toUpperCase()}</div>
                  </div>
                  {/* Infos */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.titre}</div>
                    <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{e.type}{e.lieu ? " · " + e.lieu : ""}</div>
                  </div>
                  {/* Méta */}
                  <div style={{ flexShrink: 0, textAlign: "right" }}>
                    {e.nombre_enfants_presents > 0 && <div style={{ fontSize: 12, color: "#1D9E75", fontWeight: 600 }}>👦 {e.nombre_enfants_presents}</div>}
                    <div style={{ fontSize: 11, color: daysLeft <= 3 ? "#C8102E" : "#aaa", fontWeight: daysLeft <= 3 ? 700 : 400, marginTop: 2 }}>
                      {daysLeft === 0 ? "Aujourd'hui !" : daysLeft === 1 ? "Demain" : "Dans " + daysLeft + " j"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── PARTENAIRES ACTIFS ── */}
        <SectionTitle>Partenaires actifs</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            { key: "ONG",     label: "🤝 ONG",      color: TYPE_COLOR.ONG },
            { key: "Shelter", label: "🏠 Shelters",  color: TYPE_COLOR.Shelter },
            { key: "Ecole",   label: "🏫 Écoles",    color: TYPE_COLOR.Ecole },
            { key: "Sponsor", label: "💼 Sponsors",  color: TYPE_COLOR.Sponsor },
          ].map(function(item) {
            var active = dashView === "part_" + item.key;
            var count = byType(item.key);
            return (
              <div key={item.key} onClick={function() { setDashView(active ? "general" : "part_" + item.key); }} style={{ background: active ? "#1a1a1a" : "#fff", border: "1px solid " + (active ? "#1a1a1a" : "#e0e0e0"), borderRadius: 12, padding: "16px 18px", cursor: "pointer", transition: "all .15s" }}>
                <span style={{ fontSize: 11, color: active ? "rgba(255,255,255,0.6)" : "#888", textTransform: "uppercase", letterSpacing: 1 }}>{item.label}</span>
                <div style={{ fontSize: 28, fontWeight: 700, color: active ? "#fff" : item.color, lineHeight: 1.2, marginTop: 4 }}>{count}</div>
                <div style={{ fontSize: 11, color: active ? "rgba(255,255,255,0.7)" : item.color, marginTop: 6, fontWeight: 500 }}>{active ? "▲ Masquer" : "▼ Voir la liste"}</div>
              </div>
            );
          })}
        </div>

        {/* Détail partenaires inline */}
        {["ONG","Shelter","Ecole","Sponsor"].map(function(type) {
          if (dashView !== "part_" + type) return null;
          var list = data.partenaires.filter(function(p) { return p.type === type && p.statut === "Actif"; });
          var tc = TYPE_COLOR[type];
          return (
            <div key={type} style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "14px 18px", borderBottom: "1px solid #f0f0f0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a" }}>{TYPE_ICON[type]} {type}s actifs</span>
                <span style={{ fontSize: 12, color: "#888" }}>{list.length} partenaire{list.length > 1 ? "s" : ""}</span>
              </div>
              {list.length === 0 ? (
                <div style={{ padding: "16px 18px", fontSize: 13, color: "#aaa" }}>Aucun {type} actif</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {list.map(function(p) {
                    return (
                      <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderBottom: "1px solid #f4f4f4" }}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: tc, flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>{p.nom}</div>
                          {p.contact_nom && <div style={{ fontSize: 11, color: "#aaa" }}>{p.contact_nom}{p.ville ? " · " + p.ville : ""}</div>}
                        </div>
                        {p.contact_email && <div style={{ fontSize: 11, color: "#888", display: "none" }}>{p.contact_email}</div>}
                        <Badge s={p.statut} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* ── OPÉRATIONS ── */}
        <SectionTitle>Opérations</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {/* Coaches actifs */}
          <div onClick={function() { setDashView(dashView === "coaches" ? "general" : "coaches"); }} style={{ background: dashView === "coaches" ? "#1a1a1a" : "#fff", border: "1px solid " + (dashView === "coaches" ? "#1a1a1a" : "#e0e0e0"), borderRadius: 12, padding: "16px 18px", cursor: "pointer", transition: "all .15s" }}>
            <span style={{ fontSize: 11, color: dashView === "coaches" ? "rgba(255,255,255,0.6)" : "#888", textTransform: "uppercase", letterSpacing: 1 }}>Coaches actifs</span>
            <div style={{ fontSize: 28, fontWeight: 700, color: dashView === "coaches" ? "#fff" : "#1D9E75", lineHeight: 1.2, marginTop: 4 }}>{data.coaches.length}</div>
            <div style={{ fontSize: 11, color: dashView === "coaches" ? "rgba(255,255,255,0.7)" : "#1D9E75", marginTop: 6, fontWeight: 500 }}>{dashView === "coaches" ? "▲ Masquer" : "▼ Voir la liste"}</div>
          </div>
          {/* Tâches en retard */}
          <div onClick={function() { setDashView(dashView === "retard" ? "general" : "retard"); }} style={{ background: dashView === "retard" ? "#1a1a1a" : "#fff", border: "1px solid " + (dashView === "retard" ? "#1a1a1a" : "#e0e0e0"), borderRadius: 12, padding: "16px 18px", cursor: "pointer", transition: "all .15s" }}>
            <span style={{ fontSize: 11, color: dashView === "retard" ? "rgba(255,255,255,0.6)" : "#888", textTransform: "uppercase", letterSpacing: 1 }}>Tâches en retard</span>
            <div style={{ fontSize: 28, fontWeight: 700, color: dashView === "retard" ? "#fff" : (tachesRetard > 0 ? "#A32D2D" : "#1D9E75"), lineHeight: 1.2, marginTop: 4 }}>{tachesRetard}</div>
            <div style={{ fontSize: 11, color: dashView === "retard" ? "rgba(255,255,255,0.7)" : (tachesRetard > 0 ? "#A32D2D" : "#aaa"), marginTop: 6, fontWeight: 500 }}>{dashView === "retard" ? "▲ Masquer" : (tachesRetard > 0 ? "▼ Voir le détail" : "Aucune")}</div>
          </div>
          {/* Actions en attente */}
          <div onClick={function() { setDashView(dashView === "actions" ? "general" : "actions"); }} style={{ background: dashView === "actions" ? "#1a1a1a" : "#fff", border: "1px solid " + (dashView === "actions" ? "#1a1a1a" : "#e0e0e0"), borderRadius: 12, padding: "16px 18px", cursor: "pointer", transition: "all .15s" }}>
            <span style={{ fontSize: 11, color: dashView === "actions" ? "rgba(255,255,255,0.6)" : "#888", textTransform: "uppercase", letterSpacing: 1 }}>⏳ Actions en attente</span>
            <div style={{ fontSize: 28, fontWeight: 700, color: dashView === "actions" ? "#fff" : (actionsEnAttente > 0 ? "#BA7517" : "#888"), lineHeight: 1.2, marginTop: 4 }}>{actionsEnAttente}</div>
            <div style={{ fontSize: 11, color: dashView === "actions" ? "rgba(255,255,255,0.7)" : (actionsEnAttente > 0 ? "#BA7517" : "#aaa"), marginTop: 6, fontWeight: 500 }}>{dashView === "actions" ? "▲ Masquer" : (actionsEnAttente > 0 ? "▼ Voir le détail" : "Aucune")}</div>
          </div>
          {/* Relances partenaires */}
          <div onClick={function() { setDashView("relances"); }} style={{ background: dashView === "relances" ? "#1a1a1a" : "#fff", border: "2px solid " + (dashView === "relances" ? "#1a1a1a" : (nbRelances > 0 ? "#C8102E" : "#e0e0e0")), borderRadius: 12, padding: "16px 18px", cursor: "pointer", transition: "all .15s", position: "relative" }}>
            {nbRelances > 0 && dashView !== "relances" && <span style={{ position: "absolute", top: 10, right: 12, background: "#C8102E", color: "#fff", borderRadius: "50%", width: 20, height: 20, fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{nbRelances > 9 ? "9+" : nbRelances}</span>}
            <span style={{ fontSize: 11, color: dashView === "relances" ? "rgba(255,255,255,0.6)" : "#888", textTransform: "uppercase", letterSpacing: 1 }}>🔁 Relances</span>
            <div style={{ fontSize: 28, fontWeight: 700, color: dashView === "relances" ? "#fff" : (nbRelances > 0 ? "#C8102E" : "#1D9E75"), lineHeight: 1.2, marginTop: 4 }}>{nbRelances}</div>
            <div style={{ fontSize: 11, color: dashView === "relances" ? "rgba(255,255,255,0.7)" : (nbRelances > 0 ? "#C8102E" : "#aaa"), marginTop: 6, fontWeight: 500 }}>{dashView === "relances" ? "▲ Masquer" : (nbRelances > 0 ? "▼ Partenaires à relancer" : "Tout est à jour ✅")}</div>
          </div>
        </div>

        {/* Détail coaches inline */}
        {dashView === "coaches" && (
          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a" }}>🏉 Coaches actifs</span>
              <span style={{ fontSize: 12, color: "#888" }}>{data.coaches.length} coach{data.coaches.length > 1 ? "es" : ""}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {data.coaches.map(function(c) {
                return (
                  <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderBottom: "1px solid #f4f4f4" }}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#1D9E7522", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#1D9E75", flexShrink: 0 }}>
                      {(c.prenom||"?")[0]}{(c.nom||"")[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>{c.prenom} {c.nom}</div>
                      <div style={{ fontSize: 11, color: "#aaa" }}>{c.role}{c.pays ? " · " + c.pays : ""}</div>
                    </div>
                    <div style={{ fontSize: 11, color: "#888" }}>{c.sessions_completees || 0} sessions</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Détail tâches en retard inline */}
        {dashView === "retard" && (
          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#A32D2D" }}>⚠️ Tâches en retard</span>
              <span style={{ fontSize: 12, color: "#888" }}>{tachesRetard} tâche{tachesRetard > 1 ? "s" : ""}</span>
            </div>
            {tachesRetard === 0 ? (
              <div style={{ padding: "16px 18px", fontSize: 13, color: "#aaa" }}>Aucune tâche en retard 🎉</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {data.taches.filter(function(t) { return t.statut !== "Termine" && t.date_echeance && t.date_echeance < now.toISOString().split("T")[0]; }).map(function(t) {
                  var retardDays = Math.ceil((now - new Date(t.date_echeance)) / 86400000);
                  return (
                    <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderBottom: "1px solid #f4f4f4" }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#A32D2D", flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>{t.titre}</div>
                        <div style={{ fontSize: 11, color: "#aaa" }}>Échéance : {t.date_echeance}{t.assigne_a ? " · " + t.assigne_a : ""}</div>
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#A32D2D", background: "#A32D2D11", padding: "2px 8px", borderRadius: 20, whiteSpace: "nowrap" }}>+{retardDays}j</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Détail actions en attente inline */}
        {dashView === "actions" && (
          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#BA7517" }}>⏳ Actions en attente</span>
              <span style={{ fontSize: 12, color: "#888" }}>{actionsEnAttente} action{actionsEnAttente > 1 ? "s" : ""}</span>
            </div>
            {actionsEnAttente === 0 ? (
              <div style={{ padding: "16px 18px", fontSize: 13, color: "#aaa" }}>Aucune action en attente</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {(data.actions || []).map(function(a) {
                  var p = data.partenaires.find(function(x) { return x.id === a.partenaire_id; });
                  var isLate = a.date_prevue < now.toISOString().split("T")[0];
                  return (
                    <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderBottom: "1px solid #f4f4f4" }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: isLate ? "#A32D2D" : "#BA7517", flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>{a.titre}</div>
                        <div style={{ fontSize: 11, color: "#aaa" }}>{p ? p.nom + " · " : ""}{a.date_prevue}</div>
                      </div>
                      {isLate && <span style={{ fontSize: 11, fontWeight: 700, color: "#A32D2D", background: "#A32D2D11", padding: "2px 8px", borderRadius: 20 }}>En retard</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Détail relances partenaires inline */}
        {dashView === "relances" && (
          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#C8102E" }}>🔁 Relances partenaires</span>
              <span style={{ fontSize: 12, color: "#888" }}>{nbRelances} partenaire{nbRelances > 1 ? "s" : ""} sans contact depuis 14+ jours</span>
            </div>
            {nbRelances === 0 ? (
              <div style={{ padding: "16px 18px", fontSize: 13, color: "#1D9E75", fontWeight: 600 }}>✅ Tous les partenaires sont à jour !</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {(data.relances || []).slice(0, 15).map(function(p, idx) {
                  var urgence = !p.lastContact ? "jamais" : p.joursDepuis >= 30 ? "critique" : "relance";
                  var couleur = urgence === "jamais" ? "#7B2D8B" : urgence === "critique" ? "#C8102E" : "#BA7517";
                  var MOIS_SH2 = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];
                  function fD(d) { if (!d) return null; var pts=d.split("-"); return parseInt(pts[2],10) + " " + MOIS_SH2[parseInt(pts[1],10)-1]; }
                  return (
                    <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderBottom: idx < (data.relances||[]).slice(0,15).length - 1 ? "1px solid #f4f4f4" : "none" }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: couleur, flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>{p.nom}</div>
                        <div style={{ fontSize: 11, color: "#aaa" }}>{p.type}{p.contact_nom ? " · " + p.contact_nom : ""}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 12, color: couleur, fontWeight: 700 }}>
                          {!p.lastContact ? "Jamais contacté" : fD(p.lastContact) + " (" + p.joursDepuis + "j)"}
                        </div>
                        <span style={{ fontSize: 10, background: couleur + "18", color: couleur, border: "1px solid " + couleur + "44", borderRadius: 20, padding: "1px 8px", display: "inline-block", marginTop: 3 }}>
                          {urgence === "jamais" ? "⚠️ Jamais" : urgence === "critique" ? "🔴 Critique" : "🔁 Relancer"}
                        </span>
                      </div>
                    </div>
                  );
                })}
                {(data.relances||[]).length > 15 && (
                  <div style={{ padding: "10px 18px", fontSize: 12, color: "#888", textAlign: "center", background: "#f9f9f9" }}>
                    + {(data.relances||[]).length - 15} autres · Voir la vue complète dans Relances
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>

      {/* MODAL NOUVELLE TÂCHE — géré dans le Dashboard */}
      <Modal open={tacheModal} onClose={function() { setTacheModal(false); setTacheForm(TEMPTY); setPartSearch(""); }} title="Nouvelle tâche">
        <Field label="Titre *"><input style={inp} value={tacheForm.titre} onChange={function(e) { tset("titre", e.target.value); }} placeholder="Ex: Contacter Julien Prevost (SIAMP)" /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Thème">
            <select style={sel} value={tacheForm.theme} onChange={function(e) { tset("theme", e.target.value); }}>
              <option value="">— Sélectionner —</option>
              {THEMES_RCN.map(function(t) { return <option key={t} value={t}>{t}</option>; })}
            </select>
          </Field>
          <Field label="Interlocuteur">
            <input style={inp} value={tacheForm.interlocuteur} onChange={function(e) { tset("interlocuteur", e.target.value); }} placeholder="Ex: SIAMP, Board, Andros..." />
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Priorité">
            <select style={sel} value={tacheForm.priorite} onChange={function(e) { tset("priorite", e.target.value); }}>
              <option value="Haute">P1 — Haute (2 semaines)</option>
              <option value="Moyenne">P2 — Moyenne (6 semaines)</option>
              <option value="Basse">P3 — Basse (T1 2027)</option>
              <option value="Urgente">🚨 Urgente</option>
            </select>
          </Field>
          <Field label="À traiter pour le">
            <input type="date" style={inp} value={tacheForm.date_echeance} onChange={function(e) { tset("date_echeance", e.target.value); }} />
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Assigné par">
            <select style={sel} value={tacheForm.assigne_par} onChange={function(e) { tset("assigne_par", e.target.value); }}>
              <option value="">— Sélectionner —</option>
              {MEMBRES.map(function(m) { return <option key={m}>{m}</option>; })}
            </select>
          </Field>
          <Field label="Assigné à">
            <select style={sel} value={tacheForm.assigne_a} onChange={function(e) { tset("assigne_a", e.target.value); }}>
              <option value="">— Sélectionner —</option>
              {MEMBRES.map(function(m) { return <option key={m}>{m}</option>; })}
            </select>
          </Field>
        </div>
        <Field label="Partenaire lié">
          <div style={{ position: "relative" }}>
            <input style={inp} value={partSearch} placeholder="Tapez les premières lettres..." onChange={function(e) { setPartSearch(e.target.value); tset("partenaire_id", ""); tset("partenaire_nom_temp", ""); setShowDrop(true); }} onFocus={function() { setShowDrop(true); }} />
            {tacheForm.partenaire_id && <div style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa" }} onClick={function() { tset("partenaire_id", ""); setPartSearch(""); }}>×</div>}
            {showDrop && partSearch.length >= 2 && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.1)", zIndex: 100, maxHeight: 180, overflowY: "auto" }}>
                {filteredParts.length === 0
                  ? <div style={{ padding: "10px 14px", fontSize: 13, color: "#888" }}>Aucun résultat pour "{partSearch}"</div>
                  : filteredParts.map(function(p) { return <div key={p.id} onClick={function() { tset("partenaire_id", p.id); setPartSearch(p.nom); setShowDrop(false); }} style={{ padding: "9px 14px", cursor: "pointer", fontSize: 14, borderBottom: "1px solid #e8e8e8" }} onMouseEnter={function(e){e.currentTarget.style.background="#f4f4f4";}} onMouseLeave={function(e){e.currentTarget.style.background="";}}>
                      {p.nom} <span style={{ fontSize: 11, color: "#aaa" }}>{p.type}</span>
                    </div>; })}
              </div>
            )}
          </div>
        </Field>
        <Field label="💬 Commentaire (visible dans le report)">
          <textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 60, fontFamily: "inherit" })} value={tacheForm.commentaires || ""} onChange={function(e) { tset("commentaires", e.target.value); }} placeholder="Avancement, contexte, point clé à partager dans le rapport hebdomadaire…" />
        </Field>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setTacheModal(false); setTacheForm(TEMPTY); setPartSearch(""); }} style={btnS}>Annuler</button>
          <button onClick={handleAddTache} disabled={!tacheForm.titre} style={Object.assign({}, btnP, { opacity: tacheForm.titre ? 1 : 0.5 })}>Enregistrer</button>
        </div>
      </Modal>
      {/* FICHE PARTENAIRE depuis tâche */}
      {dashFicheId && data && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000 }}>
          <FichePartenaire
            partenaire={data.partenaires.find(function(p) { return p.id === dashFicheId; }) || {}}
            allPartenaires={data.partenaires || []}
            onClose={function() { setDashFicheId(null); }}
          />
        </div>
      )}
    </div>
  );
}
function DocumentsSection(props) {
  var entityType = props.entityType; // "partenaire" or "coach"
  var entityId = props.entityId;

  var docsState = useState([]); var docs = docsState[0]; var setDocs = docsState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var uploadingState = useState(false); var uploading = uploadingState[0]; var setUploading = uploadingState[1];
  var dossierState = useState("General"); var dossier = dossierState[0]; var setDossier = dossierState[1];
  var newDossierState = useState(false); var newDossier = newDossierState[0]; var setNewDossier = newDossierState[1];
  var newDossierNameState = useState(""); var newDossierName = newDossierNameState[0]; var setNewDossierName = newDossierNameState[1];

  useEffect(function() {
    var filter = entityType === "partenaire" ? "partenaire_id=eq." + entityId : "coach_id=eq." + entityId;
    sbFetch("documents", { select: "*", filter: filter, order: "created_at.desc" })
      .then(function(rows) { setDocs(rows); setLoading(false); })
      .catch(function() { setLoading(false); });
  }, [entityId]);

  var dossiers = ["General"].concat(docs.reduce(function(acc, d) {
    if (d.dossier && acc.indexOf(d.dossier) === -1 && d.dossier !== "General") acc.push(d.dossier);
    return acc;
  }, []));
  var filteredDocs = docs.filter(function(d) { return d.dossier === dossier; });

  var FILE_ICONS = { pdf: "📄", jpg: "🖼️", jpeg: "🖼️", png: "🖼️", csv: "📊", xlsx: "📊", xls: "📊", doc: "📝", docx: "📝" };
  function getIcon(nom) {
    var ext = (nom || "").split(".").pop().toLowerCase();
    return FILE_ICONS[ext] || "📎";
  }
  function formatSize(bytes) {
    if (!bytes) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024*1024) return Math.round(bytes/1024) + " KB";
    return (bytes/1024/1024).toFixed(1) + " MB";
  }

  function handleUpload(files) {
    if (!files || !files.length) return;
    setUploading(true);
    var file = files[0];
    var ext = file.name.split(".").pop();
    var path = entityType + "/" + entityId + "/" + dossier + "/" + Date.now() + "_" + file.name.replace(/\s/g, "_");

    var formData = new FormData();
    formData.append("", file);

    fetch(SUPABASE_URL + "/storage/v1/object/document/" + path, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY },
      body: formData,
    }).then(function(r) {
      if (!r.ok) throw new Error("Upload failed");
      var publicUrl = SUPABASE_URL + "/storage/v1/object/public/document/" + path;
      var docData = {
        nom: file.name,
        type_fichier: ext,
        taille: file.size,
        url: publicUrl,
        chemin_storage: path,
        dossier: dossier,
      };
      if (entityType === "partenaire") docData.partenaire_id = entityId;
      else docData.coach_id = entityId;

      return sbInsert("documents", docData);
    }).then(function(rows) {
      setDocs([rows[0]].concat(docs));
      setUploading(false);
    }).catch(function(e) { alert("Erreur upload: " + e.message); setUploading(false); });
  }

  function handleDelete(doc) {
    if (!window.confirm("Supprimer " + doc.nom + " ?")) return;
    fetch(SUPABASE_URL + "/storage/v1/object/document/" + doc.chemin_storage, {
      method: "DELETE",
      headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY },
    }).then(function() {
      return fetch(SUPABASE_URL + "/rest/v1/documents?id=eq." + doc.id, {
        method: "DELETE",
        headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY },
      });
    }).then(function() {
      setDocs(docs.filter(function(d) { return d.id !== doc.id; }));
    }).catch(function(e) { alert("Erreur: " + e.message); });
  }

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#1a1a1a" }}>📁 Documents</h3>
        <label style={Object.assign({}, btnA, { display: "inline-block", cursor: "pointer" })}>
          {uploading ? "Upload..." : "+ Ajouter"}
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.csv,.xlsx,.xls,.doc,.docx" style={{ display: "none" }} onChange={function(e) { handleUpload(e.target.files); }} />
        </label>
      </div>

      {/* Dossiers */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {dossiers.map(function(d) {
          return (
            <button key={d} onClick={function() { setDossier(d); }} style={{ padding: "4px 12px", borderRadius: 20, border: "1px solid " + (dossier === d ? "#C8102E" : "#ddd"), background: dossier === d ? "#C8102E" : "#fff", color: dossier === d ? "#fff" : "#555", cursor: "pointer", fontSize: 12, fontWeight: dossier === d ? 600 : 400 }}>
              📁 {d}
            </button>
          );
        })}
        {newDossier ? (
          <div style={{ display: "flex", gap: 4 }}>
            <input autoFocus value={newDossierName} onChange={function(e) { setNewDossierName(e.target.value); }} placeholder="Nom du dossier" style={{ padding: "3px 8px", borderRadius: 6, border: "1px solid #d0d0d0", fontSize: 12, width: 120 }} onKeyDown={function(e) { if (e.key === "Enter" && newDossierName.trim()) { setDossier(newDossierName.trim()); setNewDossier(false); setNewDossierName(""); } }} />
            <button onClick={function() { if (newDossierName.trim()) { setDossier(newDossierName.trim()); } setNewDossier(false); setNewDossierName(""); }} style={{ padding: "3px 8px", borderRadius: 6, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 12 }}>OK</button>
          </div>
        ) : (
          <button onClick={function() { setNewDossier(true); }} style={{ padding: "4px 12px", borderRadius: 20, border: "1px dashed #ddd", background: "#fff", color: "#aaa", cursor: "pointer", fontSize: 12 }}>+ Nouveau dossier</button>
        )}
      </div>

      {/* Files list */}
      {loading ? <Spinner /> : filteredDocs.length === 0 ? (
        <div style={{ textAlign: "center", padding: "24px", color: "#bbb", fontSize: 13, border: "2px dashed #e0e0e0", borderRadius: 10 }}>
          Aucun document dans ce dossier<br />
          <label style={{ color: "#C8102E", cursor: "pointer", fontWeight: 500 }}>
            Cliquez pour uploader
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.csv,.xlsx,.xls,.doc,.docx" style={{ display: "none" }} onChange={function(e) { handleUpload(e.target.files); }} />
          </label>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {filteredDocs.map(function(doc) {
            return (
              <div key={doc.id} style={{ display: "flex", alignItems: "center", gap: 10, background: "#f4f4f4", borderRadius: 8, padding: "8px 12px" }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{getIcon(doc.nom)}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1a1a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.nom}</div>
                  <div style={{ fontSize: 11, color: "#aaa" }}>{formatSize(doc.taille)} · {doc.created_at ? doc.created_at.split("T")[0] : ""}</div>
                </div>
                <a href={doc.url} target="_blank" rel="noopener noreferrer" style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #d0d0d0", background: "#fff", color: "#C8102E", fontSize: 12, textDecoration: "none", flexShrink: 0 }}>⬇️</a>
                <button onClick={function() { handleDelete(doc); }} style={{ padding: "4px 8px", borderRadius: 6, border: "none", background: "transparent", color: "#E24B4A", cursor: "pointer", fontSize: 14, flexShrink: 0 }}>🗑️</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── FICHE PARTENAIRE ─────────────────────────────────────────
// ── ASSOC INLINE (widget sélection partenaires associés) ──────
function AssocInline(props) {
  var all = props.all || []; var self = props.self;
  var selected = props.selected; var onSelect = props.onSelect;
  var search = props.search; var onSearch = props.onSearch;
  var drop = props.drop; var onDrop = props.onDrop;
  var filtered = all.filter(function(q) {
    if (q.id === self || selected.indexOf(q.id) >= 0) return false;
    var s = (search || "").trim().toLowerCase();
    if (!s || s.length < 2) return false;
    return (q.nom || "").toLowerCase().indexOf(s) >= 0;
  });
  return (
    <div>
      {/* Chips sélectionnés */}
      {selected.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
          {selected.map(function(id) {
            var q = all.find(function(x) { return x.id === id; });
            if (!q) return null;
            var tc = TYPE_COLOR[q.type] || "#888";
            return (
              <span key={id} style={{ display: "flex", alignItems: "center", gap: 5, background: tc + "18", color: tc, border: "1px solid " + tc + "44", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 600 }}>
                {TYPE_ICON[q.type]} {q.nom}
                <span onClick={function() { onSelect(selected.filter(function(x) { return x !== id; })); }} style={{ cursor: "pointer", marginLeft: 2, opacity: 0.7, fontWeight: 700 }}>×</span>
              </span>
            );
          })}
        </div>
      )}
      {/* Recherche */}
      <div style={{ position: "relative" }}>
        <input style={Object.assign({}, inp, { fontSize: 13 })} value={search} placeholder="Tapez un nom pour associer..." onChange={function(e) { onSearch(e.target.value); onDrop(true); }} onFocus={function() { onDrop(true); }} />
        {search && <div onClick={function() { onSearch(""); onDrop(false); }} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa", fontSize: 16 }}>×</div>}
        {drop && (search || "").length >= 2 && (
          <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.1)", zIndex: 200, maxHeight: 180, overflowY: "auto" }}>
            {filtered.length === 0 ? (
              <div style={{ padding: "10px 14px", fontSize: 13, color: "#aaa" }}>Aucun résultat</div>
            ) : filtered.map(function(q) {
              var tc = TYPE_COLOR[q.type] || "#888";
              return (
                <div key={q.id} onClick={function() { onSelect(selected.concat(q.id)); onSearch(""); onDrop(false); }} style={{ padding: "9px 14px", cursor: "pointer", fontSize: 13, borderBottom: "1px solid #f4f4f4", display: "flex", alignItems: "center", gap: 8 }}
                  onMouseEnter={function(e) { e.currentTarget.style.background = "#f4f4f4"; }}
                  onMouseLeave={function(e) { e.currentTarget.style.background = ""; }}>
                  <span style={{ background: tc + "22", color: tc, padding: "1px 7px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{TYPE_ICON[q.type]} {q.type}</span>
                  <span>{q.nom}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── LIAISONS PARTENAIRES ──────────────────────────────────────
function LiaisonsPartenaire(props) {
  var p = props.partenaire;
  var allPartenaires = props.allPartenaires || [];
  var openState = useState(false); var open = openState[0]; var setOpen = openState[1];
  var liensState = useState([]); var liens = liensState[0]; var setLiens = liensState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var searchState = useState(""); var search = searchState[0]; var setSearch = searchState[1];
  var showDropState = useState(false); var showDrop = showDropState[0]; var setShowDrop = showDropState[1];
  var savingState = useState(false); var saving = savingState[0]; var setSaving = savingState[1];

  useEffect(function() {
    if (!open) return;
    setLoading(true);
    sbFetch("partenaire_liens", { select: "*", filter: "partenaire_id=eq." + p.id, order: "created_at.asc" })
      .then(function(rows) { setLiens(rows); setLoading(false); })
      .catch(function() { setLoading(false); });
  }, [open, p.id]);

  var linkedIds = liens.map(function(l) { return l.partenaire_lie_id; });
  var filteredDrop = allPartenaires.filter(function(q) {
    if (q.id === p.id || linkedIds.indexOf(q.id) >= 0) return false;
    var s = search.trim().toLowerCase();
    if (!s || s.length < 2) return false;
    return (q.nom || "").toLowerCase().indexOf(s) >= 0;
  });

  function handleAdd(partnerId) {
    setSaving(true);
    sbInsert("partenaire_liens", { partenaire_id: p.id, partenaire_lie_id: partnerId })
      .then(function(rows) {
        setLiens(liens.concat(rows[0]));
        setSearch(""); setShowDrop(false); setSaving(false);
      }).catch(function(e) { alert(e.message); setSaving(false); });
  }

  function handleDelete(id) {
    fetch(SUPABASE_URL + "/rest/v1/partenaire_liens?id=eq." + id, { method: "DELETE", headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY } })
      .then(function() { setLiens(liens.filter(function(l) { return l.id !== id; })); });
  }

  function getPartenaire(id) { return allPartenaires.find(function(q) { return q.id === id; }) || null; }

  return (
    <div style={{ padding: "16px 24px", borderTop: "1px solid #e8e8e8" }}>
      <div onClick={function() { setOpen(!open); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", userSelect: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 18 }}>🔗</span>
          <span style={{ fontSize: 15, fontWeight: 600, color: "#1a1a1a" }}>Partenaires associés</span>
          {liens.length > 0 && <span style={{ background: "#C8102E", color: "#fff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>{liens.length}</span>}
        </div>
        <span style={{ fontSize: 16, color: "#888", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
      </div>

      {open && (
        <div style={{ marginTop: 14 }}>
          {/* Barre de recherche inline */}
          <div style={{ position: "relative", marginBottom: 12 }}>
            <input style={Object.assign({}, inp, { paddingRight: 36 })} value={search} placeholder="🔍 Associer un partenaire..." onChange={function(e) { setSearch(e.target.value); setShowDrop(true); }} onFocus={function() { setShowDrop(true); }} />
            {search && <div onClick={function() { setSearch(""); setShowDrop(false); }} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa", fontSize: 18, lineHeight: 1 }}>×</div>}
            {showDrop && search.length >= 2 && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.1)", zIndex: 100, maxHeight: 220, overflowY: "auto" }}>
                {filteredDrop.length === 0 ? (
                  <div style={{ padding: "10px 14px", fontSize: 13, color: "#aaa" }}>Aucun résultat</div>
                ) : filteredDrop.map(function(q) {
                  var tc = TYPE_COLOR[q.type] || "#888";
                  return (
                    <div key={q.id} onClick={function() { handleAdd(q.id); }} style={{ padding: "9px 14px", cursor: "pointer", fontSize: 14, borderBottom: "1px solid #f4f4f4", display: "flex", alignItems: "center", gap: 8 }}
                      onMouseEnter={function(e) { e.currentTarget.style.background = "#f4f4f4"; }}
                      onMouseLeave={function(e) { e.currentTarget.style.background = ""; }}>
                      <span style={{ background: tc + "22", color: tc, padding: "1px 7px", borderRadius: 12, fontSize: 11, fontWeight: 600, whiteSpace: "nowrap" }}>{TYPE_ICON[q.type]} {q.type}</span>
                      <span style={{ flex: 1 }}>{q.nom}</span>
                      <span style={{ fontSize: 11, color: "#C8102E", fontWeight: 600 }}>+ Associer</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Liste des associations */}
          {loading ? <Spinner /> : liens.length === 0 ? (
            <div style={{ fontSize: 13, color: "#aaa", textAlign: "center", padding: "12px 0" }}>Aucun partenaire associé</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {liens.map(function(l) {
                var lie = getPartenaire(l.partenaire_lie_id);
                var tc = lie ? (TYPE_COLOR[lie.type] || "#888") : "#ccc";
                return (
                  <div key={l.id} style={{ background: "#fafafa", border: "1px solid #e8e8e8", borderRadius: 8, padding: "8px 12px", display: "flex", alignItems: "center", gap: 10 }}>
                    {lie ? <span style={{ background: tc + "22", color: tc, padding: "1px 7px", borderRadius: 12, fontSize: 11, fontWeight: 600, whiteSpace: "nowrap" }}>{TYPE_ICON[lie.type]} {lie.type}</span> : null}
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 500, color: "#1a1a1a" }}>{lie ? lie.nom : <span style={{ color: "#aaa" }}>Partenaire supprimé</span>}</span>
                    <button onClick={function() { handleDelete(l.id); }} style={{ padding: "2px 8px", borderRadius: 6, border: "1px solid #fdd", background: "#fff", color: "#E24B4A", cursor: "pointer", fontSize: 11, flexShrink: 0 }}>✕</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── ENFANTS SHELTER ───────────────────────────────────────────
function EnfantsShelter(props) {
  var p = props.partenaire;
  var listState = useState([]); var enfants = listState[0]; var setEnfants = listState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var openState = useState(false); var open = openState[0]; var setOpen = openState[1];
  var importingState = useState(false); var importing = importingState[0]; var setImporting = importingState[1];
  var importErrState = useState(""); var importErr = importErrState[0]; var setImportErr = importErrState[1];
  var searchState = useState(""); var search = searchState[0]; var setSearch = searchState[1];
  var addModalState = useState(false); var addModal = addModalState[0]; var setAddModal = addModalState[1];
  var EMPTY_ENFANT = { nom: "", prenom: "", date_naissance: "", commentaire: "" };
  var formState = useState(EMPTY_ENFANT); var form = formState[0]; var setForm = formState[1];

  useEffect(function() {
    if (!open) return;
    sbFetch("enfants_shelter", { select: "*", filter: "partenaire_id=eq." + p.id, order: "nom.asc" })
      .then(function(rows) { setEnfants(rows); setLoading(false); })
      .catch(function() { setLoading(false); });
  }, [open, p.id]);

  function calcAge(dob) {
    if (!dob) return "—";
    var diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (365.25 * 24 * 3600 * 1000)) + " ans";
  }

  function parseCSV(text) {
    var lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    var header = lines[0].split(/[,;]/).map(function(h) { return h.trim().toLowerCase().replace(/["\s]/g,""); });
    var find = function(keys) {
      for (var i = 0; i < keys.length; i++) {
        var idx = header.findIndex(function(h) { return h.indexOf(keys[i]) >= 0; });
        if (idx >= 0) return idx;
      }
      return -1;
    };
    var iNom = find(["nom","lastname","name"]); var iPrenom = find(["prenom","firstname","first"]); var iDob = find(["datenaissance","dateofbirth","dob","naissance","birth"]); var iCom = find(["commentaire","comment","note","notes","remarque"]);
    return lines.slice(1).map(function(line) {
      var cols = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(function(c) { return c.trim().replace(/^"|"$/g,""); });
      return { nom: iNom >= 0 ? cols[iNom] || "" : "", prenom: iPrenom >= 0 ? cols[iPrenom] || "" : "", date_naissance: iDob >= 0 ? cols[iDob] || "" : "", commentaire: iCom >= 0 ? cols[iCom] || "" : "" };
    }).filter(function(r) { return r.nom || r.prenom; });
  }

  function handleCSVImport(file) {
    if (!file) return;
    setImporting(true); setImportErr("");
    var reader = new FileReader();
    reader.onload = function(ev) {
      var rows = parseCSV(ev.target.result);
      if (!rows.length) { setImportErr("Aucune ligne valide trouvée. Vérifiez les colonnes : NOM, PRENOM, DATE_NAISSANCE, COMMENTAIRE"); setImporting(false); return; }
      var payloads = rows.map(function(r) { return Object.assign({}, r, { partenaire_id: p.id }); });
      sbInsertMany("enfants_shelter", payloads)
        .then(function(inserted) {
          setEnfants(enfants.concat(inserted).sort(function(a,b){ return (a.nom||"").localeCompare(b.nom||""); }));
          setImporting(false);
          setImportErr("✓ " + inserted.length + " enfant" + (inserted.length > 1 ? "s" : "") + " importé" + (inserted.length > 1 ? "s" : "") + " avec succès.");
        })
        .catch(function(e) { setImportErr("Erreur import : " + e.message); setImporting(false); });
    };
    reader.readAsText(file, "UTF-8");
  }

  function handleAddManuel() {
    var payload = Object.assign({}, form, { partenaire_id: p.id });
    sbInsert("enfants_shelter", payload).then(function(rows) {
      setEnfants(enfants.concat(rows[0]).sort(function(a,b){ return (a.nom||"").localeCompare(b.nom||""); }));
      setAddModal(false); setForm(EMPTY_ENFANT);
    }).catch(function(e) { alert(e.message); });
  }

  function handleDelete(id) {
    if (!window.confirm("Supprimer cet enfant de la liste ?")) return;
    fetch(SUPABASE_URL + "/rest/v1/enfants_shelter?id=eq." + id, { method: "DELETE", headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY } })
      .then(function() { setEnfants(enfants.filter(function(e) { return e.id !== id; })); });
  }

  function handleExport() {
    var header = ["Nom","Prénom","Date de naissance","Âge","Commentaire"];
    var rows = enfants.map(function(e) {
      return [e.nom, e.prenom, e.date_naissance, calcAge(e.date_naissance), e.commentaire]
        .map(function(v) { return '"' + String(v||"").replace(/"/g,'""') + '"'; }).join(",");
    });
    var csv = [header.join(",")].concat(rows).join("\n");
    var blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a"); a.href = url; a.download = "enfants_" + p.nom.replace(/\s+/g,"_").toLowerCase() + ".csv"; a.click();
    URL.revokeObjectURL(url);
  }

  var filtered = enfants.filter(function(e) {
    var q = search.trim().toLowerCase();
    if (!q) return true;
    return ((e.nom||"") + " " + (e.prenom||"")).toLowerCase().indexOf(q) >= 0;
  });

  return (
    <div style={{ padding: "16px 24px", borderTop: "1px solid #e8e8e8" }}>
      {/* Header accordéon */}
      <div onClick={function() { setOpen(!open); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", userSelect: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 18 }}>👦</span>
          <span style={{ fontSize: 15, fontWeight: 600, color: "#1a1a1a" }}>Liste des enfants</span>
          {enfants.length > 0 && <span style={{ background: "#C8102E", color: "#fff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>{enfants.length}</span>}
        </div>
        <span style={{ fontSize: 16, color: "#888", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
      </div>

      {open && (
        <div style={{ marginTop: 14 }}>
          {/* Barre d'outils */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <input value={search} onChange={function(e) { setSearch(e.target.value); }} placeholder="🔍 Rechercher..." style={{ flex: "1 1 160px", padding: "7px 10px", borderRadius: 8, border: "1px solid #d0d0d0", fontSize: 13, outline: "none" }} />
            <button onClick={function() { setAddModal(true); }} style={Object.assign({}, btnA, { fontSize: 12 })}>+ Ajouter</button>
            <label style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #C8102E", background: importing ? "#f4f4f4" : "#C8102E11", color: "#C8102E", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
              {importing ? "Import…" : "⬆ Import CSV"}
              <input type="file" accept=".csv" style={{ display: "none" }} onChange={function(e) { handleCSVImport(e.target.files[0]); e.target.value=""; }} disabled={importing} />
            </label>
            {enfants.length > 0 && <button onClick={handleExport} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #d0d0d0", background: "#fff", color: "#444", cursor: "pointer", fontSize: 12, fontWeight: 500 }}>⬇ Export CSV</button>}
          </div>

          {/* Message import */}
          {importErr && <div style={{ fontSize: 12, marginBottom: 10, color: importErr.startsWith("✓") ? "#1D9E75" : "#C8102E", background: importErr.startsWith("✓") ? "#1D9E7511" : "#C8102E11", padding: "6px 10px", borderRadius: 8 }}>{importErr}</div>}

          {/* Info format CSV */}
          <div style={{ fontSize: 11, color: "#aaa", marginBottom: 10 }}>
            Format CSV attendu : <code style={{ background: "#f4f4f4", padding: "1px 4px", borderRadius: 4 }}>NOM, PRENOM, DATE_NAISSANCE, COMMENTAIRE</code>
          </div>

          {/* Tableau */}
          {loading ? <Spinner /> : filtered.length === 0 ? (
            <div style={{ fontSize: 13, color: "#aaa", textAlign: "center", padding: "20px 0" }}>{search ? "Aucun résultat" : "Aucun enfant enregistré"}</div>
          ) : (
            <div style={{ overflowX: "auto", borderRadius: 10, border: "1px solid #e0e0e0" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f4f4f4" }}>
                    {["NOM", "PRÉNOM", "DATE NAISSANCE", "ÂGE", "COMMENTAIRE", ""].map(function(h) {
                      return <th key={h} style={{ padding: "8px 10px", fontSize: 11, fontWeight: 600, color: "#888", textAlign: "left", borderBottom: "1px solid #e0e0e0", whiteSpace: "nowrap" }}>{h}</th>;
                    })}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(function(e) {
                    return (
                      <tr key={e.id} style={{ borderBottom: "1px solid #f4f4f4" }}
                        onMouseEnter={function(el) { el.currentTarget.style.background="#fafafa"; }}
                        onMouseLeave={function(el) { el.currentTarget.style.background=""; }}>
                        <td style={{ padding: "8px 10px", fontWeight: 600, color: "#1a1a1a" }}>{e.nom}</td>
                        <td style={{ padding: "8px 10px", color: "#444" }}>{e.prenom}</td>
                        <td style={{ padding: "8px 10px", color: "#666", whiteSpace: "nowrap" }}>{e.date_naissance || "—"}</td>
                        <td style={{ padding: "8px 10px", color: "#C8102E", fontWeight: 600, whiteSpace: "nowrap" }}>{calcAge(e.date_naissance)}</td>
                        <td style={{ padding: "8px 10px", color: "#888", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.commentaire || "—"}</td>
                        <td style={{ padding: "8px 10px" }}>
                          <button onClick={function() { handleDelete(e.id); }} style={{ padding: "3px 8px", borderRadius: 6, border: "1px solid #fdd", background: "#fff", color: "#E24B4A", cursor: "pointer", fontSize: 11 }}>🗑️</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Modal ajout manuel */}
          <Modal open={addModal} onClose={function() { setAddModal(false); setForm(EMPTY_ENFANT); }} title="Ajouter un enfant">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Nom *"><input style={inp} value={form.nom} onChange={function(e) { setForm(Object.assign({}, form, { nom: e.target.value })); }} /></Field>
              <Field label="Prénom *"><input style={inp} value={form.prenom} onChange={function(e) { setForm(Object.assign({}, form, { prenom: e.target.value })); }} /></Field>
            </div>
            <Field label="Date de naissance"><input type="date" style={inp} value={form.date_naissance} onChange={function(e) { setForm(Object.assign({}, form, { date_naissance: e.target.value })); }} /></Field>
            <Field label="Commentaire"><textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 60 })} value={form.commentaire} onChange={function(e) { setForm(Object.assign({}, form, { commentaire: e.target.value })); }} /></Field>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
              <button onClick={function() { setAddModal(false); setForm(EMPTY_ENFANT); }} style={btnS}>Annuler</button>
              <button onClick={handleAddManuel} disabled={!form.nom && !form.prenom} style={Object.assign({}, btnP, { opacity: (form.nom || form.prenom) ? 1 : 0.5 })}>Enregistrer</button>
            </div>
          </Modal>
        </div>
      )}
    </div>
  );
}

// ── EMAIL SECTION ─────────────────────────────────────────────
function EmailSection(props) {
  var p = props.partenaire;
  var openState = useState(false); var open = openState[0]; var setOpen = openState[1];
  var emailsState = useState([]); var emails = emailsState[0]; var setEmails = emailsState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var syncingState = useState(false); var syncing = syncingState[0]; var setSyncing = syncingState[1];
  var composeState = useState(false); var compose = composeState[0]; var setCompose = composeState[1];
  var replyToState = useState(null); var replyTo = replyToState[0]; var setReplyTo = replyToState[1];
  var sendingState = useState(false); var sending = sendingState[0]; var setSending = sendingState[1];
  var toState = useState(p.contact_email || ""); var to = toState[0]; var setTo = toState[1];
  var subjectState = useState(""); var subject = subjectState[0]; var setSubject = subjectState[1];
  var bodyState = useState(""); var body = bodyState[0]; var setBody = bodyState[1];
  var signatureState = useState("\n\n--\nRugby Cung Nhau\nadmin@rugbycungnhau.com"); var signature = signatureState[0];

  useEffect(function() {
    if (!open) return;
    setLoading(true);
    sbFetch("emails", { select: "*", filter: "partenaire_id=eq." + p.id, order: "date_reception.desc" })
      .then(function(rows) { setEmails(rows); setLoading(false); })
      .catch(function() { setLoading(false); });
  }, [open, p.id]);

  function handleSync() {
    setSyncing(true);
    fetch("/api/gmail-sync", { method: "POST" })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        setSyncing(false);
        // Recharger les emails
        return sbFetch("emails", { select: "*", filter: "partenaire_id=eq." + p.id, order: "date_reception.desc" });
      })
      .then(function(rows) { setEmails(rows); })
      .catch(function(e) { alert("Erreur sync : " + e.message); setSyncing(false); });
  }

  function handleSend() {
    if (!to || !subject || !body) { alert("Destinataire, sujet et corps sont requis."); return; }
    setSending(true);
    var fullBody = body + signature;
    fetch("/api/gmail-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: to,
        subject: replyTo ? (subject.startsWith("Re:") ? subject : "Re: " + subject) : subject,
        body: fullBody,
        threadId: replyTo ? replyTo.thread_id : null,
        replyToMessageId: replyTo ? replyTo.gmail_id : null,
        partenaireId: p.id,
      }),
    })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (data.error) throw new Error(data.error);
        setSending(false);
        setCompose(false);
        setReplyTo(null);
        setSubject("");
        setBody("");
        // Ajouter l'email envoyé à la liste locale
        sbFetch("emails", { select: "*", filter: "partenaire_id=eq." + p.id, order: "date_reception.desc" })
          .then(function(rows) { setEmails(rows); });
      })
      .catch(function(e) { alert("Erreur envoi : " + e.message); setSending(false); });
  }

  function handleMarkRead(emailId) {
    sbUpdate("emails", emailId, { lu: true })
      .then(function() { setEmails(emails.map(function(e) { return e.id === emailId ? Object.assign({}, e, { lu: true }) : e; })); });
  }

  function openReply(email) {
    setReplyTo(email);
    setTo(email.de.match(/<(.+?)>/) ? email.de.match(/<(.+?)>/)[1] : email.de);
    setSubject(email.sujet);
    setBody("");
    setCompose(true);
  }

  var nonLus = emails.filter(function(e) { return !e.lu && e.type === "recu"; }).length;

  return (
    <div style={{ padding: "16px 24px", borderTop: "1px solid #e8e8e8" }}>
      {/* Header accordéon */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", userSelect: "none" }} onClick={function() { setOpen(!open); }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 18 }}>📧</span>
          <span style={{ fontSize: 15, fontWeight: 600, color: "#1a1a1a" }}>Emails</span>
          {nonLus > 0 && <span style={{ background: "#C8102E", color: "#fff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>{nonLus} non lu{nonLus > 1 ? "s" : ""}</span>}
          {emails.length > 0 && nonLus === 0 && <span style={{ background: "#e0e0e0", color: "#888", borderRadius: 20, padding: "1px 8px", fontSize: 11 }}>{emails.length}</span>}
        </div>
        <span style={{ fontSize: 16, color: "#888", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
      </div>

      {open && (
        <div style={{ marginTop: 14 }}>
          {/* Barre d'outils */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <button onClick={function() { setCompose(true); setReplyTo(null); setTo(p.contact_email || ""); setSubject(""); setBody(""); }} style={Object.assign({}, btnA, { fontSize: 12 })}>✉️ Nouveau</button>
            <button onClick={handleSync} disabled={syncing} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #e0e0e0", background: "#fff", cursor: "pointer", fontSize: 12, color: "#444" }}>{syncing ? "⟳ Sync..." : "⟳ Synchroniser"}</button>
          </div>

          {/* Formulaire composition */}
          {compose && (
            <div style={{ background: "#f4f4f4", borderRadius: 12, padding: 16, marginBottom: 14, border: "1px solid #e0e0e0" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a", marginBottom: 12 }}>
                {replyTo ? "↩ Répondre à " + replyTo.de : "✉️ Nouveau message"}
              </div>
              <Field label="À"><input style={inp} value={to} onChange={function(e) { setTo(e.target.value); }} /></Field>
              <Field label="Sujet"><input style={inp} value={subject} onChange={function(e) { setSubject(e.target.value); }} placeholder={replyTo ? "Re: " + replyTo.sujet : ""} /></Field>
              <Field label="Message">
                <textarea style={Object.assign({}, inp, { minHeight: 120, resize: "vertical" })} value={body} onChange={function(e) { setBody(e.target.value); }} placeholder="Votre message..." />
              </Field>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 10, padding: "6px 10px", background: "#fff", borderRadius: 6, border: "1px solid #e8e8e8" }}>
                {signature}
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button onClick={function() { setCompose(false); setReplyTo(null); }} style={btnS}>Annuler</button>
                <button onClick={handleSend} disabled={sending} style={Object.assign({}, btnP, { opacity: sending ? 0.6 : 1 })}>{sending ? "Envoi..." : "📤 Envoyer"}</button>
              </div>
            </div>
          )}

          {/* Liste emails */}
          {loading ? <Spinner /> : emails.length === 0 ? (
            <div style={{ fontSize: 13, color: "#aaa", textAlign: "center", padding: "16px 0" }}>
              Aucun email — cliquez "Synchroniser" pour charger les emails Gmail
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {emails.map(function(email) {
                var isRecu = email.type === "recu";
                var dateStr = email.date_reception ? new Date(email.date_reception).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
                return (
                  <div key={email.id} onClick={function() { if (!email.lu) handleMarkRead(email.id); }} style={{ background: email.lu ? "#fafafa" : "#fff", border: "1px solid " + (email.lu ? "#e8e8e8" : "#C8102E33"), borderLeft: "3px solid " + (isRecu ? (email.lu ? "#e0e0e0" : "#C8102E") : "#1D9E75"), borderRadius: 10, padding: "10px 14px" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                          <span style={{ fontSize: 11, background: isRecu ? "#C8102E11" : "#1D9E7511", color: isRecu ? "#C8102E" : "#1D9E75", borderRadius: 20, padding: "1px 7px", fontWeight: 600 }}>{isRecu ? "↙ Reçu" : "↗ Envoyé"}</span>
                          {!email.lu && isRecu && <span style={{ fontSize: 10, background: "#C8102E", color: "#fff", borderRadius: 20, padding: "1px 6px", fontWeight: 700 }}>NOUVEAU</span>}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: email.lu ? 400 : 700, color: "#1a1a1a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{email.sujet || "(sans objet)"}</div>
                        <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{isRecu ? email.de : "À : " + email.a}</div>
                        {email.corps && <div style={{ fontSize: 12, color: "#aaa", marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{email.corps.substring(0, 100)}...</div>}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
                        <div style={{ fontSize: 11, color: "#aaa" }}>{dateStr}</div>
                        {isRecu && <button onClick={function(ev) { ev.stopPropagation(); openReply(email); }} style={{ padding: "3px 8px", borderRadius: 6, border: "1px solid #C8102E44", background: "#C8102E11", color: "#C8102E", cursor: "pointer", fontSize: 11, fontWeight: 600 }}>↩ Répondre</button>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── FICHE PARTENAIRE ──────────────────────────────────────────
function FichePartenaire(props) {
  var p = props.partenaire;
  var onClose = props.onClose;
  var actionsState = useState([]); var actions = actionsState[0]; var setActions = actionsState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var modalState = useState(false); var modal = modalState[0]; var setModal = modalState[1];
  var EMPTY_ACTION = { titre: "", type: "Visite terrain", date_prevue: "", heure: "", commentaire: "" };
  var formState = useState(EMPTY_ACTION); var form = formState[0]; var setForm = formState[1];
  var commentState = useState({}); var comments = commentState[0]; var setComments = commentState[1];
  var editCommentState = useState(null); var editingComment = editCommentState[0]; var setEditingComment = editCommentState[1];
  var editActionState = useState(null); var editingAction = editActionState[0]; var setEditingAction = editActionState[1];
  var editActionModal = useState(false); var editModal = editActionModal[0]; var setEditModal = editActionModal[1];

  var evtsState = useState([]); var evts = evtsState[0]; var setEvts = evtsState[1];

  useEffect(function() {
    Promise.all([
      sbFetch("actions_partenaires", {
        select: "*",
        filter: "partenaire_id=eq." + p.id,
        order: "date_prevue.asc"
      }),
      sbFetch("evenement_partenaires", {
        select: "evenement_id",
        filter: "partenaire_id=eq." + p.id,
      }),
    ]).then(function(r) {
      setActions(r[0]);
      var evtIds = r[1].map(function(e) { return e.evenement_id; });
      if (evtIds.length === 0) { setEvts([]); setLoading(false); return; }
      sbFetch("evenements", {
        select: "*",
        filter: "id=in.(" + evtIds.join(",") + ")",
        order: "date_debut.desc"
      }).then(function(rows) { setEvts(rows); setLoading(false); });
    });
  }, [p.id]);

  function setF(k, v) { setForm(Object.assign({}, form, { [k]: v })); }

  function handleAddAction() {
    var payload = Object.assign({}, form, { partenaire_id: p.id, statut: "En attente" });
    sbInsert("actions_partenaires", payload).then(function(rows) {
      setActions(actions.concat(rows[0]));
      setModal(false);
      setForm(EMPTY_ACTION);
    }).catch(function(e) { alert(e.message); });
  }

  function saveComment(a) {
    var txt = comments[a.id] !== undefined ? comments[a.id] : a.commentaire;
    sbUpdate("actions_partenaires", a.id, { commentaire: txt }).then(function() {
      setActions(actions.map(function(x) { return x.id === a.id ? Object.assign({}, x, { commentaire: txt }) : x; }));
      setEditingComment(null);
    });
  }

  function handleUpdateAction() {
    var a = editingAction;
    var payload = { titre: a.titre, type: a.type, date_prevue: a.date_prevue, heure: a.heure, commentaire: a.commentaire };
    sbUpdate("actions_partenaires", a.id, payload).then(function() {
      setActions(actions.map(function(x) { return x.id === a.id ? Object.assign({}, x, payload) : x; }));
      setEditModal(false);
      setEditingAction(null);
    }).catch(function(e) { alert(e.message); });
  }

  var today = new Date().toISOString().split("T")[0];
  var aVenir = actions.filter(function(a) { return a.statut === "En attente" && a.date_prevue >= today; });
  var enRetard = actions.filter(function(a) { return a.statut === "En attente" && a.date_prevue < today; });
  var faites = actions.filter(function(a) { return a.statut === "Confirme"; });

  var TYPE_ACTION_ICON = { "Visite terrain": "🏃", "RDV": "🤝", "Appel": "📞", "Email": "✉️", "Autre": "📌" };

  function deleteAction(a) {
    if (!window.confirm("Supprimer cette action ?")) return;
    fetch(SUPABASE_URL + "/rest/v1/actions_partenaires?id=eq." + a.id, {
      method: "DELETE",
      headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
    }).then(function() {
      setActions(actions.filter(function(x) { return x.id !== a.id; }));
    });
  }

  function changeStatut(a, newStatut) {
    sbUpdate("actions_partenaires", a.id, { statut: newStatut }).then(function() {
      setActions(actions.map(function(x) { return x.id === a.id ? Object.assign({}, x, { statut: newStatut }) : x; }));
    });
  }

  function ActionItem(props2) {
    var a = props2.action;
    var isEditing = editingComment === a.id;
    var isLate = a.statut === "En attente" && a.date_prevue < today;
    var STATUT_CFG = {
      "Confirme":   { color: "#1D9E75", bg: "#1D9E7522", icon: "✅", label: "Confirmé" },
      "En attente": { color: "#BA7517", bg: "#BA751722", icon: "⏳", label: "En attente" },
    };
    var cfg = STATUT_CFG[a.statut] || STATUT_CFG["En attente"];
    return (
      <div style={{ background: "#fff", border: "1px solid " + (isLate ? "#E24B4A44" : "#e0e0e0"), borderRadius: 10, padding: "12px 14px", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div style={{ flexShrink: 0, marginTop: 2, fontSize: 20 }}>{cfg.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: a.statut === "Confirme" ? "#aaa" : "#1a1a1a", textDecoration: a.statut === "Confirme" ? "line-through" : "none" }}>{TYPE_ACTION_ICON[a.type]} {a.titre}</span>
              <span style={{ fontSize: 11, background: "#e8e8e8", color: "#888", borderRadius: 12, padding: "2px 8px" }}>{a.type}</span>
              {isLate && <span style={{ fontSize: 11, background: "#E24B4A22", color: "#E24B4A", borderRadius: 12, padding: "2px 8px", fontWeight: 600 }}>⚠️ En retard</span>}
            </div>
            <div style={{ fontSize: 12, color: "#999", marginTop: 3 }}>📅 {a.date_prevue}{a.heure ? " à " + a.heure : ""}</div>
            {/* Boutons statut */}
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <button onClick={function() { changeStatut(a, "Confirme"); }} style={{ padding: "4px 12px", borderRadius: 20, border: "2px solid " + (a.statut === "Confirme" ? "#1D9E75" : "#ddd"), background: a.statut === "Confirme" ? "#1D9E7522" : "#fff", color: a.statut === "Confirme" ? "#1D9E75" : "#888", cursor: "pointer", fontSize: 12, fontWeight: a.statut === "Confirme" ? 600 : 400 }}>✅ Confirmé</button>
              <button onClick={function() { changeStatut(a, "En attente"); }} style={{ padding: "4px 12px", borderRadius: 20, border: "2px solid " + (a.statut === "En attente" ? "#BA7517" : "#ddd"), background: a.statut === "En attente" ? "#BA751722" : "#fff", color: a.statut === "En attente" ? "#BA7517" : "#888", cursor: "pointer", fontSize: 12, fontWeight: a.statut === "En attente" ? 600 : 400 }}>⏳ En attente</button>
              <button onClick={function() { setEditingAction(Object.assign({}, a)); setEditModal(true); }} style={{ padding: "4px 12px", borderRadius: 20, border: "1px solid #d0d0d0", background: "#fff", color: "#C8102E", cursor: "pointer", fontSize: 12 }}>✏️ Modifier</button>
              <button onClick={function() { deleteAction(a); }} style={{ padding: "4px 12px", borderRadius: 20, border: "1px solid #E24B4A44", background: "#fff", color: "#E24B4A", cursor: "pointer", fontSize: 12, marginLeft: "auto" }}>🗑️ Supprimer</button>
            </div>
            {/* Commentaire */}
            <div style={{ marginTop: 8 }}>
              {isEditing ? (
                <div style={{ display: "flex", gap: 6 }}>
                  <textarea value={comments[a.id] !== undefined ? comments[a.id] : (a.commentaire || "")} onChange={function(e) { setComments(Object.assign({}, comments, { [a.id]: e.target.value })); }} style={{ flex: 1, padding: "6px 8px", borderRadius: 6, border: "1px solid #d0d0d0", fontSize: 13, resize: "vertical", minHeight: 60 }} placeholder="Ajouter un commentaire..." />
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <button onClick={function() { saveComment(a); }} style={{ padding: "4px 10px", borderRadius: 6, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 12 }}>Sauver</button>
                    <button onClick={function() { setEditingComment(null); }} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 12 }}>Annuler</button>
                  </div>
                </div>
              ) : (
                <div onClick={function() { setEditingComment(a.id); setComments(Object.assign({}, comments, { [a.id]: a.commentaire || "" })); }} style={{ fontSize: 13, color: a.commentaire ? "#555" : "#bbb", fontStyle: a.commentaire ? "normal" : "italic", cursor: "pointer", padding: "4px 6px", borderRadius: 6, background: "#f4f4f4" }}>
                  {a.commentaire || "Cliquez pour ajouter un commentaire..."}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000, display: "flex", justifyContent: "flex-end" }}>
      <div style={{ background: "#fff", width: "100%", maxWidth: 520, height: "100%", overflowY: "auto", boxShadow: "-4px 0 24px rgba(0,0,0,0.15)", display: "flex", flexDirection: "column" }}>
        {/* Header fiche */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #e8e8e8", display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <TypeBadge t={p.type} />
              <Badge s={p.statut} />
            </div>
            <h2 style={{ margin: "8px 0 4px", fontSize: 20, fontWeight: 700, color: "#1a1a1a" }}>{p.nom}</h2>
            {p.contact_nom && <div style={{ fontSize: 14, color: "#444" }}>👤 {p.contact_nom}</div>}
            {p.contact_email && <div style={{ fontSize: 13, color: "#C8102E" }}>✉️ {p.contact_email}</div>}
            {p.contact_tel && <div style={{ fontSize: 13, color: "#444" }}>📞 {p.contact_tel}</div>}
            {p.ville && <div style={{ fontSize: 13, color: "#444" }}>📍 {p.ville}{p.district ? " — " + p.district : ""}</div>}
            {p.notes && <div style={{ fontSize: 13, color: "#888", marginTop: 6, fontStyle: "italic" }}>{p.notes}</div>}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: "#aaa", lineHeight: 1 }}>×</button>
        </div>

        {/* Actions */}
        <div style={{ flex: 1, padding: "20px 24px", overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#1a1a1a" }}>Actions & Historique</h3>
            <button onClick={function() { setModal(true); }} style={btnA}>+ Planifier</button>
          </div>

          {loading ? <Spinner /> : (
            <div>
              {enRetard.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#E24B4A", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>⚠️ En retard ({enRetard.length})</div>
                  {enRetard.map(function(a) { return <ActionItem key={a.id} action={a} />; })}
                </div>
              )}
              {aVenir.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#C8102E", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>À venir ({aVenir.length})</div>
                  {aVenir.map(function(a) { return <ActionItem key={a.id} action={a} />; })}
                </div>
              )}
              {faites.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#1D9E75", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>✅ Confirmées ({faites.length})</div>
                  {faites.map(function(a) { return <ActionItem key={a.id} action={a} />; })}
                </div>
              )}
              {actions.length === 0 && <Empty msg="Aucune action — cliquez + Planifier" />}
            </div>
          )}
        </div>

        {/* Événements associés */}
        {evts.length > 0 && (
          <div style={{ padding: "0 24px", marginTop: 0 }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600, color: "#1a1a1a" }}>📅 Événements associés ({evts.length})</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {evts.map(function(e) {
                var STATUT_EVT_COLOR = { Planifie: "#C8102E", "En cours": "#9B1C1C", Termine: "#1D9E75", Annule: "#A32D2D" };
                var color = STATUT_EVT_COLOR[e.statut] || "#888";
                return (
                  <div key={e.id} style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 4, height: 36, borderRadius: 4, background: color, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a" }}>{e.titre}</div>
                      <div style={{ fontSize: 12, color: "#999", marginTop: 2 }}>
                        {e.type} · {e.date_debut ? e.date_debut.split("T")[0] : "—"}
                        {e.lieu ? " · " + e.lieu : ""}
                        {e.nombre_enfants_presents > 0 ? " · " + e.nombre_enfants_presents + " enfants" : ""}
                      </div>
                      {e.confirmation_statut && <span style={{ fontSize: 11, background: e.confirmation_statut === "Confirme" ? "#1D9E7522" : "#BA751722", color: e.confirmation_statut === "Confirme" ? "#1D9E75" : "#BA7517", borderRadius: 12, padding: "2px 6px", fontWeight: 600, marginTop: 4, display: "inline-block" }}>{e.confirmation_statut === "Confirme" ? "✅ Confirmé" : "⏳ En attente"}</span>}
                    </div>
                    <span style={{ background: color + "22", color: color, padding: "2px 8px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{e.statut}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Liste enfants — Shelters uniquement */}
        {p.type === "Shelter" && <EnfantsShelter partenaire={p} />}

        {/* Liaisons entre partenaires */}
        <LiaisonsPartenaire partenaire={p} allPartenaires={props.allPartenaires || []} />

        {/* Emails */}
        <EmailSection partenaire={p} />

        <DocumentsSection entityType="partenaire" entityId={p.id} />

        {/* Modal edition action */}
        {editingAction && <Modal open={editModal} onClose={function() { setEditModal(false); }} title="Modifier l'action">
          <Field label="Titre *"><input style={inp} value={editingAction.titre || ""} onChange={function(e) { setEditingAction(Object.assign({}, editingAction, { titre: e.target.value })); }} /></Field>
          <Field label="Type">
            <select style={sel} value={editingAction.type || "Visite terrain"} onChange={function(e) { setEditingAction(Object.assign({}, editingAction, { type: e.target.value })); }}>
              {["Visite terrain","RDV","Appel","Email","Autre"].map(function(t) { return <option key={t}>{t}</option>; })}
            </select>
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Date *"><input type="date" style={inp} value={editingAction.date_prevue || ""} onChange={function(e) { setEditingAction(Object.assign({}, editingAction, { date_prevue: e.target.value })); }} /></Field>
            <Field label="Heure"><input type="time" style={inp} value={editingAction.heure || ""} onChange={function(e) { setEditingAction(Object.assign({}, editingAction, { heure: e.target.value })); }} /></Field>
          </div>
          <Field label="Commentaire"><textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 80 })} value={editingAction.commentaire || ""} onChange={function(e) { setEditingAction(Object.assign({}, editingAction, { commentaire: e.target.value })); }} /></Field>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <button onClick={function() { setEditModal(false); }} style={btnS}>Annuler</button>
            <button onClick={handleUpdateAction} style={btnP}>Enregistrer</button>
          </div>
        </Modal>}

        {/* Modal ajout action */}
        <Modal open={modal} onClose={function() { setModal(false); }} title="Planifier une action">
          <Field label="Titre *"><input style={inp} value={form.titre} onChange={function(e) { setF("titre", e.target.value); }} placeholder="Ex: Visite mensuelle" /></Field>
          <Field label="Type">
            <select style={sel} value={form.type} onChange={function(e) { setF("type", e.target.value); }}>
              {["Visite terrain","RDV","Appel","Email","Autre"].map(function(t) { return <option key={t}>{t}</option>; })}
            </select>
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Date *"><input type="date" style={inp} value={form.date_prevue} onChange={function(e) { setF("date_prevue", e.target.value); }} /></Field>
            <Field label="Heure"><input type="time" style={inp} value={form.heure} onChange={function(e) { setF("heure", e.target.value); }} /></Field>
          </div>
          <Field label="Commentaire"><textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 70 })} value={form.commentaire} onChange={function(e) { setF("commentaire", e.target.value); }} placeholder="Notes, contexte, objectifs..." /></Field>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <button onClick={function() { setModal(false); }} style={btnS}>Annuler</button>
            <button onClick={handleAddAction} disabled={!form.titre || !form.date_prevue} style={Object.assign({}, btnP, { opacity: (form.titre && form.date_prevue) ? 1 : 0.5 })}>Enregistrer</button>
          </div>
        </Modal>
      </div>
    </div>
  );
}

// ── PARTENAIRES ───────────────────────────────────────────────
var CSV_PROSPECTS = [
  { id:"p1",  nom:"ADENOT Lionel",       prenom:"Lionel",    civilite:"Mr",      type_csv:"",         tel:null,                    email:"lionel.adenot@decathlon.com",        organisation:"Decathlon",                                      job:"",                                              ville:"",                 adresse:"" },
  { id:"p2",  nom:"ALEXANDER Tom",       prenom:"Tom",       civilite:"Mr",      type_csv:"Corporate",tel:"+84 79 7483800",         email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p3",  nom:"BASSON Paul",         prenom:"Paul",      civilite:"Mr",      type_csv:"",         tel:"+84 90 6937866",        email:"basson.p@gmail.com",                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p4",  nom:"BON Emmanuel",        prenom:"Emmanuel",  civilite:"Mr",      type_csv:"",         tel:"+62 812 81152 9055",    email:"emmanuelbonrugby@yahoo.fr",          organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p5",  nom:"BROWNRIGG Tracey",    prenom:"Tracey",    civilite:"Mrs/Ms",  type_csv:"School",   tel:null,                    email:"tracey.brownrigg@bisvietnam.com",    organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p6",  nom:"BURIDARD Auriane",    prenom:"Auriane",   civilite:"Mrs/Ms",  type_csv:"",         tel:"+33 7 81 66 15 46",     email:null,                                 organisation:"La Guilde Européenne du Raid (ONG)",              job:"Chargée de mission Sport & Développement",      ville:"Paris, France",    adresse:"7, rue Pasquier - 75008 Paris" },
  { id:"p7",  nom:"CAMARA Nelson",       prenom:"Nelson",    civilite:"Mr",      type_csv:"",         tel:"+221 77 644 20 21",     email:"nc@sport-impact.org",                organisation:"Sport en Commun",                                job:"Executive President",                           ville:"Dakar, Senegal",   adresse:"Immeuble 7 - Rue KA 05 - Karak, Dakar" },
  { id:"p8",  nom:"CAMARET Arthur",      prenom:"Arthur",    civilite:"Mr",      type_csv:"",         tel:"+84 90 261 2360",       email:"arthur.camaret@gmail.com",           organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p9",  nom:"CAMPBELL John",       prenom:"John",      civilite:"Mr",      type_csv:"",         tel:null,                    email:"jcampbell@savills.com.vn",           organisation:"Savills Vietnam",                                job:"Director",                                      ville:"",                 adresse:"" },
  { id:"p10", nom:"CANY Alain",          prenom:"Alain",     civilite:"Mr",      type_csv:"RCN, Corporate", tel:"+84 90 3660960",  email:"alain.cany@gmail.com",              organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p11", nom:"CASTANIER Patrick",   prenom:"Patrick",   civilite:"Mr",      type_csv:"",         tel:null,                    email:"patrick.castanier@pernod-ricard.com",organisation:"Pernod Ricard Asia Duty Free",                   job:"Directeur Commercial",                          ville:"",                 adresse:"" },
  { id:"p12", nom:"CASTRES Fabrice",     prenom:"Fabrice",   civilite:"Mr",      type_csv:"School",   tel:null,                    email:"fabrice.castres22@gmail.com",        organisation:"Sedbergh Vietnam",                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p13", nom:"CHOUABIA Yacine",     prenom:"Yacine",    civilite:"Mr",      type_csv:"",         tel:null,                    email:"yacine.chouabia@edf.fr",             organisation:"EDF",                                            job:"Business Development Director Asia",             ville:"",                 adresse:"" },
  { id:"p14", nom:"COLLEY Iain",         prenom:"Iain",      civilite:"Mr",      type_csv:"School",   tel:null,                    email:"iain.colley@bisvietnam.com",         organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p15", nom:"COLLIN Ronan",        prenom:"Ronan",     civilite:"Mr",      type_csv:"",         tel:"+34 644 573 130",       email:"ronan@ngo-shoes.com",                organisation:"N'go",                                           job:"COO",                                           ville:"",                 adresse:"" },
  { id:"p16", nom:"DASSONVILLE Astrid",  prenom:"Astrid",    civilite:"Mrs/Ms",  type_csv:"",         tel:"+84 90 950 39 94",      email:null,                                 organisation:"TotalEnergies",                                  job:"",                                              ville:"",                 adresse:"" },
  { id:"p17", nom:"DEBLOCK Alain",       prenom:"Alain",     civilite:"Mr",      type_csv:"",         tel:"+33 6 61 70 82 27",     email:"deblock@terralto.com",               organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p18", nom:"DESCHAMPS Jean-Marc", prenom:"Jean-Marc", civilite:"Mr",      type_csv:"Corporate",tel:"+84 16 97909498",       email:"jean-marc.deschamps@mazars.vn",      organisation:"Forvis Mazars",                                  job:"Senior Advisor",                                ville:"",                 adresse:"" },
  { id:"p19", nom:"DÉSIR Patrick",       prenom:"Patrick",   civilite:"Mr",      type_csv:"",         tel:"+84 90 3171 1199",      email:"pdesir@poussieresdevie.org",         organisation:"Poussières de Vie",                              job:"",                                              ville:"",                 adresse:"" },
  { id:"p20", nom:"DIAS Christophe",     prenom:"Christophe",civilite:"Mr",      type_csv:"",         tel:"+33 6 72 93 15 69",     email:"richyf@afd.fr",                      organisation:"Agence Française de Développement (AFD)",         job:"Chargé de Mission - Sport & Développement",     ville:"Paris, France",    adresse:"5 rue Roland Barthes - 75012 Paris" },
  { id:"p21", nom:"DINH Barbara",        prenom:"Barbara",   civilite:"Mrs/Ms",  type_csv:"",         tel:null,                    email:"barbara.dinh@pierre-fabre.com",      organisation:"Pierre Fabre",                                   job:"",                                              ville:"",                 adresse:"" },
  { id:"p22", nom:"DOAN VIET Dai Tu",    prenom:"Dai Tu",    civilite:"Mr",      type_csv:"",         tel:null,                    email:"daitu.doanviet@openasiagroup.com",   organisation:"Open Asia",                                      job:"Chairman",                                      ville:"",                 adresse:"" },
  { id:"p23", nom:"DUNCAN Drew",         prenom:"Drew",      civilite:"Mr",      type_csv:"",         tel:"+84 96 627 327",        email:"drew.duncan@dhl.com",                organisation:"DHL",                                            job:"Managing Director",                             ville:"",                 adresse:"" },
  { id:"p24", nom:"DURAN LOPEZ Juan-Pedro",prenom:"Juan-Pedro",civilite:"Mr",    type_csv:"",         tel:"+84 901 43 91 43",      email:"juanpedro.duranlopez@bpce-vietnam.com",organisation:"BPCE IOM",                                     job:"General Manager",                               ville:"HCMC, Vietnam",    adresse:"Green Power Tower 21st Floor, 35 Ton Duc Thang, Dist. 1" },
  { id:"p25", nom:"ELLIS Gavin",         prenom:"Gavin",     civilite:"Mr",      type_csv:"RCN",      tel:"+84 58 291 6291",       email:"gavin.ellis.pro@gmail.com",          organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p26", nom:"EVANS Jodie",         prenom:"Jodie",     civilite:"Mrs/Ms",  type_csv:"School",   tel:null,                    email:"jodie.evans@sedbergh.edu.vn",        organisation:"Sedbergh Vietnam",                               job:"Headmistress",                                  ville:"",                 adresse:"" },
  { id:"p27", nom:"FAGES Olivier",       prenom:"Olivier",   civilite:"Mr",      type_csv:"",         tel:null,                    email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p28", nom:"FISSE Benoit",        prenom:"Benoit",    civilite:"Mr",      type_csv:"",         tel:null,                    email:"scufisse@gmail.com",                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p29", nom:"FRASER Mark",         prenom:"Mark",      civilite:"Mr",      type_csv:"Corporate",tel:"+84 90 3837119",        email:"mark.fraser@frasersvn.com",          organisation:"Frasers Law Company, Vietnam",                   job:"Founding Managing Partner",                     ville:"",                 adresse:"" },
  { id:"p30", nom:"FRAZIER Michael",     prenom:"Michael",   civilite:"Mr",      type_csv:"Corporate",tel:"+84 79 7483800",        email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p31", nom:"GASPAR Lisa-Marie",   prenom:"Lisa-Marie",civilite:"Mrs/Ms",  type_csv:"",         tel:"+33 143 24 79 39",      email:"lgaspar@unenfantparlamain.org",      organisation:"Un Enfant par la Main",                          job:"Responsable communication",                     ville:"Nogent sur Marne", adresse:"2 boulevard Albert 1er, 94130 Nogent sur Marne" },
  { id:"p32", nom:"GILLIN Mark",         prenom:"Mark",      civilite:"Mr",      type_csv:"Corporate",tel:"+84 903 804 860",       email:"markg@aimup.com",                    organisation:"America Indochina Management Vietnam",            job:"Director",                                      ville:"HCMC, Vietnam",    adresse:"117-119-121 Nguyen Du, Dist. 1" },
  { id:"p33", nom:"GIROUX Thibaut",      prenom:"Thibaut",   civilite:"Mr",      type_csv:"Corporate",tel:"+84 9 08 99 39 77",     email:"tgiroux@gmail.com",                  organisation:"Stolz-Miras",                                    job:"CEO",                                           ville:"Bien Hoa, Vietnam", adresse:"Lot 521, Street no.13, Amata IP, Long Binh" },
  { id:"p34", nom:"GOUPILLE Antoine",    prenom:"Antoine",   civilite:"Mr",      type_csv:"",         tel:null,                    email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p35", nom:"GUILLON Le Thu",      prenom:"Le Thu",    civilite:"Mrs/Ms",  type_csv:"",         tel:"+84 90 9240758",        email:"lethu.nguyen@fvhospital.com",        organisation:"FV Hospital",                                    job:"",                                              ville:"",                 adresse:"" },
  { id:"p36", nom:"GUILLON Jean Marcel", prenom:"Jean Marcel",civilite:"Mr",     type_csv:"",         tel:"+84 90 3701691",        email:"guillonjm@fvhospital.com",           organisation:"FV Hospital",                                    job:"",                                              ville:"",                 adresse:"" },
  { id:"p37", nom:"HALLAK Gregory",      prenom:"Gregory",   civilite:"Mr",      type_csv:"Corporate",tel:"+84 989 088 814",       email:"gregory.hallak@cartier.com",         organisation:"Cartier Joailliers",                             job:"Managing Director",                             ville:"HCMC, Vietnam",    adresse:"Room 5a, Level 5, Opera View Building, 161 Dong Khoi" },
  { id:"p38", nom:"HAMAÏDE Julia",       prenom:"Julia",     civilite:"Mrs/Ms",  type_csv:"",         tel:null,                    email:"redaction@koimagazine.fr",           organisation:"Koï magazine",                                   job:"Fondatrice et rédactrice en chef",               ville:"",                 adresse:"" },
  { id:"p39", nom:"HERENT Eric",         prenom:"Eric",      civilite:"Mr",      type_csv:"Corporate",tel:"+84 969 061 506",       email:"eric.herent@aimup.com",              organisation:"America Indochina Management Vietnam",            job:"Division Manager",                              ville:"HCMC, Vietnam",    adresse:"117-119-121 Nguyen Du, Dist. 1" },
  { id:"p40", nom:"HIGGINS Stephen",     prenom:"Stephen",   civilite:"Mr",      type_csv:"",         tel:"+84 12 6571 4416",      email:"stephen.higgins65@gmail.com",        organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p41", nom:"HOANG Minh",          prenom:"Minh",      civilite:"Mrs/Ms",  type_csv:"",         tel:null,                    email:"minh@febe.vc",                       organisation:"FEBE Ventures",                                  job:"Director of Operations & Platform",             ville:"",                 adresse:"" },
  { id:"p42", nom:"HSU Angela",          prenom:"Angela",    civilite:"Mrs/Ms",  type_csv:"",         tel:"+84 91 5205209",        email:"angelas728@gmail.com",               organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p43", nom:"JONCAS Jean-Pierre",  prenom:"Jean-Pierre",civilite:"Mr",     type_csv:"Corporate",tel:"+84 901 355 006",       email:"jeanpierre.joncas@accor.com",        organisation:"Accor",                                          job:"General Manager, Area GM Southern Vietnam",     ville:"HCMC, Vietnam",    adresse:"76-78 Nguyen Thi Minh Khai, Ward 6, Dist. 3" },
  { id:"p44", nom:"JONES Mark",          prenom:"Mark",      civilite:"Mr",      type_csv:"School",   tel:null,                    email:"mark.jones@bisvietnam.com",          organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p45", nom:"JONVILLE Stanley",    prenom:"Stanley",   civilite:"Mr",      type_csv:"",         tel:"+84 90 8681912",        email:"jonville.stan@gmail.com",            organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p46", nom:"KOULAKSEZIAN Adam",   prenom:"Adam",      civilite:"Mr",      type_csv:"Corporate",tel:"+84 28 38 23 88 22",    email:"adam.koulaksezian@ccifv.org",        organisation:"La CCI France Vietnam (CCIFV)",                  job:"Directeur Exécutif",                            ville:"HCMC, Vietnam",    adresse:"186 Nguyễn Văn Hưởng, Thảo Điền, Q.2" },
  { id:"p47", nom:"LACHIZE Didier",      prenom:"Didier",    civilite:"Mr",      type_csv:"",         tel:null,                    email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p48", nom:"LE GARZIC Yves",      prenom:"Yves",      civilite:"Mr",      type_csv:"",         tel:null,                    email:"lgjy@yahoo.fr",                      organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p49", nom:"LEAL DE LA TORRE François Xavier",prenom:"François Xavier",civilite:"Mr",type_csv:"",tel:"364546907",          email:null,                                 organisation:"K1 Fitness And Fight Factory",                   job:"",                                              ville:"",                 adresse:"" },
  { id:"p50", nom:"LEVISON Emma",        prenom:"Emma",      civilite:"Mrs/Ms",  type_csv:"School",   tel:null,                    email:"emma.levison@teacher.sedbergh.edu.vn",organisation:"Sedbergh Vietnam",                              job:"Head of PE Department",                         ville:"",                 adresse:"" },
  { id:"p51", nom:"LORTHOLARY-NGUYEN Christine",prenom:"Christine",civilite:"Mrs/Ms",type_csv:"",tel:null,                        email:"thihanhchristine@yahoo.fr",          organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p52", nom:"LUONG Nicolas",       prenom:"Nicolas",   civilite:"Mr",      type_csv:"",         tel:"+84 90 8691123",        email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p53", nom:"MERLIN Eric",         prenom:"Eric",      civilite:"Mr",      type_csv:"",         tel:"+84 90 340 1035",       email:"eric@appletree-asia.com",            organisation:"The Apple Tree Group",                           job:"CEO",                                           ville:"HCMC, Vietnam",    adresse:"18 Hai Ba Trung, Ben Nghe Ward, Dist.1" },
  { id:"p54", nom:"MERLIN Ha Phuong",    prenom:"Ha Phuong", civilite:"",        type_csv:"",         tel:null,                    email:"phuongha_merlin@yahoo.com",          organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p55", nom:"MEYER Thomas",        prenom:"Thomas",    civilite:"Mr",      type_csv:"",         tel:null,                    email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p56", nom:"MOUAT Leslie",        prenom:"Leslie",    civilite:"Mr",      type_csv:"",         tel:"+84 93 4191025",        email:"leslie.mouat@marsh.com",             organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p57", nom:"MY CAM Tu",           prenom:"Tu",        civilite:"Mrs/Ms",  type_csv:"School",   tel:null,                    email:"tu.cam.quan@vas.edu.vn",             organisation:"Vietnam Australia Intl School",                  job:"Central Academic Team",                         ville:"",                 adresse:"" },
  { id:"p58", nom:"NGUY Michel",         prenom:"Michel",    civilite:"Mr",      type_csv:"",         tel:"01 80 60 13 16",        email:"michel@yuman-immobilier.fr",         organisation:"",                                               job:"Directeur Général",                             ville:"",                 adresse:"" },
  { id:"p59", nom:"NGUYEN Maurice",      prenom:"Maurice",   civilite:"Mr",      type_csv:"",         tel:"+84 90 3752928",        email:"maurice.nguyen@kcnvietnam.com",      organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p60", nom:"NGUYEN Hai-Nam",      prenom:"Hai-Nam",   civilite:"Mr",      type_csv:"",         tel:"+33 7 6157 7658",       email:"hainam.nguyen@abvietfrance.org",     organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p61", nom:"NGUYEN An",           prenom:"An",        civilite:"",        type_csv:"",         tel:"+84 91 295 3667",       email:"a.nguyen@indochinemedia.com",        organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p62", nom:"NGUYEN Thu",          prenom:"Thu",       civilite:"Mrs/Ms",  type_csv:"School",   tel:null,                    email:"thu.thien.nguyen@vas.edu.vn",        organisation:"Vietnam Australia Intl School",                  job:"Central Academic Team",                         ville:"",                 adresse:"" },
  { id:"p63", nom:"NIEUWENHUIZEN Tania", prenom:"Tania",     civilite:"Mrs/Ms",  type_csv:"School",   tel:null,                    email:"tania.nieuwenhuizen@teacher.sedbergh.edu.vn",organisation:"",                                      job:"",                                              ville:"",                 adresse:"" },
  { id:"p64", nom:"PAVILLON GROSSER Emmanuelle",prenom:"Emmanuelle",civilite:"Mrs/Ms",type_csv:"",tel:"+84 90 3816027",           email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p65", nom:"PEEL Tom",            prenom:"Tom",       civilite:"Mr",      type_csv:"",         tel:null,                    email:"thomasepeel@googlemail.com",         organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p66", nom:"PELLETIER Stef",      prenom:"Stef",      civilite:"Mr",      type_csv:"",         tel:"+84 90 9153577",        email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p67", nom:"PEREZ Audrey",        prenom:"Audrey",    civilite:"Mrs/Ms",  type_csv:"",         tel:"364546907",             email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p68", nom:"PHOEUONG Sakal",      prenom:"Sakal",     civilite:"Mr",      type_csv:"Corporate",tel:"+84 90 2597009",        email:"sakaph@hotmail.com",                 organisation:"P'ti Saigon",                                    job:"Chef",                                          ville:"HCMC, Vietnam",    adresse:"52 Ngô Quang Huy, Thảo Điền, Thủ Đức" },
  { id:"p69", nom:"PHUONG THAO Sarah",   prenom:"Sarah",     civilite:"Mrs/Ms",  type_csv:"Corporate",tel:null,                    email:"sarah@febe.vc",                      organisation:"FEBE Ventures",                                  job:"",                                              ville:"",                 adresse:"" },
  { id:"p70", nom:"PIER Laurenza",       prenom:"Laurenza",  civilite:"Mrs/Ms",  type_csv:"",         tel:null,                    email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p71", nom:"PINATELLE Xavier",    prenom:"Xavier",    civilite:"Mr",      type_csv:"",         tel:null,                    email:"xavier.pinatelle@total.com",         organisation:"TotalEnergies",                                  job:"Directeur de Division CEE",                     ville:"",                 adresse:"" },
  { id:"p72", nom:"POIRIER Jean-Noel",   prenom:"Jean-Noel", civilite:"Mr",      type_csv:"Corporate",tel:"+84 932 396 486",       email:"parishanoi2012@gmail.com",           organisation:"ALMA Viet Nam Consulting Ltd",                   job:"Chairman",                                      ville:"Hanoi, Vietnam",   adresse:"36 Ham Long, Hoan Kiem, Ha Noi" },
  { id:"p73", nom:"RAUSSIN Olivier",     prenom:"Olivier",   civilite:"Mr",      type_csv:"Corporate",tel:null,                    email:"olivier@febe.vc",                    organisation:"FEBE Ventures",                                  job:"CEO",                                            ville:"",                 adresse:"" },
  { id:"p74", nom:"RINGSTAD Jonas",      prenom:"Jonas",     civilite:"Mr",      type_csv:"",         tel:"+84 98 9868671",        email:"jonas@etown.com.vn",                 organisation:"",                                               job:"Property Manager",                              ville:"",                 adresse:"" },
  { id:"p75", nom:"ROUSSEAU Michel",     prenom:"Michel",    civilite:"Mr",      type_csv:"",         tel:"+84 90 9153577",        email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p76", nom:"ROWLANDS Anthony",    prenom:"Anthony",   civilite:"Mr",      type_csv:"School",   tel:null,                    email:"anthony.rowlands@bisvietnam.com",    organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p77", nom:"SAUVAGEOT Bertrand",  prenom:"Bertrand",  civilite:"Mr",      type_csv:"School",   tel:null,                    email:null,                                 organisation:"Vietnam Australia Intl School",                  job:"Chief Executive Officer",                       ville:"",                 adresse:"" },
  { id:"p78", nom:"SCHELLES Christopher",prenom:"Christopher",civilite:"Mr",     type_csv:"",         tel:null,                    email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p79", nom:"SENOUCI Bruno",       prenom:"Bruno",     civilite:"Mr",      type_csv:"",         tel:null,                    email:"bruno.senouci@drcomgroup.com",       organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p80", nom:"SON Hoang",           prenom:"Hoang",     civilite:"",        type_csv:"",         tel:"+84 90 371213",         email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p81", nom:"STACEY Daniel",       prenom:"Daniel",    civilite:"Mr",      type_csv:"",         tel:"+84 90 8293753",        email:"dmstacey@hotmail.co.uk",             organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p82", nom:"TARWATER Kathlyn",    prenom:"Kathlyn",   civilite:"Mrs/Ms",  type_csv:"",         tel:null,                    email:"kathlyn.tarwater1@vas.edu.vn",       organisation:"Vietnam Australia Intl School",                  job:"Head of Extracurricular Activities",             ville:"",                 adresse:"" },
  { id:"p83", nom:"TAYLOR Brook",        prenom:"Brook",     civilite:"Mr",      type_csv:"Corporate",tel:"+84 90 8629 993",       email:"brook.taylor@vinacapital.com",       organisation:"VinaCapital",                                    job:"CEO Asset Management",                          ville:"HCMC, Vietnam",    adresse:"17th Floor, Sun Wah Tower, 115 Nguyen Hue, Dist. 1" },
  { id:"p84", nom:"THOMAS Henri",        prenom:"Henri",     civilite:"Mr",      type_csv:"",         tel:"+1 6 4379 3117",        email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p85", nom:"TIN Mai Huu",         prenom:"Mai Huu",   civilite:"Mrs/Ms",  type_csv:"Corporate",tel:"+84 913 951 309",       email:"tinmh@unigroup.com.vn",              organisation:"U&I Investment Corporation (Unigroup)",           job:"Chairman & CEO",                                ville:"Binh Duong",       adresse:"158 Ngo Gia Tu, Chanh Nghia ward, Thu Dau Mot city" },
  { id:"p86", nom:"TRAN Minh",           prenom:"Minh",      civilite:"Mrs/Ms",  type_csv:"School",   tel:null,                    email:"minh.tran@bisvietnam.com",           organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p87", nom:"TRAN SI Dang",        prenom:"Dang",      civilite:"Mr",      type_csv:"School",   tel:null,                    email:"dang.tran@sedbergh.edu.vn",          organisation:"Sedbergh Vietnam",                               job:"ECA Field trip Coordinator",                    ville:"",                 adresse:"" },
  { id:"p88", nom:"TRESSENS Paul",       prenom:"Paul",       civilite:"Mr",     type_csv:"",         tel:null,                    email:"tressens-paul@orange.fr",            organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p89", nom:"TSANG Andrew",        prenom:"Andrew",    civilite:"Mr",      type_csv:"",         tel:"+84 90 8127280",        email:"dr.andrew@westcoastinternational.com",organisation:"",                                              job:"",                                              ville:"",                 adresse:"" },
  { id:"p90", nom:"VANNAV0NG Catherine", prenom:"Catherine", civilite:"Mrs/Ms",  type_csv:"",         tel:null,                    email:null,                                 organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p91", nom:"VILLARD Marc",        prenom:"Marc",      civilite:"Mr",      type_csv:"",         tel:null,                    email:"dhbthuy@yahoo.com",                  organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p92", nom:"VOISIN Jean-Luc",     prenom:"Jean-Luc",  civilite:"Mr",      type_csv:"",         tel:"+84 903 664 048",       email:"dg@vergersmekong.com.vn",            organisation:"Les Vergers Du Mékong",                          job:"General Director",                              ville:"HCMC, Vietnam",    adresse:"11 Thai Thuan Street, An Khanh An Phu, Dist. 2" },
  { id:"p93", nom:"WEEKS John",          prenom:"John",      civilite:"Mr",      type_csv:"School",   tel:null,                    email:"jdweeks.85@gmail.com",               organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p94", nom:"WILLS Gareth",        prenom:"Gareth",    civilite:"Mr",      type_csv:"School",   tel:null,                    email:"gareth.wills@bisvietnam.com",        organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p95", nom:"WOLFE Alex Paul",     prenom:"Alex Paul", civilite:"Mr",      type_csv:"",         tel:"+84 86 8140647",        email:"alex.wolfe@hotmail.co.uk",           organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
  { id:"p96", nom:"WYDNHAM Caitlin",     prenom:"Caitlin",   civilite:"Mrs/Ms",  type_csv:"",         tel:"+84 39 4634 855",       email:"caitlin@bdcf.org",                   organisation:"Blue Dragon Children's Foundation",              job:"Resources and Partnerships Leader",             ville:"",                 adresse:"" },
  { id:"p97", nom:"WYLD Robert",         prenom:"Robert",    civilite:"Mr",      type_csv:"",         tel:"+84 909 909 555",       email:"robertwyld@pacificcross.com.vn",     organisation:"Pacific Cross",                                  job:"Chief Executive Officer",                       ville:"HCMC, Vietnam",    adresse:"6th Floor, VNPT Building, 1487 Nguyen Van Linh St, Dist. 7" },
  { id:"p98", nom:"ZIBULSKI Marc",       prenom:"Marc",      civilite:"Mr",      type_csv:"",         tel:"+84 90 3600982",        email:"marc.zibulski@horsington.vn",        organisation:"",                                               job:"",                                              ville:"",                 adresse:"" },
];

function Partenaires() {
  var ds = useState([]); var data = ds[0]; var setData = ds[1];
  var ls = useState(true); var loading = ls[0]; var setLoading = ls[1];
  var fs2 = useState("Tous"); var filtre = fs2[0]; var setFiltre = fs2[1];
  var ms = useState(false); var modal = ms[0]; var setModal = ms[1];
  var ems = useState(false); var editModal = ems[0]; var setEditModal = ems[1];
  var efs = useState(null); var editForm = efs[0]; var setEditForm = efs[1];
  var ficheState = useState(null); var ficheId = ficheState[0]; var setFicheId = ficheState[1];

  // Prospects
  var convertState = useState(null); var convertTarget = convertState[0]; var setConvertTarget = convertState[1];
  var convertTypeState = useState("ONG"); var convertType = convertTypeState[0]; var setConvertType = convertTypeState[1];
  var convertingState = useState(false); var converting = convertingState[0]; var setConverting = convertingState[1];
  var convertedState = useState({}); var converted = convertedState[0]; var setConverted = convertedState[1];
  var prospectSearch = useState(""); var pSearch = prospectSearch[0]; var setPSearch = prospectSearch[1];

  var EMPTY_FORM = { nom: "", type: "ONG", contact_nom: "", contact_email: "", contact_tel: "", adresse: "", district: "", nombre_enfants: "", montant_annuel: "", statut: "Actif", notes: "" };
  var fs = useState(EMPTY_FORM); var form = fs[0]; var setForm = fs[1];

  useEffect(function() {
    sbFetch("partenaires", { select: "*", order: "nom.asc" }).then(function(r) { setData(r); setLoading(false); });
  }, []);

  var types = ["Tous", "ONG", "Shelter", "Ecole", "Sponsor"];
  var filtered = filtre === "Tous" ? data : data.filter(function(p) { return p.type === filtre; });

  function set(k, v) { setForm(Object.assign({}, form, { [k]: v })); }

  function handleAdd() {
    var payload = Object.assign({}, form);
    if (payload.nombre_enfants === "") delete payload.nombre_enfants;
    if (payload.montant_annuel === "") payload.montant_annuel = 0;
    sbInsert("partenaires", payload).then(function(rows) {
      var newP = rows[0];
      setData(data.concat(newP));
      // Créer les associations sélectionnées
      if (assocSelectedAdd.length > 0) {
        var liens = assocSelectedAdd.map(function(id) { return { partenaire_id: newP.id, partenaire_lie_id: id }; });
        sbInsertMany("partenaire_liens", liens).catch(function() {});
      }
      setModal(false); setForm(EMPTY_FORM); setAssocSelectedAdd([]); setAssocSearchAdd("");
    }).catch(function(e) { alert("Erreur: " + e.message); });
  }

  function handleUpdate() {
    var payload = Object.assign({}, editForm);
    delete payload.id; delete payload.created_at; delete payload.updated_at;
    if (payload.nombre_enfants === "") delete payload.nombre_enfants;
    if (payload.montant_annuel === "") payload.montant_annuel = 0;
    sbUpdate("partenaires", editForm.id, payload).then(function() {
      setData(data.map(function(p) { return p.id === editForm.id ? Object.assign({}, p, payload) : p; }));
      // Remplacer les associations : supprimer les anciennes, insérer les nouvelles
      fetch(SUPABASE_URL + "/rest/v1/partenaire_liens?partenaire_id=eq." + editForm.id, { method: "DELETE", headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY } })
        .then(function() {
          if (assocSelectedEdit.length > 0) {
            var liens = assocSelectedEdit.map(function(id) { return { partenaire_id: editForm.id, partenaire_lie_id: id }; });
            sbInsertMany("partenaire_liens", liens).catch(function() {});
          }
        });
      setEditModal(false); setEditForm(null); setAssocSelectedEdit([]); setAssocSearchEdit("");
    }).catch(function(e) { alert("Erreur: " + e.message); });
  }

  function setEdit(k, v) { setEditForm(Object.assign({}, editForm, { [k]: v })); }

  // Charger les associations existantes quand on ouvre la modale Modifier
  function openEditModal(p) {
    setEditForm(p);
    setAssocSelectedEdit([]); setAssocSearchEdit("");
    sbFetch("partenaire_liens", { select: "partenaire_lie_id", filter: "partenaire_id=eq." + p.id })
      .then(function(rows) { setAssocSelectedEdit(rows.map(function(r) { return r.partenaire_lie_id; })); })
      .catch(function() {});
    setEditModal(true);
  }

  function handleConvert() {
    if (!convertTarget) return;
    setConverting(true);
    var p = convertTarget;
    var payload = {
      nom: p.organisation || p.nom,
      type: convertType,
      contact_nom: p.nom,
      contact_email: p.email || "",
      contact_tel: p.tel || "",
      adresse: p.adresse || "",
      ville: p.ville || "",
      statut: "Prospect",
      notes: [p.job, p.type_csv ? "Source CSV: " + p.type_csv : ""].filter(Boolean).join(" · "),
      nombre_enfants: null,
      montant_annuel: 0,
    };
    sbInsert("partenaires", payload).then(function(rows) {
      setData(data.concat(rows[0]));
      setConverted(Object.assign({}, converted, { [p.id]: convertType }));
      setConverting(false);
      setConvertTarget(null);
    }).catch(function(e) { alert(e.message); setConverting(false); });
  }

  var exportPanelState = useState(false); var exportPanel = exportPanelState[0]; var setExportPanel = exportPanelState[1];
  var exportTargetState = useState("tous"); var exportTarget = exportTargetState[0]; var setExportTarget = exportTargetState[1];

  // États pour associations inline dans les modales
  var assocSearchAddState = useState(""); var assocSearchAdd = assocSearchAddState[0]; var setAssocSearchAdd = assocSearchAddState[1];
  var assocSelectedAddState = useState([]); var assocSelectedAdd = assocSelectedAddState[0]; var setAssocSelectedAdd = assocSelectedAddState[1];
  var assocDropAddState = useState(false); var assocDropAdd = assocDropAddState[0]; var setAssocDropAdd = assocDropAddState[1];
  var assocSearchEditState = useState(""); var assocSearchEdit = assocSearchEditState[0]; var setAssocSearchEdit = assocSearchEditState[1];
  var assocSelectedEditState = useState([]); var assocSelectedEdit = assocSelectedEditState[0]; var setAssocSelectedEdit = assocSelectedEditState[1];
  var assocDropEditState = useState(false); var assocDropEdit = assocDropEditState[0]; var setAssocDropEdit = assocDropEditState[1];

  function handleExportContacts() {
    var rows, filename;
    if (exportTarget === "prospects") {
      var header = ["Nom","Prénom","Civilité","Organisation","Poste","Email","Téléphone","Ville","Adresse","Type CSV"];
      rows = CSV_PROSPECTS
        .filter(function(p) { return !isConverted(p).done; })
        .map(function(p) {
          return [p.nom, p.prenom, p.civilite, p.organisation, p.job, p.email||"", p.tel||"", p.ville, p.adresse, p.type_csv]
            .map(function(v) { return '"' + String(v||"").replace(/"/g,'""') + '"'; }).join(",");
        });
      filename = "prospects_rcn.csv";
    } else {
      var header = ["Nom","Type","Contact","Email","Téléphone","Ville","District","Adresse","Statut","Nb Enfants","Montant Annuel","Notes"];
      var src = exportTarget === "tous" ? data : data.filter(function(p) { return p.type === exportTarget; });
      rows = src.map(function(p) {
        return [p.nom, p.type, p.contact_nom, p.contact_email, p.contact_tel, p.ville||p.district, p.district, p.adresse, p.statut, p.nombre_enfants, p.montant_annuel, p.notes]
          .map(function(v) { return '"' + String(v||"").replace(/"/g,'""') + '"'; }).join(",");
      });
      filename = "partenaires_" + (exportTarget === "tous" ? "tous" : exportTarget.toLowerCase()) + "_rcn.csv";
    }
    if (!rows.length) { alert("Aucun contact à exporter."); return; }
    var csv = [header.join(",")].concat(rows).join("\n");
    var blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a"); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    setExportPanel(false);
  }

  // Détection persistante : un prospect est converti s'il existe déjà en base
  // (match par email OU par contact_nom exact) ou converti dans cette session
  function isConverted(p) {
    if (converted[p.id]) return { done: true, type: converted[p.id] };
    var match = data.find(function(d) {
      if (p.email && d.contact_email && d.contact_email.toLowerCase() === p.email.toLowerCase()) return true;
      if (d.contact_nom && d.contact_nom.toLowerCase() === p.nom.toLowerCase()) return true;
      return false;
    });
    if (match) return { done: true, type: match.type };
    return { done: false };
  }

  // Filtre prospect
  var prospectFiltered = CSV_PROSPECTS.filter(function(p) {
    var conv = isConverted(p);
    if (conv.done) return false;
    var q = pSearch.trim().toLowerCase();
    if (!q) return true;
    return (p.nom + " " + (p.organisation||"") + " " + (p.ville||"") + " " + (p.email||"")).toLowerCase().indexOf(q) >= 0;
  });

  // Compteur total non convertis
  var totalNonConverts = CSV_PROSPECTS.filter(function(p) { return !isConverted(p).done; }).length;

  var PROSPECT_COLOR = "#D97706";

  if (loading) return <Spinner />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Barre de filtres */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {types.map(function(t) {
            var active = filtre === t;
            var color = TYPE_COLOR[t] || "#C8102E";
            return (
              <button key={t} onClick={function() { setFiltre(t); }} style={{ padding: "5px 14px", borderRadius: 20, border: "1px solid " + (active ? color : "#ddd"), background: active ? color : "#fff", color: active ? "#fff" : "#555", cursor: "pointer", fontSize: 13, fontWeight: active ? 600 : 400 }}>
                {TYPE_ICON[t] ? TYPE_ICON[t] + " " : ""}{t}
              </button>
            );
          })}
          {/* Onglet Prospects */}
          <button onClick={function() { setFiltre("Prospects"); }} style={{ padding: "5px 14px", borderRadius: 20, border: "1px solid " + (filtre === "Prospects" ? PROSPECT_COLOR : "#ddd"), background: filtre === "Prospects" ? PROSPECT_COLOR : "#fff", color: filtre === "Prospects" ? "#fff" : "#555", cursor: "pointer", fontSize: 13, fontWeight: filtre === "Prospects" ? 600 : 400 }}>
            📋 Contacts <span style={{ background: filtre === "Prospects" ? "rgba(255,255,255,0.25)" : PROSPECT_COLOR + "22", color: filtre === "Prospects" ? "#fff" : PROSPECT_COLOR, borderRadius: 20, padding: "1px 7px", fontSize: 11, fontWeight: 700, marginLeft: 4 }}>{totalNonConverts}</span>
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
          {/* Export CSV */}
          <button onClick={function() { setExportPanel(!exportPanel); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #e0e0e0", background: exportPanel ? "#1a1a1a" : "#fff", color: exportPanel ? "#fff" : "#444", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>⬇ Export CSV</button>
          {exportPanel && (
            <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: 16, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 200, minWidth: 300 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a", marginBottom: 12 }}>Exporter les contacts</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                {[
                  { key: "tous", label: "Tous les partenaires", count: data.length },
                  { key: "ONG", label: "🤝 ONG", count: data.filter(function(p){return p.type==="ONG";}).length },
                  { key: "Shelter", label: "🏠 Shelters", count: data.filter(function(p){return p.type==="Shelter";}).length },
                  { key: "Ecole", label: "🏫 Écoles", count: data.filter(function(p){return p.type==="Ecole";}).length },
                  { key: "Sponsor", label: "💼 Sponsors", count: data.filter(function(p){return p.type==="Sponsor";}).length },
                  { key: "prospects", label: "🎯 Prospects CSV", count: CSV_PROSPECTS.filter(function(p){return !isConverted(p).done;}).length },
                ].map(function(opt) {
                  var active = exportTarget === opt.key;
                  return (
                    <button key={opt.key} onClick={function() { setExportTarget(opt.key); }} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", borderRadius: 8, border: "2px solid " + (active ? "#C8102E" : "#e0e0e0"), background: active ? "#C8102E11" : "#fafafa", cursor: "pointer", fontSize: 13, fontWeight: active ? 600 : 400, color: active ? "#C8102E" : "#444" }}>
                      <span>{opt.label}</span>
                      <span style={{ fontSize: 11, color: active ? "#C8102E" : "#aaa", fontWeight: 600 }}>{opt.count} contact{opt.count > 1 ? "s" : ""}</span>
                    </button>
                  );
                })}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={function() { setExportPanel(false); }} style={Object.assign({}, btnS, { flex: 1, fontSize: 13 })}>Annuler</button>
                <button onClick={handleExportContacts} style={Object.assign({}, btnP, { flex: 2, fontSize: 13 })}>⬇ Télécharger</button>
              </div>
            </div>
          )}
          {filtre !== "Prospects" && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: "#888" }}>{filtered.length} partenaire{filtered.length > 1 ? "s" : ""}</span>
              <button onClick={function() { setModal(true); }} style={btnA}>+ Ajouter</button>
            </div>
          )}
        </div>
      </div>

      {/* VUE PROSPECTS */}
      {filtre === "Prospects" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <input value={pSearch} onChange={function(e) { setPSearch(e.target.value); }} placeholder="🔍 Rechercher (nom, organisation, ville, email)..." style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "1px solid #d0d0d0", fontSize: 14, outline: "none" }} />
            <span style={{ fontSize: 13, color: "#888", whiteSpace: "nowrap" }}>{prospectFiltered.length} contact{prospectFiltered.length > 1 ? "s" : ""}</span>
          </div>

          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f4f4f4" }}>
                    {["NOM", "ORGANISATION", "POSTE", "EMAIL", "TÉLÉPHONE", "VILLE", "TYPE CSV", ""].map(function(h) {
                      return <th key={h} style={{ padding: "10px 12px", fontSize: 11, fontWeight: 600, color: "#888", textAlign: "left", borderBottom: "1px solid #e0e0e0", whiteSpace: "nowrap" }}>{h}</th>;
                    })}
                  </tr>
                </thead>
                <tbody>
                  {prospectFiltered.map(function(p) {
                    var convInfo = isConverted(p); var alreadyDone = convInfo.done;
                    return (
                      <tr key={p.id} style={{ borderBottom: "1px solid #e8e8e8", opacity: alreadyDone ? 0.4 : 1 }}>
                        <td style={{ padding: "9px 12px", fontWeight: 500, color: "#1a1a1a", whiteSpace: "nowrap" }}>{p.nom}</td>
                        <td style={{ padding: "9px 12px", color: "#444", maxWidth: 200 }}>{p.organisation || <span style={{ color: "#ccc" }}>—</span>}</td>
                        <td style={{ padding: "9px 12px", color: "#444", maxWidth: 180, fontSize: 12 }}>{p.job || <span style={{ color: "#ccc" }}>—</span>}</td>
                        <td style={{ padding: "9px 12px", color: "#C8102E", fontSize: 12 }}>{p.email || <span style={{ color: "#ccc" }}>—</span>}</td>
                        <td style={{ padding: "9px 12px", color: "#444", whiteSpace: "nowrap" }}>{p.tel || <span style={{ color: "#ccc" }}>—</span>}</td>
                        <td style={{ padding: "9px 12px", color: "#444", fontSize: 12, whiteSpace: "nowrap" }}>{p.ville || <span style={{ color: "#ccc" }}>—</span>}</td>
                        <td style={{ padding: "9px 12px" }}>
                          {p.type_csv ? <span style={{ background: "#C8102E11", color: "#C8102E", padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{p.type_csv}</span> : <span style={{ color: "#ccc" }}>—</span>}
                        </td>
                        <td style={{ padding: "9px 12px", whiteSpace: "nowrap" }}>
                          {alreadyDone
                            ? <span style={{ fontSize: 12, color: "#1D9E75", fontWeight: 600 }}>✓ Converti en {convInfo.type}</span>
                            : <button onClick={function() { setConvertTarget(p); setConvertType("ONG"); }} style={{ padding: "4px 12px", borderRadius: 8, border: "1px solid " + PROSPECT_COLOR, background: PROSPECT_COLOR + "11", color: PROSPECT_COLOR, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>↗ Convertir</button>
                          }
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VUE PARTENAIRES NORMAUX */}
      {filtre !== "Prospects" && (
        filtered.length === 0 ? <Empty msg={"Aucun " + (filtre === "Tous" ? "partenaire" : filtre) + " — cliquez + Ajouter"} /> : (
          <TableUI headers={["ORGANISATION", "TYPE", "LOCATION", "STATUS", "RESPONSIBLE", "EMAIL", "PHONE", ""]}>
            {filtered.map(function(p) {
              return (
                <tr key={p.id} onClick={function() { setFicheId(p.id); }} style={{ borderBottom: "1px solid #e8e8e8", cursor: "pointer" }}
                  onMouseEnter={function(e) { e.currentTarget.style.background = "#f4f4f4"; }}
                  onMouseLeave={function(e) { e.currentTarget.style.background = ""; }}>
                  <td style={{ padding: "10px 12px", fontSize: 14, fontWeight: 500, color: "#1a1a1a" }}>{p.nom}</td>
                  <td style={{ padding: "10px 12px" }}><TypeBadge t={p.type} /></td>
                  <td style={{ padding: "10px 12px", fontSize: 13, color: "#444" }}>{p.ville || p.district || "—"}</td>
                  <td style={{ padding: "10px 12px" }}><Badge s={p.statut} /></td>
                  <td style={{ padding: "10px 12px", fontSize: 13, color: "#444" }}>{p.contact_nom || "—"}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13, color: "#444" }}>{p.contact_email || "—"}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13, color: "#444" }}>{p.contact_tel || "—"}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <button onClick={function(e) { e.stopPropagation(); openEditModal(p); }} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 12, color: "#C8102E" }}>✏️ Modifier</button>
                  </td>
                </tr>
              );
            })}
          </TableUI>
        )
      )}

      {/* MODAL CONVERSION PROSPECT */}
      {convertTarget && <Modal open={!!convertTarget} onClose={function() { setConvertTarget(null); }} title={"Convertir — " + convertTarget.nom}>
        <div style={{ background: "#f4f4f4", borderRadius: 10, padding: "12px 14px", marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a", marginBottom: 4 }}>{convertTarget.organisation || "Pas d'organisation"}</div>
          {convertTarget.job && <div style={{ fontSize: 12, color: "#444" }}>{convertTarget.job}</div>}
          {convertTarget.email && <div style={{ fontSize: 12, color: "#C8102E", marginTop: 2 }}>{convertTarget.email}</div>}
          {convertTarget.tel && <div style={{ fontSize: 12, color: "#444" }}>{convertTarget.tel}</div>}
          {convertTarget.ville && <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{convertTarget.ville}</div>}
        </div>
        <Field label="Convertir en *">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {["ONG","Shelter","Ecole","Sponsor"].map(function(t) {
              var active = convertType === t;
              return <button key={t} onClick={function() { setConvertType(t); }} style={{ padding: "10px 8px", borderRadius: 10, border: "2px solid " + (active ? TYPE_COLOR[t] : "#e0e0e0"), background: active ? TYPE_COLOR[t] + "11" : "#fff", cursor: "pointer", fontSize: 14, fontWeight: active ? 700 : 400, color: active ? TYPE_COLOR[t] : "#666", transition: "all .15s" }}>
                {TYPE_ICON[t]} {t}
              </button>;
            })}
          </div>
        </Field>
        <div style={{ fontSize: 12, color: "#888", marginTop: 8, padding: "8px 12px", background: "#f4f4f4", borderRadius: 8 }}>
          Ce contact sera ajouté dans <strong>Partenaires → {convertType}</strong> avec le statut <strong>Prospect</strong>. Il disparaîtra de la liste Prospects dans cette session.
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
          <button onClick={function() { setConvertTarget(null); }} style={btnS}>Annuler</button>
          <button onClick={handleConvert} disabled={converting} style={Object.assign({}, btnP, { opacity: converting ? 0.6 : 1 })}>
            {converting ? "Conversion…" : "↗ Confirmer la conversion"}
          </button>
        </div>
      </Modal>}

      {editForm && <Modal open={editModal} onClose={function() { setEditModal(false); }} title={"Modifier — " + (editForm.nom || "")}>
        <Field label="Type *">
          <div style={{ display: "flex", gap: 8 }}>
            {["ONG","Shelter","Ecole","Sponsor"].map(function(t) {
              var active = editForm.type === t;
              return <button key={t} onClick={function() { setEdit("type", t); }} style={{ flex: 1, padding: "8px 4px", borderRadius: 8, border: "2px solid " + (active ? TYPE_COLOR[t] : "#e0e0e0"), background: active ? TYPE_COLOR[t] + "11" : "#fff", cursor: "pointer", fontSize: 13, fontWeight: active ? 600 : 400, color: active ? TYPE_COLOR[t] : "#666" }}>{TYPE_ICON[t]}<br />{t}</button>;
            })}
          </div>
        </Field>
        <Field label="Nom *"><input style={inp} value={editForm.nom || ""} onChange={function(e) { setEdit("nom", e.target.value); }} /></Field>
        <Field label="Contact — Nom"><input style={inp} value={editForm.contact_nom || ""} onChange={function(e) { setEdit("contact_nom", e.target.value); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Email"><input style={inp} type="email" value={editForm.contact_email || ""} onChange={function(e) { setEdit("contact_email", e.target.value); }} /></Field>
          <Field label="Téléphone"><input style={inp} value={editForm.contact_tel || ""} onChange={function(e) { setEdit("contact_tel", e.target.value); }} /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Ville / Location"><input style={inp} value={editForm.ville || ""} onChange={function(e) { setEdit("ville", e.target.value); }} /></Field>
          <Field label="District"><input style={inp} value={editForm.district || ""} onChange={function(e) { setEdit("district", e.target.value); }} /></Field>
        </div>
        <Field label="Adresse"><input style={inp} value={editForm.adresse || ""} onChange={function(e) { setEdit("adresse", e.target.value); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {editForm.type !== "Sponsor" && <Field label="Nb enfants"><input type="number" style={inp} value={editForm.nombre_enfants || ""} onChange={function(e) { setEdit("nombre_enfants", e.target.value); }} /></Field>}
          {editForm.type === "Sponsor" && <Field label="Montant annuel (VND)"><input type="number" style={inp} value={editForm.montant_annuel || ""} onChange={function(e) { setEdit("montant_annuel", e.target.value); }} /></Field>}
          <Field label="Statut">
            <select style={sel} value={editForm.statut || "Actif"} onChange={function(e) { setEdit("statut", e.target.value); }}>
              {["Actif","Prospect","A relancer","En pause","Inactif"].map(function(s) { return <option key={s}>{s}</option>; })}
            </select>
          </Field>
        </div>
        <Field label="Notes"><textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 60 })} value={editForm.notes || ""} onChange={function(e) { setEdit("notes", e.target.value); }} /></Field>
        <Field label="Partenaires associés">
          <AssocInline all={data} self={editForm.id} selected={assocSelectedEdit} onSelect={setAssocSelectedEdit} search={assocSearchEdit} onSearch={setAssocSearchEdit} drop={assocDropEdit} onDrop={setAssocDropEdit} />
        </Field>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setEditModal(false); }} style={btnS}>Annuler</button>
          <button onClick={handleUpdate} style={btnP}>Enregistrer</button>
        </div>
      </Modal>}

      {ficheId && <FichePartenaire partenaire={data.find(function(p) { return p.id === ficheId; }) || {}} allPartenaires={data} onClose={function() { setFicheId(null); }} />}

      <Modal open={modal} onClose={function() { setModal(false); }} title="Nouveau partenaire">
        <Field label="Type *">
          <div style={{ display: "flex", gap: 8 }}>
            {["ONG","Shelter","Ecole","Sponsor"].map(function(t) {
              var active = form.type === t;
              return (
                <button key={t} onClick={function() { set("type", t); }} style={{ flex: 1, padding: "8px 4px", borderRadius: 8, border: "2px solid " + (active ? TYPE_COLOR[t] : "#e0e0e0"), background: active ? TYPE_COLOR[t] + "11" : "#fff", cursor: "pointer", fontSize: 13, fontWeight: active ? 600 : 400, color: active ? TYPE_COLOR[t] : "#666" }}>
                  {TYPE_ICON[t]}<br />{t}
                </button>
              );
            })}
          </div>
        </Field>
        <Field label="Nom *"><input style={inp} value={form.nom} onChange={function(e) { set("nom", e.target.value); }} placeholder={"Nom de l'" + form.type} /></Field>
        <Field label="Contact — Nom"><input style={inp} value={form.contact_nom} onChange={function(e) { set("contact_nom", e.target.value); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Email"><input style={inp} type="email" value={form.contact_email} onChange={function(e) { set("contact_email", e.target.value); }} /></Field>
          <Field label="Téléphone"><input style={inp} value={form.contact_tel} onChange={function(e) { set("contact_tel", e.target.value); }} /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="District"><input style={inp} value={form.district} onChange={function(e) { set("district", e.target.value); }} /></Field>
          {form.type !== "Sponsor" && <Field label="Nb enfants"><input type="number" style={inp} value={form.nombre_enfants} onChange={function(e) { set("nombre_enfants", e.target.value); }} /></Field>}
          {form.type === "Sponsor" && <Field label="Montant annuel (VND)"><input type="number" style={inp} value={form.montant_annuel} onChange={function(e) { set("montant_annuel", e.target.value); }} /></Field>}
        </div>
        <Field label="Statut">
          <select style={sel} value={form.statut} onChange={function(e) { set("statut", e.target.value); }}>
            {["Actif","Prospect","A relancer","En pause","Inactif"].map(function(s) { return <option key={s}>{s}</option>; })}
          </select>
        </Field>
        <Field label="Notes"><textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 60 })} value={form.notes} onChange={function(e) { set("notes", e.target.value); }} /></Field>
        <Field label="Partenaires associés">
          <AssocInline all={data} self={null} selected={assocSelectedAdd} onSelect={setAssocSelectedAdd} search={assocSearchAdd} onSearch={setAssocSearchAdd} drop={assocDropAdd} onDrop={setAssocDropAdd} />
        </Field>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setModal(false); }} style={btnS}>Annuler</button>
          <button onClick={handleAdd} disabled={!form.nom} style={Object.assign({}, btnP, { opacity: form.nom ? 1 : 0.5 })}>Enregistrer</button>
        </div>
      </Modal>
    </div>
  );
}


// ── COACH MULTI-SELECT (accordéon) ───────────────────────────
function CoachMultiSelect(props) {
  var coaches = props.coaches;
  var selected = props.selected;
  var onChange = props.onChange;
  var openState = useState(false); var open = openState[0]; var setOpen = openState[1];
  var nbSel = selected.length;
  var COLOR = "#C8102E";
  return (
    <div style={{ border: "1px solid " + (nbSel > 0 ? COLOR : "#e0e0e0"), borderRadius: 10, overflow: "hidden", marginBottom: 8 }}>
      <div onClick={function() { setOpen(!open); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: nbSel > 0 ? COLOR + "11" : "#fafafa", cursor: "pointer", userSelect: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14 }}>🏉</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: nbSel > 0 ? COLOR : "#444" }}>Coaches & bénévoles</span>
          {nbSel > 0 && <span style={{ background: COLOR, color: "#fff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>{nbSel} sélectionné{nbSel > 1 ? "s" : ""}</span>}
          {!coaches.length && <span style={{ fontSize: 11, color: "#aaa" }}>(aucun)</span>}
        </div>
        <span style={{ fontSize: 16, color: "#888", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
      </div>
      {open && (
        <div style={{ borderTop: "1px solid #e0e0e0", background: "#fff" }}>
          {!coaches.length ? (
            <div style={{ padding: "10px 14px", fontSize: 12, color: "#aaa" }}>Aucun coach actif</div>
          ) : (
            <div style={{ maxHeight: 200, overflowY: "auto" }}>
              {coaches.map(function(c) {
                var isSelected = selected.indexOf(c.id) !== -1;
                return (
                  <label key={c.id} onClick={function() {
                    if (isSelected) onChange(selected.filter(function(id) { return id !== c.id; }));
                    else onChange(selected.concat(c.id));
                  }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", cursor: "pointer", background: isSelected ? COLOR + "0d" : "transparent", borderBottom: "1px solid #f4f4f4" }}
                    onMouseEnter={function(e) { if (!isSelected) e.currentTarget.style.background = "#f9f9f9"; }}
                    onMouseLeave={function(e) { e.currentTarget.style.background = isSelected ? COLOR + "0d" : "transparent"; }}>
                    <div style={{ width: 16, height: 16, borderRadius: 4, border: "2px solid " + (isSelected ? COLOR : "#ccc"), background: isSelected ? COLOR : "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all .15s" }}>
                      {isSelected && <span style={{ color: "#fff", fontSize: 11, lineHeight: 1, fontWeight: 700 }}>✓</span>}
                    </div>
                    <span style={{ fontSize: 13, fontWeight: isSelected ? 600 : 400, color: isSelected ? COLOR : "#333", flex: 1 }}>{c.prenom} {c.nom}</span>
                    <span style={{ fontSize: 11, color: "#aaa" }}>{[c.pays, c.langues].filter(Boolean).join(" · ")}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── TÂCHES ÉVÉNEMENT ─────────────────────────────────────────
function EvtTaches(props) {
  var evtId = props.evtId;
  var tasksState = useState([]); var tasks = tasksState[0]; var setTasks = tasksState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var showFormState = useState(false); var showForm = showFormState[0]; var setShowForm = showFormState[1];
  var titleState = useState(""); var title = titleState[0]; var setTitle = titleState[1];
  var prioriteState = useState("Moyenne"); var priorite = prioriteState[0]; var setPriorite = prioriteState[1];

  var PRIO_COLOR = { Urgente: "#A32D2D", Haute: "#BA7517", Moyenne: "#C8102E", Basse: "#888" };

  useEffect(function() {
    sbFetch("taches", { select: "*", filter: "evenement_id=eq." + evtId, order: "created_at.asc" })
      .then(function(rows) { setTasks(rows); setLoading(false); })
      .catch(function() { setLoading(false); });
  }, [evtId]);

  function handleAdd() {
    if (!title.trim()) return;
    sbInsert("taches", { titre: title, priorite: priorite, statut: "En attente", evenement_id: evtId })
      .then(function(rows) {
        setTasks(tasks.concat(rows[0]));
        setTitle(""); setShowForm(false);
      }).catch(function(e) { alert(e.message); });
  }

  function changeStatut(t, s) {
    sbUpdate("taches", t.id, { statut: s }).then(function() {
      setTasks(tasks.map(function(x) { return x.id === t.id ? Object.assign({}, x, { statut: s }) : x; }));
    });
  }

  function deleteTask(t) {
    fetch(SUPABASE_URL + "/rest/v1/taches?id=eq." + t.id, {
      method: "DELETE", headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
    }).then(function() { setTasks(tasks.filter(function(x) { return x.id !== t.id; })); });
  }

  if (loading) return <div style={{ fontSize: 13, color: "#aaa", padding: "8px 0" }}>Chargement...</div>;

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>📋 Tâches ({tasks.length})</span>
        <button onClick={function() { setShowForm(!showForm); }} style={{ padding: "3px 10px", borderRadius: 6, border: "1px solid #C8102E", background: showForm ? "#C8102E" : "#fff", color: showForm ? "#fff" : "#C8102E", cursor: "pointer", fontSize: 12 }}>+ Ajouter</button>
      </div>

      {showForm && (
        <div style={{ display: "flex", gap: 6, marginBottom: 10, alignItems: "center" }}>
          <input value={title} onChange={function(e) { setTitle(e.target.value); }} placeholder="Titre de la tâche..." style={{ flex: 1, padding: "6px 10px", borderRadius: 6, border: "1px solid #d0d0d0", fontSize: 13 }} onKeyDown={function(e) { if (e.key === "Enter") handleAdd(); }} />
          <select value={priorite} onChange={function(e) { setPriorite(e.target.value); }} style={{ padding: "6px 8px", borderRadius: 6, border: "1px solid #d0d0d0", fontSize: 12 }}>
            {["Urgente","Haute","Moyenne","Basse"].map(function(p) { return <option key={p}>{p}</option>; })}
          </select>
          <button onClick={handleAdd} style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 12 }}>OK</button>
          <button onClick={function() { setShowForm(false); setTitle(""); }} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 12, color: "#888" }}>✕</button>
        </div>
      )}

      {tasks.length === 0 && !showForm && <div style={{ fontSize: 12, color: "#bbb", fontStyle: "italic" }}>Aucune tâche pour cet événement</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {tasks.map(function(t) {
          var color = PRIO_COLOR[t.priorite] || "#888";
          var isDone = t.statut === "Confirme";
          return (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", background: isDone ? "#f4f4f4" : "#fff", borderRadius: 8, border: "1px solid #e0e0e0" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0, display: "inline-block" }} />
              <span style={{ flex: 1, fontSize: 13, color: isDone ? "#aaa" : "#1a1a1a", textDecoration: isDone ? "line-through" : "none" }}>{t.titre}</span>
              <button onClick={function() { changeStatut(t, "Confirme"); }} style={{ padding: "2px 8px", borderRadius: 12, border: "1px solid " + (isDone ? "#1D9E75" : "#ddd"), background: isDone ? "#1D9E7522" : "#fff", color: isDone ? "#1D9E75" : "#888", cursor: "pointer", fontSize: 11, fontWeight: isDone ? 600 : 400 }}>✅ Confirmé</button>
              <button onClick={function() { changeStatut(t, "En attente"); }} style={{ padding: "2px 8px", borderRadius: 12, border: "1px solid " + (t.statut === "En attente" ? "#BA7517" : "#ddd"), background: t.statut === "En attente" ? "#BA751722" : "#fff", color: t.statut === "En attente" ? "#BA7517" : "#888", cursor: "pointer", fontSize: 11, fontWeight: t.statut === "En attente" ? 600 : 400 }}>⏳ En attente</button>
              <button onClick={function() { deleteTask(t); }} style={{ padding: "2px 6px", borderRadius: 6, border: "none", background: "transparent", color: "#E24B4A", cursor: "pointer", fontSize: 13 }}>🗑️</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── CALENDRIER DUPLICATION (composant isolé) ─────────────────
function DupCalendar(props) {
  var dupDates = props.dupDates;
  var setDupDates = props.setDupDates;
  var dupMonth = props.dupMonth;
  var setDupMonth = props.setDupMonth;

  var MONTHS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
  var DAYS = ["L","M","M","J","V","S","D"];
  var year = dupMonth.getFullYear();
  var month = dupMonth.getMonth();
  var firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  var daysInMonth = new Date(year, month + 1, 0).getDate();
  var today = new Date().toISOString().split("T")[0];

  function toggleDate(dateStr) {
    if (dupDates.indexOf(dateStr) !== -1) {
      setDupDates(dupDates.filter(function(d) { return d !== dateStr; }));
    } else {
      setDupDates(dupDates.concat([dateStr]));
    }
  }

  function prevMonth(e) {
    e.preventDefault();
    e.stopPropagation();
    setDupMonth(new Date(year, month - 1, 1));
  }

  function nextMonth(e) {
    e.preventDefault();
    e.stopPropagation();
    setDupMonth(new Date(year, month + 1, 1));
  }

  var cells = [];
  for (var b = 0; b < firstDay; b++) cells.push(null);
  for (var d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div style={{ border: "1px solid #e0e0e0", borderRadius: 10, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#f4f4f4", borderBottom: "1px solid #e0e0e0" }}>
        <button onClick={prevMonth} style={{ padding: "4px 12px", borderRadius: 6, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>‹</button>
        <span style={{ fontWeight: 700, fontSize: 14 }}>{MONTHS[month]} {year}</span>
        <button onClick={nextMonth} style={{ padding: "4px 12px", borderRadius: 6, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>›</button>
      </div>
      <div style={{ padding: "8px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 4 }}>
          {DAYS.map(function(d, i) {
            return <div key={i} style={{ textAlign: "center", fontSize: 11, fontWeight: 600, color: "#bbb", padding: "2px 0" }}>{d}</div>;
          })}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
          {cells.map(function(day, i) {
            if (!day) return <div key={"e"+i} />;
            var dateStr = year + "-" + String(month+1).padStart(2,"0") + "-" + String(day).padStart(2,"0");
            var isSelected = dupDates.indexOf(dateStr) !== -1;
            var isPast = dateStr < today;
            return (
              <div key={dateStr}
                onClick={function() { if (!isPast) toggleDate(dateStr); }}
                style={{
                  textAlign: "center", padding: "7px 2px", fontSize: 13,
                  cursor: isPast ? "not-allowed" : "pointer",
                  color: isPast ? "#ddd" : isSelected ? "#fff" : "#1a1a1a",
                  background: isSelected ? "#C8102E" : "transparent",
                  borderRadius: 6,
                  fontWeight: isSelected ? 700 : 400,
                  userSelect: "none",
                }}>
                {day}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── ÉVÉNEMENTS ────────────────────────────────────────────────
function Evenements() {
  var ds = useState([]); var data = ds[0]; var setData = ds[1];
  var ps = useState([]); var partenaires = ps[0]; var setPartenaires = ps[1];
  var cs = useState([]); var coaches = cs[0]; var setCoaches = cs[1];
  var selCoaches = useState([]); var selectedCoaches = selCoaches[0]; var setSelectedCoaches = selCoaches[1];
  var epMap = useState({}); var evtPartenaires = epMap[0]; var setEvtPartenaires = epMap[1];
  var ecMap = useState({}); var evtCoachMap = ecMap[0]; var setEvtCoachMap = ecMap[1];
  var ls = useState(true); var loading = ls[0]; var setLoading = ls[1];
  var viewState = useState("liste"); var view = viewState[0]; var setView = viewState[1];
  var monthState = useState(new Date()); var currentMonth = monthState[0]; var setCurrentMonth = monthState[1];
  var ms = useState(false); var modal = ms[0]; var setModal = ms[1];
  var detailState = useState(null); var detailEvt = detailState[0]; var setDetailEvt = detailState[1];
  var editEvtState = useState(null); var editingEvt = editEvtState[0]; var setEditingEvt = editEvtState[1];
  var editEvtModal = useState(false); var editEvtModalOpen = editEvtModal[0]; var setEditEvtModal = editEvtModal[1];
  var editEvtCoachesState = useState([]); var editEvtCoaches = editEvtCoachesState[0]; var setEditEvtCoaches = editEvtCoachesState[1];
  var dupModalState = useState(false); var dupModal = dupModalState[0]; var setDupModal = dupModalState[1];
  var dupSourceState = useState(null); var dupSource = dupSourceState[0]; var setDupSource = dupSourceState[1];
  var dupDatesState = useState([]); var dupDates = dupDatesState[0]; var setDupDates = dupDatesState[1];
  var dupMonthState = useState(function() { return new Date(); }); var dupMonth = dupMonthState[0]; var setDupMonth = dupMonthState[1];
  var dupLoadingState = useState(false); var dupLoading = dupLoadingState[0]; var setDupLoading = dupLoadingState[1];

  var EMPTY_FORM = { titre: "", type: "Entrainement", date_debut: "", lieu: "", nombre_enfants_presents: "", statut: "Planifie", notes: "", confirmation_statut: "En attente", responsable_coach_id: "", responsable_equipement_id: "" };
  var fs = useState(EMPTY_FORM); var form = fs[0]; var setForm = fs[1];
  var selONG = useState([]); var selectedONG = selONG[0]; var setSelectedONG = selONG[1];
  var selShelter = useState([]); var selectedShelter = selShelter[0]; var setSelectedShelter = selShelter[1];
  var selEcole = useState([]); var selectedEcole = selEcole[0]; var setSelectedEcole = selEcole[1];
  var selSponsor = useState([]); var selectedSponsor = selSponsor[0]; var setSelectedSponsor = selSponsor[1];

  useEffect(function() {
    Promise.all([
      sbFetch("evenements", { select: "*", order: "date_debut.asc" }),
      sbFetch("partenaires", { select: "*", filter: "statut=eq.Actif", order: "nom.asc" }),
      sbFetch("evenement_partenaires", { select: "*" }),
      sbFetch("coaches", { select: "*", filter: "statut=eq.Actif", order: "nom.asc" }),
      sbFetch("evenement_coaches", { select: "*" }),
    ]).then(function(r) {
      setData(r[0]);
      setPartenaires(r[1]);
      var map = {};
      r[2].forEach(function(ep) {
        if (!map[ep.evenement_id]) map[ep.evenement_id] = [];
        map[ep.evenement_id].push(ep.partenaire_id);
      });
      setEvtPartenaires(map);
      setCoaches(r[3]);
      var cmap = {};
      r[4].forEach(function(ec) {
        if (!cmap[ec.evenement_id]) cmap[ec.evenement_id] = [];
        cmap[ec.evenement_id].push(ec.coach_id);
      });
      setEvtCoachMap(cmap);
      setLoading(false);
    });
  }, []);

  function set(k, v) { setForm(Object.assign({}, form, { [k]: v })); }

  function resetForm(dateStr) {
    setForm(Object.assign({}, EMPTY_FORM, { date_debut: dateStr || "" }));
    setSelectedONG([]); setSelectedShelter([]); setSelectedEcole([]); setSelectedSponsor([]);
    setSelectedCoaches([]);
  }

  function duplicateEvt(e) {
    // Pre-fill form with existing event data, clear date
    var partIds = evtPartenaires[e.id] || [];
    setForm({
      titre: e.titre,
      type: e.type,
      date_debut: "",
      lieu: e.lieu || "",
      nombre_enfants_presents: e.nombre_enfants_presents || "",
      statut: "Planifie",
      notes: e.notes || "",
    });
    // Restore partner selections
    var ongs = partenaires.filter(function(p) { return p.type === "ONG" && partIds.indexOf(p.id) !== -1; }).map(function(p) { return p.id; });
    var shelters = partenaires.filter(function(p) { return p.type === "Shelter" && partIds.indexOf(p.id) !== -1; }).map(function(p) { return p.id; });
    var ecoles = partenaires.filter(function(p) { return p.type === "Ecole" && partIds.indexOf(p.id) !== -1; }).map(function(p) { return p.id; });
    var sponsors = partenaires.filter(function(p) { return p.type === "Sponsor" && partIds.indexOf(p.id) !== -1; }).map(function(p) { return p.id; });
    setSelectedONG(ongs);
    setSelectedShelter(shelters);
    setSelectedEcole(ecoles);
    setSelectedSponsor(sponsors);
    // Restore coaches - fetch from evenement_coaches
    sbFetch("evenement_coaches", { select: "coach_id", filter: "evenement_id=eq." + e.id }).then(function(rows) {
      setSelectedCoaches(rows.map(function(r) { return r.coach_id; }));
    });
    setModal(true);
  }

  function openModalForDate(dateStr) {
    resetForm(dateStr ? dateStr + "T08:00" : "");
    setModal(true);
  }

  function handleAdd() {
    var payload = Object.assign({}, form);
    if (payload.nombre_enfants_presents === "") delete payload.nombre_enfants_presents;
    sbInsert("evenements", payload).then(function(rows) {
      var evt = rows[0];
      var allSelected = [].concat(selectedONG, selectedShelter, selectedEcole, selectedSponsor);
      var liaisons = allSelected.map(function(pid) { return { evenement_id: evt.id, partenaire_id: pid }; });
      var coachLiaisons = selectedCoaches.map(function(cid) { return { evenement_id: evt.id, coach_id: cid, heures_prestees: 0 }; });
      var p1 = liaisons.length ? sbInsertMany("evenement_partenaires", liaisons) : Promise.resolve([]);
      var p2 = coachLiaisons.length ? sbInsertMany("evenement_coaches", coachLiaisons) : Promise.resolve([]);
      return Promise.all([p1, p2]).then(function() {
        // Update sessions_programmees for each coach
        var updatePromises = selectedCoaches.map(function(cid) {
          var coach = coaches.find(function(c) { return c.id === cid; });
          if (coach) return sbUpdate("coaches", cid, { sessions_programmees: (Number(coach.sessions_programmees) || 0) + 1 });
          return Promise.resolve();
        });
        return Promise.all(updatePromises);
      }).then(function() {
        setData(data.concat(evt).sort(function(a,b){ return a.date_debut > b.date_debut ? 1 : -1; }));
        var newMap = Object.assign({}, evtPartenaires);
        newMap[evt.id] = allSelected;
        setEvtPartenaires(newMap);
        // Update local coaches sessions count
        setCoaches(coaches.map(function(c) {
          if (selectedCoaches.indexOf(c.id) !== -1) return Object.assign({}, c, { sessions_programmees: (Number(c.sessions_programmees) || 0) + 1 });
          return c;
        }));
        setModal(false);
        resetForm();
      });
    }).catch(function(e) { alert("Erreur: " + e.message); });
  }

  function handleUpdateEvt() {
    var payload = { titre: editingEvt.titre, type: editingEvt.type, date_debut: editingEvt.date_debut, lieu: editingEvt.lieu, nombre_enfants_presents: editingEvt.nombre_enfants_presents || null, statut: editingEvt.statut, notes: editingEvt.notes, confirmation_statut: editingEvt.confirmation_statut, responsable_coach_id: editingEvt.responsable_coach_id || null, responsable_equipement_id: editingEvt.responsable_equipement_id || null };
    var ancienStatut = (data.find(function(e) { return e.id === editingEvt.id; }) || {}).statut;
    var devientTermine = editingEvt.statut === "Termine" && ancienStatut !== "Termine";

    sbUpdate("evenements", editingEvt.id, payload)
    .then(function() {
      return fetch(SUPABASE_URL + "/rest/v1/evenement_coaches?evenement_id=eq." + editingEvt.id, {
        method: "DELETE", headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
      });
    })
    .then(function() {
      var liaisons = editEvtCoaches.map(function(cid) { return { evenement_id: editingEvt.id, coach_id: cid, heures_prestees: 0 }; });
      return liaisons.length ? sbInsertMany("evenement_coaches", liaisons) : Promise.resolve([]);
    })
    .then(function() {
      // Si l'événement vient de passer en Termine, incrémenter sessions_completees de chaque coach assigné
      if (devientTermine && editEvtCoaches.length > 0) {
        editEvtCoaches.forEach(function(cid) {
          var coach = coaches.find(function(c) { return c.id === cid; });
          var newCount = (Number(coach ? coach.sessions_completees : 0) || 0) + 1;
          sbUpdate("coaches", cid, { sessions_completees: newCount });
        });
      }
      setData(data.map(function(e) { return e.id === editingEvt.id ? Object.assign({}, e, payload) : e; }));
      var newCmap = Object.assign({}, evtCoachMap);
      newCmap[editingEvt.id] = editEvtCoaches;
      setEvtCoachMap(newCmap);
      setEditEvtModal(false); setEditingEvt(null);
    })
    .catch(function(e) { alert("Erreur: " + e.message); });
  }

  function deleteEvt(e) {
    if (!window.confirm('Supprimer ' + e.titre + ' ?')) return;
    fetch(SUPABASE_URL + "/rest/v1/evenements?id=eq." + e.id, {
      method: "DELETE",
      headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
    }).then(function() {
      setData(data.filter(function(x) { return x.id !== e.id; }));
    }).catch(function(err) { alert("Erreur: " + err.message); });
  }

  function getPartenairesForEvt(evtId) {
    var ids = evtPartenaires[evtId] || [];
    return partenaires.filter(function(p) { return ids.indexOf(p.id) !== -1; });
  }

  // Calendar helpers
  function getDaysInMonth(date) {
    var year = date.getFullYear(); var month = date.getMonth();
    var firstDay = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay: firstDay, daysInMonth: daysInMonth, year: year, month: month };
  }

  function getEventsForDay(year, month, day) {
    var dateStr = year + "-" + String(month+1).padStart(2,"0") + "-" + String(day).padStart(2,"0");
    return data.filter(function(e) { return e.date_debut && e.date_debut.startsWith(dateStr); });
  }

  var MONTHS_FR = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
  var DAYS_FR = ["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"];
  var STATUT_EVT_COLOR = { Planifie: "#C8102E", "En cours": "#9B1C1C", Termine: "#1D9E75", Annule: "#A32D2D" };

  // Export CSV
  var exportPanelState = useState(false); var exportPanel = exportPanelState[0]; var setExportPanel = exportPanelState[1];
  var now = new Date();
  var exportMoisState = useState(now.getMonth()); var exportMois = exportMoisState[0]; var setExportMois = exportMoisState[1];
  var exportAnneeState = useState(now.getFullYear()); var exportAnnee = exportAnneeState[0]; var setExportAnnee = exportAnneeState[1];
  var exportModeState = useState("mois"); var exportMode = exportModeState[0]; var setExportMode = exportModeState[1];

  var ANNEES = (function() {
    var years = []; var y = now.getFullYear();
    for (var i = y - 2; i <= y + 1; i++) years.push(i);
    return years;
  })();

  function buildCSV(evts) {
    var header = ["Titre","Type","Date","Lieu","Statut","Confirmation","Enfants","Notes","Partenaires","Coaches"];
    var rows = evts.map(function(e) {
      var parts = getPartenairesForEvt(e.id).map(function(p) { return p.nom; }).join(" | ");
      var evtCoachIds = evtCoachMap[e.id] || [];
      var coachs = coaches.filter(function(c) { return evtCoachIds.indexOf(c.id) !== -1; }).map(function(c) { return c.prenom + " " + c.nom; }).join(" | ");
      return [
        e.titre || "",
        e.type || "",
        e.date_debut ? e.date_debut.split("T")[0] : "",
        e.lieu || "",
        e.statut || "",
        e.confirmation_statut || "",
        e.nombre_enfants_presents || "",
        (e.notes || "").replace(/\n/g, " "),
        parts,
        coachs,
      ].map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(",");
    });
    return [header.join(",")].concat(rows).join("\n");
  }

  function downloadCSV(content, filename) {
    var blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function handleExport() {
    var evts;
    var filename;
    if (exportMode === "mois") {
      var pad = String(exportMois + 1).padStart(2, "0");
      var prefix = exportAnnee + "-" + pad;
      evts = data.filter(function(e) { return e.date_debut && e.date_debut.startsWith(prefix); });
      filename = "evenements_" + MONTHS_FR[exportMois].toLowerCase() + "_" + exportAnnee + ".csv";
    } else {
      evts = data.filter(function(e) { return e.date_debut && e.date_debut.startsWith(String(exportAnnee)); });
      filename = "evenements_" + exportAnnee + ".csv";
    }
    if (!evts.length) { alert("Aucun événement pour cette période."); return; }
    downloadCSV(buildCSV(evts), filename);
    setExportPanel(false);
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", gap: 4, background: "#e8e8e8", borderRadius: 8, padding: 3 }}>
          <button onClick={function() { setView("liste"); }} style={{ padding: "6px 16px", borderRadius: 6, border: "none", background: view === "liste" ? "#fff" : "transparent", color: view === "liste" ? "#C8102E" : "#888", cursor: "pointer", fontSize: 13, fontWeight: view === "liste" ? 600 : 400, boxShadow: view === "liste" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>☰ Liste</button>
          <button onClick={function() { setView("calendrier"); }} style={{ padding: "6px 16px", borderRadius: 6, border: "none", background: view === "calendrier" ? "#fff" : "transparent", color: view === "calendrier" ? "#C8102E" : "#888", cursor: "pointer", fontSize: 13, fontWeight: view === "calendrier" ? 600 : 400, boxShadow: view === "calendrier" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>📅 Calendrier</button>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", position: "relative" }}>
          {/* Bouton export */}
          <button onClick={function() { setExportPanel(!exportPanel); }} style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #e0e0e0", background: exportPanel ? "#1a1a1a" : "#fff", color: exportPanel ? "#fff" : "#444", cursor: "pointer", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
            ⬇ Export CSV
          </button>
          {/* Panneau export */}
          {exportPanel && (
            <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: 16, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 200, minWidth: 280 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a", marginBottom: 12 }}>Exporter les événements</div>
              {/* Mode */}
              <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                {["mois","annee"].map(function(m) {
                  return <button key={m} onClick={function() { setExportMode(m); }} style={{ flex: 1, padding: "6px 0", borderRadius: 8, border: "2px solid " + (exportMode === m ? "#C8102E" : "#e0e0e0"), background: exportMode === m ? "#C8102E" : "#fff", color: exportMode === m ? "#fff" : "#555", cursor: "pointer", fontSize: 12, fontWeight: exportMode === m ? 600 : 400 }}>{m === "mois" ? "Par mois" : "Par année"}</button>;
                })}
              </div>
              {/* Sélecteurs */}
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                {exportMode === "mois" && (
                  <select value={exportMois} onChange={function(e) { setExportMois(Number(e.target.value)); }} style={Object.assign({}, sel, { flex: 2 })}>
                    {MONTHS_FR.map(function(m, i) { return <option key={i} value={i}>{m}</option>; })}
                  </select>
                )}
                <select value={exportAnnee} onChange={function(e) { setExportAnnee(Number(e.target.value)); }} style={Object.assign({}, sel, { flex: 1 })}>
                  {ANNEES.map(function(y) { return <option key={y} value={y}>{y}</option>; })}
                </select>
              </div>
              {/* Résumé */}
              <div style={{ fontSize: 11, color: "#888", marginBottom: 12 }}>
                {(function() {
                  var count;
                  if (exportMode === "mois") {
                    var pad = String(exportMois + 1).padStart(2, "0");
                    count = data.filter(function(e) { return e.date_debut && e.date_debut.startsWith(exportAnnee + "-" + pad); }).length;
                    return count + " événement" + (count > 1 ? "s" : "") + " en " + MONTHS_FR[exportMois] + " " + exportAnnee;
                  } else {
                    count = data.filter(function(e) { return e.date_debut && e.date_debut.startsWith(String(exportAnnee)); }).length;
                    return count + " événement" + (count > 1 ? "s" : "") + " en " + exportAnnee;
                  }
                })()}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={function() { setExportPanel(false); }} style={Object.assign({}, btnS, { flex: 1, fontSize: 13 })}>Annuler</button>
                <button onClick={handleExport} style={Object.assign({}, btnP, { flex: 2, fontSize: 13 })}>⬇ Télécharger</button>
              </div>
            </div>
          )}
          <button onClick={function() { openModalForDate(""); }} style={btnA}>+ Ajouter</button>
        </div>
      </div>

      {/* LISTE VIEW */}
      {view === "liste" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {data.length === 0 ? <Empty msg="Aucun événement — cliquez + Ajouter" /> : (function() {
            var today = new Date().toISOString().split("T")[0];
            var aVenir = data.filter(function(e) { return !e.date_debut || e.date_debut.split("T")[0] >= today; });
            var passes = data.filter(function(e) { return e.date_debut && e.date_debut.split("T")[0] < today; });

            function renderEvt(e) {
              var parts = getPartenairesForEvt(e.id);
              var evtCoachIds = (evtCoachMap[e.id] || []);
              var evtCoaches = coaches.filter(function(c) { return evtCoachIds.indexOf(c.id) !== -1; });
              var isOpen = detailEvt === e.id;
              var color = STATUT_EVT_COLOR[e.statut] || "#888";
              return (
                <div key={e.id} style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "center", padding: "14px 16px", gap: 12 }}>
                    <div onClick={function() { setDetailEvt(isOpen ? null : e.id); }} style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, cursor: "pointer" }}>
                      <div style={{ width: 4, height: 40, borderRadius: 4, background: color, flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 15, fontWeight: 600, color: "#1a1a1a" }}>{e.titre}</div>
                        <div style={{ fontSize: 12, color: "#999", marginTop: 2 }}>{e.type} · {e.date_debut ? e.date_debut.split("T")[0] : "—"}{e.lieu ? " · " + e.lieu : ""}</div>
                        {e.confirmation_statut && <span style={{ fontSize: 11, background: e.confirmation_statut === "Confirme" ? "#1D9E7522" : "#BA751722", color: e.confirmation_statut === "Confirme" ? "#1D9E75" : "#BA7517", borderRadius: 12, padding: "2px 8px", fontWeight: 600 }}>{e.confirmation_statut === "Confirme" ? "✅ Confirmé" : "⏳ En attente"}</span>}
                      </div>
                      {e.nombre_enfants_presents > 0 && <span style={{ fontSize: 13, color: "#1D9E75", fontWeight: 500 }}>{e.nombre_enfants_presents} enfants</span>}
                      <Badge s={e.statut} />
                  </div>
                  <button onClick={function(ev) {
  ev.stopPropagation();
  setEditingEvt(Object.assign({}, e));
  sbFetch("evenement_coaches", { select: "coach_id", filter: "evenement_id=eq." + e.id })
    .then(function(rows) { setEditEvtCoaches(rows.map(function(r) { return r.coach_id; })); });
  setEditEvtModal(true);
}} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 12, color: "#444", flexShrink: 0 }}>✏️</button>
                  <button onClick={function(ev) { ev.stopPropagation(); duplicateEvt(e); }} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 12, color: "#C8102E", flexShrink: 0 }}>📋 Dupliquer</button>
                  <button onClick={function(ev) { ev.stopPropagation(); deleteEvt(e); }} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #E24B4A44", background: "#fff", cursor: "pointer", fontSize: 12, color: "#E24B4A", flexShrink: 0 }}>🗑️</button>
                  <span onClick={function() { setDetailEvt(isOpen ? null : e.id); }} style={{ color: "#ccc", cursor: "pointer" }}>{isOpen ? "▲" : "▼"}</span>
                </div>
                {isOpen && (
                  <div style={{ borderTop: "1px solid #e8e8e8", padding: "12px 16px", background: "#fafaf8" }}>
                    {parts.length === 0 && evtCoaches.length === 0 ? <div style={{ fontSize: 13, color: "#aaa" }}>Aucun partenaire ou coach lié</div> : (
                      <div>
                        {parts.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: evtCoaches.length > 0 ? 10 : 0 }}>
                          {parts.map(function(p) {
                            return <div key={p.id} style={{ background: TYPE_COLOR[p.type] + "11", border: "1px solid " + TYPE_COLOR[p.type] + "44", borderRadius: 8, padding: "6px 12px" }}>
                              <div style={{ fontSize: 11, color: TYPE_COLOR[p.type], fontWeight: 600 }}>{TYPE_ICON[p.type]} {p.type}</div>
                              <div style={{ fontSize: 13, fontWeight: 500 }}>{p.nom}</div>
                            </div>;
                          })}
                        </div>}
                        {evtCoaches.length > 0 && <div>
                          <div style={{ fontSize: 11, fontWeight: 600, color: "#C8102E", marginBottom: 6 }}>🏉 Coaches assignés</div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                            {evtCoaches.map(function(c) {
                              return <div key={c.id} style={{ background: "#C8102E11", border: "1px solid #C8102E44", borderRadius: 8, padding: "6px 12px" }}>
                                <div style={{ fontSize: 13, fontWeight: 500 }}>{c.prenom} {c.nom}</div>
                                <div style={{ fontSize: 11, color: "#888" }}>{c.pays || ""}</div>
                              </div>;
                            })}
                          </div>
                        </div>}
                      </div>
                    )}
                    {e.responsable_coach_id && (function() {
                      var resp = coaches.find(function(c) { return c.id === e.responsable_coach_id; });
                      return resp ? <div style={{ fontSize: 13, color: "#C8102E", marginTop: 8, fontWeight: 500 }}>👤 Responsable : {resp.prenom} {resp.nom}</div> : null;
                    })()}
                    {e.responsable_equipement_id && (function() {
                      var resp = coaches.find(function(c) { return c.id === e.responsable_equipement_id; });
                      return resp ? <div style={{ fontSize: 13, color: "#BA7517", marginTop: 4, fontWeight: 500 }}>🎒 Équipement : {resp.prenom} {resp.nom}</div> : null;
                    })()}
                    {e.notes && <div style={{ fontSize: 13, color: "#444", marginTop: 6 }}>{e.notes}</div>}
                    <div style={{ borderTop: "1px solid #e8e8e8", marginTop: 12, paddingTop: 4 }}>
                      <EvtTaches evtId={e.id} />
                    </div>
                  </div>
                )}
              </div>
            );
          }

            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {/* À venir */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <div style={{ height: 2, flex: 1, background: "#1D9E75" }} />
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#1D9E75", whiteSpace: "nowrap" }}>📅 À venir ({aVenir.length})</span>
                    <div style={{ height: 2, flex: 1, background: "#1D9E75" }} />
                  </div>
                  {aVenir.length === 0
                    ? <div style={{ fontSize: 13, color: "#aaa", textAlign: "center", padding: "12px 0" }}>Aucun événement à venir</div>
                    : <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{aVenir.map(renderEvt)}</div>
                  }
                </div>
                {/* Passés */}
                {passes.length > 0 && (
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                      <div style={{ height: 2, flex: 1, background: "#ccc" }} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#888", whiteSpace: "nowrap" }}>🕐 Passés ({passes.length})</span>
                      <div style={{ height: 2, flex: 1, background: "#ccc" }} />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10, opacity: 0.75 }}>{passes.slice().reverse().map(renderEvt)}</div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
      {view === "calendrier" && (function() {
        var cal = getDaysInMonth(currentMonth);
        var blanks = Array(cal.firstDay).fill(null);
        var days = Array.from({length: cal.daysInMonth}, function(_, i) { return i + 1; });
        var today = new Date();
        return (
          <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, overflow: "hidden" }}>
            {/* Month nav */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #e8e8e8" }}>
              <button onClick={function() { setCurrentMonth(new Date(cal.year, cal.month - 1, 1)); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 16 }}>‹</button>
              <span style={{ fontWeight: 700, fontSize: 16, color: "#1a1a1a" }}>{MONTHS_FR[cal.month]} {cal.year}</span>
              <button onClick={function() { setCurrentMonth(new Date(cal.year, cal.month + 1, 1)); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 16 }}>›</button>
            </div>
            {/* Day headers */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: "1px solid #e8e8e8" }}>
              {DAYS_FR.map(function(d) { return <div key={d} style={{ padding: "8px 4px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#aaa" }}>{d}</div>; })}
            </div>
            {/* Days grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
              {blanks.map(function(_, i) { return <div key={"b"+i} style={{ minHeight: 80, borderRight: "1px solid #f5f3ee", borderBottom: "1px solid #f5f3ee", background: "#fafaf8" }} />; })}
              {days.map(function(day) {
                var evts = getEventsForDay(cal.year, cal.month, day);
                var isToday = today.getFullYear() === cal.year && today.getMonth() === cal.month && today.getDate() === day;
                var dateStr = cal.year + "-" + String(cal.month+1).padStart(2,"0") + "-" + String(day).padStart(2,"0");
                return (
                  <div key={day} onClick={function() { openModalForDate(dateStr); }} style={{ minHeight: 80, borderRight: "1px solid #f5f3ee", borderBottom: "1px solid #f5f3ee", padding: "6px 4px", cursor: "pointer", background: isToday ? "#C8102E11" : "#fff", transition: "background .15s" }}
                    onMouseEnter={function(e) { if (!isToday) e.currentTarget.style.background = "#f4f4f4"; }}
                    onMouseLeave={function(e) { e.currentTarget.style.background = isToday ? "#C8102E11" : "#fff"; }}>
                    <div style={{ fontSize: 13, fontWeight: isToday ? 700 : 400, color: isToday ? "#C8102E" : "#555", textAlign: "right", marginBottom: 4 }}>{isToday ? <span style={{ background: "#C8102E", color: "#fff", borderRadius: "50%", width: 22, height: 22, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{day}</span> : day}</div>
                    {evts.slice(0, 3).map(function(e) {
                      var color = STATUT_EVT_COLOR[e.statut] || "#888";
                      return <div key={e.id} onClick={function(ev) { ev.stopPropagation(); setDetailEvt(e.id); setView("liste"); }} style={{ fontSize: 10, background: color + "22", color: color, borderRadius: 4, padding: "2px 4px", marginBottom: 2, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", fontWeight: 500 }}>{e.titre}</div>;
                    })}
                    {evts.length > 3 && <div style={{ fontSize: 10, color: "#aaa" }}>+{evts.length - 3}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* EDIT EVENT MODAL */}
      {editingEvt && <Modal open={editEvtModalOpen} onClose={function() { setEditEvtModal(false); }} title={"Modifier — " + (editingEvt.titre || "")}>
        <Field label="Titre *"><input style={inp} value={editingEvt.titre || ""} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { titre: e.target.value })); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Type"><select style={sel} value={editingEvt.type || "Entrainement"} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { type: e.target.value })); }}>{["Entrainement","Tournoi","Formation","Match","Evenement special"].map(function(t) { return <option key={t}>{t}</option>; })}</select></Field>
          <Field label="Statut"><select style={sel} value={editingEvt.statut || "Planifie"} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { statut: e.target.value })); }}>{["Planifie","En cours","Termine","Annule"].map(function(t) { return <option key={t}>{t}</option>; })}</select></Field>
        </div>
        <Field label="Date et heure *"><input type="datetime-local" style={inp} value={editingEvt.date_debut ? editingEvt.date_debut.slice(0,16) : ""} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { date_debut: e.target.value })); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Lieu"><input style={inp} value={editingEvt.lieu || ""} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { lieu: e.target.value })); }} /></Field>
          <Field label="Nb enfants"><input type="number" style={inp} value={editingEvt.nombre_enfants_presents || ""} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { nombre_enfants_presents: e.target.value })); }} /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Confirmation">
            <select style={sel} value={editingEvt.confirmation_statut || "En attente"} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { confirmation_statut: e.target.value })); }}>
              <option value="En attente">⏳ En attente</option>
              <option value="Confirme">✅ Confirmé</option>
            </select>
          </Field>
          <Field label="Responsable">
            <select style={sel} value={editingEvt.responsable_coach_id || ""} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { responsable_coach_id: e.target.value })); }}>
              <option value="">— Aucun —</option>
              {coaches.map(function(c) { return <option key={c.id} value={c.id}>{c.prenom} {c.nom}</option>; })}
            </select>
          </Field>
          <Field label="Responsable équipement">
            <select style={sel} value={editingEvt.responsable_equipement_id || ""} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { responsable_equipement_id: e.target.value })); }}>
              <option value="">— Aucun —</option>
              {coaches.map(function(c) { return <option key={c.id} value={c.id}>{c.prenom} {c.nom}</option>; })}
            </select>
          </Field>
        </div>
        <div style={{ borderTop: "1px solid #e8e8e8", margin: "12px 0" }} />
        <div style={{ fontSize: 13, fontWeight: 600, color: "#C8102E", marginBottom: 8 }}>🏉 Coaches assignés ({editEvtCoaches.length})</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 180, overflowY: "auto" }}>
          {coaches.map(function(c) {
            var isSel = editEvtCoaches.indexOf(c.id) !== -1;
            return (
              <label key={c.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", borderRadius: 8, border: "1px solid " + (isSel ? "#C8102E" : "#e0e0e0"), background: isSel ? "#C8102E11" : "#fff", cursor: "pointer" }}>
                <input type="checkbox" checked={isSel} onChange={function() {
                  if (isSel) setEditEvtCoaches(editEvtCoaches.filter(function(id) { return id !== c.id; }));
                  else setEditEvtCoaches(editEvtCoaches.concat([c.id]));
                }} style={{ accentColor: "#C8102E" }} />
                <span style={{ fontSize: 13, flex: 1 }}>{c.prenom} {c.nom}</span>
                <span style={{ fontSize: 11, color: "#aaa" }}>{c.pays}</span>
              </label>
            );
          })}
        </div>
        <Field label="Notes"><textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 50, marginTop: 12 })} value={editingEvt.notes || ""} onChange={function(e) { setEditingEvt(Object.assign({}, editingEvt, { notes: e.target.value })); }} /></Field>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setEditEvtModal(false); }} style={btnS}>Annuler</button>
          <button onClick={handleUpdateEvt} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 15, fontWeight: 600, opacity: 1 }}>Enregistrer</button>
        </div>
      </Modal>}

      {/* DUPLICATION MODAL */}
      {dupSource && dupModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 420, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>📋 Dupliquer — {dupSource.titre}</h2>
              <button onClick={function() { setDupModal(false); setDupDates([]); }} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#aaa" }}>×</button>
            </div>
            <p style={{ fontSize: 13, color: "#888", margin: "0 0 16px" }}>Cliquez sur les dates pour les sélectionner ou désélectionner. Naviguez entre les mois librement.</p>

            <DupCalendar dupDates={dupDates} setDupDates={setDupDates} dupMonth={dupMonth} setDupMonth={setDupMonth} />

            <div style={{ marginTop: 14, minHeight: 36 }}>
              {dupDates.length === 0 ? (
                <div style={{ fontSize: 13, color: "#bbb", fontStyle: "italic" }}>Aucune date sélectionnée</div>
              ) : (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#C8102E", marginBottom: 6 }}>{dupDates.length} date{dupDates.length > 1 ? "s" : ""} sélectionnée{dupDates.length > 1 ? "s" : ""}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {dupDates.slice().sort().map(function(d) {
                      return (
                        <span key={d} onClick={function() { setDupDates(dupDates.filter(function(x) { return x !== d; })); }}
                          style={{ background: "#C8102E", color: "#fff", borderRadius: 20, padding: "3px 10px", fontSize: 12, cursor: "pointer" }}>
                          {d} ×
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16, paddingTop: 14, borderTop: "1px solid #e8e8e8" }}>
              <button onClick={function() { setDupModal(false); setDupDates([]); }} style={btnS}>Annuler</button>
              <button onClick={handleConfirmDuplication} disabled={dupDates.length === 0 || dupLoading}
                style={Object.assign({}, btnP, { opacity: dupDates.length > 0 && !dupLoading ? 1 : 0.5 })}>
                {dupLoading ? "Création..." : "✅ Créer " + dupDates.length + " événement" + (dupDates.length > 1 ? "s" : "")}
              </button>
            </div>
          </div>
        </div>
      )}

            {/* ADD MODAL */}
      <Modal open={modal} onClose={function() { setModal(false); }} title="Nouvel événement">
        <Field label="Titre *"><input style={inp} value={form.titre} onChange={function(e) { set("titre", e.target.value); }} placeholder="Ex: Rugby à 7 — District 9" /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Type">
            <select style={sel} value={form.type} onChange={function(e) { set("type", e.target.value); }}>
              {["Entrainement","Tournoi","Formation","Match","Evenement special"].map(function(t) { return <option key={t}>{t}</option>; })}
            </select>
          </Field>
          <Field label="Statut">
            <select style={sel} value={form.statut} onChange={function(e) { set("statut", e.target.value); }}>
              {["Planifie","En cours","Termine","Annule"].map(function(t) { return <option key={t}>{t}</option>; })}
            </select>
          </Field>
        </div>
        <Field label="Date et heure *"><input type="datetime-local" style={inp} value={form.date_debut} onChange={function(e) { set("date_debut", e.target.value); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Lieu"><input style={inp} value={form.lieu} onChange={function(e) { set("lieu", e.target.value); }} /></Field>
          <Field label="Nb enfants"><input type="number" style={inp} value={form.nombre_enfants_presents} onChange={function(e) { set("nombre_enfants_presents", e.target.value); }} /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Confirmation">
            <select style={sel} value={form.confirmation_statut} onChange={function(e) { set("confirmation_statut", e.target.value); }}>
              <option value="En attente">⏳ En attente</option>
              <option value="Confirme">✅ Confirmé</option>
            </select>
          </Field>
          <Field label="Responsable">
            <select style={sel} value={form.responsable_coach_id} onChange={function(e) { set("responsable_coach_id", e.target.value); }}>
              <option value="">— Aucun —</option>
              {coaches.map(function(c) { return <option key={c.id} value={c.id}>{c.prenom} {c.nom}</option>; })}
            </select>
          </Field>
          <Field label="Responsable équipement">
            <select style={sel} value={form.responsable_equipement_id} onChange={function(e) { set("responsable_equipement_id", e.target.value); }}>
              <option value="">— Aucun —</option>
              {coaches.map(function(c) { return <option key={c.id} value={c.id}>{c.prenom} {c.nom}</option>; })}
            </select>
          </Field>
        </div>
        <div style={{ borderTop: "1px solid #e8e8e8", margin: "8px 0 14px" }} />
        <div style={{ fontSize: 13, fontWeight: 600, color: "#444", marginBottom: 10 }}>Partenaires liés</div>
        {[{type:"ONG",sel:selectedONG,setSel:setSelectedONG},{type:"Shelter",sel:selectedShelter,setSel:setSelectedShelter},{type:"Ecole",sel:selectedEcole,setSel:setSelectedEcole},{type:"Sponsor",sel:selectedSponsor,setSel:setSelectedSponsor}].map(function(item) {
          return <PartenaireMultiSelect key={item.type} partenaires={partenaires} selected={item.sel} onChange={item.setSel} type={item.type} />;
        })}
        <div style={{ borderTop: "1px solid #e8e8e8", margin: "8px 0 14px" }} />
        <CoachMultiSelect coaches={coaches} selected={selectedCoaches} onChange={setSelectedCoaches} />
        <Field label="Notes"><textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 50 })} value={form.notes} onChange={function(e) { set("notes", e.target.value); }} /></Field>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setModal(false); }} style={btnS}>Annuler</button>
          <button onClick={handleAdd} disabled={!form.titre || !form.date_debut} style={Object.assign({}, btnP, { opacity: (form.titre && form.date_debut) ? 1 : 0.5 })}>Enregistrer</button>
        </div>
      </Modal>
    </div>
  );
}

// ── COACHES ───────────────────────────────────────────────────
function Coaches() {
  var ds = useState([]); var data = ds[0]; var setData = ds[1];
  var ls = useState(true); var loading = ls[0]; var setLoading = ls[1];
  var ms = useState(false); var modal = ms[0]; var setModal = ms[1];
  var ficheState = useState(null); var ficheCoach = ficheState[0]; var setFicheCoach = ficheState[1];
  var coachEvtsState = useState([]); var coachEvts = coachEvtsState[0]; var setCoachEvts = coachEvtsState[1];
  var coachEvtsLoadingState = useState(false); var coachEvtsLoading = coachEvtsLoadingState[0]; var setCoachEvtsLoading = coachEvtsLoadingState[1];
  var editModalState = useState(false); var editCoachModal = editModalState[0]; var setEditCoachModal = editModalState[1];
  var editFormState = useState(null); var editCoachForm = editFormState[0]; var setEditCoachForm = editFormState[1];
  var uploadingState = useState(null); var uploadingId = uploadingState[0]; var setUploadingId = uploadingState[1];

  // Recherche, filtres et tri
  var searchState = useState(""); var search = searchState[0]; var setSearch = searchState[1];
  var fStatutState = useState("Tous"); var fStatut = fStatutState[0]; var setFStatut = fStatutState[1];
  var fRoleState = useState("Tous"); var fRole = fRoleState[0]; var setFRole = fRoleState[1];
  var fSportState = useState("Tous"); var fSport = fSportState[0]; var setFSport = fSportState[1];
  var sortState = useState("sessions"); var sortBy = sortState[0]; var setSortBy = sortState[1];

  var EMPTY = { prenom: "", nom: "", email: "", telephone: "", sport_principal: "Rugby", role: "Benevole", statut: "Actif", pays: "", langues: "", background_check: "", sessions_programmees: 0, sessions_completees: 0 };
  var fs = useState(EMPTY); var form = fs[0]; var setForm = fs[1];
  function set(k, v) { setForm(Object.assign({}, form, { [k]: v })); }
  function setCF(k, v) { setEditCoachForm(Object.assign({}, editCoachForm, { [k]: v })); }

  var evtCoachMapState = useState({}); var evtCoachData = evtCoachMapState[0]; var setEvtCoachData = evtCoachMapState[1];
  var evtTermineIdsState = useState(new Set()); var evtTermineIds = evtTermineIdsState[0]; var setEvtTermineIds = evtTermineIdsState[1];

  useEffect(function() {
    Promise.all([
      sbFetch("coaches", { select: "*", order: "nom.asc" }),
      sbFetch("evenement_coaches", { select: "coach_id,evenement_id" }),
      sbFetch("evenements", { select: "id,statut", filter: "statut=eq.Termine" }),
    ]).then(function(r) {
      setData(r[0]);
      // Construire map coach_id -> [evenement_id]
      var cmap = {};
      r[1].forEach(function(ec) {
        if (!cmap[ec.coach_id]) cmap[ec.coach_id] = [];
        cmap[ec.coach_id].push(ec.evenement_id);
      });
      setEvtCoachData(cmap);
      // Set des ids d'événements terminés
      setEvtTermineIds(new Set(r[2].map(function(e) { return e.id; })));
      setLoading(false);
    });
  }, []);

  function getSessionsTerminees(coachId) {
    var evtIds = evtCoachData[coachId] || [];
    return evtIds.filter(function(id) { return evtTermineIds.has(id); }).length;
  }

  function getSessionsProgrammees(coachId) {
    return (evtCoachData[coachId] || []).length;
  }

  useEffect(function() {
    if (!ficheCoach) { setCoachEvts([]); return; }
    setCoachEvtsLoading(true);
    Promise.all([
      sbFetch("evenement_coaches", { select: "evenement_id", filter: "coach_id=eq." + ficheCoach.id }),
      sbFetch("evenements", { select: "id,titre,type,date_debut,lieu,statut,confirmation_statut,nombre_enfants_presents,responsable_coach_id", order: "date_debut.desc" }),
    ]).then(function(r) {
      var ids = r[0].map(function(x) { return x.evenement_id; });
      var evts = r[1].filter(function(e) { return ids.indexOf(e.id) >= 0; });
      setCoachEvts(evts);
      setCoachEvtsLoading(false);
    }).catch(function() { setCoachEvtsLoading(false); });
  }, [ficheCoach && ficheCoach.id]);

  function handleAdd() {
    sbInsert("coaches", form).then(function(rows) { setData([rows[0]].concat(data)); setModal(false); setForm(EMPTY); }).catch(function(e) { alert(e.message); });
  }

  function handleUpdateCoach() {
    var payload = {
      prenom: editCoachForm.prenom, nom: editCoachForm.nom,
      email: editCoachForm.email, telephone: editCoachForm.telephone,
      pays: editCoachForm.pays, langues: editCoachForm.langues,
      sport_principal: editCoachForm.sport_principal, role: editCoachForm.role,
      statut: editCoachForm.statut, background_check: editCoachForm.background_check,
      sessions_programmees: Number(editCoachForm.sessions_programmees) || 0,
      sessions_completees: Number(editCoachForm.sessions_completees) || 0,
    };
    sbUpdate("coaches", editCoachForm.id, payload).then(function() {
      setData(data.map(function(c) { return c.id === editCoachForm.id ? Object.assign({}, c, payload) : c; }));
      if (ficheCoach && ficheCoach.id === editCoachForm.id) setFicheCoach(Object.assign({}, ficheCoach, payload));
      setEditCoachModal(false);
    }).catch(function(e) { alert(e.message); });
  }

  function handlePhotoUpload(coachId, file) {
    if (!file) return;
    setUploadingId(coachId);
    var reader = new FileReader();
    reader.onload = function(ev) {
      var base64 = ev.target.result;
      sbUpdate("coaches", coachId, { photo_url: base64 }).then(function() {
        setData(data.map(function(c) { return c.id === coachId ? Object.assign({}, c, { photo_url: base64 }) : c; }));
        if (ficheCoach && ficheCoach.id === coachId) setFicheCoach(Object.assign({}, ficheCoach, { photo_url: base64 }));
        setUploadingId(null);
      }).catch(function(e) { alert(e.message); setUploadingId(null); });
    };
    reader.readAsDataURL(file);
  }

  // Taux de complétion plafonné à 100 %
  function pctOf(c) {
    var prog = Number(c.sessions_programmees) || 0;
    var comp = Number(c.sessions_completees) || 0;
    return prog > 0 ? Math.min(Math.round((comp / prog) * 100), 100) : 0;
  }

  // Background check structuré (compatible avec l'ancienne valeur "CONFIRMED")
  var BG_OPTIONS = ["", "Confirmé", "En cours", "Non requis"];
  var BG_COLORS = { "Confirmé": "#1D9E75", "CONFIRMED": "#1D9E75", "En cours": "#BA7517", "Non requis": "#888780" };
  function bgColor(v) { return BG_COLORS[v] || "#BA7517"; }
  function bgLabel(v) { return v === "CONFIRMED" ? "Confirmé" : v; }

  // Statistiques d'en-tête
  var totalSessions = Object.keys(evtCoachData).reduce(function(s, cid) { return s + getSessionsTerminees(cid); }, 0);
  var actifs = data.filter(function(c) { return c.statut === "Actif"; }).length;
  var avgTaux = data.length ? Math.round(data.reduce(function(s, c) {
    var prog = getSessionsProgrammees(c.id);
    var term = getSessionsTerminees(c.id);
    return s + (prog > 0 ? Math.round(term / prog * 100) : 0);
  }, 0) / data.length) : 0;

  // Filtrage + tri
  var filtered = data.filter(function(c) {
    var q = search.trim().toLowerCase();
    var hay = ((c.prenom || "") + " " + (c.nom || "") + " " + (c.pays || "") + " " + (c.langues || "")).toLowerCase();
    var matchSearch = !q || hay.indexOf(q) >= 0;
    var matchStatut = fStatut === "Tous" || c.statut === fStatut;
    var matchRole = fRole === "Tous" || c.role === fRole;
    var matchSport = fSport === "Tous" || c.sport_principal === fSport;
    return matchSearch && matchStatut && matchRole && matchSport;
  });
  var sorted = filtered.slice().sort(function(a, b) {
    if (sortBy === "nom") return ((a.prenom || "") + (a.nom || "")).localeCompare((b.prenom || "") + (b.nom || ""));
    if (sortBy === "taux") {
      var pA = getSessionsProgrammees(a.id) > 0 ? getSessionsTerminees(a.id) / getSessionsProgrammees(a.id) : 0;
      var pB = getSessionsProgrammees(b.id) > 0 ? getSessionsTerminees(b.id) / getSessionsProgrammees(b.id) : 0;
      return pB - pA;
    }
    if (sortBy === "statut") return (a.statut || "").localeCompare(b.statut || "");
    return getSessionsTerminees(b.id) - getSessionsTerminees(a.id);
  });
  var showMedals = sortBy === "sessions" && fStatut === "Tous" && fRole === "Tous" && fSport === "Tous" && !search.trim();
  var filtresActifs = fStatut !== "Tous" || fRole !== "Tous" || fSport !== "Tous" || search.trim();

  var miniSel = { padding: "6px 8px", borderRadius: 8, border: "1px solid #d0d0d0", fontSize: 13, background: "#fff" };

  var now = new Date();
  var exportMoisState = useState([now.getMonth()]); var exportMois = exportMoisState[0]; var setExportMois = exportMoisState[1];
  var exportAnneeState = useState(now.getFullYear()); var exportAnnee = exportAnneeState[0]; var setExportAnnee = exportAnneeState[1];
  var exportingState = useState(false); var exporting = exportingState[0]; var setExporting = exportingState[1];
  var exportPanelState = useState(false); var exportPanel = exportPanelState[0]; var setExportPanel = exportPanelState[1];

  function toggleMois(m) {
    if (exportMois.indexOf(m) >= 0) {
      if (exportMois.length === 1) return; // garder au moins 1
      setExportMois(exportMois.filter(function(x) { return x !== m; }));
    } else {
      setExportMois(exportMois.concat(m).sort(function(a,b){return a-b;}));
    }
  }

  var MOIS_NOMS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

  async function handleExportExcel() {
    setExporting(true);
    try {
      // Charger SheetJS via script tag si pas encore chargé
      if (!window.XLSX) {
        await new Promise(function(resolve, reject) {
          var s = document.createElement("script");
          s.src = "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      var XLSX = window.XLSX;
      // Charger tous les événements terminés des mois sélectionnés
      var moisTries = exportMois.slice().sort(function(a,b){return a-b;});
      var debut = exportAnnee + "-" + String(moisTries[0] + 1).padStart(2, "0") + "-01";
      var finMois = moisTries[moisTries.length - 1];
      var finJour = new Date(exportAnnee, finMois + 1, 0).getDate();
      var fin = exportAnnee + "-" + String(finMois + 1).padStart(2, "0") + "-" + finJour;
      var allEvts = await sbFetch("evenements", { select: "*", filter: "statut=eq.Termine&date_debut=gte." + debut + "T00:00:00&date_debut=lte." + fin + "T23:59:59", order: "date_debut.asc" });
      // Filtrer pour ne garder que les mois sélectionnés
      var evts = allEvts.filter(function(e) {
        if (!e.date_debut) return false;
        var m = new Date(e.date_debut).getMonth();
        return exportMois.indexOf(m) >= 0;
      });
      var ecLinks = await sbFetch("evenement_coaches", { select: "coach_id,evenement_id" });
      var wb = XLSX.utils.book_new();
      var moisLabel = exportMois.map(function(m) { return MOIS_NOMS[m]; }).join(", ") + " " + exportAnnee;
      var totalEvts = evts.length;

      // ── Feuille 1 : Récapitulatif ──
      var recap = [["RAPPORT COACHES — " + moisLabel.toUpperCase()], [], ["Coach", "Pays", "Rôle", "Sessions réalisées", "Total événements mois", "Taux participation (%)", "Rang", "Événements participés"]];
      var coachStats = data.map(function(c) {
        var evtIds = (ecLinks.filter(function(l) { return l.coach_id === c.id; }).map(function(l) { return l.evenement_id; }));
        var moisEvts = evts.filter(function(e) { return evtIds.indexOf(e.id) >= 0; });
        var taux = totalEvts > 0 ? Math.round(moisEvts.length / totalEvts * 100) : 0;
        return { coach: c, realises: moisEvts.length, taux: taux, evtNoms: moisEvts.map(function(e) { return e.titre; }).join(", ") };
      }).sort(function(a, b) { return b.realises - a.realises; });

      coachStats.forEach(function(s, i) {
        var rang = i === 0 ? "🥇 #1" : i === 1 ? "🥈 #2" : i === 2 ? "🥉 #3" : "#" + (i + 1);
        recap.push([s.coach.prenom + " " + s.coach.nom, s.coach.pays || "", s.coach.role || "", s.realises, totalEvts, s.taux + "%", rang, s.evtNoms]);
      });
      recap.push([]);
      recap.push(["Total sessions ce mois", "", "", coachStats.reduce(function(s, x) { return s + x.realises; }, 0), "", "", "", ""]);
      recap.push(["Rapport généré le", new Date().toLocaleDateString("fr-FR")]);

      var ws1 = XLSX.utils.aoa_to_sheet(recap);
      ws1["!cols"] = [{ wch: 24 }, { wch: 14 }, { wch: 16 }, { wch: 18 }, { wch: 20 }, { wch: 20 }, { wch: 10 }, { wch: 40 }];
      XLSX.utils.book_append_sheet(wb, ws1, "Récap " + exportMois.map(function(m){return MOIS_NOMS[m].substring(0,3);}).join("-"));

      // ── Feuille 2 : Matrice participation ──
      var matHeaders = ["Coach"].concat(evts.map(function(e) { return e.titre + "\n" + (e.date_debut ? e.date_debut.split("T")[0] : ""); })).concat(["Sessions réalisées", "Taux participation"]);
      var mat = [["MATRICE DE PARTICIPATION — " + moisLabel.toUpperCase()], [], matHeaders];
      coachStats.forEach(function(s) {
        var row = [s.coach.prenom + " " + s.coach.nom];
        var evtIds = ecLinks.filter(function(l) { return l.coach_id === s.coach.id; }).map(function(l) { return l.evenement_id; });
        evts.forEach(function(e) { row.push(evtIds.indexOf(e.id) >= 0 ? "✓" : "—"); });
        row.push(s.realises);
        row.push(s.taux + "%");
        mat.push(row);
      });
      // Totaux par événement
      var totRow = ["Total présences"];
      evts.forEach(function(e) {
        totRow.push(ecLinks.filter(function(l) { return l.evenement_id === e.id && data.some(function(c) { return c.id === l.coach_id; }); }).length);
      });
      totRow.push(""); totRow.push("");
      mat.push([]); mat.push(totRow);

      var ws2 = XLSX.utils.aoa_to_sheet(mat);
      ws2["!cols"] = [{ wch: 24 }].concat(evts.map(function() { return { wch: 20 }; })).concat([{ wch: 16 }, { wch: 16 }]);
      XLSX.utils.book_append_sheet(wb, ws2, "Matrice participation");

      // ── Feuille 3 : Détail par coach ──
      var detail = [["DÉTAIL PAR COACH — " + moisLabel.toUpperCase()], [], ["Coach", "Pays", "Événement", "Date", "Lieu", "Enfants touchés", "Statut"]];
      coachStats.forEach(function(s) {
        var evtIds = ecLinks.filter(function(l) { return l.coach_id === s.coach.id; }).map(function(l) { return l.evenement_id; });
        var moisEvts = evts.filter(function(e) { return evtIds.indexOf(e.id) >= 0; });
        if (moisEvts.length === 0) {
          detail.push([s.coach.prenom + " " + s.coach.nom, s.coach.pays || "", "—", "", "", "", ""]);
        } else {
          moisEvts.forEach(function(e, i) {
            detail.push([i === 0 ? s.coach.prenom + " " + s.coach.nom : "", i === 0 ? s.coach.pays || "" : "", e.titre, e.date_debut ? e.date_debut.split("T")[0] : "", e.lieu || "", e.nombre_enfants_presents || 0, e.statut]);
          });
        }
      });

      var ws3 = XLSX.utils.aoa_to_sheet(detail);
      ws3["!cols"] = [{ wch: 24 }, { wch: 12 }, { wch: 28 }, { wch: 14 }, { wch: 20 }, { wch: 16 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, ws3, "Détail par coach");

      // Téléchargement
      XLSX.writeFile(wb, "rapport_coaches_" + exportMois.map(function(m){return MOIS_NOMS[m].toLowerCase().substring(0,3);}).join("-") + "_" + exportAnnee + ".xlsx");
    } catch(e) { alert("Erreur export : " + e.message); }
    setExporting(false);
    setExportPanel(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Bandeau de statistiques */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
        <KpiCard label="Coaches" value={data.length} color="#C8102E" />
        <KpiCard label="Actifs" value={actifs} sub={data.length ? Math.round((actifs / data.length) * 100) + "% de l'effectif" : ""} color="#1D9E75" />
        <KpiCard label="Sessions complétées" value={totalSessions} color="#9B1C1C" />
        <KpiCard label="Taux moyen" value={avgTaux + "%"} color="#BA7517" />
      </div>

      {/* Barre recherche + filtres */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <input value={search} onChange={function(e) { setSearch(e.target.value); }} placeholder="🔍 Rechercher (nom, pays, langue)..." style={{ flex: "1 1 220px", minWidth: 180, padding: "8px 12px", borderRadius: 8, border: "1px solid #d0d0d0", fontSize: 14, outline: "none" }} />
        <select value={fStatut} onChange={function(e) { setFStatut(e.target.value); }} style={miniSel}>
          {["Tous", "Actif", "Occasionnel", "Inactif"].map(function(s) { return <option key={s} value={s}>{s === "Tous" ? "Statut : tous" : s}</option>; })}
        </select>
        <select value={fRole} onChange={function(e) { setFRole(e.target.value); }} style={miniSel}>
          {["Tous", "Coach principal", "Benevole", "Staff", "Coordinateur"].map(function(r) { return <option key={r} value={r}>{r === "Tous" ? "Rôle : tous" : r}</option>; })}
        </select>
        <select value={fSport} onChange={function(e) { setFSport(e.target.value); }} style={miniSel}>
          {["Tous", "Rugby", "Football", "Atletisme", "Basketball", "Natation", "Autre"].map(function(s) { return <option key={s} value={s}>{s === "Tous" ? "Sport : tous" : s}</option>; })}
        </select>
        <select value={sortBy} onChange={function(e) { setSortBy(e.target.value); }} style={miniSel}>
          <option value="sessions">Tri : sessions</option>
          <option value="taux">Tri : taux</option>
          <option value="nom">Tri : nom</option>
          <option value="statut">Tri : statut</option>
        </select>
        {filtresActifs && <button onClick={function() { setSearch(""); setFStatut("Tous"); setFRole("Tous"); setFSport("Tous"); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #d0d0d0", background: "#fff", cursor: "pointer", fontSize: 13, color: "#888" }}>✕ Réinitialiser</button>}
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <button onClick={function() { setExportPanel(!exportPanel); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #1D9E75", background: exportPanel ? "#1D9E75" : "#fff", color: exportPanel ? "#fff" : "#1D9E75", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>📊 Export Excel</button>
          <button onClick={function() { setModal(true); }} style={btnA}>+ Ajouter</button>
        </div>
      </div>

      {/* Panneau export Excel */}
      {exportPanel && (
        <div style={{ background: "#fff", border: "1px solid #1D9E75", borderRadius: 12, padding: "16px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>📊 Rapport mensuel coaches</span>
            <select value={exportAnnee} onChange={function(e) { setExportAnnee(Number(e.target.value)); }} style={miniSel}>
              {[2024, 2025, 2026, 2027].map(function(y) { return <option key={y} value={y}>{y}</option>; })}
            </select>
          </div>
          {/* Grille mois */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6, marginBottom: 14 }}>
            {MOIS_NOMS.map(function(m, i) {
              var selected = exportMois.indexOf(i) >= 0;
              return (
                <button key={i} onClick={function() { toggleMois(i); }} style={{ padding: "6px 4px", borderRadius: 8, border: "2px solid " + (selected ? "#1D9E75" : "#e0e0e0"), background: selected ? "#1D9E7518" : "#fff", color: selected ? "#1D9E75" : "#888", cursor: "pointer", fontSize: 11, fontWeight: selected ? 700 : 400, textAlign: "center" }}>
                  {m.substring(0, 3)}
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: "#888" }}>
              {exportMois.length} mois sélectionné{exportMois.length > 1 ? "s" : ""} : <strong style={{ color: "#1D9E75" }}>{exportMois.map(function(m){return MOIS_NOMS[m];}).join(", ")}</strong>
            </span>
            <button onClick={function() { setExportMois([0,1,2,3,4,5,6,7,8,9,10,11]); }} style={{ padding: "3px 8px", borderRadius: 6, border: "1px solid #e0e0e0", background: "#f4f4f4", cursor: "pointer", fontSize: 11, color: "#555" }}>Tout sélectionner</button>
            <button onClick={handleExportExcel} disabled={exporting} style={{ marginLeft: "auto", padding: "8px 18px", borderRadius: 8, border: "none", background: exporting ? "#aaa" : "#1D9E75", color: "#fff", cursor: exporting ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 600 }}>
              {exporting ? "⏳ Génération..." : "⬇ Télécharger .xlsx"}
            </button>
          </div>
          <div style={{ fontSize: 11, color: "#aaa", marginTop: 8 }}>3 feuilles : récapitulatif · matrice de participation · détail par coach</div>
        </div>
      )}

      <div style={{ fontSize: 13, color: "#888" }}>
        {filtered.length === data.length ? (data.length + " coach" + (data.length > 1 ? "es" : "")) : (filtered.length + " / " + data.length + " coaches")}
        {showMedals ? " · classés par sessions" : ""}
      </div>

      {data.length === 0 ? <Empty msg="Aucun coach" /> : sorted.length === 0 ? <Empty msg="Aucun coach ne correspond aux filtres" /> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {sorted.map(function(c, idx) {
            var sessionsTerminees = getSessionsTerminees(c.id);
            var sessionsProgrammees = getSessionsProgrammees(c.id);
            var pct = sessionsProgrammees > 0 ? Math.round(sessionsTerminees / sessionsProgrammees * 100) : 0;
            var STATUT_C = { Actif: "#1D9E75", Inactif: "#888780", Occasionnel: "#BA7517" };
            var color = STATUT_C[c.statut] || "#888780";
            var medal = showMedals ? (idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : "") : "";
            return (
              <div key={c.id} onClick={function() { setFicheCoach(c); }} style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 14, overflow: "hidden", cursor: "pointer", transition: "box-shadow .15s, transform .15s" }}
                onMouseEnter={function(e) { e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.1)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={function(e) { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}>
                {/* Zone photo */}
                <div style={{ position: "relative", height: 140, background: "linear-gradient(135deg, #1a1a1a, #2d0808)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {c.photo_url ? (
                    <img src={c.photo_url} alt={c.prenom} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(200,16,46,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: "#C8102E" }}>
                      {(c.prenom || "?")[0]}{(c.nom || "")[0]}
                    </div>
                  )}
                  {medal && <span style={{ position: "absolute", top: 8, left: 8, fontSize: 22 }}>{medal}</span>}
                  <div style={{ position: "absolute", top: 8, right: 8 }}>
                    <span style={{ background: color + "22", color: color, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{c.statut}</span>
                  </div>
                  <label onClick={function(e) { e.stopPropagation(); }} style={{ position: "absolute", bottom: 8, right: 8, background: "rgba(0,0,0,0.5)", color: "#fff", borderRadius: 20, padding: "3px 8px", fontSize: 11, cursor: "pointer" }}>
                    {uploadingId === c.id ? "..." : "📷"}
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={function(e) { handlePhotoUpload(c.id, e.target.files[0]); }} />
                  </label>
                  {showMedals && <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(0,0,0,0.5)", color: "#fff", borderRadius: 12, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>#{idx + 1}</div>}
                </div>
                {/* Infos */}
                <div style={{ padding: "12px 14px" }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "#1a1a1a" }}>{c.prenom} {c.nom}</div>
                  <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{c.role} · {c.pays || "—"}</div>
                  {c.langues && <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>{c.langues}</div>}
                  <div style={{ marginTop: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, color: "#666", marginBottom: 4 }}>
                      <span style={{ color: "#888" }}>Sessions</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <span style={{ fontWeight: 700, color: sessionsTerminees > 0 ? "#1D9E75" : "#ccc", fontSize: 14 }}>{sessionsTerminees}</span>
                        <span style={{ color: "#ccc", fontSize: 11 }}>/</span>
                        <span style={{ fontWeight: 500, color: "#888", fontSize: 12 }}>{sessionsProgrammees}</span>
                      </div>
                    </div>
                    <div style={{ background: "#e8e8e8", borderRadius: 4, height: 5 }}>
                      <div style={{ background: sessionsTerminees > 0 ? "#1D9E75" : "#e8e8e8", borderRadius: 4, height: 5, width: pct + "%", transition: "width .3s" }} />
                    </div>
                    <div style={{ fontSize: 10, color: "#bbb", marginTop: 2, textAlign: "right" }}>{pct}% complété</div>
                  </div>
                  {c.background_check && <div style={{ fontSize: 11, color: bgColor(c.background_check), marginTop: 6, fontWeight: 500 }}>✓ {bgLabel(c.background_check)}</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FICHE COACH */}
      {ficheCoach && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000, display: "flex", justifyContent: "flex-end" }} onClick={function() { setFicheCoach(null); }}>
          <div onClick={function(e) { e.stopPropagation(); }} style={{ background: "#fff", width: "100%", maxWidth: 460, height: "100%", overflowY: "auto", boxShadow: "-4px 0 24px rgba(0,0,0,0.15)" }}>
            {/* En-tête photo */}
            <div style={{ position: "relative", height: 200, background: "linear-gradient(135deg, #1a1a1a, #2d0808)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {ficheCoach.photo_url ? (
                <img src={ficheCoach.photo_url} alt={ficheCoach.prenom} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div style={{ width: 90, height: 90, borderRadius: "50%", background: "#C8102E33", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: "#C8102E" }}>
                  {(ficheCoach.prenom || "?")[0]}{(ficheCoach.nom || "")[0]}
                </div>
              )}
              <button onClick={function() { setFicheCoach(null); }} style={{ position: "absolute", top: 12, right: 12, background: "rgba(0,0,0,0.4)", border: "none", color: "#fff", borderRadius: "50%", width: 32, height: 32, fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
              <button onClick={function() { setEditCoachForm(Object.assign({}, ficheCoach)); setEditCoachModal(true); }} style={{ position: "absolute", top: 12, left: 12, background: "rgba(0,0,0,0.4)", border: "none", color: "#fff", borderRadius: 20, padding: "5px 12px", fontSize: 12, cursor: "pointer", fontWeight: 500 }}>✏️ Modifier</button>
              <label style={{ position: "absolute", bottom: 12, right: 12, background: "#C8102E", color: "#fff", borderRadius: 20, padding: "6px 14px", fontSize: 12, cursor: "pointer", fontWeight: 500 }}>
                📷 Changer la photo
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={function(e) { handlePhotoUpload(ficheCoach.id, e.target.files[0]); }} />
              </label>
            </div>
            {/* Infos */}
            <div style={{ padding: "20px 24px" }}>
              <h2 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 700 }}>{ficheCoach.prenom} {ficheCoach.nom}</h2>
              <div style={{ fontSize: 14, color: "#888", marginBottom: 16 }}>{ficheCoach.role} · {ficheCoach.sport_principal}</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                <div style={{ background: "#f4f4f4", borderRadius: 10, padding: "12px 14px" }}>
                  <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>PAYS</div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{ficheCoach.pays || "—"}</div>
                </div>
                <div style={{ background: "#f4f4f4", borderRadius: 10, padding: "12px 14px" }}>
                  <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>LANGUES</div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{ficheCoach.langues || "—"}</div>
                </div>
                <div style={{ background: "#f4f4f4", borderRadius: 10, padding: "12px 14px" }}>
                  <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>EMAIL</div>
                  <div style={{ fontSize: 13 }}>{ficheCoach.email || "—"}</div>
                </div>
                <div style={{ background: "#f4f4f4", borderRadius: 10, padding: "12px 14px" }}>
                  <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>TÉLÉPHONE</div>
                  <div style={{ fontSize: 13 }}>{ficheCoach.telephone || "—"}</div>
                </div>
              </div>
              {/* Sessions */}
              <div style={{ background: "#fff8f8", border: "1px solid #f0c0c0", borderRadius: 12, padding: "16px" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#C8102E", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>Sessions</div>
                <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: "#C8102E" }}>{getSessionsTerminees(ficheCoach.id)}</div>
                    <div style={{ fontSize: 11, color: "#888" }}>Terminées</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: "#9B1C1C" }}>{getSessionsProgrammees(ficheCoach.id)}</div>
                    <div style={{ fontSize: 11, color: "#888" }}>Assignées</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: "#1D9E75" }}>{getSessionsProgrammees(ficheCoach.id) > 0 ? Math.round(getSessionsTerminees(ficheCoach.id) / getSessionsProgrammees(ficheCoach.id) * 100) : 0}%</div>
                    <div style={{ fontSize: 11, color: "#888" }}>Taux</div>
                  </div>
                </div>
                <div style={{ background: "#e0e0e0", borderRadius: 6, height: 8 }}>
                  <div style={{ background: "#C8102E", borderRadius: 6, height: 8, width: (getSessionsProgrammees(ficheCoach.id) > 0 ? Math.round(getSessionsTerminees(ficheCoach.id) / getSessionsProgrammees(ficheCoach.id) * 100) : 0) + "%" }} />
                </div>
              </div>
              {ficheCoach.background_check && <div style={{ marginTop: 12, fontSize: 13, color: bgColor(ficheCoach.background_check), fontWeight: 500 }}>✓ Background check : {bgLabel(ficheCoach.background_check)}</div>}

              {/* Événements du coach */}
              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#C8102E", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>
                  🏉 Événements ({coachEvts.length})
                </div>
                {coachEvtsLoading ? (
                  <div style={{ fontSize: 13, color: "#aaa", padding: "10px 0" }}>Chargement…</div>
                ) : coachEvts.length === 0 ? (
                  <div style={{ fontSize: 13, color: "#aaa", padding: "10px 0" }}>Aucun événement assigné</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {coachEvts.map(function(e) {
                      var isResp = e.responsable_coach_id === ficheCoach.id;
                      var CONF_C = { "Confirmé": "#1D9E75", "En attente": "#BA7517", "Annulé": "#993C1D" };
                      var confColor = CONF_C[e.confirmation_statut] || "#888";
                      var isPast = e.date_debut && e.date_debut < new Date().toISOString().split("T")[0];
                      return (
                        <div key={e.id} style={{ background: isPast ? "#f4f4f4" : "#fff", border: "1px solid " + (isResp ? "#C8102E33" : "#e0e0e0"), borderLeft: isResp ? "3px solid #C8102E" : "3px solid #e0e0e0", borderRadius: 10, padding: "10px 14px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 14, color: isPast ? "#aaa" : "#1a1a1a" }}>{e.titre}</div>
                              <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{e.type} · {e.date_debut} {e.lieu ? "· " + e.lieu : ""}</div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                              {e.confirmation_statut && <span style={{ fontSize: 11, fontWeight: 600, color: confColor, background: confColor + "18", padding: "2px 8px", borderRadius: 20 }}>{e.confirmation_statut}</span>}
                              {isResp && <span style={{ fontSize: 10, fontWeight: 600, color: "#C8102E", background: "#C8102E11", padding: "2px 8px", borderRadius: 20 }}>Responsable</span>}
                            </div>
                          </div>
                          {e.nombre_enfants_presents > 0 && <div style={{ fontSize: 11, color: "#1D9E75", marginTop: 4, fontWeight: 500 }}>👦 {e.nombre_enfants_presents} enfants</div>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <DocumentsSection entityType="coach" entityId={ficheCoach.id} />
            </div>
          </div>
        </div>
      )}

      {/* MODALE MODIFIER */}
      {editCoachForm && <Modal open={editCoachModal} onClose={function() { setEditCoachModal(false); }} title={"Modifier — " + (editCoachForm.prenom || "") + " " + (editCoachForm.nom || "")}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Prénom *"><input style={inp} value={editCoachForm.prenom || ""} onChange={function(e) { setCF("prenom", e.target.value); }} /></Field>
          <Field label="Nom *"><input style={inp} value={editCoachForm.nom || ""} onChange={function(e) { setCF("nom", e.target.value); }} /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Email"><input style={inp} type="email" value={editCoachForm.email || ""} onChange={function(e) { setCF("email", e.target.value); }} /></Field>
          <Field label="Téléphone"><input style={inp} value={editCoachForm.telephone || ""} onChange={function(e) { setCF("telephone", e.target.value); }} /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Pays"><input style={inp} value={editCoachForm.pays || ""} onChange={function(e) { setCF("pays", e.target.value); }} /></Field>
          <Field label="Langues"><input style={inp} value={editCoachForm.langues || ""} onChange={function(e) { setCF("langues", e.target.value); }} /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Sport">
            <select style={sel} value={editCoachForm.sport_principal || "Rugby"} onChange={function(e) { setCF("sport_principal", e.target.value); }}>
              {["Rugby", "Football", "Atletisme", "Basketball", "Natation", "Autre"].map(function(s) { return <option key={s}>{s}</option>; })}
            </select>
          </Field>
          <Field label="Rôle">
            <select style={sel} value={editCoachForm.role || "Benevole"} onChange={function(e) { setCF("role", e.target.value); }}>
              {["Coach principal", "Benevole", "Staff", "Coordinateur"].map(function(r) { return <option key={r}>{r}</option>; })}
            </select>
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Statut">
            <select style={sel} value={editCoachForm.statut || "Actif"} onChange={function(e) { setCF("statut", e.target.value); }}>
              {["Actif", "Occasionnel", "Inactif"].map(function(s) { return <option key={s}>{s}</option>; })}
            </select>
          </Field>
          <Field label="Background check">
            <select style={sel} value={BG_OPTIONS.indexOf(editCoachForm.background_check) >= 0 ? editCoachForm.background_check : (editCoachForm.background_check === "CONFIRMED" ? "Confirmé" : "")} onChange={function(e) { setCF("background_check", e.target.value); }}>
              <option value="">—</option>
              {["Confirmé", "En cours", "Non requis"].map(function(s) { return <option key={s}>{s}</option>; })}
            </select>
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Sessions programmées"><input type="number" style={inp} value={editCoachForm.sessions_programmees || 0} onChange={function(e) { setCF("sessions_programmees", e.target.value); }} /></Field>
          <Field label="Sessions complétées"><input type="number" style={inp} value={editCoachForm.sessions_completees || 0} onChange={function(e) { setCF("sessions_completees", e.target.value); }} /></Field>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setEditCoachModal(false); }} style={btnS}>Annuler</button>
          <button onClick={handleUpdateCoach} style={btnP}>Enregistrer</button>
        </div>
      </Modal>}

      {/* MODALE AJOUTER */}
      <Modal open={modal} onClose={function() { setModal(false); }} title="Nouveau coach">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Prénom *"><input style={inp} value={form.prenom} onChange={function(e) { set("prenom", e.target.value); }} /></Field>
          <Field label="Nom *"><input style={inp} value={form.nom} onChange={function(e) { set("nom", e.target.value); }} /></Field>
        </div>
        <Field label="Email"><input style={inp} type="email" value={form.email} onChange={function(e) { set("email", e.target.value); }} /></Field>
        <Field label="Téléphone"><input style={inp} value={form.telephone} onChange={function(e) { set("telephone", e.target.value); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Pays"><input style={inp} value={form.pays} onChange={function(e) { set("pays", e.target.value); }} /></Field>
          <Field label="Langues"><input style={inp} value={form.langues} onChange={function(e) { set("langues", e.target.value); }} placeholder="FRA, ENG, VN" /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Sport">
            <select style={sel} value={form.sport_principal} onChange={function(e) { set("sport_principal", e.target.value); }}>
              {["Rugby", "Football", "Atletisme", "Basketball", "Natation", "Autre"].map(function(s) { return <option key={s}>{s}</option>; })}
            </select>
          </Field>
          <Field label="Rôle">
            <select style={sel} value={form.role} onChange={function(e) { set("role", e.target.value); }}>
              {["Coach principal", "Benevole", "Staff", "Coordinateur"].map(function(r) { return <option key={r}>{r}</option>; })}
            </select>
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Statut">
            <select style={sel} value={form.statut} onChange={function(e) { set("statut", e.target.value); }}>
              {["Actif", "Occasionnel", "Inactif"].map(function(s) { return <option key={s}>{s}</option>; })}
            </select>
          </Field>
          <Field label="Background check">
            <select style={sel} value={form.background_check} onChange={function(e) { set("background_check", e.target.value); }}>
              <option value="">—</option>
              {["Confirmé", "En cours", "Non requis"].map(function(s) { return <option key={s}>{s}</option>; })}
            </select>
          </Field>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setModal(false); }} style={btnS}>Annuler</button>
          <button onClick={handleAdd} disabled={!form.prenom || !form.nom} style={Object.assign({}, btnP, { opacity: (form.prenom && form.nom) ? 1 : 0.5 })}>Enregistrer</button>
        </div>
      </Modal>
    </div>
  );
}

// ── TÂCHES ────────────────────────────────────────────────────
var MEMBRES = ["François", "Eric", "Gavin"];
var PRIORITE_CONFIG = {
  Urgente: { color: "#A32D2D", bg: "#A32D2D22", icon: "🔴" },
  Haute:   { color: "#BA7517", bg: "#BA751722", icon: "🟠" },
  Moyenne: { color: "#C8102E", bg: "#C8102E22", icon: "🔵" },
  Basse:   { color: "#888",    bg: "#88888822", icon: "⚪" },
};

var THEMES_RCN = ["Partenariats","Programmes","Communication","Coachs","Gouvernance","Administration","Impact social","Finance et conformité","Protection et assurances","Autre"];

// Auto-détection du thème par mots-clés dans le titre/description
var THEME_KEYWORDS = [
  { theme: "Partenariats",           kw: ["sponsor","partenaire","partenariat","partnership","mécénat","donation","don ","accord","contrat","convention","fundrais"] },
  { theme: "Finance et conformité",  kw: ["facture","invoice","paiement","virement","budget","finance","compta","dépense","revenu","cotisation","frais","remboursement","trésor","audit","fiscal","tax","bilan"] },
  { theme: "Gouvernance",            kw: ["ag ","assemblée","réunion bureau","réunion conseil","statut","ca ","conseil d","vote","délibération","gouvernance","procès-verbal","pv ","rapport annuel"] },
  { theme: "Administration",         kw: ["admin","administratif","administration","document","dossier","paperasse","démarche","formulaire","inscription","enregistrement","certificat","autorisation","permis","déclaration"] },
  { theme: "Programmes",             kw: ["académie","academy","entraînement","session","match","tournoi","compétition","programme","planning","stage","formation","joueur","enfant","geckos","école de rugby"] },
  { theme: "Coachs",                 kw: ["coach","entraineur","staff","bénévole","volunteer","recrutement coach"] },
  { theme: "Communication",          kw: ["email","mail","réseaux","instagram","facebook","post","newsletter","communiqué","presse","communication","message","whatsapp","appel"] },
  { theme: "Impact social",          kw: ["impact","social","communauté","inclusion","handicap","diversité","csg","shelter","ong","école partenaire","enfant défavoris"] },
  { theme: "Protection et assurances", kw: ["assurance","protection","licence","ffr","fédération","visa","légal","juridique","contrat travail"] },
];

function autoDetectTheme(titre, description) {
  var text = ((titre || "") + " " + (description || "")).toLowerCase();
  for (var i = 0; i < THEME_KEYWORDS.length; i++) {
    var entry = THEME_KEYWORDS[i];
    for (var j = 0; j < entry.kw.length; j++) {
      if (text.includes(entry.kw[j])) return entry.theme;
    }
  }
  return null;
}

function parseTacheDesc(t) {
  if (!t.description) return {};
  try { var d = JSON.parse(t.description); return d && typeof d === "object" ? d : {}; } catch(e) { return {}; }
}

function buildTacheMeta(fields) {
  // fields: { theme, interlocuteur, priorite_code, commentaires, suivi, steps }
  return JSON.stringify({
    theme: fields.theme || null,
    interlocuteur: fields.interlocuteur || null,
    priorite_code: fields.priorite_code || null,
    commentaires: fields.commentaires || null,
    suivi: fields.suivi || null,
    steps: fields.steps && fields.steps.length > 0 ? fields.steps : null,
  });
}

// Retourne { done, total } depuis les steps d'une tâche
function getStepsProgress(t) {
  var meta = parseTacheDesc(t);
  var steps = meta.steps || [];
  if (!steps.length) return null;
  var done = steps.filter(function(s) { return s.done; }).length;
  return { done: done, total: steps.length };
}

// Mini barre de progression steps (inline)
// Statut visuel calculé automatiquement (sans toucher au champ statut DB)
// "Terminée" si statut=Termine, "En cours" si commentaire ou steps cochés, sinon "À faire"
function getTacheStatutAffiche(t) {
  if (t.statut === "Termine") return { label: "Terminée", color: "#1D9E75", bg: "#D1FAE5" };
  var meta = parseTacheDesc(t);
  var hasComment = !!(meta.commentaires && meta.commentaires.trim());
  var steps = meta.steps || [];
  var hasDoneStep = steps.some(function(s) { return s.done; });
  if (hasComment || hasDoneStep) return { label: "En cours", color: "#3B82F6", bg: "#EFF6FF" };
  return { label: "À faire", color: "#888", bg: "#f5f5f5" };
}

function StepsBar(props) {
  var prog = props.prog; // { done, total }
  if (!prog || !prog.total) return null;
  var pct = Math.round(prog.done / prog.total * 100);
  var color = pct === 100 ? "#1D9E75" : pct > 0 ? "#3B82F6" : "#e0e0e0";
  return React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: pct === 100 ? "#1D9E75" : "#555" } },
    React.createElement("span", { style: { display: "inline-block", width: 48, height: 5, background: "#e0e0e0", borderRadius: 3, overflow: "hidden" } },
      React.createElement("span", { style: { display: "block", width: pct + "%", height: "100%", background: color, borderRadius: 3, transition: "width .3s" } })
    ),
    React.createElement("span", null, prog.done + "/" + prog.total)
  );
}

function TacheEditModal(props) {
  var t = props.tache;
  var partenaires = props.partenaires || [];
  var projets = props.projets || [];
  var onClose = props.onClose;
  var onSave = props.onSave;
  var onToggle = props.onToggle;
  if (!t) return null;

  var meta = parseTacheDesc(t);
  var initForm = {
    titre: t.titre || "",
    theme: meta.theme || "",
    interlocuteur: meta.interlocuteur || t._interlocuteur || "",
    priorite: t.priorite || "Moyenne",
    date_echeance: t.date_echeance || "",
    assigne_a: t.assigne_a || "",
    assigne_par: t.assigne_par || "",
    partenaire_id: t.partenaire_id || "",
    projet_id: t.projet_id || "",
    suivi: meta.suivi || "",
    commentaires: meta.commentaires || "",
  };
  var fs = useState(initForm); var form = fs[0]; var setForm = fs[1];
  var stepsS = useState(meta.steps || []); var steps = stepsS[0]; var setSteps = stepsS[1];
  var newStepS = useState(""); var newStep = newStepS[0]; var setNewStep = newStepS[1];
  var partSearchS = useState(partenaires.find(function(p) { return p.id === initForm.partenaire_id; }) ? (partenaires.find(function(p) { return p.id === initForm.partenaire_id; }).nom) : "");
  var partSearch = partSearchS[0]; var setPartSearch = partSearchS[1];
  var showDropS = useState(false); var showDrop = showDropS[0]; var setShowDrop = showDropS[1];
  var savingS = useState(false); var saving = savingS[0]; var setSaving = savingS[1];

  function set(k, v) { setForm(function(prev) { return Object.assign({}, prev, { [k]: v }); }); }

  var filteredParts = partenaires.filter(function(p) {
    return partSearch.length >= 2 && p.nom.toLowerCase().indexOf(partSearch.toLowerCase()) !== -1;
  });

  function handleSave() {
    setSaving(true);
    var newMeta = buildTacheMeta({
      theme: form.theme,
      interlocuteur: form.interlocuteur,
      priorite_code: { Urgente:"P1", Haute:"P1", Moyenne:"P2", Basse:"P3" }[form.priorite] || "P2",
      commentaires: form.commentaires,
      suivi: form.suivi,
      steps: steps,
    });
    var payload = {
      titre: form.titre,
      description: newMeta,
      priorite: form.priorite,
      date_echeance: form.date_echeance || null,
      assigne_a: form.assigne_a || null,
      assigne_par: form.assigne_par || null,
      partenaire_id: form.partenaire_id || null,
      projet_id: form.projet_id || null,
    };
    sbUpdate("taches", t.id, payload).then(function() {
      setSaving(false);
      onSave(Object.assign({}, t, payload, { description: newMeta }));
      onClose();
    }).catch(function(e) { setSaving(false); alert(e.message); });
  }

  var pColor = { Urgente:"#A32D2D", Haute:"#BA7517", Moyenne:"#185FA5", Basse:"#888" }[form.priorite] || "#888";
  var today = new Date().toISOString().split("T")[0];
  var isLate = form.date_echeance && form.date_echeance < today;

  var statAffModal = getTacheStatutAffiche(Object.assign({}, t, {
    description: buildTacheMeta({ theme: form.theme, interlocuteur: form.interlocuteur, commentaires: form.commentaires, suivi: form.suivi, steps: steps })
  }));

  return (
    <Modal open={true} onClose={onClose} title={"✏️ Modifier la tâche"}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 20, background: statAffModal.bg, color: statAffModal.color }}>
          {statAffModal.label}
        </span>
        <span style={{ fontSize: 11, color: "#aaa" }}>
          {statAffModal.label === "À faire" ? "Ajoutez un commentaire ou cochez une étape pour passer en cours" : statAffModal.label === "En cours" ? "Marquez terminée quand c'est fait ✓" : ""}
        </span>
      </div>
      <Field label="Titre *">
        <input style={inp} value={form.titre} onChange={function(e) { set("titre", e.target.value); }} />
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Thème">
          <select style={sel} value={form.theme} onChange={function(e) { set("theme", e.target.value); }}>
            <option value="">— Sélectionner —</option>
            {THEMES_RCN.map(function(th) { return <option key={th} value={th}>{th}</option>; })}
          </select>
        </Field>
        <Field label="Interlocuteur">
          <input style={inp} value={form.interlocuteur} onChange={function(e) { set("interlocuteur", e.target.value); }} placeholder="Ex: SIAMP, Andros, Board…" />
        </Field>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Priorité">
          <select style={Object.assign({}, sel, { color: pColor, fontWeight: 600 })} value={form.priorite} onChange={function(e) { set("priorite", e.target.value); }}>
            <option value="Haute">P1 — Haute (2 semaines)</option>
            <option value="Moyenne">P2 — Moyenne (6 semaines)</option>
            <option value="Basse">P3 — Basse (T1 2027)</option>
            <option value="Urgente">🚨 Urgente</option>
          </select>
        </Field>
        <Field label={isLate ? "⚠️ Échéance (dépassée)" : "Échéance"}>
          <input type="date" style={Object.assign({}, inp, isLate ? { borderColor: "#E24B4A", color: "#E24B4A" } : {})} value={form.date_echeance} onChange={function(e) { set("date_echeance", e.target.value); }} />
        </Field>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Assigné par">
          <select style={sel} value={form.assigne_par} onChange={function(e) { set("assigne_par", e.target.value); }}>
            <option value="">—</option>
            {MEMBRES.map(function(m) { return <option key={m}>{m}</option>; })}
          </select>
        </Field>
        <Field label="Assigné à">
          <select style={sel} value={form.assigne_a} onChange={function(e) { set("assigne_a", e.target.value); }}>
            <option value="">—</option>
            {MEMBRES.map(function(m) { return <option key={m}>{m}</option>; })}
          </select>
        </Field>
      </div>
      <Field label="Partenaire lié">
        <div style={{ position: "relative" }}>
          <input style={inp} value={partSearch} placeholder="Tapez les premières lettres…" onChange={function(e) { setPartSearch(e.target.value); set("partenaire_id", ""); setShowDrop(true); }} onFocus={function() { setShowDrop(true); }} />
          {form.partenaire_id && <div style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa", fontSize: 16 }} onClick={function() { set("partenaire_id", ""); setPartSearch(""); }}>×</div>}
          {showDrop && partSearch.length >= 2 && (
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.1)", zIndex: 100, maxHeight: 180, overflowY: "auto" }}>
              {filteredParts.length === 0
                ? <div style={{ padding: "10px 14px", fontSize: 13, color: "#888" }}>Aucun résultat</div>
                : filteredParts.map(function(p) { return (
                    <div key={p.id} onClick={function() { set("partenaire_id", p.id); setPartSearch(p.nom); setShowDrop(false); }} style={{ padding: "9px 14px", cursor: "pointer", fontSize: 13, borderBottom: "1px solid #f0f0f0" }} onMouseEnter={function(e){e.currentTarget.style.background="#f8f8f8";}} onMouseLeave={function(e){e.currentTarget.style.background="";}}>
                      <span style={{ fontWeight: 500 }}>{p.nom}</span>
                      <span style={{ color: "#aaa", marginLeft: 8, fontSize: 11 }}>{p.type}</span>
                    </div>
                  ); })}
            </div>
          )}
        </div>
      </Field>
      <Field label="🗂 Projet lié">
        <select style={inp} value={form.projet_id || ""} onChange={function(e) { set("projet_id", e.target.value || null); }}>
          <option value="">— Aucun projet —</option>
          {projets.map(function(p) { return <option key={p.id} value={p.id}>{p.nom}{p.statut ? " (" + p.statut + ")" : ""}</option>; })}
        </select>
      </Field>
      <Field label={"☑️ Étapes / Checklist" + (steps.length ? " (" + steps.filter(function(s){return s.done;}).length + "/" + steps.length + ")" : "")}>
        <div style={{ border: "1px solid #e0e0e0", borderRadius: 8, overflow: "hidden", marginBottom: 4 }}>
          {steps.length === 0 && <div style={{ padding: "8px 12px", fontSize: 12, color: "#bbb", fontStyle: "italic" }}>Aucune étape. Ajoutez-en ci-dessous.</div>}
          {steps.map(function(s, i) {
            return React.createElement("div", { key: s.id, style: { display: "flex", alignItems: "center", gap: 8, padding: "7px 12px", borderBottom: i < steps.length - 1 ? "1px solid #f5f5f5" : "none", background: s.done ? "#F6FFF9" : "#fff" } },
              React.createElement("input", { type: "checkbox", checked: s.done, onChange: function() { setSteps(function(prev) { return prev.map(function(x, j) { return j === i ? Object.assign({}, x, { done: !x.done }) : x; }); }); }, style: { width: 16, height: 16, accentColor: "#1D9E75", cursor: "pointer", flexShrink: 0 } }),
              React.createElement("span", { style: { flex: 1, fontSize: 13, color: s.done ? "#aaa" : "#1a1a1a", textDecoration: s.done ? "line-through" : "none" } }, s.text),
              React.createElement("button", { onClick: function() { setSteps(function(prev) { return prev.filter(function(_, j) { return j !== i; }); }); }, title: "Supprimer", style: { background: "none", border: "none", cursor: "pointer", color: "#ddd", fontSize: 15, padding: "0 2px", lineHeight: 1 }, onMouseEnter: function(e) { e.currentTarget.style.color = "#A32D2D"; }, onMouseLeave: function(e) { e.currentTarget.style.color = "#ddd"; } }, "×")
            );
          })}
          <div style={{ display: "flex", gap: 6, padding: "7px 10px", borderTop: steps.length ? "1px solid #f0f0f0" : "none", background: "#fafafa" }}>
            <input value={newStep} onChange={function(e) { setNewStep(e.target.value); }} onKeyDown={function(e) { if (e.key === "Enter" && newStep.trim()) { setSteps(function(prev) { return prev.concat([{ id: Date.now().toString(), text: newStep.trim(), done: false }]); }); setNewStep(""); e.preventDefault(); } }} placeholder="Nouvelle étape… (Entrée pour ajouter)" style={Object.assign({}, inp, { flex: 1, margin: 0, fontSize: 12, padding: "5px 10px" })} />
            <button onClick={function() { if (!newStep.trim()) return; setSteps(function(prev) { return prev.concat([{ id: Date.now().toString(), text: newStep.trim(), done: false }]); }); setNewStep(""); }} style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid #C8102E", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>+</button>
          </div>
        </div>
        {steps.length > 0 && React.createElement(StepsBar, { prog: { done: steps.filter(function(s){return s.done;}).length, total: steps.length } })}
      </Field>
      <Field label="💬 Commentaire (visible dans le report)">
        <textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 60, fontFamily: "inherit", borderColor: form.commentaires ? "#C8102E44" : undefined })} value={form.commentaires} onChange={function(e) { set("commentaires", e.target.value); }} placeholder="Avancement, contexte, point clé à partager dans le rapport hebdomadaire…" />
      </Field>
      <Field label="📝 Suivi / Notes internes">
        <textarea style={Object.assign({}, inp, { resize: "vertical", minHeight: 60, fontFamily: "inherit" })} value={form.suivi} onChange={function(e) { set("suivi", e.target.value); }} placeholder="Résultat de la dernière action, prochaine étape, blocage…" />
      </Field>
      <div style={{ display: "flex", gap: 10, justifyContent: "space-between", marginTop: 12 }}>
        <button onClick={function() { if (window.confirm("Marquer cette tâche comme terminée ?")) { onToggle(t); onClose(); } }} style={{ padding: "8px 14px", borderRadius: 8, border: "2px solid #1D9E75", background: "#fff", color: "#1D9E75", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>✅ Marquer terminée</button>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onClose} style={btnS}>Annuler</button>
          <button onClick={handleSave} disabled={saving || !form.titre} style={Object.assign({}, btnP, { opacity: (saving || !form.titre) ? 0.5 : 1 })}>{saving ? "Enregistrement…" : "Enregistrer"}</button>
        </div>
      </div>
    </Modal>
  );
}

function TaskCard(props) {
  var t = props.t;
  var cfg = props.cfg;
  var isLate = props.isLate;
  var part = props.part;
  var onToggle = props.onToggle;
  var onToggleAction = props.onToggleAction || function() {};
  var onToggleEvtTask = props.onToggleEvtTask || function() {};
  var onOpenFiche = props.onOpenFiche || function() {};
  var setEditTache = props.setEditTache || function() {};
  var setNewPartFromEmail = props.setNewPartFromEmail || function() {};
  var setNewPartForm = props.setNewPartForm || function() {};
  var partenaires = props.partenaires || [];
  var onOpenEmailDetail = props.onOpenEmailDetail || null;

  function handleCardClick() {
    if (t._isEmail) {
      // Ouvrir le modal de détail email en priorité
      if (onOpenEmailDetail) { onOpenEmailDetail(t); return; }
      // Fallback ancien comportement
      if (t.partenaire_id && partenaires.find(function(p) { return p.id === t.partenaire_id; })) {
        onOpenFiche(t.partenaire_id); return;
      }
      var fromRaw = t._interlocuteur || "";
      var emailMatch = fromRaw.match(/<([^>]+)>/);
      var fromEmail = emailMatch ? emailMatch[1].toLowerCase() : fromRaw.toLowerCase().trim();
      var fromName = emailMatch ? fromRaw.split("<")[0].trim() : fromRaw;
      var matchedPart = partenaires.find(function(p) { return p.contact_email && p.contact_email.toLowerCase() === fromEmail; });
      if (matchedPart) { onOpenFiche(matchedPart.id); }
      else { setNewPartFromEmail(t); setNewPartForm({ nom: fromName || fromEmail, type: "Sponsor", contact_nom: fromName || "", contact_email: fromEmail || "", contact_tel: "", statut: "Actif", notes: "Contact créé depuis email : " + (t.titre || "") }); }
      return;
    }
    if (t._isAction || t._isEvtTask) return;
    setEditTache(t);
  }

  function handleToggleClick(e) {
    e.stopPropagation();
    e.preventDefault();
    console.log("[toggle click]", t.id, t.statut, t._isAction, t._isEvtTask, t._isEmail);
    if (t._isAction) { onToggleAction({id: t._originalId}); return; }
    if (t._isEvtTask) { onToggleEvtTask({id: t._originalId}); return; }
    if (t._isEmail) { if (props.onToggleEmail) props.onToggleEmail(t._originalId); return; }
    if (onToggle) { onToggle(t); } else { console.error("[toggle] onToggle undefined!"); }
  }

  var isClickable = !t._isAction && !t._isEvtTask; // emails aussi cliquables (détail modal)

  return (
    <div onClick={handleCardClick} style={{ background: "#fff", border: "1px solid " + (isLate ? "#E24B4A44" : "#e8e8e8"), borderLeft: "3px solid " + cfg.color, borderRadius: 8, padding: "10px 12px", display: "flex", gap: 10, alignItems: "flex-start", cursor: isClickable ? "pointer" : "default", transition: "box-shadow .15s" }}
      onMouseEnter={isClickable ? function(e) { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)"; } : undefined}
      onMouseLeave={isClickable ? function(e) { e.currentTarget.style.boxShadow = "none"; } : undefined}>
      <button type="button" onClick={handleToggleClick} style={{ width: 22, height: 22, borderRadius: "50%", border: "2px solid " + cfg.color, background: "transparent", flexShrink: 0, cursor: "pointer", marginTop: 1, padding: 0, outline: "none", transition: "background 0.15s" }}
        onMouseEnter={function(e) { e.currentTarget.style.background = cfg.color + "33"; }}
        onMouseLeave={function(e) { e.currentTarget.style.background = "transparent"; }}
        title="Marquer comme terminée"
      ></button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a", lineHeight: 1.3, wordBreak: "break-word" }}>
          {t.titre}
          {isClickable && !t._isEmail && <span style={{ fontSize: 10, color: "#aaa", marginLeft: 6 }}>✏️</span>}
          {t._isEmail && <span style={{ fontSize: 10, color: "#6B21A8", marginLeft: 6 }}>👁 voir</span>}
        </div>
        {t._interlocuteur && <div style={{ fontSize: 11, color: "#666", marginTop: 2, fontStyle: "italic" }}>👤 {t._interlocuteur}</div>}
        {!t._interlocuteur && t.description && !t.description.startsWith("{") && <div style={{ fontSize: 11, color: "#888", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.description}</div>}
        {t._suivi && <div style={{ fontSize: 11, color: "#1D9E75", marginTop: 3, background: "#1D9E7511", borderRadius: 4, padding: "2px 6px", display: "inline-block" }}>📝 {t._suivi.length > 60 ? t._suivi.substring(0, 60) + "…" : t._suivi}</div>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 5 }}>
          {t._theme && (function() {
            var themeColors = {
              "Partenariats":             { bg: "#1D9E7515", color: "#1D9E75" },
              "Finance et conformité":    { bg: "#BA751715", color: "#BA7517" },
              "Gouvernance":              { bg: "#7B2D8B15", color: "#7B2D8B" },
              "Programmes":              { bg: "#C8102E15", color: "#C8102E" },
              "Coachs":                   { bg: "#185FA515", color: "#185FA5" },
              "Communication":            { bg: "#0EA5E915", color: "#0369A1" },
              "Impact social":            { bg: "#16A34A15", color: "#16A34A" },
              "Administration":            { bg: "#F59E0B15", color: "#B45309" },
              "Protection et assurances": { bg: "#71717A15", color: "#52525B" },
              "Autre":                    { bg: "#e0e0e020", color: "#888" },
            };
            var tc = themeColors[t._theme] || { bg: "#185FA511", color: "#185FA5" };
            return <span style={{ fontSize: 10, background: tc.bg, color: tc.color, borderRadius: 10, padding: "1px 7px", fontWeight: 600 }}>{t._theme}</span>;
          })()}
          {t._priorite_code && <span style={{ fontSize: 10, background: cfg.bg, color: cfg.color, borderRadius: 10, padding: "1px 7px", fontWeight: 700, border: "1px solid " + cfg.color + "44" }}>{t._priorite_code}</span>}
          {t.date_echeance && <span style={{ fontSize: 11, color: isLate ? "#E24B4A" : "#888" }}>📅 {t.date_echeance}{isLate ? " ⚠️" : ""}</span>}
          {t.assigne_a && <span style={{ fontSize: 11, color: "#C8102E", fontWeight: 500 }}>→ {t.assigne_a}</span>}
          {(part || t._partNom || t.partenaire_nom_temp) && <span onClick={function(e) { e.stopPropagation(); if (part) onOpenFiche(part.id); }} style={{ fontSize: 11, color: "#1D9E75", fontWeight: 600, cursor: part ? "pointer" : "default" }}>🏢 {part ? part.nom : (t._partNom || t.partenaire_nom_temp)}</span>}
          {t._isAction && <span style={{ fontSize: 10, background: "#BA751722", color: "#BA7517", borderRadius: 10, padding: "1px 6px", fontWeight: 600 }}>Action partenaire</span>}
          {t._isEvtTask && <span style={{ fontSize: 10, background: "#9B1C1C22", color: "#9B1C1C", borderRadius: 10, padding: "1px 6px", fontWeight: 600 }}>📅 {t._evtNom}</span>}
          {t._isEmail && !t._enSuivi && <span style={{ fontSize: 10, background: "#6B21A822", color: "#6B21A8", borderRadius: 10, padding: "1px 6px", fontWeight: 600 }}>📧 Email non lu</span>}
          {t._isEmail && t._enSuivi && <span style={{ fontSize: 10, background: "#FEF3C7", color: "#92400E", borderRadius: 10, padding: "1px 6px", fontWeight: 600 }}>📌 En suivi</span>}
          {t._isEmail && t._note && <span style={{ fontSize: 10, background: "#E0F2FE", color: "#0369A1", borderRadius: 10, padding: "1px 6px", fontWeight: 600, marginLeft: 4 }}>📝 Note</span>}
        </div>
      </div>
    </div>
  );
}

// ── EMAIL DETAIL MODAL ────────────────────────────────────────
function EmailDetailModal(props) {
  var emailTask = props.emailTask; // objet _isEmail (titre, _originalId, _interlocuteur, partenaire_id, date_echeance…)
  var partenaires = props.partenaires || [];
  var onClose = props.onClose;
  var onToggleEmail = props.onToggleEmail || function() {};
  var onOpenFiche = props.onOpenFiche || function() {};
  var onCreateTacheSuivi = props.onCreateTacheSuivi || function() {};

  var emailS = useState(null); var email = emailS[0]; var setEmail = emailS[1];
  var loadingS = useState(true); var loading = loadingS[0]; var setLoading = loadingS[1];
  var replyOpenS = useState(false); var replyOpen = replyOpenS[0]; var setReplyOpen = replyOpenS[1];
  var replyTextS = useState(""); var replyText = replyTextS[0]; var setReplyText = replyTextS[1];
  var sendingS = useState(false); var sending = sendingS[0]; var setSending = sendingS[1];
  var suiviOpenS = useState(false); var suiviOpen = suiviOpenS[0]; var setSuiviOpen = suiviOpenS[1];
  var suiviTitreS = useState(""); var suiviTitre = suiviTitreS[0]; var setSuiviTitre = suiviTitreS[1];
  var suiviDateS = useState(""); var suiviDate = suiviDateS[0]; var setSuiviDate = suiviDateS[1];
  // Note + suivi
  var noteTextS = useState(""); var noteText = noteTextS[0]; var setNoteText = noteTextS[1];
  var noteOpenS = useState(false); var noteOpen = noteOpenS[0]; var setNoteOpen = noteOpenS[1];
  var noteSavingS = useState(false); var noteSaving = noteSavingS[0]; var setNoteSaving = noteSavingS[1];
  var enSuiviS = useState(false); var enSuivi = enSuiviS[0]; var setEnSuivi = enSuiviS[1];

  useEffect(function() {
    if (!emailTask || !emailTask._originalId) return;
    setLoading(true);
    sbFetch("emails", { select: "*", filter: "id=eq." + emailTask._originalId })
      .then(function(rows) {
        var e = rows && rows[0] ? rows[0] : null;
        setEmail(e);
        if (e) {
          setNoteText(e.note || "");
          setEnSuivi(!!e.en_suivi);
        }
        setLoading(false);
      })
      .catch(function() { setLoading(false); });
  }, [emailTask && emailTask._originalId]);

  function handleSaveNote() {
    if (!email) return;
    setNoteSaving(true);
    var wasAlreadySuivi = !!email.en_suivi;
    sbUpdate("emails", email.id, { note: noteText, en_suivi: enSuivi })
      .then(function() {
        setNoteSaving(false);
        setNoteOpen(false);
        // Créer une tâche automatiquement si en_suivi vient d'être activé
        if (enSuivi && !wasAlreadySuivi) {
          var sujet = email.sujet || "Email sans sujet";
          var interlocuteur = email.de || "";
          var meta = JSON.stringify({ theme: "Partenariats", interlocuteur: interlocuteur, priorite_code: "P2", commentaires: noteText || null, suivi: "Suivi suite à email : " + sujet });
          sbInsert("taches", {
            titre: "📌 Suivi : " + sujet.slice(0, 80),
            description: meta,
            statut: "En cours",
            priorite: "Moyenne",
            assigne_a: "Gavin",
            assigne_par: "Gavin",
            partenaire_id: email.partenaire_id || null
          }).then(function(rows) {
            if (rows && rows[0]) onCreateTacheSuivi(rows[0]);
          }).catch(function() {});
        }
      })
      .catch(function(err) { setNoteSaving(false); alert("Erreur : " + err.message); });
  }

  if (!emailTask) return null;

  var part = email && email.partenaire_id ? partenaires.find(function(p) { return p.id === email.partenaire_id; }) : null;
  if (!part && emailTask.partenaire_id) part = partenaires.find(function(p) { return p.id === emailTask.partenaire_id; });

  function formatDateLong(str) {
    if (!str) return "—";
    return new Date(str).toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function handleMarkRead() {
    // Si en_suivi activé, on sauvegarde d'abord le flag avant de fermer
    if (enSuivi && email) {
      sbUpdate("emails", email.id, { note: noteText, en_suivi: true }).catch(function() {});
    }
    onToggleEmail(emailTask._originalId);
    onClose();
  }

  function handleSendReply() {
    if (!replyText.trim()) return;
    setSending(true);
    var to = email ? (email.de || "") : (emailTask._interlocuteur || "");
    var emailMatch = to.match(/<([^>]+)>/);
    var toAddress = emailMatch ? emailMatch[1] : to.trim();
    var subject = "Re: " + (email ? (email.sujet || "") : emailTask.titre.replace(/^📧 /, ""));
    fetch("/api/gmail-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: toAddress, subject: subject, body: replyText })
    }).then(function(r) { return r.json(); }).then(function() {
      setSending(false);
      setReplyOpen(false);
      setReplyText("");
      alert("✅ Réponse envoyée !");
    }).catch(function(err) {
      setSending(false);
      alert("Erreur envoi : " + (err.message || err));
    });
  }

  function handleCreateSuivi() {
    if (!suiviTitre.trim()) return;
    var emailDe = email ? (email.de || "") : (emailTask._interlocuteur || "");
    var payload = {
      titre: suiviTitre,
      description: JSON.stringify({ interlocuteur: emailDe, priorite_code: "P2", suivi: "Suivi suite à email : " + (email ? (email.sujet || "") : emailTask.titre.replace(/^📧 /, "")) }),
      statut: "En cours",
      priorite: "Haute",
      assigne_a: "Gavin",
      assigne_par: "Gavin",
      date_echeance: suiviDate || null,
      partenaire_id: (part ? part.id : null) || null,
    };
    sbInsert("taches", payload).then(function(rows) {
      var newT = rows && rows[0];
      if (newT) onCreateTacheSuivi(newT);
      setSuiviOpen(false);
      setSuiviTitre("");
      setSuiviDate("");
    }).catch(function(err) { alert("Erreur : " + err.message); });
  }

  var corpsHTML = email ? (email.corps_html || null) : null;
  var corpsText = email ? (email.corps || "(corps vide)") : null;

  // Analyse des destinataires
  var destinatairesRaw = email ? (email.a || "") : "";
  var destList = destinatairesRaw.split(/,|;/).map(function(s) { return s.trim(); }).filter(Boolean);
  var destAnalyses = destList.map(function(dest) {
    var m = dest.match(/<([^>]+)>/);
    var destEmail = m ? m[1].toLowerCase() : dest.toLowerCase().trim();
    var destName = m ? dest.split("<")[0].trim() : dest;
    var matchedPart = partenaires.find(function(p) {
      return (p.contact_email && p.contact_email.toLowerCase() === destEmail) ||
             (p.email && p.email.toLowerCase() === destEmail);
    });
    return { raw: dest, email: destEmail, name: destName, part: matchedPart || null };
  });
  var destsInconnus = destAnalyses.filter(function(d) { return !d.part && d.email && !d.email.includes("cung") && !d.email.includes("rcn") && !d.email.includes("rugby"); });

  // State création contact depuis destinataire
  var newDestContactS = useState(null); var newDestContact = newDestContactS[0]; var setNewDestContact = newDestContactS[1];
  var newDestFormS = useState({}); var newDestForm = newDestFormS[0]; var setNewDestForm = newDestFormS[1];
  var newDestSavingS = useState(false); var newDestSaving = newDestSavingS[0]; var setNewDestSaving = newDestSavingS[1];
  var onPartenaireCreated = props.onPartenaireCreated || function() {};

  function handleCreateDestContact() {
    if (!newDestForm.nom) return;
    setNewDestSaving(true);
    sbInsert("partenaires", {
      nom: newDestForm.nom,
      type: newDestForm.type || "Sponsor",
      contact_nom: newDestForm.contact_nom || "",
      contact_email: newDestForm.contact_email || "",
      contact_tel: newDestForm.contact_tel || "",
      statut: "Prospect",
      notes: "Créé depuis email : " + (email ? (email.sujet || "") : ""),
    }).then(function(rows) {
      setNewDestSaving(false);
      var newP = rows && rows[0];
      if (newP) { onPartenaireCreated(newP); }
      setNewDestContact(null);
      alert("✅ Contact créé !");
    }).catch(function(err) { setNewDestSaving(false); alert("Erreur : " + err.message); });
  }

  var inp = { width: "100%", padding: "8px 10px", border: "1px solid #ddd", borderRadius: 7, fontSize: 13, boxSizing: "border-box", outline: "none" };
  var sel = Object.assign({}, inp, { background: "#fff" });

  return React.createElement(Modal, { open: true, onClose: onClose, title: "📧 Détail email" },
    loading
      ? React.createElement("div", { style: { textAlign: "center", padding: 40, color: "#888" } }, "Chargement…")
      : React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 16 } },
          // ── Infos header
          React.createElement("div", { style: { background: "#f8f8f8", borderRadius: 10, padding: "14px 16px" } },
            React.createElement("div", { style: { fontSize: 16, fontWeight: 700, color: "#1a1a1a", marginBottom: 10, lineHeight: 1.4 } },
              email ? (email.sujet || "(sans objet)") : emailTask.titre.replace(/^📧 /, "")
            ),
            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "auto 1fr", gap: "5px 14px", fontSize: 13 } },
              React.createElement("span", { style: { color: "#888", fontWeight: 600 } }, "De :"),
              React.createElement("span", { style: { color: "#1a1a1a" } }, (email ? email.de : emailTask._interlocuteur) || "—"),
              // Destinataires
              destList.length > 0 && React.createElement(React.Fragment, null,
                React.createElement("span", { style: { color: "#888", fontWeight: 600, alignSelf: "start", paddingTop: 2 } }, "À :"),
                React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 4 } },
                  destAnalyses.map(function(d, i) {
                    return React.createElement("div", { key: i, style: { display: "flex", alignItems: "center", gap: 6 } },
                      d.part
                        ? React.createElement("button", {
                            onClick: function() { onOpenFiche(d.part.id); onClose(); },
                            style: { background: "none", border: "none", color: "#C8102E", cursor: "pointer", fontWeight: 600, fontSize: 13, padding: 0, textDecoration: "underline" }
                          }, "🏢 " + d.part.nom + " <" + d.email + ">")
                        : React.createElement(React.Fragment, null,
                            React.createElement("span", { style: { color: "#1a1a1a" } }, d.raw || d.email),
                            !d.email.includes("cung") && !d.email.includes("rcn") && !d.email.includes("rugby") &&
                              React.createElement("button", {
                                onClick: function() {
                                  setNewDestContact(d);
                                  setNewDestForm({ nom: d.name || d.email, type: "Sponsor", contact_nom: d.name || "", contact_email: d.email, contact_tel: "" });
                                  setReplyOpen(false); setSuiviOpen(false);
                                },
                                style: { background: "#FEF3C7", border: "1px solid #F59E0B44", color: "#92400E", borderRadius: 6, padding: "1px 8px", fontSize: 11, cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }
                              }, "+ Créer contact")
                          )
                    );
                  })
                )
              ),
              React.createElement("span", { style: { color: "#888", fontWeight: 600 } }, "Date :"),
              React.createElement("span", { style: { color: "#1a1a1a" } }, formatDateLong(email ? email.date_reception : emailTask.date_echeance)),
              part && React.createElement(React.Fragment, null,
                React.createElement("span", { style: { color: "#888", fontWeight: 600 } }, "Partenaire :"),
                React.createElement("span", null,
                  React.createElement("button", {
                    onClick: function() { onOpenFiche(part.id); onClose(); },
                    style: { background: "none", border: "none", color: "#C8102E", cursor: "pointer", fontWeight: 600, fontSize: 13, padding: 0, textDecoration: "underline" }
                  }, "🏢 " + part.nom)
                )
              )
            )
          ),
          // ── Création contact destinataire inconnu
          newDestContact && React.createElement("div", { style: { background: "#FFFBEB", border: "1px solid #F59E0B55", borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", gap: 10 } },
            React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: "#92400E" } }, "👤 Créer un contact pour " + newDestContact.email),
            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
              React.createElement("div", null,
                React.createElement("label", { style: { fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 } }, "Nom / Organisation *"),
                React.createElement("input", { value: newDestForm.nom || "", onChange: function(e) { setNewDestForm(Object.assign({}, newDestForm, { nom: e.target.value })); }, style: inp })
              ),
              React.createElement("div", null,
                React.createElement("label", { style: { fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 } }, "Type"),
                React.createElement("select", { value: newDestForm.type || "Sponsor", onChange: function(e) { setNewDestForm(Object.assign({}, newDestForm, { type: e.target.value })); }, style: sel },
                  ["Sponsor","ONG","Ecole","Shelter"].map(function(t) { return React.createElement("option", { key: t, value: t }, t); })
                )
              ),
              React.createElement("div", null,
                React.createElement("label", { style: { fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 } }, "Nom du contact"),
                React.createElement("input", { value: newDestForm.contact_nom || "", onChange: function(e) { setNewDestForm(Object.assign({}, newDestForm, { contact_nom: e.target.value })); }, style: inp })
              ),
              React.createElement("div", null,
                React.createElement("label", { style: { fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 } }, "Téléphone"),
                React.createElement("input", { value: newDestForm.contact_tel || "", onChange: function(e) { setNewDestForm(Object.assign({}, newDestForm, { contact_tel: e.target.value })); }, style: inp, placeholder: "+84…" })
              )
            ),
            React.createElement("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end" } },
              React.createElement("button", { onClick: function() { setNewDestContact(null); }, style: { padding: "7px 14px", background: "#f0f0f0", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13 } }, "Annuler"),
              React.createElement("button", {
                onClick: handleCreateDestContact,
                disabled: newDestSaving || !newDestForm.nom,
                style: { padding: "7px 16px", background: "#F59E0B", color: "#fff", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: 600, opacity: (newDestSaving || !newDestForm.nom) ? 0.6 : 1 }
              }, newDestSaving ? "Création…" : "✅ Créer la fiche")
            )
          ),
          // ── Corps
          React.createElement("div", { style: { background: "#fff", border: "1px solid #e8e8e8", borderRadius: 10, padding: 16, maxHeight: 320, overflowY: "auto" } },
            React.createElement("div", { style: { fontSize: 12, color: "#888", marginBottom: 8, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 } }, "Contenu"),
            corpsHTML
              ? React.createElement("div", { dangerouslySetInnerHTML: { __html: corpsHTML }, style: { fontSize: 13, lineHeight: 1.7, color: "#333" } })
              : React.createElement("div", { style: { fontSize: 13, lineHeight: 1.7, whiteSpace: "pre-wrap", color: "#333", fontFamily: "inherit" } }, corpsText)
          ),
          // ── Zone réponse
          replyOpen && React.createElement("div", { style: { background: "#f8f8f8", borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 8 } },
            React.createElement("div", { style: { fontSize: 12, color: "#555", fontWeight: 600 } },
              "Répondre à : ", React.createElement("span", { style: { fontWeight: 400, color: "#1a1a1a" } },
                (function() { var to = email ? (email.de || "") : (emailTask._interlocuteur || ""); var m = to.match(/<([^>]+)>/); return m ? m[1] : to; })()
              )
            ),
            React.createElement("textarea", {
              value: replyText,
              onChange: function(e) { setReplyText(e.target.value); },
              rows: 5,
              style: Object.assign({}, inp, { resize: "vertical", fontFamily: "inherit" }),
              placeholder: "Votre réponse…"
            }),
            React.createElement("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end" } },
              React.createElement("button", { onClick: function() { setReplyOpen(false); setReplyText(""); }, style: { padding: "7px 14px", background: "#f0f0f0", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13 } }, "Annuler"),
              React.createElement("button", { onClick: handleSendReply, disabled: sending || !replyText.trim(), style: { padding: "7px 16px", background: "#C8102E", color: "#fff", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: 600, opacity: (sending || !replyText.trim()) ? 0.6 : 1 } },
                sending ? "Envoi…" : "✈️ Envoyer"
              )
            )
          ),
          // ── Zone tâche de suivi
          suiviOpen && React.createElement("div", { style: { background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 8 } },
            React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: "#1D9E75" } }, "📋 Créer une tâche de suivi"),
            React.createElement("input", { value: suiviTitre, onChange: function(e) { setSuiviTitre(e.target.value); }, placeholder: "Titre de la tâche…", style: inp }),
            React.createElement("input", { type: "date", value: suiviDate, onChange: function(e) { setSuiviDate(e.target.value); }, style: inp }),
            React.createElement("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end" } },
              React.createElement("button", { onClick: function() { setSuiviOpen(false); }, style: { padding: "7px 14px", background: "#f0f0f0", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13 } }, "Annuler"),
              React.createElement("button", { onClick: handleCreateSuivi, disabled: !suiviTitre.trim(), style: { padding: "7px 16px", background: "#1D9E75", color: "#fff", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: 600, opacity: !suiviTitre.trim() ? 0.6 : 1 } }, "✅ Créer")
            )
          ),
          // ── Zone note
          noteOpen && React.createElement("div", { style: { background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 8 } },
            React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: "#0369A1" } }, "📝 Note interne"),
            React.createElement("textarea", {
              value: noteText,
              onChange: function(e) { setNoteText(e.target.value); },
              rows: 3,
              style: Object.assign({}, inp, { resize: "vertical", fontFamily: "inherit" }),
              placeholder: "Ajouter une note sur cet email…"
            }),
            // Toggle "garder visible"
            React.createElement("label", { style: { display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: "#1a1a1a", userSelect: "none" } },
              React.createElement("input", {
                type: "checkbox",
                checked: enSuivi,
                onChange: function(e) { setEnSuivi(e.target.checked); },
                style: { width: 16, height: 16, accentColor: "#C8102E", cursor: "pointer" }
              }),
              React.createElement("span", null,
                React.createElement("strong", null, "Garder en tâche"),
                React.createElement("span", { style: { color: "#888", marginLeft: 6 } }, "— restera visible même après \"Marquer traité\"")
              )
            ),
            React.createElement("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end" } },
              React.createElement("button", { onClick: function() { setNoteOpen(false); }, style: { padding: "7px 14px", background: "#f0f0f0", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13 } }, "Annuler"),
              React.createElement("button", {
                onClick: handleSaveNote,
                disabled: noteSaving,
                style: { padding: "7px 16px", background: "#0369A1", color: "#fff", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: 600, opacity: noteSaving ? 0.6 : 1 }
              }, noteSaving ? "Sauvegarde…" : "💾 Sauvegarder")
            )
          ),
          // ── Affichage note existante (si fermée)
          !noteOpen && noteText && React.createElement("div", { style: { background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: 8, padding: "10px 14px", cursor: "pointer" }, onClick: function() { setNoteOpen(true); } },
            React.createElement("div", { style: { fontSize: 11, color: "#0369A1", fontWeight: 700, marginBottom: 4 } }, "📝 Note"),
            React.createElement("div", { style: { fontSize: 13, color: "#1a1a1a", whiteSpace: "pre-wrap", lineHeight: 1.5 } }, noteText),
            React.createElement("div", { style: { fontSize: 11, color: "#0369A1", marginTop: 6 } }, "✏️ Cliquer pour modifier")
          ),
          // ── Boutons d'actions
          React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, paddingTop: 4 } },
            React.createElement("button", {
              onClick: function() { setReplyOpen(!replyOpen); setSuiviOpen(false); setNoteOpen(false); },
              style: { padding: "8px 16px", background: replyOpen ? "#1a1a1a" : "#f0f0f0", color: replyOpen ? "#fff" : "#1a1a1a", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }
            }, "✈️ Répondre"),
            React.createElement("button", {
              onClick: function() { setSuiviOpen(!suiviOpen); setReplyOpen(false); setNoteOpen(false); },
              style: { padding: "8px 16px", background: suiviOpen ? "#1D9E75" : "#f0fff4", color: suiviOpen ? "#fff" : "#1D9E75", border: "1px solid #1D9E7540", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }
            }, "📋 Tâche de suivi"),
            React.createElement("button", {
              onClick: function() { setNoteOpen(!noteOpen); setReplyOpen(false); setSuiviOpen(false); },
              style: { padding: "8px 16px", background: noteOpen ? "#0369A1" : (noteText ? "#E0F2FE" : "#f0f0f0"), color: noteOpen ? "#fff" : (noteText ? "#0369A1" : "#555"), border: noteText ? "1px solid #BAE6FD" : "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }
            }, noteText ? "📝 Note ✓" : "📝 Note"),
            part && React.createElement("button", {
              onClick: function() { onOpenFiche(part.id); onClose(); },
              style: { padding: "8px 16px", background: "#fef2f2", color: "#C8102E", border: "1px solid #C8102E40", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }
            }, "🏢 Voir fiche " + part.nom),
            React.createElement("button", {
              onClick: handleMarkRead,
              style: { padding: "8px 16px", background: enSuivi ? "#FEF3C7" : "#f0f0f0", color: enSuivi ? "#92400E" : "#555", border: enSuivi ? "1px solid #F59E0B44" : "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, marginLeft: "auto" }
            }, enSuivi ? "📌 Garder & fermer" : "✅ Marquer traité")
          )
        )
  );
}

function TachesWidget(props) {
  var taches = props.taches || [];
  var partenaires = props.partenaires || [];
  var projets = props.projets || [];
  var actions = props.actions || [];
  var tachesEvt = props.tachesEvt || [];
  var evenements = props.evenements || [];
  var emails = props.emails || [];
  var onAdd = props.onAdd;
  var onToggle = props.onToggle;
  var onToggleAction = props.onToggleAction || function() {};
  var onToggleEvtTask = props.onToggleEvtTask || function() {};
  var setTab = props.setTab || function() {};
  var onOpenFiche = props.onOpenFiche || function() {};
  var onOpenEvt = props.onOpenEvt || function() {};
  var onUpdateTache = props.onUpdateTache || function() {};
  var onPartenaireCreated = props.onPartenaireCreated || function() {};
  var onToggleEmail = props.onToggleEmail || function() {};
  var onRefreshEmails = props.onRefreshEmails || null;
  var refreshingS = useState(false); var refreshing = refreshingS[0]; var setRefreshing = refreshingS[1];
  var filterThemeState = useState("Tous"); var filterTheme = filterThemeState[0]; var setFilterTheme = filterThemeState[1];
  var filterPrioState = useState("Tous"); var filterPrio = filterPrioState[0]; var setFilterPrio = filterPrioState[1];
  var editTacheS = useState(null); var editTache = editTacheS[0]; var setEditTache = editTacheS[1];
  // Modal création rapide partenaire depuis email
  var newPartEmailS = useState(null); var newPartFromEmail = newPartEmailS[0]; var setNewPartFromEmail = newPartEmailS[1];
  var newPartFormS = useState({}); var newPartForm = newPartFormS[0]; var setNewPartForm = newPartFormS[1];
  var newPartSavingS = useState(false); var newPartSaving = newPartSavingS[0]; var setNewPartSaving = newPartSavingS[1];
  // Modal détail email
  var emailDetailS = useState(null); var emailDetailTask = emailDetailS[0]; var setEmailDetailTask = emailDetailS[1];

  var PRIORITE_ACTION = { "Visite terrain": "Haute", "RDV": "Haute", "Appel": "Moyenne", "Email": "Moyenne", "Autre": "Basse" };

  var actionsTasks = actions.map(function(a) {
    var part = partenaires.find(function(p) { return p.id === a.partenaire_id; });
    return { id: "action_" + a.id, _isAction: true, _originalId: a.id, titre: a.type + " — " + (part ? part.nom : "Partenaire"), description: a.titre, priorite: PRIORITE_ACTION[a.type] || "Moyenne", date_echeance: a.date_prevue, partenaire_id: a.partenaire_id, _partNom: part ? part.nom : "", statut: "A faire" };
  });

  var evtTasks = tachesEvt.map(function(t) {
    var evt = evenements.find(function(e) { return e.id === t.evenement_id; });
    return { id: "evttask_" + t.id, _isEvtTask: true, _originalId: t.id, titre: t.titre, description: evt ? ("📅 " + evt.titre) : "", priorite: t.priorite || "Moyenne", date_echeance: t.date_echeance || (evt && evt.date_debut ? evt.date_debut.split("T")[0] : null), _evtNom: evt ? evt.titre : "", statut: t.statut };
  });

  // Emails non lus → tâches virtuelles (filtrés : pas de spam/factures/auto, pas avant le 15 nov 2026)
  var EMAIL_CUTOFF = "2026-11-15";
  var spamSendersWidget = ["mailer-daemon","noreply","no-reply","notifications@","support@greensm","payments-noreply","postmaster@","drive-shares-dm-noreply","donotreply","do-not-reply","auto-confirm","auto-reply"];
  var factureSendersWidget = ["einvoice","kiemtrahoadon","meinvoice","easyinvoice","crafthouse","mmvietnam","payments-noreply","giavinhdanang"];
  var factureKeywordsWidget = ["hóa đơn","hoa don","invoice","m-invoice","tb: xuất hóa đơn","xuất hóa đơn"];
  function isEmailTask(e) {
    // Si en_suivi activé, toujours visible même si lu
    if (e.lu && !e.en_suivi) return false;
    if (e.lu && e.en_suivi) return true; // court-circuiter les autres filtres aussi
    // Filtrer les emails antérieurs au 15 novembre 2026
    var dateStr = e.date_reception ? e.date_reception.split("T")[0] : null;
    if (!dateStr || dateStr < EMAIL_CUTOFF) return false;
    // Filtrer spam / auto
    var sender = (e.de || "").toLowerCase();
    for (var i = 0; i < spamSendersWidget.length; i++) { if (sender.includes(spamSendersWidget[i])) return false; }
    // Filtrer factures
    for (var j = 0; j < factureSendersWidget.length; j++) { if (sender.includes(factureSendersWidget[j])) return false; }
    var subj = (e.sujet || "").toLowerCase();
    for (var k = 0; k < factureKeywordsWidget.length; k++) { if (subj.includes(factureKeywordsWidget[k])) return false; }
    return true;
  }
  var emailTasks = emails.filter(isEmailTask).map(function(e) {
    var part = e.partenaire_id ? partenaires.find(function(p) { return p.id === e.partenaire_id; }) : null;
    var dateEmail = e.date_reception ? e.date_reception.split("T")[0] : null;
    return {
      id: "email_" + e.id, _isEmail: true, _originalId: e.id,
      titre: "📧 " + (e.sujet || "(sans objet)"),
      description: "De : " + (e.de || "?"),
      priorite: e.importance === "haute" ? "Haute" : "Moyenne",
      date_echeance: dateEmail,
      partenaire_id: e.partenaire_id || null,
      _partNom: part ? part.nom : null,
      _enSuivi: !!e.en_suivi,
      _note: e.note || null,
      statut: "A faire",
      _theme: "Communication",
      _interlocuteur: e.de || null,
      _priorite_code: e.importance === "haute" ? "P1" : "P2",
      _commentaires: null,
    };
  });

  var allItems = taches.filter(function(t) { return t.statut !== "Termine" && t.statut !== "Confirme"; })
    .concat(actionsTasks)
    .concat(evtTasks.filter(function(t) { return t.statut !== "Termine" && t.statut !== "Confirme"; }))
    .concat(emailTasks);

  // Enrich taches with parsed JSON meta + auto-détection du thème
  allItems = allItems.map(function(t) {
    if (t._isEmail) return t; // thème "Communication" déjà fixé
    if (t._isAction) {
      // Thème des actions selon leur type
      var actionThemeMap = { "Email": "Communication", "Appel": "Communication", "RDV": "Partenariats", "Visite terrain": "Partenariats", "Autre": "Autre" };
      var detectedTheme = actionThemeMap[t._actionType] || autoDetectTheme(t.titre, t.description) || "Partenariats";
      return Object.assign({}, t, { _theme: t._theme || detectedTheme });
    }
    if (t._isEvtTask) {
      var evtTheme = autoDetectTheme(t.titre, t.description) || "Programmes";
      return Object.assign({}, t, { _theme: t._theme || evtTheme });
    }
    var meta = parseTacheDesc(t);
    var theme = meta.theme || autoDetectTheme(t.titre, t.description) || null;
    return Object.assign({}, t, { _theme: theme, _interlocuteur: meta.interlocuteur || null, _priorite_code: meta.priorite_code || null, _commentaires: meta.commentaires || null, _suivi: meta.suivi || null });
  });

  // Apply filters
  if (filterTheme !== "Tous") allItems = allItems.filter(function(t) { return t._theme === filterTheme; });
  if (filterPrio !== "Tous") allItems = allItems.filter(function(t) { return t.priorite === filterPrio; });

  var today = new Date().toISOString().split("T")[0];

  function sortItems(list) {
    return list.slice().sort(function(a, b) {
      // 1. Tâches en retard toujours en tête
      var isLateA = a.date_echeance && a.date_echeance < today;
      var isLateB = b.date_echeance && b.date_echeance < today;
      if (isLateA && !isLateB) return -1;
      if (!isLateA && isLateB) return 1;
      // 2. Trier par date décroissante (plus récentes en premier)
      //    Les tâches sans date passent après celles avec date
      var dA = a.date_echeance || "";
      var dB = b.date_echeance || "";
      if (dA && !dB) return -1;
      if (!dA && dB) return 1;
      if (dA !== dB) return dA > dB ? -1 : 1;
      // 3. À égalité de date : priorité
      var pOrder = { Urgente: 0, Haute: 1, Moyenne: 2, Basse: 3 };
      var pa = pOrder[a.priorite] !== undefined ? pOrder[a.priorite] : 4;
      var pb = pOrder[b.priorite] !== undefined ? pOrder[b.priorite] : 4;
      return pa - pb;
    });
  }

  var cols = [
    { label: "🔴 Urgente & Haute", color: "#A32D2D", bg: "#A32D2D11", border: "#A32D2D33", items: sortItems(allItems.filter(function(t) { return t.priorite === "Urgente" || t.priorite === "Haute"; })) },
    { label: "🔵 Moyenne",         color: "#185FA5", bg: "#185FA511", border: "#185FA533", items: sortItems(allItems.filter(function(t) { return t.priorite === "Moyenne"; })) },
    { label: "⚪ Basse",            color: "#888",    bg: "#88888811", border: "#88888833", items: sortItems(allItems.filter(function(t) { return t.priorite === "Basse" || !t.priorite; })) },
  ];

  // ── Groupement alternatif ─────────────────────────────────────
  var groupModeWS = useState("theme"); var groupModeW = groupModeWS[0]; var setGroupModeW = groupModeWS[1];
  var expandedWS = useState({}); var expandedW = expandedWS[0]; var setExpandedW = expandedWS[1];
  var vueWS = useState("tableau"); var vueW = vueWS[0]; var setVueW = vueWS[1];
  function toggleGroupW(key) { setExpandedW(function(prev) { var n = Object.assign({}, prev); n[key] = !n[key]; return n; }); }

  var THEME_COLORS_W = { "Partenariats": "#C8102E", "Programmes": "#1D9E75", "Communication": "#3B82F6", "Coachs": "#F59E0B", "Gouvernance": "#8B5CF6", "Administration": "#6B7280", "Impact social": "#10B981", "Finance et conformité": "#EF4444", "Protection et assurances": "#F97316", "Autre": "#9CA3AF" };
  var PRIO_COLORS_W = { "Urgente": "#A32D2D", "Haute": "#A32D2D", "Moyenne": "#185FA5", "Basse": "#888" };

  function buildGroupsW(mode) {
    var groups = {};
    sortItems(allItems).forEach(function(t) {
      var key;
      if (mode === "theme") { key = t._theme || "Autre"; }
      else if (mode === "partenaire") { var p = partenaires.find(function(x) { return x.id === t.partenaire_id; }); key = p ? p.nom : "⚠️ Sans partenaire"; }
      else if (mode === "projet") {
        var proj = t.projet_id ? projets.find(function(x) { return x.id === t.projet_id; }) : null;
        key = proj ? proj.nom : "📌 Sans projet";
      }
      else { // priorite
        if (t.date_echeance && t.date_echeance < today) key = "🔴 En retard";
        else if (t.priorite === "Urgente" || t.priorite === "Haute") key = "🟠 Haute priorité";
        else if (t.priorite === "Moyenne") key = "🔵 Priorité moyenne";
        else key = "⚪ Priorité basse";
      }
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    return groups;
  }

  var groupsW = buildGroupsW(groupModeW);
  var groupOrderW;
  if (groupModeW === "priorite") {
    groupOrderW = ["🔴 En retard", "🟠 Haute priorité", "🔵 Priorité moyenne", "⚪ Priorité basse"].filter(function(k) { return groupsW[k]; });
  } else if (groupModeW === "theme") {
    var THEMES_O = ["Partenariats","Programmes","Communication","Coachs","Gouvernance","Administration","Impact social","Finance et conformité","Protection et assurances","Autre"];
    groupOrderW = THEMES_O.filter(function(th) { return groupsW[th]; });
    Object.keys(groupsW).forEach(function(k) { if (groupOrderW.indexOf(k) === -1) groupOrderW.push(k); });
  } else if (groupModeW === "projet") {
    groupOrderW = Object.keys(groupsW).filter(function(k) { return k !== "📌 Sans projet"; }).sort();
    if (groupsW["📌 Sans projet"]) groupOrderW.push("📌 Sans projet");
  } else {
    groupOrderW = Object.keys(groupsW).filter(function(k) { return k !== "⚠️ Sans partenaire"; }).sort(function(a, b) { return groupsW[b].length - groupsW[a].length; });
    if (groupsW["⚠️ Sans partenaire"]) groupOrderW.push("⚠️ Sans partenaire");
  }

  function groupHeaderColor(key) {
    if (key.startsWith("🔴")) return "#A32D2D";
    if (key.startsWith("🟠")) return "#C8542E";
    if (key.startsWith("🔵")) return "#185FA5";
    if (key.startsWith("⚪")) return "#888";
    if (groupModeW === "theme") return THEME_COLORS_W[key] || "#888";
    return "#1a1a1a";
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#1a1a1a" }}>
          📋 Tâches à traiter
          {allItems.length > 0 && <span style={{ marginLeft: 8, background: "rgba(200,16,46,0.15)", color: "#C8102E", borderRadius: 20, padding: "2px 8px", fontSize: 12 }}>{allItems.length}</span>}
        </h3>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {onRefreshEmails && <button onClick={function() { setRefreshing(true); onRefreshEmails(function() { setRefreshing(false); }); }} disabled={refreshing} title="Synchroniser les emails Gmail" style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #e0e0e0", background: "#fff", cursor: "pointer", fontSize: 14, color: refreshing ? "#aaa" : "#555" }}>{refreshing ? "⟳" : "🔄"}</button>}
          <button onClick={onAdd} style={{ padding: "6px 14px", borderRadius: 8, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>+ Nouvelle tâche</button>
        </div>
      </div>

      {/* Filtres + toggle groupement */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
        <select value={filterTheme} onChange={function(e) { setFilterTheme(e.target.value); }} style={{ padding: "5px 10px", borderRadius: 20, border: "1px solid #e0e0e0", fontSize: 12, background: filterTheme !== "Tous" ? "#185FA511" : "#fff", color: filterTheme !== "Tous" ? "#185FA5" : "#555", fontWeight: filterTheme !== "Tous" ? 700 : 400, cursor: "pointer" }}>
          <option value="Tous">🏷 Tous les thèmes</option>
          {THEMES_RCN.map(function(t) { return <option key={t} value={t}>{t}</option>; })}
        </select>
        <select value={filterPrio} onChange={function(e) { setFilterPrio(e.target.value); }} style={{ padding: "5px 10px", borderRadius: 20, border: "1px solid #e0e0e0", fontSize: 12, background: filterPrio !== "Tous" ? "#A32D2D11" : "#fff", color: filterPrio !== "Tous" ? "#A32D2D" : "#555", fontWeight: filterPrio !== "Tous" ? 700 : 400, cursor: "pointer" }}>
          <option value="Tous">🎯 Toutes priorités</option>
          <option value="Haute">P1 — Haute</option>
          <option value="Moyenne">P2 — Moyenne</option>
          <option value="Basse">P3 — Basse</option>
        </select>
        {(filterTheme !== "Tous" || filterPrio !== "Tous") && <button onClick={function() { setFilterTheme("Tous"); setFilterPrio("Tous"); }} style={{ padding: "5px 10px", borderRadius: 20, border: "1px solid #e0e0e0", background: "#fff", fontSize: 12, color: "#888", cursor: "pointer" }}>✕ Reset</button>}

        {/* Toggle vue tableau / groupes */}
        <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
          <div style={{ display: "flex", background: "#f0f0f0", borderRadius: 8, padding: 3, gap: 2 }}>
            <button onClick={function() { setVueW("tableau"); }} style={{ padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: vueW === "tableau" ? 700 : 400, background: vueW === "tableau" ? "#fff" : "transparent", color: vueW === "tableau" ? "#C8102E" : "#666", boxShadow: vueW === "tableau" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>☰ Tableau</button>
            <button onClick={function() { setVueW("groupes"); }} style={{ padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: vueW === "groupes" ? 700 : 400, background: vueW === "groupes" ? "#fff" : "transparent", color: vueW === "groupes" ? "#C8102E" : "#666", boxShadow: vueW === "groupes" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>⊞ Groupes</button>
          </div>
          {vueW === "groupes" && (
            <div style={{ display: "flex", background: "#f0f0f0", borderRadius: 8, padding: 3, gap: 2 }}>
              {[{ k: "priorite", label: "Priorité" }, { k: "theme", label: "Thème" }, { k: "partenaire", label: "Partenaire" }, { k: "projet", label: "Projet" }].map(function(opt) {
                var active = groupModeW === opt.k;
                return <button key={opt.k} onClick={function() { setGroupModeW(opt.k); setExpandedW({}); }} style={{ padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: active ? 700 : 400, background: active ? "#fff" : "transparent", color: active ? "#1a1a1a" : "#666", boxShadow: active ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>{opt.label}</button>;
              })}
            </div>
          )}
        </div>
      </div>

      {allItems.length === 0 ? (
        <div style={{ textAlign: "center", padding: "20px", color: "#bbb", fontSize: 13, background: "#f4f4f4", borderRadius: 10 }}>Aucune tâche en cours 🎉</div>
      ) : vueW === "tableau" ? (
        <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 10, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f8f8f8", borderBottom: "2px solid #e0e0e0" }}>
                <th style={{ padding: "9px 12px", textAlign: "left", fontWeight: 700, color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, width: 24 }}></th>
                <th style={{ padding: "9px 12px", textAlign: "left", fontWeight: 700, color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>Tâche</th>
                <th style={{ padding: "9px 12px", textAlign: "left", fontWeight: 700, color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, width: 110 }}>Thème</th>
                <th style={{ padding: "9px 12px", textAlign: "left", fontWeight: 700, color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, width: 130 }}>Partenaire</th>
                <th style={{ padding: "9px 12px", textAlign: "left", fontWeight: 700, color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, width: 90 }}>Priorité</th>
                <th style={{ padding: "9px 12px", textAlign: "left", fontWeight: 700, color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, width: 95 }}>Échéance</th>
                <th style={{ padding: "9px 12px", textAlign: "left", fontWeight: 700, color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, width: 70 }}>Assigné</th>
                <th style={{ padding: "9px 12px", width: 36 }}></th>
              </tr>
            </thead>
            <tbody>
              {sortItems(allItems).map(function(t) {
                var isLate = t.date_echeance && t.date_echeance < today;
                var part = t.partenaire_id ? partenaires.find(function(p) { return p.id === t.partenaire_id; }) : null;
                var pCfg = PRIORITE_CONFIG[t.priorite] || PRIORITE_CONFIG.Moyenne;
                var thColor = THEME_COLORS_W[t._theme] || "#888";
                var rowBg = isLate ? "#FFF5F5" : "#fff";
                return (
                  <tr key={t.id} style={{ borderBottom: "1px solid #f0f0f0", background: rowBg, cursor: "pointer" }} onClick={function() { setEditTache(t); }} onMouseEnter={function(e){e.currentTarget.style.background=isLate?"#FEE2E2":"#fafafa";}} onMouseLeave={function(e){e.currentTarget.style.background=rowBg;}}>
                    <td style={{ padding: "8px 12px" }}>
                      <input type="checkbox" checked={t.statut === "Termine"} onChange={function(e) { e.stopPropagation(); onToggle(t); }} style={{ cursor: "pointer", accentColor: "#1D9E75" }} onClick={function(e) { e.stopPropagation(); }} />
                    </td>
                    <td style={{ padding: "8px 12px", fontWeight: 500, color: isLate ? "#A32D2D" : "#1a1a1a", maxWidth: 280 }}>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.titre}</div>
                      {t._commentaires && <div style={{ fontSize: 11, color: "#888", fontStyle: "italic", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>💬 {t._commentaires}</div>}
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      {t._theme && <span style={{ background: thColor + "18", color: thColor, fontSize: 11, fontWeight: 600, padding: "2px 7px", borderRadius: 8, whiteSpace: "nowrap" }}>{t._theme}</span>}
                    </td>
                    <td style={{ padding: "8px 12px", fontSize: 12, color: "#555", maxWidth: 130 }}>
                      {part ? <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>{part.nom}</span> : <span style={{ color: "#ccc" }}>—</span>}
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      <span style={{ background: pCfg.bg, color: pCfg.color, fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 8 }}>{t.priorite}</span>
                    </td>
                    <td style={{ padding: "8px 12px", fontSize: 12, color: isLate ? "#A32D2D" : "#555", fontWeight: isLate ? 700 : 400, whiteSpace: "nowrap" }}>
                      {t.date_echeance ? (isLate ? "⚠️ " : "") + new Date(t.date_echeance).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) : <span style={{ color: "#ccc" }}>—</span>}
                    </td>
                    <td style={{ padding: "8px 12px", fontSize: 12, color: "#888" }}>{t.assigne_a || <span style={{ color: "#ccc" }}>—</span>}</td>
                    <td style={{ padding: "8px 12px" }}>
                      <button onClick={function(e) { e.stopPropagation(); setEditTache(t); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#bbb", fontSize: 15, padding: 2 }} title="Modifier">✏️</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {groupOrderW.map(function(gKey) {
            var list = groupsW[gKey] || [];
            var isOpen = expandedW[gKey] !== false; // ouvert par défaut
            var lateCount = list.filter(function(t) { return t.date_echeance && t.date_echeance < today; }).length;
            var hColor = groupHeaderColor(gKey);
            return (
              <div key={gKey} style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 10, overflow: "hidden" }}>
                {/* Header cliquable */}
                <div onClick={function() { toggleGroupW(gKey); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 14px", cursor: "pointer", borderLeft: "4px solid " + hColor, background: isOpen ? "#fafafa" : "#fff", userSelect: "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: hColor }}>{gKey}</span>
                    <span style={{ fontSize: 11, color: "#aaa" }}>{list.length} tâche{list.length > 1 ? "s" : ""}</span>
                    {lateCount > 0 && gKey !== "🔴 En retard" && <span style={{ background: "#FEE2E2", color: "#A32D2D", fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 10 }}>{lateCount} en retard</span>}
                  </div>
                  <span style={{ fontSize: 12, color: "#ccc" }}>{isOpen ? "▲" : "▼"}</span>
                </div>
                {/* Tâches */}
                {isOpen && (
                  <div style={{ padding: "6px 8px", display: "flex", flexDirection: "column", gap: 5 }}>
                    {list.map(function(t) { return <TaskCard key={t.id} t={t} cfg={PRIORITE_CONFIG[t.priorite] || PRIORITE_CONFIG.Moyenne} isLate={t.date_echeance && t.date_echeance < today} part={t.partenaire_id ? partenaires.find(function(p) { return p.id === t.partenaire_id; }) : null} onToggle={onToggle} onToggleAction={onToggleAction} onToggleEvtTask={onToggleEvtTask} onToggleEmail={onToggleEmail} onOpenFiche={onOpenFiche} setEditTache={setEditTache} setNewPartFromEmail={setNewPartFromEmail} setNewPartForm={setNewPartForm} partenaires={partenaires} onOpenEmailDetail={setEmailDetailTask} />; })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {editTache && (
        <TacheEditModal
          tache={editTache}
          partenaires={partenaires}
          projets={projets}
          onClose={function() { setEditTache(null); }}
          onSave={function(updated) { onUpdateTache(updated); setEditTache(null); }}
          onToggle={function(t) { onToggle(t); }}
        />
      )}

      {/* ── MODAL DÉTAIL EMAIL ── */}
      {emailDetailTask && (
        <EmailDetailModal
          emailTask={emailDetailTask}
          partenaires={partenaires}
          onClose={function() { setEmailDetailTask(null); }}
          onToggleEmail={function(id) { onToggleEmail(id); setEmailDetailTask(null); }}
          onOpenFiche={onOpenFiche}
          onPartenaireCreated={onPartenaireCreated}
          onCreateTacheSuivi={function(newT) {
            if (newT && newT.id) onUpdateTache(newT);
          }}
        />
      )}

      {/* ── MODAL CRÉATION RAPIDE PARTENAIRE DEPUIS EMAIL ── */}
      {newPartFromEmail && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 2200, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={function() { setNewPartFromEmail(null); }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: 420, maxWidth: "95vw", boxShadow: "0 8px 40px rgba(0,0,0,0.18)" }} onClick={function(e) { e.stopPropagation(); }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#1a1a1a", marginBottom: 4 }}>👤 Contact introuvable</div>
              <div style={{ fontSize: 13, color: "#888", background: "#fff8f8", border: "1px solid #C8102E22", borderRadius: 8, padding: "8px 12px" }}>
                <strong style={{ color: "#C8102E" }}>{newPartForm.contact_email}</strong> n'est pas dans vos partenaires.<br/>
                Voulez-vous créer cette fiche contact ?
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 }}>Nom / Organisation *</label>
                <input value={newPartForm.nom || ""} onChange={function(e) { setNewPartForm(Object.assign({}, newPartForm, { nom: e.target.value })); }} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e0e0e0", fontSize: 13, boxSizing: "border-box" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 }}>Nom du contact</label>
                  <input value={newPartForm.contact_nom || ""} onChange={function(e) { setNewPartForm(Object.assign({}, newPartForm, { contact_nom: e.target.value })); }} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e0e0e0", fontSize: 13, boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 }}>Téléphone</label>
                  <input value={newPartForm.contact_tel || ""} onChange={function(e) { setNewPartForm(Object.assign({}, newPartForm, { contact_tel: e.target.value })); }} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e0e0e0", fontSize: 13, boxSizing: "border-box" }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 }}>Email (pré-rempli)</label>
                <input value={newPartForm.contact_email || ""} onChange={function(e) { setNewPartForm(Object.assign({}, newPartForm, { contact_email: e.target.value })); }} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e0e0e0", fontSize: 13, boxSizing: "border-box", background: "#fafafa" }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 }}>Type</label>
                <select value={newPartForm.type || "Sponsor"} onChange={function(e) { setNewPartForm(Object.assign({}, newPartForm, { type: e.target.value })); }} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e0e0e0", fontSize: 13, boxSizing: "border-box" }}>
                  <option value="Sponsor">Sponsor / Entreprise</option>
                  <option value="ONG">ONG</option>
                  <option value="Ecole">École</option>
                  <option value="Shelter">Shelter</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 }}>Notes</label>
                <textarea value={newPartForm.notes || ""} onChange={function(e) { setNewPartForm(Object.assign({}, newPartForm, { notes: e.target.value })); }} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e0e0e0", fontSize: 13, resize: "vertical", minHeight: 60, boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={function() { setNewPartFromEmail(null); }} style={{ padding: "9px 18px", borderRadius: 8, border: "1px solid #e0e0e0", background: "#fff", cursor: "pointer", fontSize: 13, color: "#666" }}>Annuler</button>
              <button onClick={function() {
                if (!newPartForm.nom || !newPartForm.nom.trim()) { alert("Le nom est requis"); return; }
                setNewPartSaving(true);
                var payload = {
                  nom: newPartForm.nom.trim(),
                  type: newPartForm.type || "Sponsor",
                  contact_nom: newPartForm.contact_nom || "",
                  contact_email: newPartForm.contact_email || "",
                  contact_tel: newPartForm.contact_tel || "",
                  statut: "Actif",
                  notes: newPartForm.notes || "",
                  montant_annuel: 0,
                };
                sbInsert("partenaires", payload).then(function(rows) {
                  var newP = rows[0];
                  setNewPartSaving(false);
                  setNewPartFromEmail(null);
                  onPartenaireCreated(newP);
                  if (onOpenFiche) onOpenFiche(newP.id);
                }).catch(function(err) { setNewPartSaving(false); alert("Erreur: " + (err.message || "Création impossible")); });
              }} disabled={newPartSaving} style={{ padding: "9px 20px", borderRadius: 8, border: "none", background: "#1D9E75", color: "#fff", cursor: newPartSaving ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 600, opacity: newPartSaving ? 0.7 : 1 }}>
                {newPartSaving ? "Création..." : "✅ Créer ce contact"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Taches(props) {
  var ds = useState([]); var data = ds[0]; var setData = ds[1];
  var ps = useState([]); var partenaires = ps[0]; var setPartenaires = ps[1];
  var ls = useState(true); var loading = ls[0]; var setLoading = ls[1];
  var ms = useState(props.openModal || false); var modal = ms[0]; var setModal = ms[1];

  useEffect(function() {
    if (props.openModal) { setModal(true); if (props.setOpenModal) props.setOpenModal(false); }
  }, [props.openModal]);

  var EMPTY = { titre: "", description: "", theme: "", interlocuteur: "", priorite: "Haute", statut: "A faire", date_echeance: "", assigne_par: "", assigne_a: "Gavin", partenaire_id: "", partenaire_nom_temp: "", nouveau_partenaire: false, nouveau_partenaire_nom: "" };
  var fs = useState(EMPTY); var form = fs[0]; var setForm = fs[1];
  var searchState = useState(""); var search = searchState[0]; var setSearch = searchState[1];
  var showDropState = useState(false); var showDrop = showDropState[0]; var setShowDrop = showDropState[1];
  var newPartModal = useState(false); var showNewPart = newPartModal[0]; var setShowNewPart = newPartModal[1];
  var newPartForm = useState({ nom: "", type: "ONG", contact_nom: "", contact_email: "", contact_tel: "", statut: "Prospect" });
  var npf = newPartForm[0]; var setNpf = newPartForm[1];

  useEffect(function() {
    Promise.all([
      sbFetch("taches", { select: "*", order: "date_echeance.asc" }),
      sbFetch("partenaires", { select: "id,nom,type", order: "nom.asc" }),
    ]).then(function(r) { setData(r[0]); setPartenaires(r[1]); setLoading(false); });
  }, []);

  function set(k, v) { setForm(Object.assign({}, form, { [k]: v })); }

  var filteredParts = partenaires.filter(function(p) {
    return search.length >= 2 && p.nom.toLowerCase().indexOf(search.toLowerCase()) !== -1;
  });

  function handleAdd() {
    var meta = JSON.stringify({ theme: form.theme || null, interlocuteur: form.interlocuteur || null, priorite_code: { Urgente:"P1", Haute:"P1", Moyenne:"P2", Basse:"P3" }[form.priorite] || "P2", commentaires: null });
    var payload = {
      titre: form.titre, description: meta, priorite: form.priorite,
      statut: "A faire", date_echeance: form.date_echeance || null,
      assigne_par: form.assigne_par, assigne_a: form.assigne_a,
      partenaire_id: form.partenaire_id || null,
      partenaire_nom_temp: form.partenaire_nom_temp || null,
    };
    sbInsert("taches", payload).then(function(rows) {
      setData(data.concat(rows[0]));
      setModal(false); setForm(EMPTY); setSearch("");
    }).catch(function(e) { alert(e.message); });
  }

  function handleToggle(t) {
    console.log("[toggle/taches] id=", t.id, "statut=", t.statut);
    var newStatut = t.statut === "Termine" ? "A faire" : "Termine";
    // Mise à jour optimiste immédiate
    setData(function(prev) { return prev.map(function(x) { return x.id === t.id ? Object.assign({}, x, { statut: newStatut }) : x; }); });
    sbUpdate("taches", t.id, { statut: newStatut })
      .then(function() { console.log("[toggle/taches] Supabase OK"); })
      .catch(function(err) {
        console.error("[toggle/taches] erreur:", err.message);
        setData(function(prev) { return prev.map(function(x) { return x.id === t.id ? Object.assign({}, x, { statut: t.statut }) : x; }); });
        alert("Erreur mise à jour : " + (err.message || err));
      });
  }

  function handleCreatePartenaire() {
    sbInsert("partenaires", npf).then(function(rows) {
      var newP = rows[0];
      setPartenaires(partenaires.concat(newP));
      setForm(Object.assign({}, form, { partenaire_id: newP.id, partenaire_nom_temp: "" }));
      setSearch(newP.nom);
      setShowNewPart(false);
      setNpf({ nom: "", type: "ONG", contact_nom: "", contact_email: "", contact_tel: "", statut: "Prospect" });
    }).catch(function(e) { alert(e.message); });
  }

  var nonTerminees = data.filter(function(t) { return t.statut !== "Termine"; });
  var terminees = data.filter(function(t) { return t.statut === "Termine"; });

  if (loading) return <Spinner />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button onClick={function() { setModal(true); }} style={btnA}>+ Nouvelle tâche</button>
      </div>

      <TachesWidget taches={nonTerminees} partenaires={partenaires} onAdd={function() { setModal(true); }} onToggle={handleToggle} onUpdateTache={function(updated) { setData(data.map(function(t) { return t.id === updated.id ? updated : t; })); }} onPartenaireCreated={function(newP) { setPartenaires(partenaires.concat(newP)); }} onToggleEmail={function(emailId) { sbUpdate("emails", emailId, { lu: true }).catch(function(err) { alert("Erreur: " + err.message); }); }} />

      {terminees.length > 0 && (
        <div style={{ marginTop: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#aaa", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>✅ Terminées ({terminees.length})</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {terminees.map(function(t) {
              return (
                <div key={t.id} onClick={function() { handleToggle(t); }} style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 10, padding: "10px 14px", display: "flex", gap: 10, cursor: "pointer", opacity: 0.6 }}>
                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#1D9E75", border: "2px solid #1D9E75", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ color: "#fff", fontSize: 12 }}>✓</span>
                  </div>
                  <span style={{ fontSize: 14, color: "#aaa", textDecoration: "line-through" }}>{t.titre}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL NOUVELLE TÂCHE */}
      <Modal open={modal} onClose={function() { setModal(false); setSearch(""); setForm(EMPTY); }} title="Nouvelle tâche">
        <Field label="Titre *"><input style={inp} value={form.titre} onChange={function(e) { set("titre", e.target.value); }} placeholder="Ex: Contacter Julien Prevost (SIAMP)" /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Thème">
            <select style={sel} value={form.theme} onChange={function(e) { set("theme", e.target.value); }}>
              <option value="">— Sélectionner —</option>
              {THEMES_RCN.map(function(t) { return <option key={t} value={t}>{t}</option>; })}
            </select>
          </Field>
          <Field label="Interlocuteur">
            <input style={inp} value={form.interlocuteur} onChange={function(e) { set("interlocuteur", e.target.value); }} placeholder="Ex: SIAMP, Board, Andros..." />
          </Field>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Priorité">
            <select style={sel} value={form.priorite} onChange={function(e) { set("priorite", e.target.value); }}>
              <option value="Haute">P1 — Haute (2 semaines)</option>
              <option value="Moyenne">P2 — Moyenne (6 semaines)</option>
              <option value="Basse">P3 — Basse (T1 2027)</option>
              <option value="Urgente">🚨 Urgente</option>
            </select>
          </Field>
          <Field label="À traiter pour le">
            <input type="date" style={inp} value={form.date_echeance} onChange={function(e) { set("date_echeance", e.target.value); }} />
          </Field>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Assigné par">
            <select style={sel} value={form.assigne_par} onChange={function(e) { set("assigne_par", e.target.value); }}>
              <option value="">— Sélectionner —</option>
              {MEMBRES.map(function(m) { return <option key={m}>{m}</option>; })}
            </select>
          </Field>
          <Field label="Assigné à">
            <select style={sel} value={form.assigne_a} onChange={function(e) { set("assigne_a", e.target.value); }}>
              <option value="">— Sélectionner —</option>
              {MEMBRES.map(function(m) { return <option key={m}>{m}</option>; })}
            </select>
          </Field>
        </div>

        {/* Partenaire avec recherche */}
        <Field label="Partenaire lié">
          <div style={{ position: "relative" }}>
            <input style={inp} value={search} placeholder="Tapez les premières lettres..." onChange={function(e) { setSearch(e.target.value); set("partenaire_id", ""); set("partenaire_nom_temp", ""); setShowDrop(true); }} onFocus={function() { setShowDrop(true); }} />
            {form.partenaire_id && (
              <div style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa" }} onClick={function() { set("partenaire_id", ""); setSearch(""); }}>×</div>
            )}
            {showDrop && search.length >= 2 && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.1)", zIndex: 100, maxHeight: 200, overflowY: "auto" }}>
                {filteredParts.length === 0 ? (
                  <div style={{ padding: "10px 14px" }}>
                    <div style={{ fontSize: 13, color: "#888", marginBottom: 8 }}>Aucun résultat pour "{search}"</div>
                    <button onClick={function() { setShowNewPart(true); setShowDrop(false); set("partenaire_nom_temp", search); }} style={{ width: "100%", padding: "8px", borderRadius: 8, border: "1px dashed #C8102E", background: "#C8102E11", color: "#C8102E", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>+ Créer "{search}" comme nouveau partenaire</button>
                  </div>
                ) : (
                  <div>
                    {filteredParts.map(function(p) {
                      return (
                        <div key={p.id} onClick={function() { set("partenaire_id", p.id); setSearch(p.nom); setShowDrop(false); }} style={{ padding: "10px 14px", cursor: "pointer", fontSize: 13, borderBottom: "1px solid #f5f3ee" }}
                          onMouseEnter={function(e) { e.currentTarget.style.background = "#f4f4f4"; }}
                          onMouseLeave={function(e) { e.currentTarget.style.background = ""; }}>
                          <span style={{ fontWeight: 500 }}>{p.nom}</span>
                          <span style={{ color: "#aaa", marginLeft: 8, fontSize: 12 }}>{p.type}</span>
                        </div>
                      );
                    })}
                    <div onClick={function() { setShowNewPart(true); setShowDrop(false); set("partenaire_nom_temp", search); }} style={{ padding: "10px 14px", cursor: "pointer", fontSize: 13, color: "#C8102E", fontWeight: 500, borderTop: "1px solid #e8e8e8" }}>+ Créer nouveau partenaire</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Field>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setModal(false); setSearch(""); setForm(EMPTY); }} style={btnS}>Annuler</button>
          <button onClick={handleAdd} disabled={!form.titre} style={Object.assign({}, btnP, { opacity: form.titre ? 1 : 0.5 })}>Enregistrer</button>
        </div>
      </Modal>

      {/* MODAL NOUVEAU PARTENAIRE */}
      {showNewPart && <Modal open={showNewPart} onClose={function() { setShowNewPart(false); }} title="Nouveau partenaire">
        <Field label="Nom *"><input style={inp} value={npf.nom || search} onChange={function(e) { setNpf(Object.assign({}, npf, { nom: e.target.value })); }} /></Field>
        <Field label="Type">
          <select style={sel} value={npf.type} onChange={function(e) { setNpf(Object.assign({}, npf, { type: e.target.value })); }}>
            {["ONG","Shelter","Ecole","Sponsor"].map(function(t) { return <option key={t}>{t}</option>; })}
          </select>
        </Field>
        <Field label="Contact"><input style={inp} value={npf.contact_nom} onChange={function(e) { setNpf(Object.assign({}, npf, { contact_nom: e.target.value })); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Email"><input style={inp} type="email" value={npf.contact_email} onChange={function(e) { setNpf(Object.assign({}, npf, { contact_email: e.target.value })); }} /></Field>
          <Field label="Téléphone"><input style={inp} value={npf.contact_tel} onChange={function(e) { setNpf(Object.assign({}, npf, { contact_tel: e.target.value })); }} /></Field>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setShowNewPart(false); }} style={btnS}>Annuler</button>
          <button onClick={handleCreatePartenaire} disabled={!npf.nom} style={Object.assign({}, btnP, { opacity: npf.nom ? 1 : 0.5 })}>Créer & lier</button>
        </div>
      </Modal>}
    </div>
  );
}

// ── AUTH SUPABASE ─────────────────────────────────────────────
async function sbFetchUsers() {
  return sbFetch("users_crm", { select: "*", order: "nom.asc" });
}

async function sbUpdateUser(id, payload) {
  var res = await fetch(SUPABASE_URL + "/rest/v1/users_crm?id=eq." + id, {
    method: "PATCH",
    headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY, "Content-Type": "application/json", "Prefer": "return=representation" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Update error " + res.status);
  return res.json();
}

async function sbInsertUser(payload) {
  return sbInsert("users_crm", payload);
}

async function sbDeleteUser(id) {
  var res = await fetch(SUPABASE_URL + "/rest/v1/users_crm?id=eq." + id, {
    method: "DELETE",
    headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY },
  });
  if (!res.ok) throw new Error("Delete error " + res.status);
}

// ── ÉCRAN LOGIN ───────────────────────────────────────────────
function LoginScreen(props) {
  var onLogin = props.onLogin;
  var loginState = useState(""); var login = loginState[0]; var setLogin = loginState[1];
  var passState = useState(""); var pass = passState[0]; var setPass = passState[1];
  var errState = useState(""); var err = errState[0]; var setErr = errState[1];
  var loadingState = useState(false); var loading = loadingState[0]; var setLoading = loadingState[1];
  var showPassState = useState(false); var showPass = showPassState[0]; var setShowPass = showPassState[1];

  function handleSubmit() {
    if (!login.trim() || !pass) { setErr("Veuillez remplir tous les champs."); return; }
    setLoading(true); setErr("");
    sbFetch("users_crm", { select: "*", filter: "login=eq." + login.trim().toLowerCase() })
      .then(function(rows) {
        var user = rows[0];
        if (user && user.password === pass) {
          setLoading(false);
          onLogin({ id: user.id, nom: user.nom, login: user.login, role: user.role });
        } else {
          setLoading(false);
          setErr("Identifiant ou mot de passe incorrect.");
        }
      })
      .catch(function() { setLoading(false); setErr("Erreur de connexion. Vérifiez votre connexion internet."); });
  }

  return (
    <div style={{ minHeight: "100vh", background: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 380, padding: "0 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <img src="data:image/png;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCACoAIQDASIAAhEBAxEB/8QAHQAAAgICAwEAAAAAAAAAAAAAAAgGBwQFAQMJAv/EAEAQAAEDBAEDAgQEAwQHCQAAAAECAwQABQYRBxIhMQhBEyJRYRRxgZEVMkIjUqGxCRYXYnWywSQlMzQ3OKLR8P/EABsBAQEAAgMBAAAAAAAAAAAAAAABAwUCBAYH/8QAKREBAAEDAwIEBwEAAAAAAAAAAAECAxEEBTEScRMhQaEGBzNRYYGxkf/aAAwDAQACEQMRAD8AcuiuuQXQw4WEJW6EkoSo6BVrts+1KZkXPHKmA5bLiZ5Y2GnPhD8JHabAjODqO1dY2okjtsHQ13T37A2rriGm1OuLCEIBUpR8AD3qPYtneG5RJXFx/JbZcpCASpliQkuADyenzqqu5V5bg3H02SstsLoZfubP4VtpTg+IytR6VjsfIBJ/Y1DPQlhSo9tuGcSW0FchX4WLs/MEDutX6nQ/Q0XBp6KKKIKKKWr1TckcrYFkcR2ysx4uOLKC3JDQcLqx3UhZP8u/p/jQMrXSmVGW+WESGlOjygLBUP0pd8v9RsFXB8fIbO8yxkc0mMIhHUWnAPnVre9e4NU56XVZddeVGrpZ5y5M6StS7k891KQyyT8yl77FSvAFFwfGigeKKIKKg3OOU3vD8AlXiwWmRcpqVJT0tNlfwkn+ZwjR7AD6a3qsXhPlGyci2FLsSUkXJlIEqKvSXEH7p/6jtQWHRVbc6co2bjuyoTKmhu4yUlTLSE9ThSPcDRAJPYE9vJ9tV2+nvOrvyHx83kN5trUF5UhxpAa30uJTr5hv9R+lBYlFFFAVHuQMMsGc48/ZMggtyGHEnoXr52VeykK9iKkNfDrqGmlOuKCUJBUSfYUHm1zBgN847yuRismWqZGCfxTBaUSlTZJAWpP9Ku2jTcejS/WmfxLGtkZ6KJ0R1YkstnShs9lKH3Hv4qSYPhpuGa3vP79GadVdUfh4cd9vamYqeydg/wB/uoj22Kr/ADTi25cZ5onkfjOCqRD2Rc7Oje/hk7UWte3+77e1FyYyitZjF7g5DZWLrb3Cpl5O9EaUg+6SPYitnRBUZ5RtVhvGCXWLkkdp63pjrcWHFdISUgkKB9iDUmqgvUk/kucTYnHGKMqER95P8Unb0hHfs3v3Ou5FAj77bSrgtqOoBkulLalK7BO+xJr0X9PODWjCOOYDFvUxIkTGkyJUts7DyyN9j9B4FQvEPS7gVsYDl3/E3OSpHSrqX0oHbuQPr+tbziOx5PxxkUrDZpfuOKOn4lomqVsx/qyv3H2osyt6iiiiAgEaI2KU/wBTWHROO783yPgd6Fiuy3NyIbZCUL6vKkjx3PlPv5Himby1c9nHZki2lP4llsupSf6wnuU79tgEb+9JdxvhWXc78kvZHlC5CbEzI3IcVsIISezLY8eAASPA+9FhmcJWiRztm7s3PskaeFudEg20ICHJIOv/AIDQHvodu26dSDEiwYbUOFHajx2UhDbTaQlKAPAAHiqU5l4Yfky4mZcaLbs+TW1CQllrSG5aE+En26tDXfsfepR6fcmybJ8Wmv5Tb3YM2JNVFU25rfUhI6vvrq3rf7mgsmiiiiAgEEHwa1N4t82YI7DTkdMZMhCnkLSSVNJ7lI+5IHn2rbV8POtMoK3nENoHcqUdCg+6K4SpKkhaVApI2CD2NQe6csYNbs1aw+Rem/4u4tKA0kEpClHQSVeAftQTVhhhjr+Cy238RXWvpSB1K+p+9dlAII2CCKKArBYtNvZliU1FbQ6CoggeCryfzP1rNWoJQpR8AbqLP5/jLDDsiRNLTDQPU6tBCSreukfVX2Fcaq6aeZZ7OmvX/pUzV2hKqCAfNVjc+YrVEkNpbsN6eYUnrLojlI6fro962OM8tYXfprcFm4KjSXDpLchBRs/TZ7brFGptTOOpsK9h3Gi34s2auntnHfHCe0UAgjY7iis7UPlxAcBSvSkKSUqSR2NY1st8G0wmoNshsxYqCelplASlO+57Vl10MTYj8hyOzKZcebAK0JWCpIPjYoO8brhKQnegBs7Oh5qPcg5pj+C4+5e8hmCPGQoJSkDa3FHwEp8k0cfZnY85x9F8sMguxHFqQnqT0q2k6Owe4oJFRRRQFUp6s8GyfLcLRNxq6Sm3LaFuO29pRSJSSO/jyoAHQ99mrrrouMyNb4EidMdSzGjtqcdWo6CUgbJNAknHPqFu2McV3jFrt8aTdWEfCtTrm+pAPyqSs+fl8j9qhPBmJX3kPOvhRFSDK+IHpVyWon4CN/MrZ8rPgVHeUbtHyjkm93i0xz+GmzVqjpQ3rqTvQOh7nz+tOF6KzjLPGjkK2bRem5CjdW3QA6F+E9vPTrx990cuF32qE1brZGgMqWpuO0lpKlq2ohI1sn3NZNFFHFH+Rbmm0YVdLgoE/CjqISPc67Ck4ayCYiS3Nec/ESGVEsIdHU2139k+KcPk6EJ+C3VkkgpYLidfVPek/wAjgRUW223KC278F9rpeUodg6D3A/StLunV1RMekPqvy+ixOnuRVHnNWPbj9+bNb5BzREpUz+OyypfZQVooI+mta1WlnypNxkuXV/4YWVj4haSEHf10PFMLgaOMcgwtWPLjxmlx4wcdcd0lwkjZWFeexpepyA3dJcG1rcejl0pQB3K0g9jXRv26qKaZmrMT/XrNp1tjUXrtuix4VVGInMRGafTzj+HU4+nR7jhdplxXlPNLjIAUo/MSBo7+9b2q59OYdHF0EOggBxwJB+nVVjV6OxV1W6Z/D4du1iLGuvWonMRVMe7ouMYzLfIiB5xgvNKb+K2dKRsa2PuKQ/I4+bcA8xIuRlypkRbgIkLJKJjBPdKt/wBQH7Gn3pV/XfltsctlswuOoPXJL34t5KU7+EjpIA39Tvf6VldCFJc9ckyOUM/TLjNSP4W10Mw4oJ6lDfkj+8ST/hTbemPjqZheLruN362rlcUpIhhe0Q2tkpbH+932o/X8qU302fwWz8pWa9ZfEeatfxSiNJcRplEjXyFRPsN/vqvRBCkrQFoUFJI2CPBFCXNFFFEFVJ6hbdkWW2tGHWN12FEkKSZ8kA7dB7JZR9dnufYAVbdcFIJBIBI8dvFBA8C4lwnEbfGYiWWM/IabCS++gLWVe6tnwSaw75xwYXIUXO8Qdbt8/p+FcYvTpqY19wPCh9asmig4QSUgkaJHj6VzRRQYV+hruFmmQm19C32VISr6Eilpynja/YlDLUhk3GyygC+toFSoq/7wA/8Axpo64UlKklKgFA9iCOxrrajTU3ueW92bf7+1TMURE0zMTMduMT6TBHLxZBAnhFvuKJUZw6Q6naVBP+8nyKlHGVs3flQLPEVcbu80ptLzqSlmMlQ0V/UnXimvNotJJ3bIWyNH+wT3/wAK+olrt0SSuTFhR2HlpCVLbbCSQPA7V0qNs6aurL1Wo+PvG082ptTnH3574iP8jGWtwLH04xi0OzB34ymU/OvWupR7k1vaKK2tNMUxEQ+e371d+5VduTmapzPeWDfpj8C0yJUWK5KfQn+yZQO61HsB+W6pfjPhyPMyW65jnSv4zdJbx6S4P7NH94JB9v6R9hV7UAADQGhVYkaynBcYyPFpOOTrTGRBfR0hLTQQWyPCk6HYivnjay3fHMcZsN0uH8STCHw40pQ0tbQ/lCvuB23UnooCiiigKwrhdrdb5MWNMltMvSllDKFHus63WbVOeobi++Zc5GyfFb5Jh3y1skR4/Xpp0b6iPso9v2FBcdYF0vFstbjLdwmsxi8dILitD9/aqI4r9Q9tRapVn5ICrNfrYlQcC2yA90j2Hsrt4qsb1JzT1A8lSbXY5oax5lSHFvBJS222PAJ/qOz4+v5UDpoUlaAtCgpKhsEHsRXNYdigJtVlg2xDinExI6GQtXlXSkDZ/asyg+XXEtNqcWoJQgFSlE9gB5NRC08nYPdbq9brff4r7jIBW4Ff2YJOunqPbf2qXPtNvsLZeQFtuJKVJPgg+RSs88+nZ2LHmZFxy47HBSXJVsSo6XruSj7/AGoGI5FyWPimDXTInnEhMSMpbZPhStfKP31VLelrlbPeRr9PavbcJVrit7LrbXSrrP8AKn9qoDJ+Zbzd+HWeO7pFcMmM8EuSlqPUpCT2SQe+xTQ+jqyRLZw7Dkstsl2Y6p1xxPcqPgb/ACoq6KKKKIKjUDPMQn5Kcch3+E/dAkq+AhwE9joj8x9Kki0haFIUNhQ0RSReo/im68ZZU3nOILfRay+HQ4lRK4rxO9E/3Sf89UDXcr8hWLjrGXbxeHQpzREeMk/O+r2AH0+p9q0vB/LVr5Mtrr7cc26WhZCYrigVKSkDax9Rs6pJOXORr9ypkkGRMZI+C0iPGit9x1kAKI+6lf8ASnI9N3F5wiw/xi8NN/6wXBpIeSgaTGb8hpI9vbf1NFwt2iiiiCtLluUWbF7c9OvEtEdlllT6yr+4nWz9+5A/Wt1VaeonBJvInHzlltKmkTkyW1IccV0gJCh1An3Gvb7CgVrJlTvUXyqGsZtLUANNKLspxPhseCvX7fXZq3fTxyBDwpLnGWZWxqzXmAspbdQ2EiUnfY7/AKj57+4q2uHONbDxpjYtlrQHZbgCpktQ+d5f/QfQV08vcW47yJbP+3N/hbmyD+FntdnGle2yPI+1FynUSQzLitSo7gcZdSFoUPBB8Gu2tZitqFjxq3WgOl38HGQyVn+opGif1NbOiCg9xo1wrYBIGz9K1N9uqYsdDDbiEypDgYbBPhav/rzQLFyFxFH5R5qyNFi+BaYtvYSh15CPldk679v8zWz9PuT5HxrlSeKM4jNRmCSbdJPZLhJ8BXgg0xuOWOFY7emLFQCokrddP87iydlRPuSa1fIuC2LObQIN3Y060oLjSm+zrCx3CkmglFFanE4Vzt1mag3WaJzzHyJf1orQPBV9621AUsvrZzhldri8cWtoyrlMcQ/ICO/w0jfSnQ9z5/KmPvMl2Ja5MlhKFOttkthaulJV7bP03VRcU4BaP9arjmF6bemXec6tsOTUaUpQJKyhJ8J8AfYfegVjirHMlwzILbyFe8QlSbHbZCVvh1o7Sg7HxAPfpPff11XoBj13t9/skS82qQmRCltB1lxPgpNZMiLGkRFxH2G3I7iC2ttSQUlJ7Ea+lRzAMOh4UxItlneeFpccLrMZxXUGFE7IT9E9/FFmUpoooogpP/U9zryVhPMzuJYm/G/DGMy400qMlaipYO+5/KnArzm9eLjjXqImLbWpChb43dJ0f5TQZEj1R8rB2MiXdrc4lzS3W24qNoAP18b7VZfEPq5lXXNWLFmEBlFsmPBpiagBC2iToFYHYj66qreKeY8DxTipvHb1gCbvcUuOlUtaUdLgUdhJJST23UH4Sw2XyHyZb4VvSzHabkJfkqddSlLTSVbOt+dDQ13oHP5r9Q8TiXK049cLTJvS5DQltvoeS2EIUSAjWu4GvNTvgXlOJyvi0m+w7Y7b0MSCz8NbnWTob32A/ak//wBIAwVc1QGWB1/90NBOvcBSquv/AEdX/pFdP+KK/wCUUGRyd6rrXhOeXLE3MRmzHoTob+KmQlPWSAfGvvWFlHqzw62WOFckWeVKvjzRUbaVDpjK3ra16/m/Kle9Wign1CZSpOwRJT+/Qmq+xa1P5HlFus7aiHZ0lDPV7/MdboGojet27CVuThMIx9+G5CgrX5ntTHcMc2YZyfBa/hUr8LdCD8S3Pf8Aio15I15H3qpc/wDSLiJ40WxibUhOTR2gpt9586kL90qHgA/aoB6eODuYuPuWLRf3rXFahJWW5vTKSSWVDv2/agyebPUNyrjnL2QYxjsiIqJBfUGkGKlSkoA2SSah6fVRye3c4ybhdYMhhoh10MRUAg+4BPYnvUI9VbjjfqBy0trUgqlqB6TrY0O1S+0c1cewuHY+JP8AHjMu7NwFRlzFpb0tZGgsnp6ux7+aC3+BvVLIzTKUYjmEKJFdnFSIM1I0n4mvlStPjv8A51Ds99T/AC3h+bXDGrnabL+KgSFNf+XPzDfYj7EaquvSVgc/N+XrXcoiEogWiQmVMWtQ2OkbSAPJ2r7dqv31r4qwp1vLMWiW6Ze0luHdmldK1oaWNNLUk/y9xrqP2oOjmj1U3Cz2fGZODxIsldwgiVOU+2VJZWdf2Xbwod9/mKsL0l8jZ/yfZblkWUxYEa1ocDEL4DRSp1Y/nVv6DsPz39KQ3HrDe7zfYOGQojTtyuc34bb6FlWgT0qHbt0jRO/tXp3xtZbBhmNW3BbTJj/FtkNHUwFj4hB8uKT5+ZWzv60EqooB2N0UBXnJ69v/AHCzf+Hxv+U16N1UOfcL8acjZ3NuWRWW4v3NthtDj/W420pIHyhJBAJHvqgoj0/cDYHyDwGzkFxiSGbotx8F9D6tDoOuyd632pWsXDkLMojaFL+GialpZCinY69d9V6rcf4TYMGxRGM4/GWxbUKWoNrcKztfnue9Vs/6XOJHJTkpNpmNurdLu0THBpRO+w3QLf6/mkRuS7SDDSht61s/BkAkkJSVApHfR8ipj6HuVcExXBrvZskvka0SjM+OhLwIStHSB20D37ePvV+c38LY5yhiMSzTXXYcq3oCYM1HzLb0NaVv+YHQ3SlZF6OuR7ap5yBcLTco7YJBQpSHFD7JI1v7boKq9QmR2zLOYsiv1ndL0CTK2y4RrrAAG/8ACoxht4XjuW2u9pQVKgym3+n6hJBI/amTwf0k5FFutvm5EqPcGQpt52Ay4polHUNhThSRsD+kfvVsc7el+w5zdfx2MPfwC5Nxkp0GAYzoT2AVo7Cte4oNZ6gfUXYpPD8adx/l4jZBJebV8FgKDrSf6wrY0KW20c7c0XO6xbdHzm4h6U8hlsqXobUQBvt471O4voy5JXNDT92sTTG+7odWo6+vT0j/ADrYw/SLyBZM7t8u3zrXNtsSWy6XlultaglQKvl0deD70FPc6W27vcwXyJcZDT9za0qS4pwAOLCAVEE62an1rv8A6f2eImbVdsWlry1uApL7yI/Sov67K6+rsN6Pir55L9JttzfN7llMjLZkN2e58RTKGEkIOtaBrTteja3NXCJJkZhLuCWilCm34yOkoHsfrQLT6bL5crRzjjSrN8YB2Ylh1tgE/EbUNK2Pca7/AG1Tz+p21QLf6fcvfix0okKgtoW+e7iwlxGupXk6r54c9POEcaXpV9t6H7hdTtKJEkjTKT56EgaH+dS7mWyLyvArnibcN2S5co/SAlz4SflWkkFej0n9O+qBCvRFHVI9QtjdU62lLDb6tLV3VttQ0ke577r0at9ot8F8yWI6fxKkdCn1fM4pOyekqPcjZ8VSfFnprw3j3PLZktsl3t2dHbcUA64hTKSU9JCiADv5jr8qvug6ocZqJGRHYBDaN6BO/J3RXbRQFQ7lTkOz8fWyHIuEeXOmXCSmLAgxEhT0l0+EpB8D71Maov1PQLlAyzj3kCPbJdztuN3PS7izFaLjiGlhP9oEjuenp/xFBOhnN4gYZfMlybDJdmbtUVUoMGY28p9ISVEAp7JI17/WonHzZvF+PJvLy5V1nY/dmWZTdnfWFriuLWEnoWfCTvunx9K22WZNZeTOJcut+FyXblJVa3Ww2YzjR61oV0p+dI2e3tVG37K4t59JkLALTbLxLySNGaamQU291KowacClqWSkADQ7aOzQX7n/AC1ZsNg43Kn22fJGQaTFbjJClhZb60o17k+K6Mf5YVI5DiYPkmKXDHbpPjqkQS68h5t5KfI2nwofSq+5phy3pnCJaiPuBm5xi70tE/DHwh3V27frW35MiynPVfxzJbjPLYbhSgt1LZKE7A1s+BQSvIOWAxm83EMYxa45LcbcyHrgY7qGm46T4T1K8q+1bLiLkq18kw7nKtcCbDRbpX4V1MpISvrA7jQ8aOxVWY3Km8W86ZzLv1hvcy35GtuTb5kGCuQlSgNfCJSD0n86y/RlKXOiZ1MciORFPZC6ssuDSm977H70Fqcr55bOOsYTkF2jSJET8S2woMAFQ6zrevf8qif+2cwr9Y4eRYXd7Lb786GrdOedbWFKPdIWhJ2jfb61r/WPGkSuJWWosd19f8WiHpbQVHQc7nQrWepOJKfY4x+BFed+Fe46nOhsq6B0p7nXigwORcrvFi9WtoiwYl0uzb1jUG7bFdCUrcJ/mV1EJAHuTVl8b8mx8syW8YrPscyxX+0BKpMOQ4lwFCv5VJWnsRUHvMSUr1o2iWIrxjpx5xJe+GegHqHbq8brrxGPcGfVnn81qG6QqzR/gLU2QhawnsArwe9BLM05Rv2KRJ13uXG93NigrPx5qJjJWGwdfEDe9kfrus/O+VrJi+GWHK0xJFwg3uVHjxvhEJI+MNpUd+1LjcrrOy7jPJ4mVXbNJufPrfZasTKX2mGkhR6dISA2UdI2STUt5Ws93f8ASpx8/FtkySq0PW6XMZaaKnUNoT8x6fPagu/OuQrfiWRYpZZcGQ+7kksxY62yAGlAA7Vv27+1TOlm5LyiFnvJfFcvFIdyn2613cKmzvwTjbLKnEjpQSoDZ+U712HbvTM0BRRRQFBAI0RsUUUHCUIT/KlKd/QargNoBJCEgnz2oooOSlJ1sA68dvFBAJBIGx70UUEGy3jdvILu/cU5ll9pL6Qlxi33RTTJAGuyCCAfyrbcd4TYMDsH8Gx6MtphTinXXHXCtx5w+VrUe5JoooJGQFDRAI+9BSDrYB147UUUBodXVob+tHSN70N/XVFFBx0I6uroTv66rnQ106GvpRRQcJQhI0EJA89hX1RRQFFFFB//2Q==" alt="RCN" style={{ height: 80, objectFit: "contain" }} />
            <div style={{ color: "#fff", fontSize: 22, fontWeight: 800, letterSpacing: 1 }}>Cung Nhau CRM</div>
          </div>
        </div>
        <div style={{ background: "#2a2a2a", borderRadius: 16, padding: "28px 24px" }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Identifiant</label>
            <input value={login} onChange={function(e) { setLogin(e.target.value); setErr(""); }} onKeyDown={function(e) { if (e.key === "Enter") handleSubmit(); }} placeholder="Votre identifiant" style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.07)", color: "#fff", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Mot de passe</label>
            <div style={{ position: "relative" }}>
              <input type={showPass ? "text" : "password"} value={pass} onChange={function(e) { setPass(e.target.value); setErr(""); }} onKeyDown={function(e) { if (e.key === "Enter") handleSubmit(); }} placeholder="••••••••" style={{ width: "100%", padding: "12px 44px 12px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.07)", color: "#fff", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
              <div onClick={function() { setShowPass(!showPass); }} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "rgba(255,255,255,0.4)", fontSize: 16 }}>{showPass ? "🙈" : "👁️"}</div>
            </div>
          </div>
          {err && <div style={{ color: "#E24B4A", fontSize: 13, marginBottom: 14, padding: "8px 12px", background: "#E24B4A11", borderRadius: 8 }}>{err}</div>}
          <button onClick={handleSubmit} disabled={loading} style={{ width: "100%", padding: "13px", borderRadius: 10, border: "none", background: loading ? "#888" : "#C8102E", color: "#fff", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", letterSpacing: 0.5 }}>{loading ? "Connexion…" : "Se connecter"}</button>
        </div>
      </div>
    </div>
  );
}

// ── CHANGEMENT MOT DE PASSE (accessible à tous) ───────────────
function ChangerMotDePasse(props) {
  var currentUser = props.currentUser;
  var onClose = props.onClose;
  var onUpdated = props.onUpdated;
  var oldPassState = useState(""); var oldPass = oldPassState[0]; var setOldPass = oldPassState[1];
  var newPassState = useState(""); var newPass = newPassState[0]; var setNewPass = newPassState[1];
  var confirmPassState = useState(""); var confirmPass = confirmPassState[0]; var setConfirmPass = confirmPassState[1];
  var errState = useState(""); var err = errState[0]; var setErr = errState[1];
  var okState = useState(false); var ok = okState[0]; var setOk = okState[1];
  var savingState = useState(false); var saving = savingState[0]; var setSaving = savingState[1];
  var showState = useState({}); var show = showState[0]; var setShow = showState[1];

  function handleSave() {
    if (!oldPass || !newPass || !confirmPass) { setErr("Tous les champs sont requis."); return; }
    if (newPass.length < 6) { setErr("Le mot de passe doit faire au moins 6 caractères."); return; }
    if (newPass !== confirmPass) { setErr("Les deux mots de passe ne correspondent pas."); return; }
    setSaving(true); setErr("");
    // Vérifier l'ancien mot de passe
    sbFetch("users_crm", { select: "password", filter: "id=eq." + currentUser.id })
      .then(function(rows) {
        if (!rows[0] || rows[0].password !== oldPass) {
          setErr("Mot de passe actuel incorrect."); setSaving(false); return;
        }
        return sbUpdateUser(currentUser.id, { password: newPass })
          .then(function() {
            setSaving(false); setOk(true);
            setOldPass(""); setNewPass(""); setConfirmPass("");
            setTimeout(function() { onClose(); if (onUpdated) onUpdated(); }, 1500);
          });
      })
      .catch(function(e) { setErr("Erreur : " + e.message); setSaving(false); });
  }

  function t(k) { return function() { setShow(Object.assign({}, show, { [k]: !show[k] })); }; }

  return (
    <Modal open={true} onClose={onClose} title="Changer mon mot de passe">
      <Field label="Mot de passe actuel">
        <div style={{ position: "relative" }}>
          <input type={show.old ? "text" : "password"} style={inp} value={oldPass} onChange={function(e) { setOldPass(e.target.value); setErr(""); }} />
          <div onClick={t("old")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa" }}>{show.old ? "🙈" : "👁️"}</div>
        </div>
      </Field>
      <Field label="Nouveau mot de passe">
        <div style={{ position: "relative" }}>
          <input type={show.new ? "text" : "password"} style={inp} value={newPass} onChange={function(e) { setNewPass(e.target.value); setErr(""); }} />
          <div onClick={t("new")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa" }}>{show.new ? "🙈" : "👁️"}</div>
        </div>
      </Field>
      <Field label="Confirmer le nouveau mot de passe">
        <div style={{ position: "relative" }}>
          <input type={show.confirm ? "text" : "password"} style={inp} value={confirmPass} onChange={function(e) { setConfirmPass(e.target.value); setErr(""); }} />
          <div onClick={t("confirm")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa" }}>{show.confirm ? "🙈" : "👁️"}</div>
        </div>
      </Field>
      {err && <div style={{ color: "#E24B4A", fontSize: 13, padding: "8px 12px", background: "#E24B4A11", borderRadius: 8, marginBottom: 8 }}>{err}</div>}
      {ok && <div style={{ color: "#1D9E75", fontSize: 13, padding: "8px 12px", background: "#1D9E7511", borderRadius: 8, marginBottom: 8 }}>✓ Mot de passe changé avec succès !</div>}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button onClick={onClose} style={btnS}>Annuler</button>
        <button onClick={handleSave} disabled={saving} style={Object.assign({}, btnP, { opacity: saving ? 0.6 : 1 })}>{saving ? "Enregistrement…" : "Enregistrer"}</button>
      </div>
    </Modal>
  );
}

// ── PANNEAU ADMIN ─────────────────────────────────────────────
function AdminPanel(props) {
  var currentUser = props.currentUser;
  var onClose = props.onClose;
  var usersState = useState([]); var users = usersState[0]; var setUsers = usersState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var editingState = useState(null); var editing = editingState[0]; var setEditing = editingState[1];
  var addingState = useState(false); var adding = addingState[0]; var setAdding = addingState[1];
  var EMPTY_USER = { nom: "", login: "", password: "", role: "user" };
  var newUserState = useState(EMPTY_USER); var newUser = newUserState[0]; var setNewUser = newUserState[1];
  var showPassState = useState({}); var showPass = showPassState[0]; var setShowPass = showPassState[1];
  var savingState = useState(false); var saving = savingState[0]; var setSaving = savingState[1];
  var errState = useState(""); var err = errState[0]; var setErr = errState[1];

  useEffect(function() {
    sbFetchUsers().then(function(rows) { setUsers(rows); setLoading(false); }).catch(function() { setLoading(false); });
  }, []);

  function togglePass(id) { setShowPass(Object.assign({}, showPass, { [id]: !showPass[id] })); }

  function saveEdit() {
    if (!editing.nom || !editing.login || !editing.password) { setErr("Tous les champs sont requis."); return; }
    setSaving(true); setErr("");
    sbUpdateUser(editing.id, { nom: editing.nom, login: editing.login, password: editing.password, role: editing.role })
      .then(function() {
        setUsers(users.map(function(u) { return u.id === editing.id ? Object.assign({}, u, editing) : u; }));
        setEditing(null); setSaving(false);
      }).catch(function(e) { setErr("Erreur : " + e.message); setSaving(false); });
  }

  function deleteUser(id) {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    sbDeleteUser(id).then(function() {
      setUsers(users.filter(function(u) { return u.id !== id; }));
    }).catch(function(e) { alert("Erreur : " + e.message); });
  }

  function addUser() {
    if (!newUser.nom || !newUser.login || !newUser.password) { setErr("Nom, identifiant et mot de passe sont requis."); return; }
    if (newUser.password.length < 6) { setErr("Le mot de passe doit faire au moins 6 caractères."); return; }
    setSaving(true); setErr("");
    sbInsertUser(newUser).then(function(rows) {
      setUsers(users.concat(rows[0]));
      setNewUser(EMPTY_USER); setAdding(false); setSaving(false);
    }).catch(function(e) { setErr("Erreur : " + e.message); setSaving(false); });
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 16px 48px rgba(0,0,0,0.3)" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #e8e8e8", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#1a1a1a", borderRadius: "16px 16px 0 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>⚙️</span>
            <span style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>Administration — Utilisateurs</span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: 22, cursor: "pointer" }}>×</button>
        </div>
        <div style={{ padding: "20px 24px" }}>
          {err && <div style={{ color: "#E24B4A", fontSize: 13, padding: "8px 12px", background: "#E24B4A11", borderRadius: 8, marginBottom: 12 }}>{err}</div>}
          <div style={{ marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 13, color: "#888" }}>{users.length} utilisateur{users.length > 1 ? "s" : ""}</span>
            <button onClick={function() { setAdding(true); setEditing(null); setErr(""); }} style={Object.assign({}, btnA, { fontSize: 12 })}>+ Ajouter</button>
          </div>

          {adding && (
            <div style={{ background: "#f4f4f4", borderRadius: 10, padding: "14px 16px", marginBottom: 14, border: "2px solid #C8102E22" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#C8102E", marginBottom: 12 }}>Nouvel utilisateur</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <div><label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Nom</label><input style={inp} value={newUser.nom} onChange={function(e) { setNewUser(Object.assign({}, newUser, { nom: e.target.value })); }} /></div>
                <div><label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Identifiant</label><input style={inp} value={newUser.login} onChange={function(e) { setNewUser(Object.assign({}, newUser, { login: e.target.value.toLowerCase() })); }} /></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                <div><label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Mot de passe (min. 6 car.)</label><input style={inp} value={newUser.password} onChange={function(e) { setNewUser(Object.assign({}, newUser, { password: e.target.value })); }} /></div>
                <div><label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Rôle</label>
                  <select style={sel} value={newUser.role} onChange={function(e) { setNewUser(Object.assign({}, newUser, { role: e.target.value })); }}>
                    <option value="user">Utilisateur</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button onClick={function() { setAdding(false); setNewUser(EMPTY_USER); setErr(""); }} style={btnS}>Annuler</button>
                <button onClick={addUser} disabled={saving} style={Object.assign({}, btnP, { opacity: saving ? 0.6 : 1 })}>{saving ? "Création…" : "Créer"}</button>
              </div>
            </div>
          )}

          {loading ? <Spinner /> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {users.map(function(u) {
                var isMe = u.id === currentUser.id;
                var isEditing = editing && editing.id === u.id;
                return (
                  <div key={u.id} style={{ border: "1px solid " + (isMe ? "#C8102E44" : "#e8e8e8"), borderRadius: 10, overflow: "hidden" }}>
                    <div style={{ padding: "12px 14px", background: isMe ? "#C8102E08" : "#fafafa", display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: isMe ? "#C8102E" : "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{u.nom[0]}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a" }}>{u.nom} {isMe && <span style={{ fontSize: 11, color: "#C8102E", fontWeight: 500 }}>(vous)</span>}</div>
                        <div style={{ fontSize: 12, color: "#888" }}>@{u.login} · <span style={{ color: u.role === "admin" ? "#C8102E" : "#888", fontWeight: u.role === "admin" ? 600 : 400 }}>{u.role === "admin" ? "Admin" : "Utilisateur"}</span></div>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        {!isEditing && <button onClick={function() { setEditing(Object.assign({}, u)); setAdding(false); setErr(""); }} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: "pointer", fontSize: 12, color: "#444" }}>✏️ Modifier</button>}
                        {!isMe && <button onClick={function() { deleteUser(u.id); }} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #fdd", background: "#fff", cursor: "pointer", fontSize: 12, color: "#E24B4A" }}>🗑️</button>}
                      </div>
                    </div>
                    {isEditing && (
                      <div style={{ padding: "14px 14px", borderTop: "1px solid #e8e8e8" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                          <div><label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Nom</label><input style={inp} value={editing.nom} onChange={function(e) { setEditing(Object.assign({}, editing, { nom: e.target.value })); }} /></div>
                          <div><label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Identifiant</label><input style={inp} value={editing.login} onChange={function(e) { setEditing(Object.assign({}, editing, { login: e.target.value.toLowerCase() })); }} /></div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                          <div>
                            <label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Mot de passe</label>
                            <div style={{ position: "relative" }}>
                              <input type={showPass[u.id] ? "text" : "password"} style={inp} value={editing.password} onChange={function(e) { setEditing(Object.assign({}, editing, { password: e.target.value })); }} />
                              <div onClick={function() { togglePass(u.id); }} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#aaa" }}>{showPass[u.id] ? "🙈" : "👁️"}</div>
                            </div>
                          </div>
                          <div><label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Rôle</label>
                            <select style={sel} value={editing.role} onChange={function(e) { setEditing(Object.assign({}, editing, { role: e.target.value })); }}>
                              <option value="user">Utilisateur</option>
                              <option value="admin">Admin</option>
                            </select>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                          <button onClick={function() { setEditing(null); setErr(""); }} style={btnS}>Annuler</button>
                          <button onClick={saveEdit} disabled={saving} style={Object.assign({}, btnP, { opacity: saving ? 0.6 : 1 })}>{saving ? "Enregistrement…" : "Enregistrer"}</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


// ── ÉQUIPEMENT ────────────────────────────────────────────────
var CATEGORIES_EQUIPEMENT = [
  { id: "ballon",          label: "Ballon",           icon: "🏉", color: "#C8102E" },
  { id: "cone",            label: "Cône",             icon: "🔺", color: "#BA7517" },
  { id: "chasuble",        label: "Chasuble",         icon: "🦺", color: "#1D9E75" },
  { id: "vetement_enfant", label: "Vêtement enfants", icon: "👕", color: "#185FA5" },
  { id: "polo_coach",      label: "Polo coach",       icon: "👔", color: "#534AB7" },
  { id: "autre",           label: "Autre",            icon: "📦", color: "#888"    },
];

function Equipement() {
  var dataState = useState([]); var data = dataState[0]; var setData = dataState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var addModalState = useState(false); var addModal = addModalState[0]; var setAddModal = addModalState[1];
  var editModalState = useState(null); var editItem = editModalState[0]; var setEditItem = editModalState[1];
  var updatingState = useState(null); var updating = updatingState[0]; var setUpdating = updatingState[1];

  // Formulaire ajout
  var EMPTY = { nom: "", categorie: "ballon", quantite: 0, seuil_alerte: 0, notes: "" };
  var formState = useState(EMPTY); var form = formState[0]; var setForm = formState[1];
  var savingState = useState(false); var saving = savingState[0]; var setSaving = savingState[1];

  useEffect(function() {
    sbFetch("equipements", { select: "*", order: "categorie.asc,nom.asc" })
      .then(function(rows) { setData(rows); setLoading(false); })
      .catch(function() { setLoading(false); });
  }, []);

  function handleAdd() {
    if (!form.nom) return;
    setSaving(true);
    sbInsert("equipements", { nom: form.nom, categorie: form.categorie, quantite: Number(form.quantite) || 0, seuil_alerte: Number(form.seuil_alerte) || 0, notes: form.notes || null })
      .then(function(rows) {
        setData(data.concat(rows[0]).sort(function(a,b){ return a.categorie.localeCompare(b.categorie) || a.nom.localeCompare(b.nom); }));
        setAddModal(false); setForm(EMPTY); setSaving(false);
      }).catch(function(e) { alert(e.message); setSaving(false); });
  }

  function handleDelta(item, delta) {
    var newQty = Math.max(0, (Number(item.quantite) || 0) + delta);
    setUpdating(item.id);
    sbUpdate("equipements", item.id, { quantite: newQty })
      .then(function() {
        setData(data.map(function(d) { return d.id === item.id ? Object.assign({}, d, { quantite: newQty }) : d; }));
        setUpdating(null);
      }).catch(function(e) { alert(e.message); setUpdating(null); });
  }

  function handleDelete(id) {
    if (!window.confirm("Supprimer cet article ?")) return;
    fetch(SUPABASE_URL + "/rest/v1/equipements?id=eq." + id, { method: "DELETE", headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY } })
      .then(function() { setData(data.filter(function(d) { return d.id !== id; })); });
  }

  function handleSaveEdit() {
    setSaving(true);
    sbUpdate("equipements", editItem.id, { nom: editItem.nom, categorie: editItem.categorie, seuil_alerte: Number(editItem.seuil_alerte) || 0, notes: editItem.notes || null })
      .then(function() {
        setData(data.map(function(d) { return d.id === editItem.id ? Object.assign({}, d, editItem) : d; }));
        setEditItem(null); setSaving(false);
      }).catch(function(e) { alert(e.message); setSaving(false); });
  }

  function getCat(id) { return CATEGORIES_EQUIPEMENT.find(function(c) { return c.id === id; }) || CATEGORIES_EQUIPEMENT[5]; }

  // Stats dashboard
  var totalArticles = data.length;
  var totalUnites = data.reduce(function(s, d) { return s + (Number(d.quantite) || 0); }, 0);
  var enAlerte = data.filter(function(d) { return Number(d.seuil_alerte) > 0 && Number(d.quantite) <= Number(d.seuil_alerte); }).length;
  var epuises = data.filter(function(d) { return Number(d.quantite) === 0; }).length;

  // Grouper par catégorie
  var grouped = CATEGORIES_EQUIPEMENT.map(function(cat) {
    return { cat: cat, items: data.filter(function(d) { return d.categorie === cat.id; }) };
  }).filter(function(g) { return g.items.length > 0; });

  if (loading) return <Spinner />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── MINI DASHBOARD ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Articles référencés</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#1a1a1a", lineHeight: 1 }}>{totalArticles}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Unités en stock</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#1D9E75", lineHeight: 1 }}>{totalUnites}</div>
        </div>
        <div onClick={function() {}} style={{ background: enAlerte > 0 ? "#BA751708" : "#fff", border: "1px solid " + (enAlerte > 0 ? "#BA751744" : "#e0e0e0"), borderRadius: 12, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>⚠️ En alerte</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: enAlerte > 0 ? "#BA7517" : "#aaa", lineHeight: 1 }}>{enAlerte}</div>
          {enAlerte > 0 && <div style={{ fontSize: 11, color: "#BA7517", marginTop: 4 }}>stock ≤ seuil</div>}
        </div>
        <div style={{ background: epuises > 0 ? "#C8102E08" : "#fff", border: "1px solid " + (epuises > 0 ? "#C8102E44" : "#e0e0e0"), borderRadius: 12, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>🚫 Épuisés</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: epuises > 0 ? "#C8102E" : "#aaa", lineHeight: 1 }}>{epuises}</div>
          {epuises > 0 && <div style={{ fontSize: 11, color: "#C8102E", marginTop: 4 }}>à réapprovisionner</div>}
        </div>
      </div>

      {/* Barre par catégorie */}
      {data.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {CATEGORIES_EQUIPEMENT.map(function(cat) {
            var items = data.filter(function(d) { return d.categorie === cat.id; });
            if (!items.length) return null;
            var total = items.reduce(function(s,d){ return s + (Number(d.quantite)||0); }, 0);
            var alert = items.some(function(d){ return Number(d.seuil_alerte) > 0 && Number(d.quantite) <= Number(d.seuil_alerte); });
            return (
              <div key={cat.id} style={{ display: "flex", alignItems: "center", gap: 6, background: cat.color + "11", border: "1px solid " + cat.color + "33", borderRadius: 20, padding: "4px 12px" }}>
                <span style={{ fontSize: 14 }}>{cat.icon}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: cat.color }}>{cat.label}</span>
                <span style={{ fontSize: 12, color: cat.color, fontWeight: 700 }}>{total}</span>
                {alert && <span style={{ fontSize: 10 }}>⚠️</span>}
              </div>
            );
          })}
        </div>
      )}

      {/* Bouton ajouter */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button onClick={function() { setAddModal(true); }} style={btnA}>+ Ajouter un article</button>
      </div>

      {/* Liste groupée par catégorie */}
      {data.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#aaa", fontSize: 14 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
          Aucun article — cliquez "+ Ajouter un article" pour commencer
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {grouped.map(function(g) {
            var cat = g.cat;
            return (
              <div key={cat.id} style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 14, overflow: "hidden" }}>
                {/* En-tête catégorie */}
                <div style={{ padding: "12px 18px", background: cat.color + "11", borderBottom: "1px solid " + cat.color + "22", display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{cat.icon}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: cat.color }}>{cat.label}</span>
                  <span style={{ fontSize: 12, color: cat.color, background: cat.color + "22", borderRadius: 20, padding: "1px 8px", fontWeight: 600, marginLeft: 4 }}>
                    {g.items.length} article{g.items.length > 1 ? "s" : ""} · {g.items.reduce(function(s,d){return s+(Number(d.quantite)||0);},0)} unités
                  </span>
                </div>
                {/* Lignes */}
                <div>
                  {g.items.map(function(item, idx) {
                    var qty = Number(item.quantite) || 0;
                    var seuil = Number(item.seuil_alerte) || 0;
                    var isLow = seuil > 0 && qty <= seuil;
                    var isEmpty = qty === 0;
                    var isUpdating = updating === item.id;
                    return (
                      <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderBottom: idx < g.items.length - 1 ? "1px solid #f4f4f4" : "none", background: isEmpty ? "#C8102E04" : isLow ? "#BA751704" : "transparent" }}>
                        {/* Nom + notes */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a", display: "flex", alignItems: "center", gap: 8 }}>
                            {item.nom}
                            {isEmpty && <span style={{ fontSize: 10, fontWeight: 700, color: "#C8102E", background: "#C8102E11", padding: "1px 7px", borderRadius: 10 }}>ÉPUISÉ</span>}
                            {!isEmpty && isLow && <span style={{ fontSize: 10, fontWeight: 700, color: "#BA7517", background: "#BA751711", padding: "1px 7px", borderRadius: 10 }}>ALERTE</span>}
                          </div>
                          {item.notes && <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>{item.notes}</div>}
                          {seuil > 0 && <div style={{ fontSize: 11, color: "#ccc", marginTop: 1 }}>Seuil d'alerte : {seuil}</div>}
                        </div>

                        {/* Contrôle quantité */}
                        <div style={{ display: "flex", alignItems: "center", gap: 0, background: "#f4f4f4", borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>
                          <button onClick={function() { handleDelta(item, -1); }} disabled={qty === 0 || isUpdating} style={{ width: 36, height: 36, border: "none", background: "transparent", cursor: qty > 0 ? "pointer" : "not-allowed", fontSize: 18, fontWeight: 700, color: qty > 0 ? "#C8102E" : "#ccc", display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                          <div style={{ minWidth: 52, textAlign: "center", fontSize: 18, fontWeight: 800, color: isEmpty ? "#C8102E" : isLow ? "#BA7517" : "#1a1a1a", padding: "0 4px" }}>
                            {isUpdating ? "…" : qty}
                          </div>
                          <button onClick={function() { handleDelta(item, +1); }} disabled={isUpdating} style={{ width: 36, height: 36, border: "none", background: "transparent", cursor: "pointer", fontSize: 18, fontWeight: 700, color: "#1D9E75", display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                        </div>

                        {/* Actions */}
                        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                          <button onClick={function() { setEditItem(Object.assign({}, item)); }} style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: "pointer", fontSize: 12, color: "#444" }}>✏️</button>
                          <button onClick={function() { handleDelete(item.id); }} style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid #fdd", background: "#fff", cursor: "pointer", fontSize: 12, color: "#E24B4A" }}>🗑️</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL AJOUTER */}
      <Modal open={addModal} onClose={function() { setAddModal(false); setForm(EMPTY); }} title="Ajouter un article">
        <Field label="Nom *"><input style={inp} value={form.nom} onChange={function(e) { setForm(Object.assign({}, form, { nom: e.target.value })); }} placeholder="Ex: Ballon taille 4" /></Field>
        <Field label="Catégorie">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            {CATEGORIES_EQUIPEMENT.map(function(cat) {
              var active = form.categorie === cat.id;
              return <button key={cat.id} onClick={function() { setForm(Object.assign({}, form, { categorie: cat.id })); }} style={{ padding: "8px 6px", borderRadius: 8, border: "2px solid " + (active ? cat.color : "#e0e0e0"), background: active ? cat.color + "11" : "#fff", cursor: "pointer", fontSize: 12, fontWeight: active ? 700 : 400, color: active ? cat.color : "#555", textAlign: "center" }}>{cat.icon}<br />{cat.label}</button>;
            })}
          </div>
        </Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Quantité initiale"><input type="number" min="0" style={inp} value={form.quantite} onChange={function(e) { setForm(Object.assign({}, form, { quantite: e.target.value })); }} /></Field>
          <Field label="Seuil d'alerte"><input type="number" min="0" style={inp} value={form.seuil_alerte} onChange={function(e) { setForm(Object.assign({}, form, { seuil_alerte: e.target.value })); }} placeholder="0 = désactivé" /></Field>
        </div>
        <Field label="Notes"><input style={inp} value={form.notes} onChange={function(e) { setForm(Object.assign({}, form, { notes: e.target.value })); }} placeholder="Ex: Pour les entraînements" /></Field>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setAddModal(false); setForm(EMPTY); }} style={btnS}>Annuler</button>
          <button onClick={handleAdd} disabled={!form.nom || saving} style={Object.assign({}, btnP, { opacity: form.nom ? 1 : 0.5 })}>{saving ? "Enregistrement…" : "Ajouter"}</button>
        </div>
      </Modal>

      {/* MODAL MODIFIER */}
      {editItem && <Modal open={!!editItem} onClose={function() { setEditItem(null); }} title={"Modifier — " + editItem.nom}>
        <Field label="Nom *"><input style={inp} value={editItem.nom} onChange={function(e) { setEditItem(Object.assign({}, editItem, { nom: e.target.value })); }} /></Field>
        <Field label="Catégorie">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            {CATEGORIES_EQUIPEMENT.map(function(cat) {
              var active = editItem.categorie === cat.id;
              return <button key={cat.id} onClick={function() { setEditItem(Object.assign({}, editItem, { categorie: cat.id })); }} style={{ padding: "8px 6px", borderRadius: 8, border: "2px solid " + (active ? cat.color : "#e0e0e0"), background: active ? cat.color + "11" : "#fff", cursor: "pointer", fontSize: 12, fontWeight: active ? 700 : 400, color: active ? cat.color : "#555", textAlign: "center" }}>{cat.icon}<br />{cat.label}</button>;
            })}
          </div>
        </Field>
        <Field label="Seuil d'alerte"><input type="number" min="0" style={inp} value={editItem.seuil_alerte || 0} onChange={function(e) { setEditItem(Object.assign({}, editItem, { seuil_alerte: e.target.value })); }} placeholder="0 = désactivé" /></Field>
        <Field label="Notes"><input style={inp} value={editItem.notes || ""} onChange={function(e) { setEditItem(Object.assign({}, editItem, { notes: e.target.value })); }} /></Field>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={function() { setEditItem(null); }} style={btnS}>Annuler</button>
          <button onClick={handleSaveEdit} disabled={saving} style={Object.assign({}, btnP, { opacity: saving ? 0.6 : 1 })}>{saving ? "Enregistrement…" : "Enregistrer"}</button>
        </div>
      </Modal>}
    </div>
  );
}

// ── EMAILS APP ────────────────────────────────────────────────
function EmailsApp() {
  var emailsState = useState([]); var emails = emailsState[0]; var setEmails = emailsState[1];
  var partenairesState = useState([]); var partenaires = partenairesState[0]; var setPartenaires = partenairesState[1];
  var dossiersState = useState([]); var dossiers = dossiersState[0]; var setDossiers = dossiersState[1];
  var loadingState = useState(true); var loading = loadingState[0]; var setLoading = loadingState[1];
  var syncingState = useState(false); var syncing = syncingState[0]; var setSyncing = syncingState[1];
  var selectedState = useState(null); var selected = selectedState[0]; var setSelected = selectedState[1];
  var filterState = useState("tous"); var filter = filterState[0]; var setFilter = filterState[1];
  var filterPartState = useState(""); var filterPart = filterPartState[0]; var setFilterPart = filterPartState[1];
  var filterDossierState = useState(""); var filterDossier = filterDossierState[0]; var setFilterDossier = filterDossierState[1];
  var searchState = useState(""); var search = searchState[0]; var setSearch = searchState[1];
  var composeState = useState(false); var compose = composeState[0]; var setCompose = composeState[1];
  var sendingState = useState(false); var sending = sendingState[0]; var setSending = sendingState[1];
  var toState = useState(""); var to = toState[0]; var setTo = toState[1];
  var subjectState = useState(""); var subject = subjectState[0]; var setSubject = subjectState[1];
  var bodyState = useState(""); var body = bodyState[0]; var setBody = bodyState[1];
  var replyToState = useState(null); var replyTo = replyToState[0]; var setReplyTo = replyToState[1];
  var settingsState = useState(false); var settings = settingsState[0]; var setSettings = settingsState[1];
  var dossierMgrState = useState(false); var dossierMgr = dossierMgrState[0]; var setDossierMgr = dossierMgrState[1];
  var newDossierState = useState(false); var newDossier = newDossierState[0]; var setNewDossier = newDossierState[1];
  var newDossierFormState = useState({ nom: "", couleur: "#C8102E", icone: "📁" }); var newDossierForm = newDossierFormState[0]; var setNewDossierForm = newDossierFormState[1];
  var editDossierState = useState(null); var editDossier = editDossierState[0]; var setEditDossier = editDossierState[1];
  var movingEmailState = useState(null); var movingEmail = movingEmailState[0]; var setMovingEmail = movingEmailState[1];

  var ICONES = ["📁","📂","💼","📊","💰","🏆","📝","🤝","🏠","🏫","📧","⭐","🔴","🟡","🟢"];
  var COULEURS = ["#C8102E","#BA7517","#1D9E75","#185FA5","#534AB7","#888","#1a1a1a","#E24B4A"];

  // Gestionnaire de signatures
  var SIG_KEY = "rcn_signatures";
  var SIG_ACTIVE_KEY = "rcn_signature_active";
  var DEFAULT_SIGS = [{ id: 1, nom: "Par défaut", texte: "\n\n--\nRugby Cung Nhau\nadmin@rugbycungnhau.com", logo: null }];
  var sigsState = useState(DEFAULT_SIGS); var sigs = sigsState[0]; var setSigs = sigsState[1];
  var activeSigIdState = useState(1); var activeSigId = activeSigIdState[0]; var setActiveSigId = activeSigIdState[1];
  useEffect(function() {
    try {
      var saved = localStorage.getItem(SIG_KEY);
      if (saved) setSigs(JSON.parse(saved));
      var savedId = localStorage.getItem(SIG_ACTIVE_KEY);
      if (savedId) setActiveSigId(parseInt(savedId));
    } catch(e) {}
  }, []);
  var editingSigState = useState(null); var editingSig = editingSigState[0]; var setEditingSig = editingSigState[1];
  var newSigState = useState(false); var newSig = newSigState[0]; var setNewSig = newSigState[1];
  var newSigFormState = useState({ nom: "", texte: "", logo: null }); var newSigForm = newSigFormState[0]; var setNewSigForm = newSigFormState[1];

  function saveSigs(list) { setSigs(list); try { localStorage.setItem(SIG_KEY, JSON.stringify(list)); } catch(e) {} }
  function saveActiveSig(id) { setActiveSigId(id); try { localStorage.setItem(SIG_ACTIVE_KEY, String(id)); } catch(e) {} }
  var activeSig = sigs.find(function(s) { return s.id === activeSigId; }) || sigs[0] || { texte: "" };
  var signature = activeSig ? (activeSig.logo ? "" : "") + activeSig.texte : "";

  function handleLogoUpload(file, cb) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(e) { cb(e.target.result); };
    reader.readAsDataURL(file);
  }

  useEffect(function() {
    Promise.all([
      sbFetch("emails", { select: "*", order: "date_reception.desc" }),
      sbFetch("partenaires", { select: "id,nom,contact_email,type", order: "nom.asc" }),
      sbFetch("email_dossiers", { select: "*", order: "nom.asc" }),
    ]).then(function(r) {
      setEmails(r[0]); setPartenaires(r[1]); setDossiers(r[2]); setLoading(false);
    }).catch(function() { setLoading(false); });
  }, []);

  function handleAddDossier() {
    if (!newDossierForm.nom) return;
    sbInsert("email_dossiers", newDossierForm).then(function(rows) {
      setDossiers(dossiers.concat(rows[0]));
      setNewDossier(false); setNewDossierForm({ nom: "", couleur: "#C8102E", icone: "📁" });
    }).catch(function(e) { alert(e.message); });
  }

  function handleDeleteDossier(id) {
    if (!window.confirm("Supprimer ce dossier ? Les emails seront déplacés dans la boîte principale.")) return;
    fetch(SUPABASE_URL + "/rest/v1/email_dossiers?id=eq." + id, { method: "DELETE", headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY } })
      .then(function() { setDossiers(dossiers.filter(function(d) { return d.id !== id; })); });
  }

  function handleSaveEditDossier() {
    sbUpdate("email_dossiers", editDossier.id, { nom: editDossier.nom, couleur: editDossier.couleur, icone: editDossier.icone })
      .then(function() {
        setDossiers(dossiers.map(function(d) { return d.id === editDossier.id ? Object.assign({}, d, editDossier) : d; }));
        setEditDossier(null);
      }).catch(function(e) { alert(e.message); });
  }

  function handleMoveEmail(emailId, dossierId) {
    sbUpdate("emails", emailId, { dossier_id: dossierId || null }).then(function() {
      setEmails(emails.map(function(e) { return e.id === emailId ? Object.assign({}, e, { dossier_id: dossierId || null }) : e; }));
      setMovingEmail(null);
    });
  }

  function handleSync() {
    setSyncing(true);
    sbFetch("emails", { select: "*", order: "date_reception.desc" })
      .then(function(rows) { setEmails(rows || []); setSyncing(false); })
      .catch(function(e) { alert("Erreur : " + e.message); setSyncing(false); });
  }

  function handleSend() {
    if (!to || !subject || !body) { alert("Destinataire, sujet et corps requis."); return; }
    setSending(true);
    var partId = partenaires.find(function(p) { return p.contact_email && p.contact_email.toLowerCase() === to.toLowerCase(); });
    fetch("/api/gmail-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: to, subject: subject, body: body + signature,
        threadId: replyTo ? replyTo.thread_id : null,
        replyToMessageId: replyTo ? replyTo.gmail_id : null,
        partenaireId: partId ? partId.id : null,
      }),
    })
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (d.error) throw new Error(d.error);
        setSending(false); setCompose(false); setReplyTo(null);
        setTo(""); setSubject(""); setBody("");
        return sbFetch("emails", { select: "*", order: "date_reception.desc" });
      })
      .then(function(rows) { setEmails(rows); })
      .catch(function(e) { alert("Erreur envoi : " + e.message); setSending(false); });
  }

  function handleMarkRead(id) {
    sbUpdate("emails", id, { lu: true }).then(function() {
      setEmails(emails.map(function(e) { return e.id === id ? Object.assign({}, e, { lu: true }) : e; }));
    });
  }

  function openReply(email) {
    setReplyTo(email);
    setTo(email.de.match(/<(.+?)>/) ? email.de.match(/<(.+?)>/)[1] : email.de);
    setSubject(email.sujet.startsWith("Re:") ? email.sujet : "Re: " + email.sujet);
    setBody(""); setCompose(true);
  }

  function getPartenaire(id) { return id ? partenaires.find(function(p) { return p.id === id; }) : null; }

  // Détection spam/pub automatique
  function isSpam(email) {
    var sender = (email.de || "").toLowerCase();
    var subj = (email.sujet || "").toLowerCase();
    var cat = (email.categorie || "");
    if (cat === "spam") return true;
    var spamSenders = ["mailer-daemon@googlemail.com","support@greensm.com","vnhuonglt@greensm.com","drive-shares-dm-noreply@google.com","payments-noreply@google.com","postmaster@crownx.com.vn"];
    for (var i = 0; i < spamSenders.length; i++) { if (sender.includes(spamSenders[i])) return true; }
    var spamKeywords = ["delivery status notification","green sm business","[green sm","bùng nổ ưu đãi","share request for"];
    for (var j = 0; j < spamKeywords.length; j++) { if (subj.includes(spamKeywords[j])) return true; }
    return false;
  }

  function isFacture(email) {
    var sender = (email.de || "").toLowerCase();
    var subj = (email.sujet || "").toLowerCase();
    var cat = (email.categorie || "");
    if (cat === "facture") return true;
    var factureSenders = ["einvoice","kiemtrahoadon","meinvoice","easyinvoice","crafthouse","mmvietnam","payments-noreply@google.com","giavinhdanang"];
    for (var i = 0; i < factureSenders.length; i++) { if (sender.includes(factureSenders[i])) return true; }
    var factureKw = ["hóa đơn","hoa don","invoice","m-invoice","tb: xuất hóa đơn","xuất hóa đơn"];
    for (var j = 0; j < factureKw.length; j++) { if (subj.includes(factureKw[j])) return true; }
    return false;
  }

  // Filtrage
  var filtered = emails.filter(function(e) {
    var spam = isSpam(e);
    var facture = isFacture(e) && !spam;
    if (filter === "spam") return spam;
    if (filter === "factures") return facture;
    // Par défaut : masquer spam, mais montrer factures dans "tous"
    if (filter !== "spam" && spam) return false;
    if (filter === "recus" && e.type !== "recu") return false;
    if (filter === "envoyes" && e.type !== "envoye") return false;
    if (filter === "nonlus" && (e.lu || e.type !== "recu")) return false;
    if (filterPart && e.partenaire_id !== filterPart) return false;
    if (filterDossier === "__none__" && e.dossier_id) return false;
    if (filterDossier && filterDossier !== "__none__" && e.dossier_id !== filterDossier) return false;
    if (search) {
      var q = search.toLowerCase();
      if (!(e.sujet||"").toLowerCase().includes(q) && !(e.de||"").toLowerCase().includes(q) && !(e.corps||"").toLowerCase().includes(q)) return false;
    }
    return true;
  });

  var nonLus = emails.filter(function(e) { return !e.lu && e.type === "recu" && !isSpam(e); }).length;
  var spamCount = emails.filter(function(e) { return isSpam(e); }).length;
  var factureCount = emails.filter(function(e) { return isFacture(e) && !isSpam(e); }).length;

  if (loading) return <Spinner />;

  return (
    <div style={{ display: "flex", gap: 0, height: "calc(100vh - 120px)", background: "#fff", border: "1px solid #e0e0e0", borderRadius: 14, overflow: "hidden" }}>

      {/* ── COLONNE GAUCHE : liste emails ── */}
      <div style={{ width: 340, borderRight: "1px solid #e0e0e0", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        {/* Header */}
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #e0e0e0", background: "#1a1a1a" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>📧 Emails</span>
              {nonLus > 0 && <span style={{ background: "#C8102E", color: "#fff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }} title={nonLus + " non lu(s)"}>{nonLus}</span>}
              {spamCount > 0 && <span style={{ background: "#555", color: "#ccc", borderRadius: 20, padding: "1px 8px", fontSize: 10 }} title={spamCount + " spam(s) masqué(s)"}>🚫 {spamCount}</span>}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={handleSync} disabled={syncing} style={{ padding: "4px 10px", borderRadius: 6, border: "none", background: syncing ? "#444" : "#333", color: "#fff", cursor: "pointer", fontSize: 12 }}>{syncing ? "⟳..." : "⟳"}</button>
              <button onClick={function() { setSettings(!settings); setCompose(false); }} title="Signature" style={{ padding: "4px 10px", borderRadius: 6, border: "none", background: settings ? "#C8102E" : "#333", color: "#fff", cursor: "pointer", fontSize: 12 }}>✏️</button>
              <button onClick={function() { setCompose(true); setSettings(false); setReplyTo(null); setTo(""); setSubject(""); setBody(""); }} style={{ padding: "4px 10px", borderRadius: 6, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>✉️ Nouveau</button>
            </div>
          </div>
          {/* Recherche */}
          <input value={search} onChange={function(e) { setSearch(e.target.value); }} placeholder="🔍 Rechercher..." style={{ width: "100%", padding: "7px 10px", borderRadius: 8, border: "none", background: "#333", color: "#fff", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
        </div>
        {/* Panneau signatures */}
        {settings && (
          <div style={{ padding: "12px 14px", borderBottom: "1px solid #e0e0e0", background: "#f9f9f9", maxHeight: 380, overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1a1a1a" }}>✏️ Signatures</span>
              <button onClick={function() { setNewSig(true); setEditingSig(null); setNewSigForm({ nom: "", texte: "\n\n--\n", logo: null }); }} style={{ padding: "3px 8px", borderRadius: 6, border: "none", background: "#C8102E", color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 600 }}>+ Nouvelle</button>
            </div>

            {/* Liste des signatures */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: newSig ? 10 : 0 }}>
              {sigs.map(function(s) {
                var isActive = s.id === activeSigId;
                var isEditing = editingSig && editingSig.id === s.id;
                return (
                  <div key={s.id} style={{ border: "2px solid " + (isActive ? "#C8102E" : "#e0e0e0"), borderRadius: 8, overflow: "hidden", background: "#fff" }}>
                    {/* En-tête */}
                    <div style={{ padding: "7px 10px", display: "flex", alignItems: "center", gap: 8, background: isActive ? "#C8102E08" : "#fff" }}>
                      <input type="radio" checked={isActive} onChange={function() { saveActiveSig(s.id); setEditingSig(null); }} style={{ cursor: "pointer", accentColor: "#C8102E" }} />
                      <span style={{ flex: 1, fontSize: 12, fontWeight: isActive ? 700 : 500, color: isActive ? "#C8102E" : "#333" }}>{s.nom}</span>
                      {s.logo && <img src={s.logo} alt="logo" style={{ height: 18, objectFit: "contain" }} />}
                      <button onClick={function() { setEditingSig(Object.assign({}, s)); setNewSig(false); }} style={{ padding: "2px 7px", borderRadius: 5, border: "1px solid #ddd", background: "#fff", cursor: "pointer", fontSize: 11, color: "#444" }}>✏️</button>
                      {sigs.length > 1 && <button onClick={function() {
                        var newList = sigs.filter(function(x) { return x.id !== s.id; });
                        saveSigs(newList);
                        if (isActive && newList.length > 0) saveActiveSig(newList[0].id);
                      }} style={{ padding: "2px 7px", borderRadius: 5, border: "1px solid #fdd", background: "#fff", cursor: "pointer", fontSize: 11, color: "#E24B4A" }}>🗑️</button>}
                    </div>
                    {/* Édition inline */}
                    {isEditing && (
                      <div style={{ padding: "8px 10px", borderTop: "1px solid #e8e8e8", background: "#fafafa" }}>
                        <input style={Object.assign({}, inp, { fontSize: 12, marginBottom: 6 })} value={editingSig.nom} placeholder="Nom de la signature" onChange={function(e) { setEditingSig(Object.assign({}, editingSig, { nom: e.target.value })); }} />
                        <textarea style={Object.assign({}, inp, { fontSize: 11, fontFamily: "monospace", minHeight: 60, resize: "vertical", marginBottom: 6 })} value={editingSig.texte} onChange={function(e) { setEditingSig(Object.assign({}, editingSig, { texte: e.target.value })); }} />
                        <div style={{ marginBottom: 6 }}>
                          <label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Logo (optionnel)</label>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {editingSig.logo && <img src={editingSig.logo} alt="logo" style={{ height: 28, objectFit: "contain", border: "1px solid #e0e0e0", borderRadius: 4, padding: 2 }} />}
                            <label style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: "pointer", fontSize: 11, color: "#444" }}>
                              📁 {editingSig.logo ? "Changer" : "Ajouter logo"}
                              <input type="file" accept="image/*" style={{ display: "none" }} onChange={function(e) { handleLogoUpload(e.target.files[0], function(data) { setEditingSig(Object.assign({}, editingSig, { logo: data })); }); }} />
                            </label>
                            {editingSig.logo && <button onClick={function() { setEditingSig(Object.assign({}, editingSig, { logo: null })); }} style={{ fontSize: 11, color: "#E24B4A", background: "none", border: "none", cursor: "pointer" }}>✕ Retirer</button>}
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button onClick={function() { setEditingSig(null); }} style={Object.assign({}, btnS, { fontSize: 11 })}>Annuler</button>
                          <button onClick={function() {
                            var updated = sigs.map(function(x) { return x.id === editingSig.id ? editingSig : x; });
                            saveSigs(updated); setEditingSig(null);
                          }} style={Object.assign({}, btnP, { fontSize: 11 })}>Enregistrer</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Nouvelle signature */}
            {newSig && (
              <div style={{ border: "2px solid #C8102E44", borderRadius: 8, padding: "10px", background: "#fff", marginTop: 6 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#C8102E", marginBottom: 8 }}>Nouvelle signature</div>
                <input style={Object.assign({}, inp, { fontSize: 12, marginBottom: 6 })} value={newSigForm.nom} placeholder="Nom (ex: Formelle, Courte...)" onChange={function(e) { setNewSigForm(Object.assign({}, newSigForm, { nom: e.target.value })); }} />
                <textarea style={Object.assign({}, inp, { fontSize: 11, fontFamily: "monospace", minHeight: 60, resize: "vertical", marginBottom: 6 })} value={newSigForm.texte} onChange={function(e) { setNewSigForm(Object.assign({}, newSigForm, { texte: e.target.value })); }} />
                <div style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {newSigForm.logo && <img src={newSigForm.logo} alt="logo" style={{ height: 28, objectFit: "contain", border: "1px solid #e0e0e0", borderRadius: 4, padding: 2 }} />}
                    <label style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: "pointer", fontSize: 11, color: "#444" }}>
                      📁 {newSigForm.logo ? "Changer logo" : "Ajouter logo"}
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={function(e) { handleLogoUpload(e.target.files[0], function(data) { setNewSigForm(Object.assign({}, newSigForm, { logo: data })); }); }} />
                    </label>
                    {newSigForm.logo && <button onClick={function() { setNewSigForm(Object.assign({}, newSigForm, { logo: null })); }} style={{ fontSize: 11, color: "#E24B4A", background: "none", border: "none", cursor: "pointer" }}>✕</button>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                  <button onClick={function() { setNewSig(false); }} style={Object.assign({}, btnS, { fontSize: 11 })}>Annuler</button>
                  <button onClick={function() {
                    if (!newSigForm.nom) return;
                    var maxId = sigs.reduce(function(m, s) { return Math.max(m, s.id); }, 0);
                    var newList = sigs.concat(Object.assign({}, newSigForm, { id: maxId + 1 }));
                    saveSigs(newList); setNewSig(false); setNewSigForm({ nom: "", texte: "\n\n--\n", logo: null });
                  }} disabled={!newSigForm.nom} style={Object.assign({}, btnP, { fontSize: 11, opacity: newSigForm.nom ? 1 : 0.5 })}>Créer</button>
                </div>
              </div>
            )}
          </div>
        )}
        {/* Filtres */}
        <div style={{ padding: "8px 12px", borderBottom: "1px solid #e0e0e0", display: "flex", gap: 5, flexWrap: "wrap" }}>
          {[
            ["tous", "📬 Tous", emails.filter(function(e) { return !isSpam(e); }).length, "#1a1a1a"],
            ["recus", "↙ Reçus", emails.filter(function(e) { return e.type === "recu" && !isSpam(e); }).length, "#1a1a1a"],
            ["envoyes", "↗ Envoyés", emails.filter(function(e) { return e.type === "envoye"; }).length, "#1a1a1a"],
            ["nonlus", "🔴 Non lus", nonLus, "#C8102E"],
            ["factures", "🧾 Factures", factureCount, "#BA7517"],
            ["spam", "🚫 Spam", spamCount, "#888"],
          ].map(function(f) {
            var active = filter === f[0];
            var accentColor = f[3];
            return (
              <button key={f[0]} onClick={function() { setFilter(f[0]); }} style={{ padding: "3px 9px", borderRadius: 20, border: "1px solid " + (active ? accentColor : "#e0e0e0"), background: active ? accentColor : "#fff", color: active ? "#fff" : "#555", cursor: "pointer", fontSize: 11, fontWeight: active ? 600 : 400, display: "flex", alignItems: "center", gap: 4, opacity: f[2] === 0 && !active ? 0.5 : 1 }}>
                {f[1]} {f[2] > 0 && <span style={{ background: active ? "rgba(255,255,255,0.25)" : "#eee", borderRadius: 20, padding: "0 5px", fontSize: 10, fontWeight: 700 }}>{f[2]}</span>}
              </button>
            );
          })}
        </div>
        {/* Filtre partenaire */}
        <div style={{ padding: "6px 12px", borderBottom: "1px solid #e0e0e0" }}>
          <select style={Object.assign({}, sel, { fontSize: 12 })} value={filterPart} onChange={function(e) { setFilterPart(e.target.value); }}>
            <option value="">Tous les partenaires</option>
            {partenaires.filter(function(p) { return emails.some(function(e) { return e.partenaire_id === p.id; }); }).map(function(p) {
              return <option key={p.id} value={p.id}>{p.nom}</option>;
            })}
          </select>
        </div>

        {/* Dossiers */}
        <div style={{ padding: "8px 12px", borderBottom: "1px solid #e0e0e0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 1 }}>Dossiers</span>
            <button onClick={function() { setDossierMgr(!dossierMgr); }} style={{ padding: "2px 6px", borderRadius: 5, border: "none", background: dossierMgr ? "#C8102E" : "#333", color: "#fff", cursor: "pointer", fontSize: 10 }}>⚙️</button>
          </div>
          {/* Liste dossiers filtrables */}
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <div onClick={function() { setFilterDossier(""); }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 8px", borderRadius: 6, cursor: "pointer", background: !filterDossier ? "#C8102E11" : "transparent", fontWeight: !filterDossier ? 700 : 400 }}>
              <span style={{ fontSize: 13 }}>📬</span>
              <span style={{ fontSize: 12, color: !filterDossier ? "#C8102E" : "#555", flex: 1 }}>Tous les emails</span>
              <span style={{ fontSize: 10, color: "#aaa" }}>{emails.length}</span>
            </div>
            <div onClick={function() { setFilterDossier("__none__"); }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 8px", borderRadius: 6, cursor: "pointer", background: filterDossier === "__none__" ? "#C8102E11" : "transparent" }}>
              <span style={{ fontSize: 13 }}>📥</span>
              <span style={{ fontSize: 12, color: filterDossier === "__none__" ? "#C8102E" : "#555", flex: 1 }}>Non classés</span>
              <span style={{ fontSize: 10, color: "#aaa" }}>{emails.filter(function(e) { return !e.dossier_id; }).length}</span>
            </div>
            {dossiers.map(function(d) {
              var count = emails.filter(function(e) { return e.dossier_id === d.id; }).length;
              var active = filterDossier === d.id;
              return (
                <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 8px", borderRadius: 6, cursor: "pointer", background: active ? d.couleur + "22" : "transparent" }} onClick={function() { setFilterDossier(active ? "" : d.id); }}>
                  <span style={{ fontSize: 13 }}>{d.icone}</span>
                  <span style={{ fontSize: 12, color: active ? d.couleur : "#555", flex: 1, fontWeight: active ? 700 : 400 }}>{d.nom}</span>
                  <span style={{ fontSize: 10, color: "#aaa" }}>{count}</span>
                </div>
              );
            })}
          </div>

          {/* Gestionnaire dossiers */}
          {dossierMgr && (
            <div style={{ marginTop: 8, padding: "10px", background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>Gérer les dossiers</div>
              {dossiers.map(function(d) {
                var isEditing = editDossier && editDossier.id === d.id;
                return (
                  <div key={d.id} style={{ marginBottom: 6 }}>
                    {isEditing ? (
                      <div style={{ background: "#f4f4f4", borderRadius: 6, padding: 8 }}>
                        <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                          <input style={Object.assign({}, inp, { fontSize: 12, flex: 1 })} value={editDossier.nom} onChange={function(e) { setEditDossier(Object.assign({}, editDossier, { nom: e.target.value })); }} />
                        </div>
                        <div style={{ display: "flex", gap: 4, marginBottom: 6, flexWrap: "wrap" }}>
                          {ICONES.map(function(ic) { return <span key={ic} onClick={function() { setEditDossier(Object.assign({}, editDossier, { icone: ic })); }} style={{ fontSize: 16, cursor: "pointer", opacity: editDossier.icone === ic ? 1 : 0.4, padding: 2 }}>{ic}</span>; })}
                        </div>
                        <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                          {COULEURS.map(function(c) { return <div key={c} onClick={function() { setEditDossier(Object.assign({}, editDossier, { couleur: c })); }} style={{ width: 18, height: 18, borderRadius: "50%", background: c, cursor: "pointer", border: editDossier.couleur === c ? "2px solid #000" : "2px solid transparent" }} />; })}
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                          <button onClick={function() { setEditDossier(null); }} style={Object.assign({}, btnS, { fontSize: 11, flex: 1 })}>Annuler</button>
                          <button onClick={handleSaveEditDossier} style={Object.assign({}, btnP, { fontSize: 11, flex: 1 })}>Sauver</button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 6px", borderRadius: 6, background: "#f4f4f4" }}>
                        <span style={{ color: d.couleur }}>{d.icone}</span>
                        <span style={{ fontSize: 11, flex: 1, color: "#333" }}>{d.nom}</span>
                        <button onClick={function() { setEditDossier(Object.assign({}, d)); }} style={{ padding: "1px 5px", borderRadius: 4, border: "1px solid #ddd", background: "#fff", cursor: "pointer", fontSize: 10 }}>✏️</button>
                        <button onClick={function() { handleDeleteDossier(d.id); }} style={{ padding: "1px 5px", borderRadius: 4, border: "1px solid #fdd", background: "#fff", cursor: "pointer", fontSize: 10, color: "#E24B4A" }}>🗑️</button>
                      </div>
                    )}
                  </div>
                );
              })}
              {newDossier ? (
                <div style={{ background: "#f4f4f4", borderRadius: 6, padding: 8, marginTop: 6 }}>
                  <input style={Object.assign({}, inp, { fontSize: 12, marginBottom: 6 })} value={newDossierForm.nom} placeholder="Nom du dossier" onChange={function(e) { setNewDossierForm(Object.assign({}, newDossierForm, { nom: e.target.value })); }} />
                  <div style={{ display: "flex", gap: 4, marginBottom: 6, flexWrap: "wrap" }}>
                    {ICONES.map(function(ic) { return <span key={ic} onClick={function() { setNewDossierForm(Object.assign({}, newDossierForm, { icone: ic })); }} style={{ fontSize: 16, cursor: "pointer", opacity: newDossierForm.icone === ic ? 1 : 0.4, padding: 2 }}>{ic}</span>; })}
                  </div>
                  <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                    {COULEURS.map(function(c) { return <div key={c} onClick={function() { setNewDossierForm(Object.assign({}, newDossierForm, { couleur: c })); }} style={{ width: 18, height: 18, borderRadius: "50%", background: c, cursor: "pointer", border: newDossierForm.couleur === c ? "2px solid #000" : "2px solid transparent" }} />; })}
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={function() { setNewDossier(false); }} style={Object.assign({}, btnS, { fontSize: 11, flex: 1 })}>Annuler</button>
                    <button onClick={handleAddDossier} disabled={!newDossierForm.nom} style={Object.assign({}, btnP, { fontSize: 11, flex: 1, opacity: newDossierForm.nom ? 1 : 0.5 })}>Créer</button>
                  </div>
                </div>
              ) : (
                <button onClick={function() { setNewDossier(true); }} style={{ width: "100%", marginTop: 6, padding: "5px", borderRadius: 6, border: "1px dashed #C8102E", background: "transparent", color: "#C8102E", cursor: "pointer", fontSize: 11, fontWeight: 600 }}>+ Nouveau dossier</button>
              )}
            </div>
          )}
        </div>
        {/* Liste */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: 32, textAlign: "center", color: "#aaa", fontSize: 13 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{filter === "nonlus" ? "🎉" : filter === "spam" ? "✅" : "📭"}</div>
              <div>{filter === "nonlus" ? "Aucun email non lu !" : filter === "spam" ? "Aucun spam détecté" : "Aucun email"}</div>
            </div>
          ) : filtered.map(function(email) {
            var isSelected = selected && selected.id === email.id;
            var part = getPartenaire(email.partenaire_id);
            var spam = isSpam(email);
            var facture = isFacture(email) && !spam;
            var unread = !email.lu && email.type === "recu" && !spam;
            var dateStr = email.date_reception ? (function() {
              var d = new Date(email.date_reception);
              var now = new Date();
              var diffDays = Math.floor((now - d) / 86400000);
              if (diffDays === 0) return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
              if (diffDays < 7) return d.toLocaleDateString("fr-FR", { weekday: "short", hour: "2-digit", minute: "2-digit" });
              return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
            })() : "";
            var senderName = email.type === "recu"
              ? ((email.de || "").match(/^"?([^"<]+)"?\s*</) ? (email.de || "").match(/^"?([^"<]+)"?\s*</)[1].trim() : (email.de || "").split("@")[0])
              : (email.a || "");
            return (
              <div key={email.id} onClick={function() { setSelected(email); setCompose(false); if (!email.lu && !spam) handleMarkRead(email.id); }} style={{ padding: "10px 14px", borderBottom: "1px solid #f0f0f0", cursor: "pointer", background: isSelected ? "#C8102E08" : unread ? "#fffbfb" : "#fff", borderLeft: "3px solid " + (isSelected ? "#C8102E" : unread ? "#C8102E" : facture ? "#BA751733" : spam ? "#ddd" : "transparent"), transition: "background 0.1s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                  <span style={{ fontSize: 12, fontWeight: unread ? 700 : 500, color: spam ? "#aaa" : "#1a1a1a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 185 }}>{senderName}</span>
                  <span style={{ fontSize: 10, color: "#bbb", flexShrink: 0, marginLeft: 6 }}>{dateStr}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: unread ? 700 : 400, color: spam ? "#aaa" : "#1a1a1a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: 2 }}>{email.sujet || "(sans objet)"}</div>
                <div style={{ fontSize: 11, color: "#bbb", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{(email.corps || "").replace(/\n/g, " ").substring(0, 70)}</div>
                <div style={{ marginTop: 4, display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {part && <span style={{ fontSize: 10, background: "#C8102E11", color: "#C8102E", borderRadius: 10, padding: "1px 7px", fontWeight: 600 }}>🏢 {part.nom}</span>}
                  {email.importance === "urgent" && <span style={{ fontSize: 10, background: "#C8102E", color: "#fff", borderRadius: 10, padding: "1px 7px", fontWeight: 700 }}>🔴 Urgent</span>}
                  {email.importance === "important" && <span style={{ fontSize: 10, background: "#BA751722", color: "#BA7517", borderRadius: 10, padding: "1px 7px", fontWeight: 700 }}>🟡 Important</span>}
                  {facture && <span style={{ fontSize: 10, background: "#BA751711", color: "#BA7517", borderRadius: 10, padding: "1px 7px" }}>🧾 Facture</span>}
                  {spam && <span style={{ fontSize: 10, background: "#f4f4f4", color: "#aaa", borderRadius: 10, padding: "1px 7px" }}>🚫 Spam</span>}
                  {email.dossier_id && (function() { var d = dossiers.find(function(x) { return x.id === email.dossier_id; }); return d ? <span style={{ fontSize: 10, background: d.couleur + "18", color: d.couleur, borderRadius: 10, padding: "1px 7px", fontWeight: 600 }}>{d.icone} {d.nom}</span> : null; })()}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── COLONNE DROITE : contenu email / composition ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {compose ? (
          /* Composition */
          <div style={{ flex: 1, padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1a1a", marginBottom: 4 }}>{replyTo ? "↩ Répondre" : "✉️ Nouveau message"}</div>
            <Field label="À"><input style={inp} value={to} onChange={function(e) { setTo(e.target.value); }} placeholder="destinataire@email.com" /></Field>
            <Field label="Sujet"><input style={inp} value={subject} onChange={function(e) { setSubject(e.target.value); }} /></Field>
            <Field label="Message">
              <textarea style={Object.assign({}, inp, { minHeight: 200, resize: "vertical", fontFamily: "system-ui" })} value={body} onChange={function(e) { setBody(e.target.value); }} placeholder="Votre message..." />
            </Field>
            <div style={{ background: "#f4f4f4", padding: "8px 12px", borderRadius: 8, fontSize: 12, color: "#888" }}>
              {activeSig && activeSig.logo && <img src={activeSig.logo} alt="logo" style={{ height: 32, objectFit: "contain", display: "block", marginBottom: 6 }} />}
              <div style={{ fontFamily: "monospace", whiteSpace: "pre-wrap" }}>{signature}</div>
              {sigs.length > 1 && (
                <select value={activeSigId} onChange={function(e) { saveActiveSig(parseInt(e.target.value)); }} style={{ marginTop: 8, fontSize: 11, padding: "3px 6px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: "pointer" }}>
                  {sigs.map(function(s) { return <option key={s.id} value={s.id}>{s.nom}</option>; })}
                </select>
              )}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={function() { setCompose(false); setReplyTo(null); }} style={btnS}>Annuler</button>
              <button onClick={handleSend} disabled={sending} style={Object.assign({}, btnP, { opacity: sending ? 0.6 : 1 })}>{sending ? "Envoi..." : "📤 Envoyer"}</button>
            </div>
          </div>
        ) : selected ? (
          /* Lecture email */
          <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ margin: "0 0 12px", fontSize: 20, fontWeight: 700, color: "#1a1a1a" }}>{selected.sujet || "(sans objet)"}</h2>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 13, color: "#444" }}><strong>De :</strong> {selected.de}</div>
                  <div style={{ fontSize: 13, color: "#444" }}><strong>À :</strong> {selected.a}</div>
                  <div style={{ fontSize: 12, color: "#aaa", marginTop: 4 }}>{selected.date_reception ? new Date(selected.date_reception).toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : ""}</div>
                  {getPartenaire(selected.partenaire_id) && <div style={{ marginTop: 6 }}><span style={{ fontSize: 11, background: "#C8102E11", color: "#C8102E", borderRadius: 10, padding: "2px 8px", fontWeight: 600 }}>🏢 {getPartenaire(selected.partenaire_id).nom}</span></div>}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", position: "relative" }}>
                  {/* Tags importance */}
                  <div style={{ display: "flex", gap: 4 }}>
                    {[
                      { key: "urgent", label: "🔴 Urgent", color: "#C8102E" },
                      { key: "important", label: "🟡 Important", color: "#BA7517" },
                      { key: "normal", label: "⚪ Normal", color: "#888" },
                    ].map(function(tag) {
                      var active = (selected.importance || "normal") === tag.key;
                      return (
                        <button key={tag.key} onClick={function() {
                          sbUpdate("emails", selected.id, { importance: tag.key }).then(function() {
                            setEmails(emails.map(function(e) { return e.id === selected.id ? Object.assign({}, e, { importance: tag.key }) : e; }));
                            setSelected(Object.assign({}, selected, { importance: tag.key }));
                          });
                        }} style={{ padding: "4px 10px", borderRadius: 20, border: "2px solid " + (active ? tag.color : "#e0e0e0"), background: active ? tag.color + "18" : "#fff", color: active ? tag.color : "#888", cursor: "pointer", fontSize: 11, fontWeight: active ? 700 : 400 }}>{tag.label}</button>
                      );
                    })}
                  </div>
                  {selected.type === "recu" && <button onClick={function() { openReply(selected); }} style={Object.assign({}, btnA, { fontSize: 13 })}>↩ Répondre</button>}
                  <button onClick={function() { setMovingEmail(selected.id === movingEmail ? null : selected.id); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #e0e0e0", background: movingEmail === selected.id ? "#f4f4f4" : "#fff", cursor: "pointer", fontSize: 13, color: "#444" }}>📁 Dossier</button>
                  {movingEmail === selected.id && (
                    <div style={{ position: "absolute", right: 0, top: "100%", background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.1)", zIndex: 100, minWidth: 180, padding: 6 }}>
                      <div onClick={function() { handleMoveEmail(selected.id, null); setSelected(Object.assign({}, selected, { dossier_id: null })); }} style={{ padding: "6px 10px", cursor: "pointer", fontSize: 13, borderRadius: 6, display: "flex", alignItems: "center", gap: 8 }}
                        onMouseEnter={function(e) { e.currentTarget.style.background = "#f4f4f4"; }} onMouseLeave={function(e) { e.currentTarget.style.background = ""; }}>
                        <span>📥</span> Non classé
                      </div>
                      {dossiers.map(function(d) {
                        var active = selected.dossier_id === d.id;
                        return <div key={d.id} onClick={function() { handleMoveEmail(selected.id, d.id); setSelected(Object.assign({}, selected, { dossier_id: d.id })); }} style={{ padding: "6px 10px", cursor: "pointer", fontSize: 13, borderRadius: 6, display: "flex", alignItems: "center", gap: 8, background: active ? d.couleur + "11" : "transparent", fontWeight: active ? 700 : 400 }}
                          onMouseEnter={function(e) { if (!active) e.currentTarget.style.background = "#f4f4f4"; }} onMouseLeave={function(e) { if (!active) e.currentTarget.style.background = ""; }}>
                          <span>{d.icone}</span> <span style={{ color: active ? d.couleur : "#333" }}>{d.nom}</span>
                          {active && <span style={{ marginLeft: "auto", color: d.couleur }}>✓</span>}
                        </div>;
                      })}
                    </div>
                  )}
                  <button onClick={function() {
                    var newLu = !selected.lu;
                    sbUpdate("emails", selected.id, { lu: newLu }).then(function() {
                      setEmails(emails.map(function(e) { return e.id === selected.id ? Object.assign({}, e, { lu: newLu }) : e; }));
                      setSelected(Object.assign({}, selected, { lu: newLu }));
                    });
                  }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #e0e0e0", background: "#fff", cursor: "pointer", fontSize: 13, color: "#444" }}>
                    {selected.lu ? "🔵 Marquer non lu" : "✓ Marquer lu"}
                  </button>
                </div>
              </div>
            </div>
            <div style={{ borderTop: "1px solid #e0e0e0", paddingTop: 20 }}>
              <div style={{ fontSize: 14, color: "#333", lineHeight: 1.7, whiteSpace: "pre-wrap", fontFamily: "system-ui" }}>{selected.corps || "(corps vide)"}</div>
            </div>
          </div>
        ) : (
          /* Placeholder */
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12, color: "#ccc" }}>
            <span style={{ fontSize: 48 }}>📧</span>
            <span style={{ fontSize: 14 }}>Sélectionnez un email pour le lire</span>
            <button onClick={function() { setCompose(true); }} style={Object.assign({}, btnA, { fontSize: 13 })}>✉️ Nouveau message</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── MA SEMAINE ─────────────────────────────────────────────────
function MaSemaine() {
  var s = useState(null); var data = s[0]; var setData = s[1];
  var ls = useState(true); var loading = ls[0]; var setLoading = ls[1];

  useEffect(function() {
    var today = new Date();
    var todayStr = today.toISOString().split("T")[0];
    // Trouver lundi de la semaine courante
    var dayOfWeek = today.getDay(); // 0=dim, 1=lun...
    var diff = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek);
    var monday = new Date(today); monday.setDate(today.getDate() + diff);
    var sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
    var monStr = monday.toISOString().split("T")[0];
    var sunStr = sunday.toISOString().split("T")[0];
    var limit14 = new Date(today); limit14.setDate(today.getDate() - 14);
    var limit14Str = limit14.toISOString().split("T")[0];

    Promise.all([
      sbFetch("evenements", { select: "*", filter: "date_debut=gte." + monStr + "&date_debut=lte." + sunStr }),
      sbFetch("actions_partenaires", { select: "*", order: "date_prevue.asc" }),
      sbFetch("partenaires", { select: "*" }),
      sbFetch("emails", { select: "id,de,sujet,date_reception,partenaire_id", filter: "type=eq.recu", order: "date_reception.desc" }),
      sbFetch("coaches", { select: "*", filter: "statut=eq.Actif" }),
      sbFetch("evenements", { select: "*", filter: "date_debut=gte." + todayStr + "&date_debut=lte." + sunStr }),
    ]).then(function(r) {
      var evtsSemaine = r[0] || [];
      var allActions = r[1] || [];
      var allParts = r[2] || [];
      var allEmails = r[3] || [];
      var coaches = r[4] || [];
      var evtsWeekend = r[5] || [];

      // Calculer derniere_interaction pour chaque partenaire
      var partsActifs = allParts.filter(function(p) {
        return p.statut === "Actif" || p.statut === "A relancer" || p.statut === "Prospect";
      });

      var partsAvecRelance = partsActifs.map(function(p) {
        var actionsPartenaire = allActions.filter(function(a) { return a.partenaire_id === p.id; });
        var emailsPartenaire = allEmails.filter(function(e) { return e.partenaire_id === p.id; });

        var lastActionDate = actionsPartenaire
          .filter(function(a) { return a.statut === "Confirme" && a.date_prevue; })
          .map(function(a) { return a.date_prevue; })
          .sort().pop() || null;

        var lastEmailDate = emailsPartenaire
          .map(function(e) { return e.date_reception ? e.date_reception.split("T")[0] : null; })
          .filter(Boolean).sort().pop() || null;

        var lastContact = null;
        if (lastActionDate && lastEmailDate) {
          lastContact = lastActionDate > lastEmailDate ? lastActionDate : lastEmailDate;
        } else {
          lastContact = lastActionDate || lastEmailDate;
        }

        var prochaine = allActions
          .filter(function(a) { return a.partenaire_id === p.id && a.statut === "En attente"; })
          .sort(function(a, b) { return a.date_prevue > b.date_prevue ? 1 : -1; })[0] || null;

        var joursDepuis = lastContact ? Math.floor((new Date(todayStr) - new Date(lastContact)) / 86400000) : null;
        var aRelancer = !lastContact || joursDepuis >= 14;

        return Object.assign({}, p, {
          lastContact: lastContact,
          joursDepuis: joursDepuis,
          prochaine: prochaine,
          aRelancer: aRelancer,
        });
      });

      var relances = partsAvecRelance.filter(function(p) { return p.aRelancer; })
        .sort(function(a, b) {
          if (a.joursDepuis === null && b.joursDepuis === null) return a.nom > b.nom ? 1 : -1;
          if (a.joursDepuis === null) return -1;
          if (b.joursDepuis === null) return 1;
          return b.joursDepuis - a.joursDepuis;
        });

      // Séances du weekend (samedi-dimanche) avec coaches
      var saturday = new Date(monday); saturday.setDate(monday.getDate() + 5);
      var satStr = saturday.toISOString().split("T")[0];
      var evtsWeekendFinal = evtsSemaine.filter(function(e) {
        var d = e.date_debut ? e.date_debut.split("T")[0] : "";
        return d >= satStr;
      });

      setData({
        evtsMardi: evtsSemaine.filter(function(e) {
          var d = e.date_debut ? e.date_debut.split("T")[0] : "";
          return d === new Date(monday.getTime() + 1 * 86400000).toISOString().split("T")[0];
        }),
        evtsShelters: evtsSemaine.filter(function(e) {
          return (e.type || "").toLowerCase().indexOf("shelter") >= 0 ||
                 (e.type || "").toLowerCase().indexOf("orphelinat") >= 0 ||
                 (e.lieu || "").toLowerCase().indexOf("shelter") >= 0;
        }),
        relances: relances,
        evtsWeekend: evtsWeekendFinal,
        coaches: coaches,
        allActions: allActions,
        allParts: allParts,
      });
      setLoading(false);
    }).catch(function(e) { console.error(e); setLoading(false); });
  }, []);

  if (loading || !data) return <Spinner />;

  var today = new Date();
  var todayStr = today.toISOString().split("T")[0];
  var dayOfWeek = today.getDay();
  var diff = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek);
  var monday = new Date(today); monday.setDate(today.getDate() + diff);
  var tuesday = new Date(monday); tuesday.setDate(monday.getDate() + 1);
  var tuesdayStr = tuesday.toISOString().split("T")[0];
  var saturdayStr = new Date(monday.getTime() + 5 * 86400000).toISOString().split("T")[0];
  var sundayStr = new Date(monday.getTime() + 6 * 86400000).toISOString().split("T")[0];

  var MOIS_FR = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];
  function fmtDate(d) {
    if (!d) return "—";
    var parts = d.split("T")[0].split("-");
    return parseInt(parts[2],10) + " " + MOIS_FR[parseInt(parts[1],10)-1];
  }

  var colStyle = {
    flex: 1,
    minWidth: 0,
    background: "#fff",
    borderRadius: 12,
    border: "1px solid #e0e0e0",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  };
  var colHeaderStyle = function(color) {
    return { background: color, padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" };
  };
  var colBodyStyle = { padding: "12px 14px", display: "flex", flexDirection: "column", gap: 8, overflowY: "auto", flex: 1 };

  var cardStyle = {
    background: "#f9f9f9",
    border: "1px solid #efefef",
    borderRadius: 8,
    padding: "10px 12px",
  };

  // Shelters — séances orphelinats (mardi)
  var sheltersList = data.allParts.filter(function(p) { return p.type === "Shelter"; });
  var actionsONG = data.allActions.filter(function(a) {
    var p = data.allParts.find(function(x) { return x.id === a.partenaire_id; });
    return p && (p.type === "Shelter" || p.type === "ONG") && a.statut === "En attente";
  }).sort(function(a,b){ return a.date_prevue > b.date_prevue ? 1 : -1; });

  // Relances semaine (mercredi-jeudi)
  var relancesSemaine = (data.relances || []).slice(0, 10);

  // Évènements weekend
  var evtsWeekend = data.evtsWeekend || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a1a1a", margin: 0 }}>📅 Ma Semaine</h2>
        <span style={{ fontSize: 13, color: "#888" }}>
          Semaine du {fmtDate(new Date(monday).toISOString())} au {fmtDate(new Date(monday.getTime() + 6 * 86400000).toISOString())}
        </span>
      </div>

      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>

        {/* ─── COLONNE 1 : MARDI — Orphelinats & séances ─── */}
        <div style={colStyle}>
          <div style={colHeaderStyle("#185FA5")}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>📅 Mardi</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>Orphelinats · Organisation des séances</div>
            </div>
          </div>
          <div style={colBodyStyle}>
            {/* Prochaines actions Shelters / ONG */}
            {actionsONG.length > 0 && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Actions à faire</div>
                {actionsONG.slice(0, 6).map(function(a) {
                  var p = data.allParts.find(function(x) { return x.id === a.partenaire_id; });
                  var isLate = a.date_prevue && a.date_prevue < todayStr;
                  return (
                    <div key={a.id} style={Object.assign({}, cardStyle, { borderLeft: "3px solid " + (isLate ? "#C8102E" : "#185FA5") })}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>{a.titre}</div>
                      <div style={{ fontSize: 11, color: "#888", marginTop: 3 }}>
                        {p ? p.nom + " · " : ""}{a.type}{a.date_prevue ? " · " + fmtDate(a.date_prevue) : ""}
                        {isLate && <span style={{ marginLeft: 6, color: "#C8102E", fontWeight: 700 }}>En retard</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Shelters actifs */}
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6, marginTop: 4 }}>Shelters suivis</div>
              {sheltersList.filter(function(p) { return p.statut === "Actif"; }).length === 0
                ? <div style={{ fontSize: 12, color: "#aaa" }}>Aucun shelter actif</div>
                : sheltersList.filter(function(p) { return p.statut === "Actif"; }).map(function(p) {
                  var prochaineEvt = data.allActions.filter(function(a) { return a.partenaire_id === p.id && a.statut === "En attente"; })
                    .sort(function(a,b){ return a.date_prevue > b.date_prevue ? 1 : -1; })[0];
                  return (
                    <div key={p.id} style={cardStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#185FA5", flexShrink: 0 }} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>{p.nom}</div>
                          {p.contact_nom && <div style={{ fontSize: 11, color: "#aaa" }}>{p.contact_nom}</div>}
                          {prochaineEvt && <div style={{ fontSize: 11, color: "#185FA5", marginTop: 2 }}>⏳ {prochaineEvt.titre} · {fmtDate(prochaineEvt.date_prevue)}</div>}
                        </div>
                      </div>
                    </div>
                  );
                })
              }
            </div>

            {actionsONG.length === 0 && sheltersList.filter(function(p) { return p.statut === "Actif"; }).length === 0 && (
              <div style={{ fontSize: 13, color: "#aaa", textAlign: "center", padding: "20px 0" }}>Aucune action orphelinat cette semaine 🎉</div>
            )}
          </div>
        </div>

        {/* ─── COLONNE 2 : MERCREDI-JEUDI — Relances partenaires ─── */}
        <div style={colStyle}>
          <div style={colHeaderStyle("#9B1C1C")}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>📞 Mercredi – Jeudi</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>Relances partenaires · RDV · Présentations</div>
            </div>
            {relancesSemaine.length > 0 && (
              <span style={{ background: "#C8102E", color: "#fff", borderRadius: 20, padding: "2px 10px", fontSize: 12, fontWeight: 700 }}>
                {relancesSemaine.length} à relancer
              </span>
            )}
          </div>
          <div style={colBodyStyle}>
            {relancesSemaine.length === 0 ? (
              <div style={{ fontSize: 13, color: "#aaa", textAlign: "center", padding: "20px 0" }}>Tous les partenaires sont à jour ✅</div>
            ) : (
              relancesSemaine.map(function(p) {
                var urgence = p.joursDepuis === null ? "jamais" : p.joursDepuis >= 30 ? "critique" : "relance";
                var couleur = urgence === "jamais" ? "#7B2D8B" : urgence === "critique" ? "#C8102E" : "#BA7517";
                return (
                  <div key={p.id} style={Object.assign({}, cardStyle, { borderLeft: "3px solid " + couleur })}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.nom}</div>
                        <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>
                          {p.type}{p.contact_nom ? " · " + p.contact_nom : ""}
                        </div>
                        <div style={{ fontSize: 11, marginTop: 4, color: couleur, fontWeight: 600 }}>
                          {p.joursDepuis === null ? "⚠️ Jamais contacté" : "Dernier contact : il y a " + p.joursDepuis + " j"}
                        </div>
                        {p.prochaine && (
                          <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>
                            ➡️ {p.prochaine.titre} · {fmtDate(p.prochaine.date_prevue)}
                          </div>
                        )}
                      </div>
                      <div style={{ flexShrink: 0 }}>
                        <span style={{ background: couleur + "18", color: couleur, borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 700, border: "1px solid " + couleur + "44" }}>
                          {urgence === "jamais" ? "Jamais" : urgence === "critique" ? "Critique" : "À relancer"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ─── COLONNE 3 : VENDREDI — Logistique weekend ─── */}
        <div style={colStyle}>
          <div style={colHeaderStyle("#1D9E75")}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>🏉 Vendredi</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>Séances weekend · Confirmations coaches</div>
            </div>
          </div>
          <div style={colBodyStyle}>
            {evtsWeekend.length === 0 ? (
              <div style={{ fontSize: 13, color: "#aaa", textAlign: "center", padding: "20px 0" }}>Pas de séance ce weekend 😴</div>
            ) : (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Séances à venir</div>
                {evtsWeekend.map(function(e) {
                  var dateStr = e.date_debut ? e.date_debut.split("T")[0] : "";
                  var isSat = dateStr === saturdayStr;
                  var daysLeft = Math.ceil((new Date(dateStr) - today) / 86400000);
                  var conf = e.confirmation_statut;
                  var confColor = conf === "Confirmé" || conf === "Confirme" ? "#1D9E75" : conf === "Annulé" ? "#C8102E" : "#BA7517";
                  return (
                    <div key={e.id} style={Object.assign({}, cardStyle, { borderLeft: "3px solid " + confColor, marginBottom: 6 })}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, background: isSat ? "#1D9E7520" : "#18375820", color: isSat ? "#1D9E75" : "#185FA5", borderRadius: 6, padding: "1px 7px" }}>
                          {isSat ? "SAM" : "DIM"}
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", flex: 1 }}>{e.titre}</span>
                      </div>
                      {e.lieu && <div style={{ fontSize: 11, color: "#888" }}>📍 {e.lieu}</div>}
                      {e.nombre_enfants_presents > 0 && <div style={{ fontSize: 11, color: "#1D9E75", marginTop: 2 }}>👦 {e.nombre_enfants_presents} enfants</div>}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
                        <span style={{ fontSize: 11, color: confColor, fontWeight: 600 }}>
                          {conf === "Confirmé" || conf === "Confirme" ? "✅ Confirmé" : conf === "Annulé" ? "❌ Annulé" : "⏳ En attente"}
                        </span>
                        <span style={{ fontSize: 11, color: daysLeft <= 2 ? "#C8102E" : "#aaa", fontWeight: daysLeft <= 2 ? 700 : 400 }}>
                          {daysLeft === 0 ? "Aujourd'hui" : daysLeft === 1 ? "Demain" : "Dans " + daysLeft + "j"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Résumé coaches */}
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6, marginTop: 4 }}>Coaches actifs</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {data.coaches.map(function(c) {
                  return (
                    <span key={c.id} style={{ background: "#1D9E7515", color: "#1D9E75", border: "1px solid #1D9E7540", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 600 }}>
                      {c.prenom} {c.nom}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

var TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "partenaires", label: "Partenaires" },
  { id: "evenements", label: "Événements" },
  { id: "coaches", label: "Coaches" },
  { id: "equipement", label: "Équipement" },
  { id: "emails", label: "Emails" },
  { id: "semaine", label: "📅 Ma Semaine" },
];

export default function App() {
  var ts = useState("dashboard"); var tab = ts[0]; var setTab = ts[1];
  var otm = useState(false); var openTacheModal = otm[0]; var setOpenTacheModal = otm[1];
  var dvs = useState("general"); var dashView = dvs[0]; var setDashView = dvs[1];
  var notifState = useState([]); var notifications = notifState[0]; var setNotifications = notifState[1];

  // Auth
  var sessionKey = "rcn_user";
  var userState = useState(function() {
    try { var s = localStorage.getItem("rcn_user"); return s ? JSON.parse(s) : null; } catch(e) { return null; }
  }); var currentUser = userState[0]; var setCurrentUser = userState[1];
  var adminState = useState(false); var adminOpen = adminState[0]; var setAdminOpen = adminState[1];
  var changePassState = useState(false); var changePassOpen = changePassState[0]; var setChangePassOpen = changePassState[1];

  function handleLogin(user) {
    localStorage.setItem(sessionKey, JSON.stringify(user));
    setCurrentUser(user);
  }
  function handleLogout() {
    localStorage.removeItem(sessionKey);
    setCurrentUser(null);
  }

  if (!currentUser) return <LoginScreen onLogin={handleLogin} />;


  useEffect(function() {
    var today = new Date().toISOString().split("T")[0];
    var tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    sbFetch("actions_partenaires", {
      select: "*",
      filter: "statut=eq.En+attente&date_prevue=lte." + tomorrow,
      order: "date_prevue.asc"
    }).then(function(rows) {
      setNotifications(rows);
    }).catch(function() {});
  }, []);
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", background: "#f4f4f4" }}>
      <div style={{ background: "#1a1a1a", borderBottom: "none", padding: "0 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", height: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="data:image/png;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCACoAIQDASIAAhEBAxEB/8QAHQAAAgICAwEAAAAAAAAAAAAAAAgGBwQFAQMJAv/EAEAQAAEDBAEDAgQEAwQHCQAAAAECAwQABQYRBxIhMQhBEyJRYRRxgZEVMkIjUqGxCRYXYnWywSQlMzQ3OKLR8P/EABsBAQEAAgMBAAAAAAAAAAAAAAABAwUCBAYH/8QAKREBAAEDAwIEBwEAAAAAAAAAAAECAxEEBTEScRMhQaEGBzNRYYGxkf/aAAwDAQACEQMRAD8AcuiuuQXQw4WEJW6EkoSo6BVrts+1KZkXPHKmA5bLiZ5Y2GnPhD8JHabAjODqO1dY2okjtsHQ13T37A2rriGm1OuLCEIBUpR8AD3qPYtneG5RJXFx/JbZcpCASpliQkuADyenzqqu5V5bg3H02SstsLoZfubP4VtpTg+IytR6VjsfIBJ/Y1DPQlhSo9tuGcSW0FchX4WLs/MEDutX6nQ/Q0XBp6KKKIKKKWr1TckcrYFkcR2ysx4uOLKC3JDQcLqx3UhZP8u/p/jQMrXSmVGW+WESGlOjygLBUP0pd8v9RsFXB8fIbO8yxkc0mMIhHUWnAPnVre9e4NU56XVZddeVGrpZ5y5M6StS7k891KQyyT8yl77FSvAFFwfGigeKKIKKg3OOU3vD8AlXiwWmRcpqVJT0tNlfwkn+ZwjR7AD6a3qsXhPlGyci2FLsSUkXJlIEqKvSXEH7p/6jtQWHRVbc6co2bjuyoTKmhu4yUlTLSE9ThSPcDRAJPYE9vJ9tV2+nvOrvyHx83kN5trUF5UhxpAa30uJTr5hv9R+lBYlFFFAVHuQMMsGc48/ZMggtyGHEnoXr52VeykK9iKkNfDrqGmlOuKCUJBUSfYUHm1zBgN847yuRismWqZGCfxTBaUSlTZJAWpP9Ku2jTcejS/WmfxLGtkZ6KJ0R1YkstnShs9lKH3Hv4qSYPhpuGa3vP79GadVdUfh4cd9vamYqeydg/wB/uoj22Kr/ADTi25cZ5onkfjOCqRD2Rc7Oje/hk7UWte3+77e1FyYyitZjF7g5DZWLrb3Cpl5O9EaUg+6SPYitnRBUZ5RtVhvGCXWLkkdp63pjrcWHFdISUgkKB9iDUmqgvUk/kucTYnHGKMqER95P8Unb0hHfs3v3Ou5FAj77bSrgtqOoBkulLalK7BO+xJr0X9PODWjCOOYDFvUxIkTGkyJUts7DyyN9j9B4FQvEPS7gVsYDl3/E3OSpHSrqX0oHbuQPr+tbziOx5PxxkUrDZpfuOKOn4lomqVsx/qyv3H2osyt6iiiiAgEaI2KU/wBTWHROO783yPgd6Fiuy3NyIbZCUL6vKkjx3PlPv5Himby1c9nHZki2lP4llsupSf6wnuU79tgEb+9JdxvhWXc78kvZHlC5CbEzI3IcVsIISezLY8eAASPA+9FhmcJWiRztm7s3PskaeFudEg20ICHJIOv/AIDQHvodu26dSDEiwYbUOFHajx2UhDbTaQlKAPAAHiqU5l4Yfky4mZcaLbs+TW1CQllrSG5aE+En26tDXfsfepR6fcmybJ8Wmv5Tb3YM2JNVFU25rfUhI6vvrq3rf7mgsmiiiiAgEEHwa1N4t82YI7DTkdMZMhCnkLSSVNJ7lI+5IHn2rbV8POtMoK3nENoHcqUdCg+6K4SpKkhaVApI2CD2NQe6csYNbs1aw+Rem/4u4tKA0kEpClHQSVeAftQTVhhhjr+Cy238RXWvpSB1K+p+9dlAII2CCKKArBYtNvZliU1FbQ6CoggeCryfzP1rNWoJQpR8AbqLP5/jLDDsiRNLTDQPU6tBCSreukfVX2Fcaq6aeZZ7OmvX/pUzV2hKqCAfNVjc+YrVEkNpbsN6eYUnrLojlI6fro962OM8tYXfprcFm4KjSXDpLchBRs/TZ7brFGptTOOpsK9h3Gi34s2auntnHfHCe0UAgjY7iis7UPlxAcBSvSkKSUqSR2NY1st8G0wmoNshsxYqCelplASlO+57Vl10MTYj8hyOzKZcebAK0JWCpIPjYoO8brhKQnegBs7Oh5qPcg5pj+C4+5e8hmCPGQoJSkDa3FHwEp8k0cfZnY85x9F8sMguxHFqQnqT0q2k6Owe4oJFRRRQFUp6s8GyfLcLRNxq6Sm3LaFuO29pRSJSSO/jyoAHQ99mrrrouMyNb4EidMdSzGjtqcdWo6CUgbJNAknHPqFu2McV3jFrt8aTdWEfCtTrm+pAPyqSs+fl8j9qhPBmJX3kPOvhRFSDK+IHpVyWon4CN/MrZ8rPgVHeUbtHyjkm93i0xz+GmzVqjpQ3rqTvQOh7nz+tOF6KzjLPGjkK2bRem5CjdW3QA6F+E9vPTrx990cuF32qE1brZGgMqWpuO0lpKlq2ohI1sn3NZNFFHFH+Rbmm0YVdLgoE/CjqISPc67Ck4ayCYiS3Nec/ESGVEsIdHU2139k+KcPk6EJ+C3VkkgpYLidfVPek/wAjgRUW223KC278F9rpeUodg6D3A/StLunV1RMekPqvy+ixOnuRVHnNWPbj9+bNb5BzREpUz+OyypfZQVooI+mta1WlnypNxkuXV/4YWVj4haSEHf10PFMLgaOMcgwtWPLjxmlx4wcdcd0lwkjZWFeexpepyA3dJcG1rcejl0pQB3K0g9jXRv26qKaZmrMT/XrNp1tjUXrtuix4VVGInMRGafTzj+HU4+nR7jhdplxXlPNLjIAUo/MSBo7+9b2q59OYdHF0EOggBxwJB+nVVjV6OxV1W6Z/D4du1iLGuvWonMRVMe7ouMYzLfIiB5xgvNKb+K2dKRsa2PuKQ/I4+bcA8xIuRlypkRbgIkLJKJjBPdKt/wBQH7Gn3pV/XfltsctlswuOoPXJL34t5KU7+EjpIA39Tvf6VldCFJc9ckyOUM/TLjNSP4W10Mw4oJ6lDfkj+8ST/hTbemPjqZheLruN362rlcUpIhhe0Q2tkpbH+932o/X8qU302fwWz8pWa9ZfEeatfxSiNJcRplEjXyFRPsN/vqvRBCkrQFoUFJI2CPBFCXNFFFEFVJ6hbdkWW2tGHWN12FEkKSZ8kA7dB7JZR9dnufYAVbdcFIJBIBI8dvFBA8C4lwnEbfGYiWWM/IabCS++gLWVe6tnwSaw75xwYXIUXO8Qdbt8/p+FcYvTpqY19wPCh9asmig4QSUgkaJHj6VzRRQYV+hruFmmQm19C32VISr6Eilpynja/YlDLUhk3GyygC+toFSoq/7wA/8Axpo64UlKklKgFA9iCOxrrajTU3ueW92bf7+1TMURE0zMTMduMT6TBHLxZBAnhFvuKJUZw6Q6naVBP+8nyKlHGVs3flQLPEVcbu80ptLzqSlmMlQ0V/UnXimvNotJJ3bIWyNH+wT3/wAK+olrt0SSuTFhR2HlpCVLbbCSQPA7V0qNs6aurL1Wo+PvG082ptTnH3574iP8jGWtwLH04xi0OzB34ymU/OvWupR7k1vaKK2tNMUxEQ+e371d+5VduTmapzPeWDfpj8C0yJUWK5KfQn+yZQO61HsB+W6pfjPhyPMyW65jnSv4zdJbx6S4P7NH94JB9v6R9hV7UAADQGhVYkaynBcYyPFpOOTrTGRBfR0hLTQQWyPCk6HYivnjay3fHMcZsN0uH8STCHw40pQ0tbQ/lCvuB23UnooCiiigKwrhdrdb5MWNMltMvSllDKFHus63WbVOeobi++Zc5GyfFb5Jh3y1skR4/Xpp0b6iPso9v2FBcdYF0vFstbjLdwmsxi8dILitD9/aqI4r9Q9tRapVn5ICrNfrYlQcC2yA90j2Hsrt4qsb1JzT1A8lSbXY5oax5lSHFvBJS222PAJ/qOz4+v5UDpoUlaAtCgpKhsEHsRXNYdigJtVlg2xDinExI6GQtXlXSkDZ/asyg+XXEtNqcWoJQgFSlE9gB5NRC08nYPdbq9brff4r7jIBW4Ff2YJOunqPbf2qXPtNvsLZeQFtuJKVJPgg+RSs88+nZ2LHmZFxy47HBSXJVsSo6XruSj7/AGoGI5FyWPimDXTInnEhMSMpbZPhStfKP31VLelrlbPeRr9PavbcJVrit7LrbXSrrP8AKn9qoDJ+Zbzd+HWeO7pFcMmM8EuSlqPUpCT2SQe+xTQ+jqyRLZw7Dkstsl2Y6p1xxPcqPgb/ACoq6KKKKIKjUDPMQn5Kcch3+E/dAkq+AhwE9joj8x9Kki0haFIUNhQ0RSReo/im68ZZU3nOILfRay+HQ4lRK4rxO9E/3Sf89UDXcr8hWLjrGXbxeHQpzREeMk/O+r2AH0+p9q0vB/LVr5Mtrr7cc26WhZCYrigVKSkDax9Rs6pJOXORr9ypkkGRMZI+C0iPGit9x1kAKI+6lf8ASnI9N3F5wiw/xi8NN/6wXBpIeSgaTGb8hpI9vbf1NFwt2iiiiCtLluUWbF7c9OvEtEdlllT6yr+4nWz9+5A/Wt1VaeonBJvInHzlltKmkTkyW1IccV0gJCh1An3Gvb7CgVrJlTvUXyqGsZtLUANNKLspxPhseCvX7fXZq3fTxyBDwpLnGWZWxqzXmAspbdQ2EiUnfY7/AKj57+4q2uHONbDxpjYtlrQHZbgCpktQ+d5f/QfQV08vcW47yJbP+3N/hbmyD+FntdnGle2yPI+1FynUSQzLitSo7gcZdSFoUPBB8Gu2tZitqFjxq3WgOl38HGQyVn+opGif1NbOiCg9xo1wrYBIGz9K1N9uqYsdDDbiEypDgYbBPhav/rzQLFyFxFH5R5qyNFi+BaYtvYSh15CPldk679v8zWz9PuT5HxrlSeKM4jNRmCSbdJPZLhJ8BXgg0xuOWOFY7emLFQCokrddP87iydlRPuSa1fIuC2LObQIN3Y060oLjSm+zrCx3CkmglFFanE4Vzt1mag3WaJzzHyJf1orQPBV9621AUsvrZzhldri8cWtoyrlMcQ/ICO/w0jfSnQ9z5/KmPvMl2Ja5MlhKFOttkthaulJV7bP03VRcU4BaP9arjmF6bemXec6tsOTUaUpQJKyhJ8J8AfYfegVjirHMlwzILbyFe8QlSbHbZCVvh1o7Sg7HxAPfpPff11XoBj13t9/skS82qQmRCltB1lxPgpNZMiLGkRFxH2G3I7iC2ttSQUlJ7Ea+lRzAMOh4UxItlneeFpccLrMZxXUGFE7IT9E9/FFmUpoooogpP/U9zryVhPMzuJYm/G/DGMy400qMlaipYO+5/KnArzm9eLjjXqImLbWpChb43dJ0f5TQZEj1R8rB2MiXdrc4lzS3W24qNoAP18b7VZfEPq5lXXNWLFmEBlFsmPBpiagBC2iToFYHYj66qreKeY8DxTipvHb1gCbvcUuOlUtaUdLgUdhJJST23UH4Sw2XyHyZb4VvSzHabkJfkqddSlLTSVbOt+dDQ13oHP5r9Q8TiXK049cLTJvS5DQltvoeS2EIUSAjWu4GvNTvgXlOJyvi0m+w7Y7b0MSCz8NbnWTob32A/ak//wBIAwVc1QGWB1/90NBOvcBSquv/AEdX/pFdP+KK/wCUUGRyd6rrXhOeXLE3MRmzHoTob+KmQlPWSAfGvvWFlHqzw62WOFckWeVKvjzRUbaVDpjK3ra16/m/Kle9Wign1CZSpOwRJT+/Qmq+xa1P5HlFus7aiHZ0lDPV7/MdboGojet27CVuThMIx9+G5CgrX5ntTHcMc2YZyfBa/hUr8LdCD8S3Pf8Aio15I15H3qpc/wDSLiJ40WxibUhOTR2gpt9586kL90qHgA/aoB6eODuYuPuWLRf3rXFahJWW5vTKSSWVDv2/agyebPUNyrjnL2QYxjsiIqJBfUGkGKlSkoA2SSah6fVRye3c4ybhdYMhhoh10MRUAg+4BPYnvUI9VbjjfqBy0trUgqlqB6TrY0O1S+0c1cewuHY+JP8AHjMu7NwFRlzFpb0tZGgsnp6ux7+aC3+BvVLIzTKUYjmEKJFdnFSIM1I0n4mvlStPjv8A51Ds99T/AC3h+bXDGrnabL+KgSFNf+XPzDfYj7EaquvSVgc/N+XrXcoiEogWiQmVMWtQ2OkbSAPJ2r7dqv31r4qwp1vLMWiW6Ze0luHdmldK1oaWNNLUk/y9xrqP2oOjmj1U3Cz2fGZODxIsldwgiVOU+2VJZWdf2Xbwod9/mKsL0l8jZ/yfZblkWUxYEa1ocDEL4DRSp1Y/nVv6DsPz39KQ3HrDe7zfYOGQojTtyuc34bb6FlWgT0qHbt0jRO/tXp3xtZbBhmNW3BbTJj/FtkNHUwFj4hB8uKT5+ZWzv60EqooB2N0UBXnJ69v/AHCzf+Hxv+U16N1UOfcL8acjZ3NuWRWW4v3NthtDj/W420pIHyhJBAJHvqgoj0/cDYHyDwGzkFxiSGbotx8F9D6tDoOuyd632pWsXDkLMojaFL+GialpZCinY69d9V6rcf4TYMGxRGM4/GWxbUKWoNrcKztfnue9Vs/6XOJHJTkpNpmNurdLu0THBpRO+w3QLf6/mkRuS7SDDSht61s/BkAkkJSVApHfR8ipj6HuVcExXBrvZskvka0SjM+OhLwIStHSB20D37ePvV+c38LY5yhiMSzTXXYcq3oCYM1HzLb0NaVv+YHQ3SlZF6OuR7ap5yBcLTco7YJBQpSHFD7JI1v7boKq9QmR2zLOYsiv1ndL0CTK2y4RrrAAG/8ACoxht4XjuW2u9pQVKgym3+n6hJBI/amTwf0k5FFutvm5EqPcGQpt52Ay4polHUNhThSRsD+kfvVsc7el+w5zdfx2MPfwC5Nxkp0GAYzoT2AVo7Cte4oNZ6gfUXYpPD8adx/l4jZBJebV8FgKDrSf6wrY0KW20c7c0XO6xbdHzm4h6U8hlsqXobUQBvt471O4voy5JXNDT92sTTG+7odWo6+vT0j/ADrYw/SLyBZM7t8u3zrXNtsSWy6XlultaglQKvl0deD70FPc6W27vcwXyJcZDT9za0qS4pwAOLCAVEE62an1rv8A6f2eImbVdsWlry1uApL7yI/Sov67K6+rsN6Pir55L9JttzfN7llMjLZkN2e58RTKGEkIOtaBrTteja3NXCJJkZhLuCWilCm34yOkoHsfrQLT6bL5crRzjjSrN8YB2Ylh1tgE/EbUNK2Pca7/AG1Tz+p21QLf6fcvfix0okKgtoW+e7iwlxGupXk6r54c9POEcaXpV9t6H7hdTtKJEkjTKT56EgaH+dS7mWyLyvArnibcN2S5co/SAlz4SflWkkFej0n9O+qBCvRFHVI9QtjdU62lLDb6tLV3VttQ0ke577r0at9ot8F8yWI6fxKkdCn1fM4pOyekqPcjZ8VSfFnprw3j3PLZktsl3t2dHbcUA64hTKSU9JCiADv5jr8qvug6ocZqJGRHYBDaN6BO/J3RXbRQFQ7lTkOz8fWyHIuEeXOmXCSmLAgxEhT0l0+EpB8D71Maov1PQLlAyzj3kCPbJdztuN3NS7izFaLjiGlhP9oEjuenp/xFBOhnN4gYZfMlybDJdmbtUVUoMGY28p9ISVEAp7JI17/WonHzZvF+PJvLy5V1nY/dmWZTdnfWFriuLWEnoWfCTvunx9K22WZNZeTOJcut+FyXblJVa3Ww2YzjR61oV0p+dI2e3tVG37K4t59JkLALTbLxLySNGaamQU291KowacClqWSkADQ7aOzQX7n/AC1ZsNg43Kn22fJGQaTFbjJClhZb60o17k+K6Mf5YVI5DiYPkmKXDHbpPjqkQS68h5t5KfI2nwofSq+5phy3pnCJaiPuBm5xi70tE/DHwh3V27frW35MiynPVfxzJbjPLYbhSgt1LZKE7A1s+BQSvIOWAxm83EMYxa45LcbcyHrgY7qGm46T4T1K8q+1bLiLkq18kw7nKtcCbDRbpX4V1MpISvrA7jQ8aOxVWY3Km8W86ZzLv1hvcy35GtuTb5kGCuQlSgNfCJSD0n86y/RlKXOiZ1MciORFPZC6ssuDSm977H70Fqcr55bOOsYTkF2jSJET8S2woMAFQ6zrevf8qif+2cwr9Y4eRYXd7Lb786GrdOedbWFKPdIWhJ2jfb61r/WPGkSuJWWosd19f8WiHpbQVHQc7nQrWepOJKfY4x+BFed+Fe46nOhsq6B0p7nXigwORcrvFi9WtoiwYl0uzb1jUG7bFdCUrcJ/mV1EJAHuTVl8b8mx8syW8YrPscyxX+0BKpMOQ4lwFCv5VJWnsRUHvMSUr1o2iWIrxjpx5xJe+GegHqHbq8brrxGPcGfVnn81qG6QqzR/gLU2QhawnsArwe9BLM05Rv2KRJ13uXG93NigrPx5qJjJWGwdfEDe9kfrus/O+VrJi+GWHK0xJFwg3uVHjxvhEJI+MNpUd+1LjcrrOy7jPJ4mVXbNJufPrfZasTKX2mGkhR6dISA2UdI2STUt5Ws93f8ASpx8/FtkySq0PW6XMZaaKnUNoT8x6fPagu/OuQrfiWRYpZZcGQ+7kksxY62yAGlAA7Vv27+1TOlm5LyiFnvJfFcvFIdyn2613cKmzvwTjbLKnEjpQSoDZ+U712HbvTM0BRRRQFBAI0RsUUUHCUIT/KlKd/QargNoBJCEgnz2oooOSlJ1sA68dvFBAJBIGx70UUEGy3jdvILu/cU5ll9pL6Qlxi33RTTJAGuyCCAfyrbcd4TYMDsH8Gx6MtphTinXXHXCtx5w+VrUe5JoooJGQFDRAI+9BSDrYB147UUUBodXVob+tHSN70N/XVFFBx0I6uroTv66rnQ106GvpRRQcJQhI0EJA89hX1RRQFFFFB//2Q==" alt="RCN Logo" style={{ height: 40, width: 40, objectFit: "contain", borderRadius: 6 }} />
            <span style={{ fontWeight: 700, fontSize: 16, color: "#ffffff" }}>Cung Nhau CRM</span>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          {notifications.length > 0 && (
            <div title={notifications.length + " action(s) à venir"} style={{ position: "relative", cursor: "pointer" }} onClick={function() { setTab("partenaires"); }}>
              <span style={{ fontSize: 20 }}>🔔</span>
              <span style={{ position: "absolute", top: -4, right: -4, background: "#E24B4A", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{notifications.length}</span>
            </div>
          )}
          <nav style={{ display: "flex", gap: 2 }}>
            {TABS.map(function(t) {
              return <button key={t.id} onClick={function() { setTab(t.id); }} style={{ padding: "6px 14px", borderRadius: 6, border: "none", background: tab === t.id ? "#C8102E" : "transparent", color: tab === t.id ? "#fff" : "rgba(255,255,255,0.65)", cursor: "pointer", fontSize: 14, fontWeight: tab === t.id ? 600 : 400 }}>{t.label}</button>;
            })}
          </nav>
          {/* User badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 8, paddingLeft: 8, borderLeft: "1px solid rgba(255,255,255,0.15)" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#C8102E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff" }}>{currentUser.nom[0]}</div>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>{currentUser.nom}</span>
            {currentUser.role === "admin" && (
              <button onClick={function() { setAdminOpen(true); }} title="Administration" style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 12 }}>⚙️</button>
            )}
            <button onClick={function() { setChangePassOpen(true); }} title="Changer mon mot de passe" style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 12 }}>🔑</button>
            <button onClick={handleLogout} title="Se déconnecter" style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 12 }}>⏏</button>
          </div>
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>
        {tab === "dashboard" && <Dashboard setTab={setTab} setOpenTacheModal={setOpenTacheModal} dashView={dashView} setDashView={setDashView} />}
        {tab === "partenaires" && <Partenaires />}
        {tab === "evenements" && <Evenements />}
        {tab === "coaches" && <Coaches />}
        {tab === "equipement" && <Equipement />}
        {tab === "emails" && <EmailsApp />}
        {tab === "semaine" && <MaSemaine />}
      </div>
      {adminOpen && <AdminPanel currentUser={currentUser} onClose={function() { setAdminOpen(false); }} />}
      {changePassOpen && <ChangerMotDePasse currentUser={currentUser} onClose={function() { setChangePassOpen(false); }} />}
    </div>
  );
}
