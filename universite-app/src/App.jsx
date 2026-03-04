import { useState, useEffect } from "react";

const API = "http://localhost:3001/api";

// ── HELPERS ──────────────────────────────────────────────────────────────────
const filiereColor = { Informatique:"#6EE7F7", Mathématiques:"#A78BFA", Physique:"#FCD34D", Économie:"#6EE7B7" };
const statutStyle  = { validé:{ bg:"#DCFCE7", txt:"#166534" }, en_cours:{ bg:"#FEF9C3", txt:"#854D0E" }, échoué:{ bg:"#FEE2E2", txt:"#991B1B" } };
const niveauColor  = { L2:"#93C5FD", L3:"#6EE7B7", M1:"#F9A8D4" };

function Badge({ text, bg, color }) {
  return <span style={{ background: bg||"#1E293B", color: color||"#94A3B8", borderRadius:6, padding:"2px 10px", fontSize:11, fontWeight:700, letterSpacing:.5 }}>{text}</span>;
}

function Loader() {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:60, color:"#38BDF8", fontSize:14 }}>
      <div style={{ width:24, height:24, border:"3px solid #1E293B", borderTop:"3px solid #38BDF8", borderRadius:"50%", animation:"spin 0.8s linear infinite", marginRight:12 }} />
      Chargement depuis MongoDB...
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ErrorMsg({ msg }) {
  return (
    <div style={{ background:"#450A0A", border:"1px solid #EF4444", borderRadius:10, padding:"14px 18px", color:"#FCA5A5", fontSize:13 }}>
      ❌ Erreur de connexion à l'API : <b>{msg}</b><br/>
      <span style={{ fontSize:11, color:"#F87171", marginTop:4, display:"block" }}>Vérifie que le serveur Express tourne sur le port 3001.</span>
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ background:"#0F172A", border:`1.5px solid ${accent}22`, borderRadius:16, padding:"22px 28px", flex:1, minWidth:140 }}>
      <div style={{ fontSize:32, fontWeight:800, color: accent, fontFamily:"'DM Mono', monospace", letterSpacing:-1 }}>{value}</div>
      <div style={{ fontSize:13, color:"#94A3B8", marginTop:4, fontWeight:600, textTransform:"uppercase", letterSpacing:1 }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:"#475569", marginTop:2 }}>{sub}</div>}
    </div>
  );
}

