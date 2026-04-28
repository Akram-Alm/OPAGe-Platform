import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000/api' });

const C = {
  bg:       '#F0F2F7',
  surface:  '#FFFFFF',
  border:   '#E4E8F0',
  primary:  '#2563EB',
  primaryL: '#EEF3FF',
  text:     '#0F1523',
  muted:    '#64748B',
};

const LEVEL = {
  LOW:      { color: '#166534', bg: '#DCFCE7', dot: '#22C55E' },
  MODERATE: { color: '#854D0E', bg: '#FEF9C3', dot: '#EAB308' },
  HIGH:     { color: '#9A3412', bg: '#FFEDD5', dot: '#F97316' },
  CRITICAL: { color: '#991B1B', bg: '#FEE2E2', dot: '#EF4444' },
};

const pill = (bg, color) => ({
  backgroundColor: bg, color,
  padding: '2px 8px', borderRadius: 20,
  fontSize: 11, fontWeight: 600, display: 'inline-block',
});

function LevelBadge({ category }) {
  if (!category) return null;
  const l = LEVEL[category] || LEVEL.LOW;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      backgroundColor: l.bg, color: l.color,
      padding: '4px 14px', borderRadius: 20, fontSize: 14, fontWeight: 700,
    }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: l.dot }} />
      {category}
    </span>
  );
}

