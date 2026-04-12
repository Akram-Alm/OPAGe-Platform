import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000/api' });

// ── Palette & tokens ──────────────────────────────────────────────────────────
const C = {
  bg:       '#F0F2F7',
  surface:  '#FFFFFF',
  border:   '#E4E8F0',
  primary:  '#2563EB',
  primaryL: '#EEF3FF',
  text:     '#0F1523',
  muted:    '#64748B',
  low:      { bg: '#DCFCE7', text: '#166534', dot: '#22C55E' },
  moderate: { bg: '#FEF9C3', text: '#854D0E', dot: '#EAB308' },
  high:     { bg: '#FFEDD5', text: '#9A3412', dot: '#F97316' },
  critical: { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444' },
};

const levelStyle = (cat) => C[cat?.toLowerCase()] || C.low;

const EMPTY_FORM = {
  label: '', weight: '', status: 'POSITIVE',
  val_min: '0', val_max: '10', raw_value: '',
};

// ── Sub-components ────────────────────────────────────────────────────────────

function LevelBadge({ category }) {
  if (!category) return null;
  const s = levelStyle(category);
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      backgroundColor: s.bg, color: s.text,
      padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
    }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: s.dot }} />
      {category}
    </span>
  );
}

function IndicatorRow({ ind }) {
  const contribution = (ind.weight * ind.normalized_value).toFixed(4);
  return (
    <div style={s.indRow}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={s.indName}>{ind.label}</span>
        <span style={s.pill('#EEF3FF', '#2563EB')}>W: {(ind.weight * 100).toFixed(0)}%</span>
        <span style={s.pill('#F3E8FF', '#7C3AED')}>{ind.status}</span>
        <span style={s.pill('#F1F5F9', '#475569')}>
          {ind.val_min} – {ind.val_max}
        </span>
      </div>
      <div style={s.indMeta}>
        <span>Raw <strong>{ind.raw_value}</strong></span>
        <span style={{ color: C.primary, fontWeight: 700 }}>→</span>
        <span>Normalized <strong>{Number(ind.normalized_value).toFixed(4)}</strong></span>
        <span style={{ marginLeft: 'auto', color: C.muted, fontSize: 12 }}>
          Contribution : <strong style={{ color: C.text }}>{contribution}</strong>
        </span>
      </div>
    </div>
  );
}