// ── VUE ÉTUDIANTS ─────────────────────────────────────────────────────────────
function VueEtudiants() {
  const [etudiants, setEtudiants] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [selected, setSelected]   = useState(null);
  const [filter, setFilter]       = useState("Tous");

  useEffect(() => {
    fetch(`${API}/etudiants`)
      .then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); })
      .then(data => { setEtudiants(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return <Loader />;
  if (error)   return <ErrorMsg msg={error} />;

  const filieres = ["Tous", ...new Set(etudiants.map(e => e.filiere))];
  const filtered = filter === "Tous" ? etudiants : etudiants.filter(e => e.filiere === filter);

  return (
    <div>
      <div style={{ display:"flex", gap:8, marginBottom:20, flexWrap:"wrap" }}>
        {filieres.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding:"6px 16px", borderRadius:20, border:"none", cursor:"pointer", fontWeight:700, fontSize:12, background: filter===f?"#38BDF8":"#1E293B", color: filter===f?"#0F172A":"#64748B", transition:"all .15s" }}>{f}</button>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {filtered.map(e => {
          const notes = (e.inscriptions||[]).filter(i => i.note_finale !== null && i.note_finale !== undefined);
          const avg   = notes.length ? (notes.reduce((s,i) => s + i.note_finale, 0) / notes.length).toFixed(1) : "—";
          const isSelected = selected?.num_etudiant === e.num_etudiant;
          return (
            <div key={e.num_etudiant} onClick={() => setSelected(isSelected ? null : e)}
              style={{ background: isSelected?"#1E3A5F":"#0F172A", border:`1.5px solid ${isSelected?"#38BDF8":"#1E293B"}`, borderRadius:14, padding:"16px 20px", cursor:"pointer", transition:"all .2s" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:15, color:"#F1F5F9" }}>{e.prenom} {e.nom}</div>
                  <div style={{ fontSize:12, color:"#64748B", marginTop:2 }}>{e.num_etudiant} · {e.adresse?.ville}</div>
                </div>
                <Badge text={e.filiere} bg={filiereColor[e.filiere]+"22"} color={filiereColor[e.filiere]} />
              </div>
              <div style={{ display:"flex", gap:12, marginTop:14, alignItems:"center" }}>
                <div style={{ fontSize:11, color:"#64748B" }}>Promo <b style={{color:"#94A3B8"}}>{e.annee_entree}</b></div>
                <div style={{ fontSize:11, color:"#64748B" }}>Cours <b style={{color:"#94A3B8"}}>{(e.inscriptions||[]).length}</b></div>
                <div style={{ fontSize:11, color:"#64748B" }}>Moy. <b style={{color: avg==="—"?"#94A3B8": avg>=10?"#6EE7B7":"#FCA5A5"}}>{avg}/20</b></div>
              </div>
            </div>
          );
        })}
      </div>

      {selected && (
        <div style={{ marginTop:16, background:"#0F172A", border:"1.5px solid #1E293B", borderRadius:16, padding:24 }}>
          <div style={{ display:"flex", gap:16, alignItems:"center", marginBottom:20 }}>
            <div style={{ width:52, height:52, borderRadius:"50%", background:`${filiereColor[selected.filiere]}22`, border:`2px solid ${filiereColor[selected.filiere]}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, fontWeight:800, color:filiereColor[selected.filiere] }}>
              {selected.prenom?.[0]}{selected.nom?.[0]}
            </div>
            <div>
              <div style={{ fontSize:18, fontWeight:800, color:"#F1F5F9" }}>{selected.prenom} {selected.nom}</div>
              <div style={{ fontSize:12, color:"#64748B" }}>{selected.num_etudiant} · {selected.filiere} · Promo {selected.annee_entree}</div>
            </div>
          </div>
          <div style={{ fontSize:12, color:"#64748B", marginBottom:10, fontWeight:700, textTransform:"uppercase", letterSpacing:1 }}>Inscriptions</div>
          {(selected.inscriptions||[]).length === 0
            ? <div style={{ color:"#475569", fontSize:13 }}>Aucune inscription</div>
            : (selected.inscriptions||[]).map(i => (
              <div key={i.code_cours} style={{ background:"#1E293B", borderRadius:10, padding:"12px 16px", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:13, color:"#E2E8F0" }}>{i.intitule_cours}</div>
                  <div style={{ fontSize:11, color:"#64748B", marginTop:2 }}>{i.code_cours}</div>
                </div>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  {i.note_finale !== null && i.note_finale !== undefined &&
                    <span style={{ fontWeight:800, fontSize:16, color: i.note_finale>=10?"#6EE7B7":"#FCA5A5" }}>{i.note_finale}/20</span>}
                  <Badge text={i.statut} bg={statutStyle[i.statut]?.bg+"33"} color={statutStyle[i.statut]?.txt} />
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}

// ── VUE COURS ─────────────────────────────────────────────────────────────────
function VueCours() {
  const [cours, setCours]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    fetch(`${API}/cours`)
      .then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); })
      .then(data => { setCours(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return <Loader />;
  if (error)   return <ErrorMsg msg={error} />;

  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
      {cours.map(c => {
        const pct = c.capacite_max ? Math.round((c.etudiants_inscrits||0) / c.capacite_max * 100) : 0;
        const enseignant = (c.enseignants||[])[0];
        return (
          <div key={c.code_cours} style={{ background:"#0F172A", border:"1.5px solid #1E293B", borderRadius:14, padding:"20px 22px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
              <Badge text={c.code_cours} bg="#1E293B" color="#94A3B8" />
              <Badge text={c.niveau} bg={niveauColor[c.niveau]+"22"} color={niveauColor[c.niveau]||"#94A3B8"} />
            </div>
            <div style={{ fontWeight:700, fontSize:15, color:"#F1F5F9", marginBottom:4 }}>{c.intitule}</div>
            <div style={{ fontSize:12, color:"#64748B", marginBottom:14 }}>{c.departement} · {c.semestre} · <b style={{color:"#94A3B8"}}>{c.credits_ects} ECTS</b></div>
            {enseignant && <div style={{ fontSize:11, color:"#64748B", marginBottom:10 }}>👤 {enseignant.prenom} {enseignant.nom}</div>}
            <div style={{ fontSize:11, color:"#64748B", marginBottom:6, display:"flex", justifyContent:"space-between" }}>
              <span>Inscrits : <b style={{color:"#94A3B8"}}>{c.etudiants_inscrits||0}/{c.capacite_max}</b></span>
              <span style={{ color: pct>80?"#FCA5A5":"#6EE7B7", fontWeight:700 }}>{pct}%</span>
            </div>
            <div style={{ background:"#1E293B", borderRadius:99, height:6, overflow:"hidden" }}>
              <div style={{ width:`${pct}%`, height:"100%", background: pct>80?"#EF4444":"#38BDF8", borderRadius:99 }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── VUE ENSEIGNANTS ───────────────────────────────────────────────────────────
function VueEnseignants() {
  const [enseignants, setEnseignants] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);

  useEffect(() => {
    fetch(`${API}/enseignants`)
      .then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); })
      .then(data => { setEnseignants(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return <Loader />;
  if (error)   return <ErrorMsg msg={error} />;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {enseignants.map(e => (
        <div key={e.num_enseignant} style={{ background:"#0F172A", border:"1.5px solid #1E293B", borderRadius:14, padding:"20px 24px" }}>
          <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
            <div style={{ width:48, height:48, borderRadius:12, background:"#1E293B", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:800, color:"#38BDF8", flexShrink:0 }}>
              {e.prenom?.[0]}{e.nom?.[0]}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:16, color:"#F1F5F9" }}>{e.prenom} {e.nom}</div>
                  <div style={{ fontSize:12, color:"#64748B", marginTop:2 }}>{e.grade} · {e.departement}</div>
                </div>
                <div style={{ fontSize:11, color:"#64748B" }}>{e.num_enseignant}</div>
              </div>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginTop:12 }}>
                {(e.specialites||[]).map(s => <Badge key={s} text={s} bg="#1E293B" color="#7DD3FC" />)}
              </div>
              <div style={{ marginTop:12 }}>
                <div style={{ fontSize:11, color:"#64748B", marginBottom:6, fontWeight:700, textTransform:"uppercase", letterSpacing:.8 }}>Cours enseignés</div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {(e.cours_enseignes||[]).map(c => (
                    <Badge key={c.code_cours} text={`${c.code_cours} · ${c.intitule}`} bg="#1E3A5F" color="#38BDF8" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── VUE STATISTIQUES ─────────────────────────────────────────────────────────
function VueStats() {
  const [filieres, setFilieres] = useState([]);
  const [moyennes, setMoyennes] = useState([]);
  const [statuts, setStatuts]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/stats/filieres`).then(r => r.json()),
      fetch(`${API}/stats/moyennes`).then(r => r.json()),
      fetch(`${API}/stats/statuts`).then(r => r.json()),
    ])
      .then(([f, m, s]) => { setFilieres(f); setMoyennes(m); setStatuts(s); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return <Loader />;
  if (error)   return <ErrorMsg msg={error} />;

  const maxFiliere   = Math.max(...filieres.map(f => f.total), 1);
  const totalStatuts = statuts.reduce((s, x) => s + x.total, 0);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div>
        <div style={{ fontSize:13, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:1, marginBottom:14 }}>Étudiants par filière</div>
        {filieres.map(({ filiere, total }) => (
          <div key={filiere} style={{ marginBottom:10 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
              <span style={{ fontSize:13, color:"#E2E8F0", fontWeight:600 }}>{filiere}</span>
              <span style={{ fontSize:13, color: filiereColor[filiere]||"#94A3B8", fontWeight:800 }}>{total} étudiant{total>1?"s":""}</span>
            </div>
            <div style={{ background:"#1E293B", borderRadius:99, height:8, overflow:"hidden" }}>
              <div style={{ width:`${(total/maxFiliere)*100}%`, height:"100%", background: filiereColor[filiere]||"#38BDF8", borderRadius:99 }} />
            </div>
          </div>
        ))}
      </div>

      <div>
        <div style={{ fontSize:13, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:1, marginBottom:14 }}>Moyennes par cours</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {moyennes.map(c => (
            <div key={c.code} style={{ background:"#1E293B", borderRadius:12, padding:"14px 18px" }}>
              <div style={{ fontSize:12, color:"#64748B", marginBottom:4 }}>{c.code}</div>
              <div style={{ fontSize:13, fontWeight:600, color:"#E2E8F0", marginBottom:8 }}>{c.intitule}</div>
              <div style={{ fontSize:28, fontWeight:800, color: c.moyenne>=10?"#6EE7B7":"#FCA5A5", fontFamily:"'DM Mono',monospace" }}>
                {c.moyenne}<span style={{fontSize:14,color:"#475569"}}>/20</span>
              </div>
              <div style={{ fontSize:11, color:"#64748B", marginTop:4 }}>{c.nb_notes} note{c.nb_notes>1?"s":""}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize:13, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:1, marginBottom:14 }}>Répartition des statuts</div>
        {statuts.map(({ statut, total }) => (
          <div key={statut} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
            <Badge text={statut} bg={statutStyle[statut]?.bg+"33"} color={statutStyle[statut]?.txt} />
            <div style={{ flex:1, background:"#1E293B", borderRadius:99, height:8, overflow:"hidden" }}>
              <div style={{ width:`${(total/totalStatuts)*100}%`, height:"100%", background: statutStyle[statut]?.txt, opacity:.8, borderRadius:99 }} />
            </div>
            <span style={{ fontSize:13, fontWeight:700, color:"#94A3B8", width:20 }}>{total}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────────────────
const TABS = [
  { id:"etudiants",   label:"Étudiants",    icon:"🎓" },
  { id:"cours",       label:"Cours",         icon:"📚" },
  { id:"enseignants", label:"Enseignants",   icon:"👨‍🏫" },
  { id:"stats",       label:"Statistiques",  icon:"📊" },
];

export default function App() {
  const [tab, setTab]           = useState("etudiants");
  const [kpis, setKpis]         = useState({ etudiants:0, cours:0, enseignants:0, taux:"—" });

  useEffect(() => {
    Promise.all([
      fetch(`${API}/etudiants`).then(r => r.json()),
      fetch(`${API}/cours`).then(r => r.json()),
      fetch(`${API}/enseignants`).then(r => r.json()),
    ]).then(([etudiants, cours, enseignants]) => {
      const allInscriptions = etudiants.flatMap(e => e.inscriptions || []);
      const valides  = allInscriptions.filter(i => i.statut === "validé").length;
      const total    = allInscriptions.length;
      const taux     = total ? `${Math.round(valides/total*100)}%` : "—";
      setKpis({ etudiants: etudiants.length, cours: cours.length, enseignants: enseignants.length, taux });
    }).catch(() => {});
  }, []);

  return (
    <div style={{ minHeight:"100vh", width:"100%", background:"#020817", fontFamily:"'Segoe UI', system-ui, sans-serif", color:"#F1F5F9", padding:"32px 24px" }}>
      <div style={{ maxWidth:1200, margin:"0 auto" }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:32 }}>
          <div style={{ width:48, height:48, borderRadius:12, background:"linear-gradient(135deg,#38BDF8,#818CF8)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🏛️</div>
          <div>
            <div style={{ fontSize:22, fontWeight:800, letterSpacing:-0.5 }}>Université Dashboard</div>
            <div style={{ fontSize:12, color:"#64748B" }}>Données en direct depuis MongoDB</div>
          </div>
        </div>

        {/* KPI Cards */}
        <div style={{ display:"flex", gap:12, marginBottom:28, flexWrap:"wrap" }}>
          <StatCard label="Étudiants"    value={kpis.etudiants}    sub="inscrits"        accent="#38BDF8" />
          <StatCard label="Cours"        value={kpis.cours}         sub="au catalogue"    accent="#818CF8" />
          <StatCard label="Enseignants"  value={kpis.enseignants}   sub="actifs"          accent="#6EE7B7" />
          <StatCard label="Taux validés" value={kpis.taux}          sub="des cours notés" accent="#FCD34D" />
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:4, background:"#0F172A", borderRadius:12, padding:4, marginBottom:24, width:"fit-content" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding:"8px 18px", borderRadius:9, border:"none", cursor:"pointer", fontWeight:700, fontSize:13, background: tab===t.id?"#1E3A5F":"transparent", color: tab===t.id?"#38BDF8":"#64748B", transition:"all .15s" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Vues */}
        {tab === "etudiants"   && <VueEtudiants />}
        {tab === "cours"       && <VueCours />}
        {tab === "enseignants" && <VueEnseignants />}
        {tab === "stats"       && <VueStats />}
      </div>
    </div>
  );
}