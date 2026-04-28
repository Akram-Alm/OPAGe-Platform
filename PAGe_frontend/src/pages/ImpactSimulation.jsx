import { useState, useEffect, useMemo } from 'react';
import { getRisks } from '../services/api';

const C = {
  bg:       '#F0F2F7',
  surface:  '#FFFFFF',
  border:   '#E4E8F0',
  primary:  '#2563EB',
  primaryL: '#EEF3FF',
  text:     '#0F1523',
  muted:    '#64748B',
  success:  '#16A34A',
  warning:  '#D97706',
  danger:   '#DC2626',
};

const LEVEL = {
  LOW:      { label: 'Low',      color: '#166534', bg: '#DCFCE7' },
  MODERATE: { label: 'Moderate', color: '#854D0E', bg: '#FEF9C3' },
  HIGH:     { label: 'High',     color: '#9A3412', bg: '#FFEDD5' },
  CRITICAL: { label: 'Critical', color: '#991B1B', bg: '#FEE2E2' },
};

const pill = (bg, color) => ({
  backgroundColor: bg,
  color,
  padding: '4px 10px',
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 700,
});

const categoryForScore = (score) => {
  if (score < 0.25) return 'LOW';
  if (score < 0.50) return 'MODERATE';
  if (score < 0.75) return 'HIGH';
  return 'CRITICAL';
};

const formatPercent = (value) => `${Math.round(value * 100)}%`;

const computeRmmPower = (rmm) => {
  const sum = (rmm.kp_weights || []).reduce((acc, entry) => acc + (entry.weight || 0), 0);
  return Math.min(0.30, sum * 0.18 + 0.05);
};

const computeRiskScore = (risk) => {
  if (!risk) return 0;
  const valid = risk.indicators || [];
  const total = valid.reduce((acc, ind) => {
    const norm = ind.latest_value?.normalized_value ?? 0;
    return acc + (ind.weight || 0) * norm;
  }, 0);
  return Number(total.toFixed(4));
};