function AddIndicatorModal({ risk, onClose, onSaved }) {
  const [form, setForm]     = useState({ ...EMPTY_FORM });
  const [error, setError]   = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async () => {
    if (!form.label || !form.weight || form.raw_value === '') {
      setError('Label, Weight et Raw Value sont obligatoires.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await API.post('/indicators/', {
        risk:      risk.id,
        label:     form.label,
        weight:    parseFloat(form.weight),
        status:    form.status,
        val_min:   parseFloat(form.val_min) || 0,
        val_max:   parseFloat(form.val_max) || 10,
        raw_value: parseFloat(form.raw_value),
      });
      onSaved();
      onClose();
    } catch (e) {
      setError(e.response?.data ? JSON.stringify(e.response.data) : e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <div style={s.modalHeader}>
          <div>
            <p style={{ margin: 0, fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: 1 }}>
              NOUVEAU INDICATEUR
            </p>
            <h3 style={{ margin: '2px 0 0', fontSize: 18, color: C.text }}>{risk.name}</h3>
          </div>
          <button onClick={onClose} style={s.closeBtn}>✕</button>
        </div>

        {error && <div style={s.errorBox}>{error}</div>}

        <div style={s.formGrid}>
          <div style={{ gridColumn: '1 / -1', ...s.field }}>
            <label style={s.label}>Label *</label>
            <input style={s.input} value={form.label}
              onChange={e => set('label', e.target.value)}
              placeholder="Ex : Data sensitivity level" />
          </div>
          <div style={s.field}>
            <label style={s.label}>Weight (0 – 1) *</label>
            <input style={s.input} type="number" value={form.weight}
              onChange={e => set('weight', e.target.value)}
              placeholder="0.25" min="0" max="1" step="0.01" />
          </div>
          <div style={s.field}>
            <label style={s.label}>Status</label>
            <select style={s.input} value={form.status}
              onChange={e => set('status', e.target.value)}>
              <option value="POSITIVE">POSITIVE</option>
              <option value="NEGATIVE">NEGATIVE</option>
              <option value="SPECIAL">SPECIAL</option>
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label}>Val Min</label>
            <input style={s.input} type="number" value={form.val_min}
              onChange={e => set('val_min', e.target.value)} placeholder="0" />
          </div>
          <div style={s.field}>
            <label style={s.label}>Val Max</label>
            <input style={s.input} type="number" value={form.val_max}
              onChange={e => set('val_max', e.target.value)} placeholder="10" />
          </div>
          <div style={{ gridColumn: '1 / -1', ...s.field }}>
            <label style={s.label}>Raw Value *</label>
            <input style={s.input} type="number" value={form.raw_value}
              onChange={e => set('raw_value', e.target.value)}
              placeholder="Ex : 2.1" step="0.1" />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <button onClick={onClose} style={s.cancelBtn}>Annuler</button>
          <button onClick={submit} disabled={saving}
            style={{ ...s.primaryBtn, opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Enregistrement…' : 'Ajouter l\'indicateur'}
          </button>
        </div>
      </div>
    </div>
  );
}

function RiskCard({ risk, indicators, riskScore, onAddClick }) {
  const [open, setOpen] = useState(true);
  const riskInds = indicators.filter(i => i.risk === risk.id);

  return (
    <div style={s.card}>
      {/* Card header */}
      <div style={s.cardHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setOpen(o => !o)} style={s.chevronBtn}>
            <span style={{ display: 'inline-block', transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform .2s' }}>▶</span>
          </button>
          <div>
            <h3 style={s.riskName}>{risk.name}</h3>
            <p style={s.riskDesc}>{risk.description}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {riskScore
            ? <LevelBadge category={riskScore.category} />
            : <span style={{ fontSize: 12, color: C.muted }}>Aucun score</span>
          }
          {riskScore && (
            <span style={s.scoreChip}>
              {parseFloat(riskScore.score).toFixed(3)}
            </span>
          )}
          <button onClick={() => onAddClick(risk)} style={s.addBtn}>
            + Ajouter indicateur
          </button>
        </div>
      </div>

      {/* Indicators list */}
      {open && (
        <div style={{ marginTop: 4 }}>
          {riskInds.length === 0
            ? <p style={s.emptyMsg}>Aucun indicateur — clique sur « Ajouter indicateur »</p>
            : riskInds.map(ind => <IndicatorRow key={ind.id} ind={ind} />)
          }
        </div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function RiskAssessment() {
  const [risks, setRisks]           = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [riskScores, setRiskScores] = useState([]);
  const [modal, setModal]           = useState(null); // risk object or null
  const [error, setError]           = useState(null);

  const load = useCallback(async () => {
    try {
      const [r, i, sc] = await Promise.all([
        API.get('/risks/'),
        API.get('/indicators/'),
        API.get('/risk-scores/'),
      ]);
      setRisks(r.data);
      setIndicators(i.data);
      setRiskScores(sc.data);
    } catch {
      setError('Impossible de contacter le backend. Lance python manage.py runserver');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Score total = somme de tous les risk scores
  const totalScore = riskScores.reduce((acc, rs) => acc + parseFloat(rs.score || 0), 0);

  const getTotalLevel = (score) => {
    if (score < 0.25) return 'LOW';
    if (score < 0.50) return 'MODERATE';
    if (score < 0.75) return 'HIGH';
    return 'CRITICAL';
  };

  return (
    <div style={s.page}>
      {/* Page header */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Risk Assessment</h1>
          <p style={s.pageSubtitle}>O-PAGe · AI Risk Governance Platform</p>
        </div>
        <div style={s.headerStats}>
          <div style={s.stat}>
            <span style={s.statVal}>{risks.length}</span>
            <span style={s.statLabel}>Risques</span>
          </div>
          <div style={s.statDivider} />
          <div style={s.stat}>
            <span style={s.statVal}>{indicators.length}</span>
            <span style={s.statLabel}>Indicateurs</span>
          </div>
          <div style={s.statDivider} />
          <div style={s.stat}>
            <span style={s.statVal}>{riskScores.length}</span>
            <span style={s.statLabel}>Scores calculés</span>
          </div>
        </div>
      </div>

      {error && <div style={s.errorBox}>{error}</div>}

      {risks.length === 0 && !error && (
        <div style={s.emptyState}>
          Aucun risque trouvé. Ajoute d'abord un Risk dans{' '}
          <a href="http://localhost:8000/admin" target="_blank" rel="noreferrer"
            style={{ color: C.primary }}>Django Admin</a>.
        </div>
      )}

      {/* Risk cards */}
      {risks.map(risk => (
        <RiskCard
          key={risk.id}
          risk={risk}
          indicators={indicators}
          riskScore={riskScores.find(sc => sc.risk === risk.id)}
          onAddClick={setModal}
        />
      ))}

      {/* Total Risk Score */}
      {riskScores.length > 0 && (
        <div style={s.totalCard}>
          <div style={s.totalLeft}>
            <p style={s.totalLabel}>RISK SCORE TOTAL</p>
            <p style={s.totalSub}>Somme des scores de chaque risque</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ ...s.totalLabel, marginBottom: 4 }}>SCORE</p>
              <p style={s.totalScore}>{totalScore.toFixed(3)}</p>
            </div>
            <div style={s.totalDivider} />
            <div style={{ textAlign: 'right' }}>
              <p style={{ ...s.totalLabel, marginBottom: 4 }}>NIVEAU GLOBAL</p>
              <LevelBadge category={getTotalLevel(totalScore)} />
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <AddIndicatorModal
          risk={modal}
          onClose={() => setModal(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = {
  // Layout
  page:        { marginLeft: 240, padding: '36px 40px', backgroundColor: C.bg, minHeight: '100vh', fontFamily: 'system-ui, sans-serif' },
  pageHeader:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  pageTitle:   { margin: 0, fontSize: 26, fontWeight: 700, color: C.text },
  pageSubtitle:{ margin: '4px 0 0', fontSize: 13, color: C.muted },

  // Header stats
  headerStats: { display: 'flex', alignItems: 'center', gap: 0, backgroundColor: C.surface, borderRadius: 12, border: `1px solid ${C.border}`, padding: '12px 20px' },
  stat:        { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 16px' },
  statVal:     { fontSize: 22, fontWeight: 700, color: C.text },
  statLabel:   { fontSize: 11, color: C.muted, fontWeight: 600, marginTop: 2 },
  statDivider: { width: 1, height: 36, backgroundColor: C.border },

  // Cards
  card:        { backgroundColor: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, padding: 20, marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' },
  cardHeader:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 },
  riskName:    { margin: 0, fontSize: 16, fontWeight: 700, color: C.text },
  riskDesc:    { margin: '2px 0 0', fontSize: 12, color: C.muted },

  // Buttons
  chevronBtn:  { background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 12, padding: 4 },
  addBtn:      { backgroundColor: C.primary, color: '#fff', border: 'none', padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  closeBtn:    { background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: C.muted, lineHeight: 1 },
  primaryBtn:  { backgroundColor: C.primary, color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  cancelBtn:   { backgroundColor: '#F1F5F9', color: C.text, border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' },

  // Score chips
  scoreChip:   { backgroundColor: C.primaryL, color: C.primary, fontWeight: 700, fontSize: 15, padding: '4px 12px', borderRadius: 8 },

  // Indicator rows
  indRow:      { padding: '12px 0', borderBottom: `1px solid ${C.border}` },
  indName:     { fontSize: 14, fontWeight: 600, color: C.text },
  indMeta:     { display: 'flex', alignItems: 'center', gap: 20, marginTop: 6, fontSize: 13, color: C.muted },
  pill:        (bg, color) => ({ backgroundColor: bg, color, padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 }),

  // Modal
  overlay:     { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,21,35,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 },
  modal:       { backgroundColor: C.surface, borderRadius: 16, padding: 28, width: 520, maxWidth: '95vw', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  formGrid:    { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 },
  field:       { display: 'flex', flexDirection: 'column', gap: 5 },
  label:       { fontSize: 12, fontWeight: 600, color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  input:       { padding: '9px 12px', border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, color: C.text, outline: 'none', backgroundColor: '#FAFBFC' },

  // Messages
  errorBox:    { backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '12px 16px', borderRadius: 10, marginBottom: 16, fontSize: 13 },
  emptyState:  { backgroundColor: '#FFF9E6', border: '1px solid #FDE68A', color: '#92400E', padding: '14px 18px', borderRadius: 10, fontSize: 13, marginBottom: 16 },
  emptyMsg:    { color: C.muted, fontSize: 13, fontStyle: 'italic', padding: '10px 0 0' },

  // Total card
  totalCard:   { backgroundColor: C.text, borderRadius: 14, padding: '24px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  totalLeft:   {},
  totalLabel:  { margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: 1 },
  totalSub:    { margin: '4px 0 0', fontSize: 12, color: 'rgba(255,255,255,0.35)' },
  totalScore:  { margin: 0, fontSize: 36, fontWeight: 800, color: '#fff' },
  totalDivider:{ width: 1, height: 50, backgroundColor: 'rgba(255,255,255,0.15)' },
};