export default function RiskAssessment() {
  const [risks, setRisks]             = useState([]);
  const [selectedRisk, setSelectedRisk] = useState(null);
  const [indicators, setIndicators]   = useState([]);
  const [riskScore, setRiskScore]     = useState(null);
  const [inputValues, setInputValues] = useState({});
  const [saving, setSaving]           = useState({});
  const [error, setError]             = useState(null);
  const [success, setSuccess]         = useState(null);

  // Charger les risques au démarrage
  useEffect(() => {
    API.get('/risks/')
      .then(res => {
        setRisks(res.data);
        if (res.data.length > 0) setSelectedRisk(res.data[0]);
      })
      .catch(() => setError('Backend inaccessible. Lance le serveur Django.'));
  }, []);

  // Charger indicateurs + score quand le risque change
  const loadData = useCallback(async (riskId) => {
    if (!riskId) return;
    try {
      const [indRes, scoreRes] = await Promise.all([
        API.get('/indicators/'),
        API.get('/risk-scores/'),
      ]);
      const filtered = indRes.data.filter(ind => ind.risk === riskId);
      setIndicators(filtered);
      setRiskScore(scoreRes.data.find(s => s.risk === riskId) || null);

      // Pré-remplir les inputs avec les valeurs existantes
      const init = {};
      filtered.forEach(ind => {
        init[ind.id] = ind.latest_value ? ind.latest_value.raw_value : '';
      });
      setInputValues(init);
    } catch {
      setError('Erreur lors du chargement des données.');
    }
  }, []);

  useEffect(() => {
    if (selectedRisk) {
      setError(null);
      setSuccess(null);
      loadData(selectedRisk.id);
    }
  }, [selectedRisk, loadData]);

  // Sauvegarder — crée un IndicatorValue
  const handleSave = async (ind) => {
    const val = inputValues[ind.id];
    if (val === '' || val === null || val === undefined) {
      setError(`Saisis une valeur pour "${ind.label}".`);
      return;
    }
    setSaving(p => ({ ...p, [ind.id]: true }));
    setError(null);
    setSuccess(null);
    try {
      await API.post('/indicator-values/', {
        indicator: ind.id,
        raw_value: parseFloat(val),
      });
      setSuccess(`✓ Valeur de "${ind.label}" enregistrée. Score recalculé automatiquement.`);
      await loadData(selectedRisk.id);
    } catch (e) {
      const msg = e.response?.data ? JSON.stringify(e.response.data) : e.message;
      setError('Erreur : ' + msg);
    } finally {
      setSaving(p => ({ ...p, [ind.id]: false }));
    }
  };

  const doneCount    = indicators.filter(ind => ind.latest_value !== null && ind.latest_value !== undefined).length;
  const pendingCount = indicators.length - doneCount;
  const progressPct  = indicators.length > 0 ? (doneCount / indicators.length) * 100 : 0;

  return (
    <div style={s.page}>

      {/* Header */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Risk Assessment</h1>
          <p style={s.pageSubtitle}>O-PAGe · Saisir les valeurs brutes des indicateurs</p>
        </div>
        <div style={s.headerStats}>
          <div style={s.stat}>
            <span style={s.statVal}>{doneCount}</span>
            <span style={s.statLabel}>Renseignés</span>
          </div>
          <div style={s.statDiv} />
          <div style={s.stat}>
            <span style={s.statVal}>{pendingCount}</span>
            <span style={s.statLabel}>En attente</span>
          </div>
          <div style={s.statDiv} />
          <div style={s.stat}>
            <span style={s.statVal}>{indicators.length}</span>
            <span style={s.statLabel}>Total</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error   && <div style={s.errorBox}>{error}</div>}
      {success && <div style={s.successBox}>{success}</div>}

      {/* Aucun risque */}
      {risks.length === 0 && !error && (
        <div style={s.emptyState}>
          Aucun risque trouvé. Le gestionnaire doit d'abord créer des risques dans{' '}
          <strong>Risk Management</strong>.
        </div>
      )}

      {/* Sélecteur de risque + progression */}
      {risks.length > 0 && (
        <div style={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <p style={s.fieldLabel}>RISQUE ÉVALUÉ</p>
              <select
                value={selectedRisk?.id || ''}
                onChange={e => {
                  const r = risks.find(r => r.id === parseInt(e.target.value));
                  setSelectedRisk(r);
                }}
                style={s.select}
              >
                {risks.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            {indicators.length > 0 && (
              <div style={{ flex: 1, minWidth: 200 }}>
                <p style={{ ...s.fieldLabel, marginBottom: 8 }}>
                  PROGRESSION — {doneCount}/{indicators.length} indicateurs renseignés
                </p>
                <div style={s.progressTrack}>
                  <div style={{ ...s.progressFill, width: `${progressPct}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Aucun indicateur */}
      {selectedRisk && indicators.length === 0 && (
        <div style={s.emptyState}>
          Ce risque n'a aucun indicateur. Le gestionnaire doit en créer dans{' '}
          <strong>Risk Management</strong>.
        </div>
      )}

      {/* Liste des indicateurs */}
      {indicators.length > 0 && (
        <div style={s.card}>
          <h3 style={s.cardTitle}>Risk Indicators</h3>
          {indicators.map(ind => {
            const lv       = ind.latest_value;
            const hasValue = lv !== null && lv !== undefined;
            return (
              <div key={ind.id} style={{
                ...s.indRow,
                borderLeft: `3px solid ${hasValue ? '#22C55E' : '#CBD5E1'}`,
              }}>
                {/* Informations indicateur */}
                <div style={s.indInfo}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    <span style={s.indName}>{ind.label}</span>
                    <span style={pill('#EEF3FF', '#2563EB')}>W: {(ind.weight * 100).toFixed(0)}%</span>
                    <span style={pill('#F3E8FF', '#7C3AED')}>{ind.status}</span>
                    <span style={pill('#F1F5F9', '#475569')}>Range: {ind.val_min} – {ind.val_max}</span>
                    {hasValue
                      ? <span style={pill('#DCFCE7', '#166534')}>✓ Valeur saisie</span>
                      : <span style={pill('#FEF3C7', '#92400E')}>⏳ En attente</span>
                    }
                  </div>

                  {/* Résultat raw → normalized */}
                  {hasValue && lv && (
                    <div style={s.valueDisplay}>
                      <div style={s.valueBox}>
                        <span style={s.valueLabel}>Raw Value</span>
                        <span style={s.valueNum}>{lv.raw_value}</span>
                      </div>
                      <span style={{ color: C.primary, fontWeight: 700, fontSize: 20, alignSelf: 'center' }}>→</span>
                      <div style={s.valueBox}>
                        <span style={s.valueLabel}>Normalized</span>
                        <span style={s.valueNum}>{Number(lv.normalized_value).toFixed(4)}</span>
                      </div>
                      <div style={s.valueBox}>
                        <span style={s.valueLabel}>Contribution</span>
                        <span style={{ ...s.valueNum, color: C.primary }}>
                          {(ind.weight * lv.normalized_value).toFixed(4)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input + slider + bouton */}
                <div style={s.inputGroup}>
                  <input
                    type="number"
                    value={inputValues[ind.id] ?? ''}
                    onChange={e => setInputValues(p => ({ ...p, [ind.id]: e.target.value }))}
                    style={s.numInput}
                    placeholder={`${ind.val_min}–${ind.val_max}`}
                    min={ind.val_min}
                    max={ind.val_max}
                    step="0.1"
                  />
                  <input
                    type="range"
                    value={inputValues[ind.id] !== '' && inputValues[ind.id] !== undefined
                      ? inputValues[ind.id]
                      : ind.val_min}
                    onChange={e => setInputValues(p => ({ ...p, [ind.id]: e.target.value }))}
                    style={s.slider}
                    min={ind.val_min}
                    max={ind.val_max}
                    step="0.1"
                  />
                  <button
                    onClick={() => handleSave(ind)}
                    disabled={!!saving[ind.id]}
                    style={{ ...s.saveBtn, opacity: saving[ind.id] ? 0.6 : 1 }}
                  >
                    {saving[ind.id] ? '…' : hasValue ? 'Mettre à jour' : 'Valider'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Risk Score total */}
      {riskScore && (
        <div style={{
          ...s.resultCard,
          backgroundColor: (LEVEL[riskScore.category] || LEVEL.LOW).bg,
        }}>
          <div>
            <p style={s.resultLabel}>COMPUTED RISK SCORE</p>
            <p style={{ ...s.resultScore, color: (LEVEL[riskScore.category] || LEVEL.LOW).color }}>
              {parseFloat(riskScore.score).toFixed(3)}
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={s.resultLabel}>INDICATEURS RENSEIGNÉS</p>
            <p style={{ ...s.resultScore, color: (LEVEL[riskScore.category] || LEVEL.LOW).color }}>
              {doneCount}/{indicators.length}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={s.resultLabel}>RISK LEVEL</p>
            <LevelBadge category={riskScore.category} />
          </div>
        </div>
      )}

    </div>
  );
}

const s = {
  page:         { marginLeft: 240, padding: '36px 40px', backgroundColor: C.bg, minHeight: '100vh', fontFamily: 'system-ui, sans-serif' },
  pageHeader:   { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 16 },
  pageTitle:    { margin: 0, fontSize: 26, fontWeight: 700, color: C.text },
  pageSubtitle: { margin: '4px 0 0', fontSize: 13, color: C.muted },
  headerStats:  { display: 'flex', alignItems: 'center', backgroundColor: C.surface, borderRadius: 12, border: `1px solid ${C.border}`, padding: '12px 20px' },
  stat:         { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 16px' },
  statVal:      { fontSize: 22, fontWeight: 700, color: C.text },
  statLabel:    { fontSize: 11, color: C.muted, fontWeight: 600, marginTop: 2 },
  statDiv:      { width: 1, height: 36, backgroundColor: C.border },
  card:         { backgroundColor: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, padding: 20, marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
  cardTitle:    { fontSize: 15, fontWeight: 700, color: C.text, margin: '0 0 16px' },
  fieldLabel:   { margin: '0 0 6px', fontSize: 11, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  select:       { padding: '9px 14px', border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, color: C.text, outline: 'none', minWidth: 220, backgroundColor: C.surface },
  progressTrack:{ height: 8, backgroundColor: C.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#22C55E', borderRadius: 4, transition: 'width .5s ease' },
  indRow:       { display: 'flex', alignItems: 'center', gap: 16, padding: '16px 14px', marginBottom: 10, borderRadius: 10, backgroundColor: '#FAFBFC', border: `1px solid ${C.border}`, flexWrap: 'wrap' },
  indInfo:      { flex: 1, minWidth: 220 },
  indName:      { fontSize: 14, fontWeight: 700, color: C.text },
  valueDisplay: { display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' },
  valueBox:     { display: 'flex', flexDirection: 'column', gap: 2 },
  valueLabel:   { fontSize: 10, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  valueNum:     { fontSize: 17, fontWeight: 700, color: C.text },
  inputGroup:   { display: 'flex', alignItems: 'center', gap: 10, minWidth: 300 },
  numInput:     { width: 90, padding: '8px 10px', border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, color: C.text, outline: 'none', textAlign: 'center' },
  slider:       { flex: 1, accentColor: C.primary, minWidth: 100 },
  saveBtn:      { backgroundColor: C.primary, color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
  errorBox:     { backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '12px 16px', borderRadius: 10, marginBottom: 16, fontSize: 13 },
  successBox:   { backgroundColor: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534', padding: '12px 16px', borderRadius: 10, marginBottom: 16, fontSize: 13 },
  emptyState:   { backgroundColor: '#FFF9E6', border: '1px solid #FDE68A', color: '#92400E', padding: '14px 18px', borderRadius: 10, fontSize: 13, marginBottom: 16 },
  resultCard:   { borderRadius: 14, padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: `1px solid ${C.border}`, flexWrap: 'wrap', gap: 16 },
  resultLabel:  { margin: '0 0 8px', fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.muted },
  resultScore:  { margin: 0, fontSize: 36, fontWeight: 800 },
};