export default function ImpactSimulation() {
  const [risks, setRisks] = useState([]);
  const [selectedRiskId, setSelectedRiskId] = useState(null);
  const [deployments, setDeployments] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    getRisks()
      .then(res => {
        setRisks(res.data);
        if (res.data.length > 0) {
          setSelectedRiskId(res.data[0].id);
        }
      })
      .catch(() => setError('Impossible de charger les risques depuis le backend.'));
  }, []);

  const risk = useMemo(
    () => risks.find(r => r.id === selectedRiskId) || null,
    [risks, selectedRiskId]
  );

  const rmmList = risk?.rmms || [];
  const indicatorList = risk?.indicators || [];
  const baselineScore = computeRiskScore(risk);
  const baselineCategory = categoryForScore(baselineScore);

  const currentDeployments = useMemo(() => {
    if (!risk) return {};
    return rmmList.reduce((acc, rmm) => ({ ...acc, [rmm.id]: deployments[rmm.id] ?? 0.3 }), {});
  }, [risk, rmmList, deployments]);

  const totalMitigation = useMemo(() => {
    return Math.min(
      0.60,
      rmmList.reduce((acc, rmm) => {
        const deployment = currentDeployments[rmm.id] ?? 0;
        return acc + computeRmmPower(rmm) * deployment;
      }, 0)
    );
  }, [rmmList, currentDeployments]);

  const projectedScore = Number((baselineScore * (1 - totalMitigation)).toFixed(4));
  const projectedCategory = categoryForScore(projectedScore);

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Impact Simulation (I-PAGe)</h1>
          <p style={s.pageSubtitle}>Ajustez les niveaux de déploiement des mécanismes de mitigation pour estimer l’impact sur le score de risque.</p>
        </div>
        <div style={s.headerStats}>
          <div style={s.stat}>
            <span style={s.statVal}>{risk ? risk.name : '-'}</span>
            <span style={s.statLabel}>Risque sélectionné</span>
          </div>
          <div style={s.statDiv} />
          <div style={s.stat}>
            <span style={s.statVal}>{formatPercent(totalMitigation)}</span>
            <span style={s.statLabel}>Impact simulé</span>
          </div>
        </div>
      </div>

      {error && <div style={s.errorBox}>{error}</div>}

      <div style={s.grid}>
        <section style={s.cardLarge}>
          <div style={s.sectionHeader}>
            <div>
              <h2 style={s.sectionTitle}>Mitigation Mechanisms</h2>
              <p style={s.sectionSubtitle}>Ajustez le déploiement réel des RMM pour chaque risque.</p>
            </div>
            <div style={s.selectWrapper}>
              <label style={s.smallLabel}>Risque</label>
              <select
                value={selectedRiskId || ''}
                onChange={e => setSelectedRiskId(parseInt(e.target.value))}
                style={s.select}
              >
                {risks.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>

          {risk ? (
            rmmList.length > 0 ? (
              rmmList.map(rmm => {
                const power = computeRmmPower(rmm);
                const value = currentDeployments[rmm.id] ?? 0;
                return (
                  <div key={rmm.id} style={s.rmmCard}>
                    <div style={s.rmmTitleRow}>
                      <div>
                        <h3 style={s.rmmTitle}>{rmm.name}</h3>
                        <p style={s.rmmDesc}>{rmm.description || 'Aucun détail disponible.'}</p>
                      </div>
                      <div style={s.rmmBadge}>{formatPercent(power)}</div>
                    </div>
                    <div style={s.sliderRow}>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={value}
                        onChange={e => setDeployments(p => ({ ...p, [rmm.id]: parseFloat(e.target.value) }))}
                        style={s.slider}
                      />
                      <span style={s.sliderValue}>{formatPercent(value)}</span>
                    </div>
                    <p style={s.smallText}>Taux de réduction de risque estimé : {formatPercent(power)} par déploiement complet.</p>
                  </div>
                );
              })
            ) : (
              <div style={s.emptyState}>Aucun mécanisme de mitigation défini pour ce risque. Ajoutez des RMM dans Risk Management.</div>
            )
          ) : (
            <div style={s.emptyState}>Sélectionnez un risque pour commencer la simulation.</div>
          )}
        </section>

        <section style={s.cardLarge}>
          <div style={s.sectionHeader}>
            <div>
              <h2 style={s.sectionTitle}>Risk Impact Analysis</h2>
              <p style={s.sectionSubtitle}>Visualisez l’effet attendu du déploiement sur les indicateurs et le score global.</p>
            </div>
          </div>

          <div style={s.summaryGrid}>
            <div style={s.summaryBox}>
              <span style={s.summaryLabel}>Current Risk Score</span>
              <strong style={s.summaryValue}>{baselineScore || 0}</strong>
              <span style={{ ...pill(LEVEL[baselineCategory].bg, LEVEL[baselineCategory].color) }}>{LEVEL[baselineCategory].label}</span>
            </div>
            <div style={s.summaryBox}>
              <span style={s.summaryLabel}>Projected Risk Score</span>
              <strong style={s.summaryValue}>{projectedScore || 0}</strong>
              <span style={{ ...pill(LEVEL[projectedCategory].bg, LEVEL[projectedCategory].color) }}>{LEVEL[projectedCategory].label}</span>
            </div>
          </div>

          {indicatorList.length > 0 ? (
            indicatorList.map(ind => {
              const before = ind.latest_value?.normalized_value ?? 0;
              const after = Number((before * (1 - totalMitigation)).toFixed(4));
              return (
                <div key={ind.id} style={s.analysisRow}>
                  <div style={s.analysisHeader}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{ind.label}</div>
                      <div style={s.analysisMeta}>{ind.status} · Poids : {(ind.weight * 100).toFixed(0)}%</div>
                    </div>
                    <div style={s.analysisValues}>
                      <span style={s.analysisBadge}>Before {before.toFixed(3)}</span>
                      <span style={s.analysisBadgeAfter}>After {after.toFixed(3)}</span>
                    </div>
                  </div>
                  <div style={s.barTrack}>
                    <div style={{ ...s.barFill, width: `${Math.min(100, before * 100)}%`, backgroundColor: '#F97316' }} />
                    <div style={{ ...s.barFill, width: `${Math.min(100, after * 100)}%`, backgroundColor: '#16A34A', opacity: 0.8 }} />
                  </div>
                </div>
              );
            })
          ) : (
            <div style={s.emptyState}>Ce risque n'a aucun indicateur ou aucune valeur disponible pour analyse.</div>
          )}
        </section>
      </div>
    </div>
  );
}

const s = {
  page:       { marginLeft: 240, padding: '36px 40px', backgroundColor: C.bg, minHeight: '100vh', fontFamily: 'system-ui, sans-serif' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24, marginBottom: 24, flexWrap: 'wrap' },
  pageTitle:  { margin: 0, fontSize: 28, fontWeight: 700, color: C.text },
  pageSubtitle:{ margin: '6px 0 0', fontSize: 14, color: C.muted, maxWidth: 600 },
  headerStats:{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  stat:       { backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: '16px 20px', minWidth: 140 },
  statVal:    { display: 'block', fontSize: 18, fontWeight: 700, color: C.text },
  statLabel:  { display: 'block', fontSize: 12, color: C.muted, marginTop: 6 },
  statDiv:    { width: 1, height: 40, backgroundColor: C.border },
  grid:       { display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 24 },
  cardLarge:  { backgroundColor: C.surface, borderRadius: 20, border: `1px solid ${C.border}`, padding: 24, boxShadow: '0 8px 24px rgba(15,21,35,0.06)' },
  sectionHeader:{ display: 'flex', justifyContent: 'space-between', gap: 20, alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap' },
  sectionTitle:{ margin: 0, fontSize: 18, fontWeight: 700, color: C.text },
  sectionSubtitle:{ margin: '8px 0 0', color: C.muted, fontSize: 13, maxWidth: 560 },
  selectWrapper:{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 180 },
  smallLabel: { fontSize: 12, color: C.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7 },
  select:     { width: '100%', borderRadius: 12, border: `1px solid ${C.border}`, padding: '11px 14px', fontSize: 14, color: C.text, backgroundColor: '#FCFCFD' },
  rmmCard:    { border: `1px solid ${C.border}`, borderRadius: 18, padding: 20, marginBottom: 18, backgroundColor: '#FCFCFD' },
  rmmTitleRow:{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' },
  rmmTitle:   { margin: 0, fontSize: 16, fontWeight: 700, color: C.text },
  rmmDesc:    { margin: '8px 0 0', fontSize: 13, color: C.muted, maxWidth: 560 },
  rmmBadge:   { ...pill(C.primaryL, C.primary), minWidth: 82, textAlign: 'center' },
  sliderRow:  { display: 'flex', alignItems: 'center', gap: 14, marginTop: 18 },
  slider:     { flex: 1, appearance: 'none', height: 6, borderRadius: 999, background: '#E5E7EB', outline: 'none' },
  sliderValue:{ minWidth: 48, textAlign: 'right', fontWeight: 700, color: C.text },
  smallText:  { fontSize: 12, color: C.muted, marginTop: 10 },
  summaryGrid:{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 },
  summaryBox: { backgroundColor: '#F8FAFC', borderRadius: 18, border: `1px solid ${C.border}`, padding: 18 },
  summaryLabel:{ display: 'block', fontSize: 12, color: C.muted, marginBottom: 12 },
  summaryValue:{ display: 'block', fontSize: 28, fontWeight: 700, color: C.text, marginBottom: 10 },
  analysisRow:{ marginBottom: 18, paddingBottom: 18, borderBottom: `1px solid ${C.border}` },
  analysisHeader:{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 10, flexWrap: 'wrap' },
  analysisMeta:{ fontSize: 12, color: C.muted, marginTop: 4 },
  analysisValues:{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  analysisBadge:{ color: '#F97316', fontSize: 12, fontWeight: 700 },
  analysisBadgeAfter:{ color: '#16A34A', fontSize: 12, fontWeight: 700 },
  barTrack:  { position: 'relative', height: 12, borderRadius: 999, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  barFill:   { position: 'absolute', height: '100%', top: 0, left: 0, transition: 'width 0.25s ease' },
  errorBox:  { backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '14px 16px', borderRadius: 12, marginBottom: 18, fontSize: 13 },
  emptyState:{ backgroundColor: '#FEF9C3', border: '1px solid #FCD34D', color: '#92400E', padding: '18px 22px', borderRadius: 14, fontSize: 14 },
};
