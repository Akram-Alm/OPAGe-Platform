import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000/api' });

const C = {
  bg:      '#F0F2F7',
  surface: '#FFFFFF',
  border:  '#E4E8F0',
  primary: '#2563EB',
  primaryL:'#EEF3FF',
  text:    '#0F1523',
  muted:   '#64748B',
  danger:  '#EF4444',
  success: '#22C55E',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <div style={s.modalHeader}>
          <div>
            {subtitle && <p style={s.modalSub}>{subtitle}</p>}
            <h3 style={s.modalTitle}>{title}</h3>
          </div>
          <button onClick={onClose} style={s.closeBtn}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={s.field}>
      <label style={s.label}>{label}</label>
      {children}
    </div>
  );
}

// ── Risk Form Modal ────────────────────────────────────────────────────────────

function RiskModal({ risk, onClose, onSaved }) {
  const [form, setForm]   = useState({ name: risk?.name || '', description: risk?.description || '' });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.name) { setError('Le nom est obligatoire.'); return; }
    setSaving(true);
    try {
      if (risk) {
        await API.put(`/risks/${risk.id}/`, form);
      } else {
        await API.post('/risks/', form);
      }
      onSaved(); onClose();
    } catch (e) {
      setError(e.response?.data ? JSON.stringify(e.response.data) : e.message);
    } finally { setSaving(false); }
  };

  return (
    <Modal title={risk ? 'Modifier le risque' : 'Nouveau risque'} onClose={onClose}>
      {error && <div style={s.errorBox}>{error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Nom *">
          <input style={s.input} value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            placeholder="Ex : Biais algorithmique" />
        </Field>
        <Field label="Description">
          <textarea style={{ ...s.input, minHeight: 80, resize: 'vertical' }}
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            placeholder="Description du risque..." />
        </Field>
      </div>
      <div style={s.modalFooter}>
        <button onClick={onClose} style={s.cancelBtn}>Annuler</button>
        <button onClick={submit} disabled={saving}
          style={{ ...s.primaryBtn, opacity: saving ? 0.6 : 1 }}>
          {saving ? 'Enregistrement…' : risk ? 'Modifier' : 'Créer le risque'}
        </button>
      </div>
    </Modal>
  );
}

// ── Indicator Form Modal ───────────────────────────────────────────────────────

function IndicatorModal({ risk, indicator, onClose, onSaved }) {
  const [form, setForm] = useState({
    label:  indicator?.label  || '',
    weight: indicator?.weight || '',
    status: indicator?.status || 'POSITIVE',
    val_min: indicator?.val_min ?? 0,
    val_max: indicator?.val_max ?? 10,
  });
  const [error, setError]   = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.label || !form.weight) { setError('Label et Weight sont obligatoires.'); return; }
    setSaving(true);
    try {
      const payload = {
        risk:    risk.id,
        label:   form.label,
        weight:  parseFloat(form.weight),
        status:  form.status,
        val_min: parseFloat(form.val_min) || 0,
        val_max: parseFloat(form.val_max) || 10,
        // raw_value null — sera saisie par l'expert dans Risk Assessment
      };
      if (indicator) {
        await API.put(`/indicators/${indicator.id}/`, payload);
      } else {
        await API.post('/indicators/', payload);
      }
      onSaved(); onClose();
    } catch (e) {
      setError(e.response?.data ? JSON.stringify(e.response.data) : e.message);
    } finally { setSaving(false); }
  };

  return (
    <Modal
      title={indicator ? 'Modifier l\'indicateur' : 'Nouvel indicateur'}
      subtitle={risk.name}
      onClose={onClose}
    >
      {error && <div style={s.errorBox}>{error}</div>}
      <div style={s.formGrid2}>
        <div style={{ gridColumn: '1 / -1' }}>
          <Field label="Label *">
            <input style={s.input} value={form.label}
              onChange={e => setForm(p => ({ ...p, label: e.target.value }))}
              placeholder="Ex : Data sensitivity level" />
          </Field>
        </div>
        <Field label="Weight (0 – 1) *">
          <input style={s.input} type="number" value={form.weight}
            onChange={e => setForm(p => ({ ...p, weight: e.target.value }))}
            placeholder="0.25" min="0" max="1" step="0.01" />
        </Field>
        <Field label="Status">
          <select style={s.input} value={form.status}
            onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
            <option value="POSITIVE">POSITIVE</option>
            <option value="NEGATIVE">NEGATIVE</option>
            <option value="SPECIAL">SPECIAL</option>
          </select>
        </Field>
        <Field label="Val Min">
          <input style={s.input} type="number" value={form.val_min}
            onChange={e => setForm(p => ({ ...p, val_min: e.target.value }))} />
        </Field>
        <Field label="Val Max">
          <input style={s.input} type="number" value={form.val_max}
            onChange={e => setForm(p => ({ ...p, val_max: e.target.value }))} />
        </Field>
      </div>
      <p style={{ fontSize: 12, color: C.muted, margin: '4px 0 0' }}>
        La valeur brute (raw value) sera saisie par l'expert dans Risk Assessment.
      </p>
      <div style={s.modalFooter}>
        <button onClick={onClose} style={s.cancelBtn}>Annuler</button>
        <button onClick={submit} disabled={saving}
          style={{ ...s.primaryBtn, opacity: saving ? 0.6 : 1 }}>
          {saving ? 'Enregistrement…' : indicator ? 'Modifier' : 'Ajouter'}
        </button>
      </div>
    </Modal>
  );
}

// ── RMM Form Modal ─────────────────────────────────────────────────────────────

function RMMModal({ risk, rmm, keyPillars, onClose, onSaved }) {
  const [form, setForm] = useState({
    name:        rmm?.name        || '',
    description: rmm?.description || '',
  });
  const [weights, setWeights] = useState(() => {
    const init = {};
    keyPillars.forEach(kp => {
      const existing = rmm?.kp_weights?.find(w => w.key_pillar === kp.id);
      init[kp.id] = existing?.weight ?? '';
    });
    return init;
  });
  const [error, setError]   = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.name) { setError('Le nom est obligatoire.'); return; }
    setSaving(true);
    try {
      let rmmId;
      if (rmm) {
        await API.put(`/rmms/${rmm.id}/`, { risk: risk.id, ...form });
        rmmId = rmm.id;
      } else {
        const res = await API.post('/rmms/', { risk: risk.id, ...form });
        rmmId = res.data.id;
      }
      // Sauvegarder les poids KP
      for (const kpId of Object.keys(weights)) {
        const w = parseFloat(weights[kpId]);
        if (!isNaN(w) && w > 0) {
          const existing = rmm?.kp_weights?.find(x => x.key_pillar === parseInt(kpId));
          if (existing) {
            await API.put(`/rmm-kp-weights/${existing.id}/`, { rmm: rmmId, key_pillar: parseInt(kpId), weight: w });
          } else {
            await API.post('/rmm-kp-weights/', { rmm: rmmId, key_pillar: parseInt(kpId), weight: w });
          }
        }
      }
      onSaved(); onClose();
    } catch (e) {
      setError(e.response?.data ? JSON.stringify(e.response.data) : e.message);
    } finally { setSaving(false); }
  };

  return (
    <Modal
      title={rmm ? 'Modifier le RMM' : 'Nouveau RMM'}
      subtitle={risk.name}
      onClose={onClose}
    >
      {error && <div style={s.errorBox}>{error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Nom *">
          <input style={s.input} value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            placeholder="Ex : R1.1" />
        </Field>
        <Field label="Description">
          <textarea style={{ ...s.input, minHeight: 70, resize: 'vertical' }}
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            placeholder="Description du mécanisme..." />
        </Field>

        {/* Poids par Key Pillar */}
        {keyPillars.length > 0 && (
          <div>
            <p style={{ ...s.label, marginBottom: 8 }}>POIDS PAR KEY PILLAR</p>
            <div style={s.formGrid2}>
              {keyPillars.map(kp => (
                <Field key={kp.id} label={kp.name}>
                  <input style={s.input} type="number" value={weights[kp.id] ?? ''}
                    onChange={e => setWeights(p => ({ ...p, [kp.id]: e.target.value }))}
                    placeholder="0.25" min="0" max="1" step="0.01" />
                </Field>
              ))}
            </div>
          </div>
        )}
        {keyPillars.length === 0 && (
          <p style={{ fontSize: 12, color: C.muted, fontStyle: 'italic' }}>
            Aucun Key Pillar défini — crée-en d'abord dans la section Key Pillars.
          </p>
        )}
      </div>
      <div style={s.modalFooter}>
        <button onClick={onClose} style={s.cancelBtn}>Annuler</button>
        <button onClick={submit} disabled={saving}
          style={{ ...s.primaryBtn, opacity: saving ? 0.6 : 1 }}>
          {saving ? 'Enregistrement…' : rmm ? 'Modifier' : 'Ajouter'}
        </button>
      </div>
    </Modal>
  );
}

// ── KeyPillar Form Modal ───────────────────────────────────────────────────────

function KeyPillarModal({ kp, onClose, onSaved }) {
  const [form, setForm]     = useState({ name: kp?.name || '', type: kp?.type || '' });
  const [error, setError]   = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.name) { setError('Le nom est obligatoire.'); return; }
    setSaving(true);
    try {
      if (kp) { await API.put(`/key-pillars/${kp.id}/`, form); }
      else     { await API.post('/key-pillars/', form); }
      onSaved(); onClose();
    } catch (e) {
      setError(e.response?.data ? JSON.stringify(e.response.data) : e.message);
    } finally { setSaving(false); }
  };

  return (
    <Modal title={kp ? 'Modifier Key Pillar' : 'Nouveau Key Pillar'} onClose={onClose}>
      {error && <div style={s.errorBox}>{error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Nom *">
          <input style={s.input} value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            placeholder="Ex : KP1" />
        </Field>
        <Field label="Type">
          <input style={s.input} value={form.type}
            onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
            placeholder="Ex : Governance" />
        </Field>
      </div>
      <div style={s.modalFooter}>
        <button onClick={onClose} style={s.cancelBtn}>Annuler</button>
        <button onClick={submit} disabled={saving}
          style={{ ...s.primaryBtn, opacity: saving ? 0.6 : 1 }}>
          {saving ? 'Enregistrement…' : kp ? 'Modifier' : 'Créer'}
        </button>
      </div>
    </Modal>
  );
}

// ── Risk Card ─────────────────────────────────────────────────────────────────

function RiskCard({ risk, indicators, rmms, keyPillars, onRefresh }) {
  const [open, setOpen]         = useState(true);
  const [tab, setTab]           = useState('indicators'); // 'indicators' | 'rmms'
  const [modal, setModal]       = useState(null);
  // modal = { type: 'indicator'|'rmm', item: null|object }

  const riskInds = indicators.filter(i => i.risk === risk.id);
  const riskRmms = rmms.filter(r => r.risk === risk.id);

  const deleteIndicator = async (id) => {
    if (!window.confirm('Supprimer cet indicateur ?')) return;
    await API.delete(`/indicators/${id}/`);
    onRefresh();
  };

  const deleteRmm = async (id) => {
    if (!window.confirm('Supprimer ce RMM ?')) return;
    await API.delete(`/rmms/${id}/`);
    onRefresh();
  };

  return (
    <div style={s.card}>
      {/* Card header */}
      <div style={s.cardHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => setOpen(o => !o)} style={s.chevronBtn}>
            <span style={{ display: 'inline-block', transform: open ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform .2s' }}>▶</span>
          </button>
          <div>
            <h3 style={s.riskName}>{risk.name}</h3>
            {risk.description && <p style={s.riskDesc}>{risk.description}</p>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={s.countBadge}>{riskInds.length} indicateurs</span>
          <span style={s.countBadge}>{riskRmms.length} RMMs</span>
        </div>
      </div>

      {open && (
        <>
          {/* Tabs */}
          <div style={s.tabs}>
            <button onClick={() => setTab('indicators')}
              style={{ ...s.tab, ...(tab === 'indicators' ? s.tabActive : {}) }}>
              Indicateurs
            </button>
            <button onClick={() => setTab('rmms')}
              style={{ ...s.tab, ...(tab === 'rmms' ? s.tabActive : {}) }}>
              RMMs
            </button>
          </div>

          {/* Indicators tab */}
          {tab === 'indicators' && (
            <div style={s.tabContent}>
              <div style={s.tabToolbar}>
                <span style={s.tabCount}>{riskInds.length} indicateur(s)</span>
                <button onClick={() => setModal({ type: 'indicator', item: null })} style={s.addBtn}>
                  + Ajouter indicateur
                </button>
              </div>
              {riskInds.length === 0
                ? <p style={s.emptyMsg}>Aucun indicateur — les raw values seront saisies par l'expert.</p>
                : riskInds.map(ind => (
                  <div key={ind.id} style={s.itemRow}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={s.itemName}>{ind.label}</span>
                        <span style={s.pill('#EEF3FF', '#2563EB')}>W: {(ind.weight * 100).toFixed(0)}%</span>
                        <span style={s.pill('#F3E8FF', '#7C3AED')}>{ind.status}</span>
                        <span style={s.pill('#F1F5F9', '#475569')}>{ind.val_min} – {ind.val_max}</span>
                        {ind.raw_value === null || ind.raw_value === undefined
                          ? <span style={s.pill('#FEF3C7', '#92400E')}>En attente de valeur</span>
                          : <span style={s.pill('#DCFCE7', '#166534')}>Raw: {ind.raw_value}</span>
                        }
                      </div>
                    </div>
                    <div style={s.itemActions}>
                      <button onClick={() => setModal({ type: 'indicator', item: ind })} style={s.editBtn}>✏️</button>
                      <button onClick={() => deleteIndicator(ind.id)} style={s.deleteBtn}>🗑</button>
                    </div>
                  </div>
                ))
              }
            </div>
          )}

          {/* RMMs tab */}
          {tab === 'rmms' && (
            <div style={s.tabContent}>
              <div style={s.tabToolbar}>
                <span style={s.tabCount}>{riskRmms.length} RMM(s)</span>
                <button onClick={() => setModal({ type: 'rmm', item: null })} style={s.addBtn}>
                  + Ajouter RMM
                </button>
              </div>
              {riskRmms.length === 0
                ? <p style={s.emptyMsg}>Aucun mécanisme de mitigation défini.</p>
                : riskRmms.map(rmm => (
                  <div key={rmm.id} style={s.itemRow}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={s.itemName}>{rmm.name}</span>
                      </div>
                      {rmm.description && <p style={s.itemDesc}>{rmm.description}</p>}
                      {rmm.kp_weights?.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                          {rmm.kp_weights.map(kpw => (
                            <span key={kpw.id} style={s.pill('#F0FDF4', '#166534')}>
                              {kpw.key_pillar_name} : {kpw.weight}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div style={s.itemActions}>
                      <button onClick={() => setModal({ type: 'rmm', item: rmm })} style={s.editBtn}>✏️</button>
                      <button onClick={() => deleteRmm(rmm.id)} style={s.deleteBtn}>🗑</button>
                    </div>
                  </div>
                ))
              }
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {modal?.type === 'indicator' && (
        <IndicatorModal
          risk={risk}
          indicator={modal.item}
          onClose={() => setModal(null)}
          onSaved={onRefresh}
        />
      )}
      {modal?.type === 'rmm' && (
        <RMMModal
          risk={risk}
          rmm={modal.item}
          keyPillars={keyPillars}
          onClose={() => setModal(null)}
          onSaved={onRefresh}
        />
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function RiskManagement() {
  const [risks, setRisks]           = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [rmms, setRmms]             = useState([]);
  const [keyPillars, setKeyPillars] = useState([]);
  const [modal, setModal]           = useState(null);
  const [error, setError]           = useState(null);

  const load = useCallback(async () => {
    try {
      const [r, i, rm, kp] = await Promise.all([
        API.get('/risks/'),
        API.get('/indicators/'),
        API.get('/rmms/'),
        API.get('/key-pillars/'),
      ]);
      setRisks(r.data);
      setIndicators(i.data);
      setRmms(rm.data);
      setKeyPillars(kp.data);
    } catch {
      setError('Backend inaccessible.');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Risk Management</h1>
          <p style={s.pageSubtitle}>Gérer les risques, indicateurs et mécanismes de mitigation</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setModal('keyPillar')} style={s.secondaryBtn}>
            + Key Pillar
          </button>
          <button onClick={() => setModal('risk')} style={s.primaryBtn}>
            + Nouveau risque
          </button>
        </div>
      </div>

      {error && <div style={s.errorBox}>{error}</div>}

      {/* Key Pillars summary */}
      {keyPillars.length > 0 && (
        <div style={s.kpBar}>
          <span style={{ fontSize: 12, fontWeight: 600, color: C.muted, marginRight: 10 }}>
            KEY PILLARS :
          </span>
          {keyPillars.map(kp => (
            <span key={kp.id} style={s.pill('#EEF3FF', '#2563EB')}>
              {kp.name}{kp.type ? ` — ${kp.type}` : ''}
            </span>
          ))}
        </div>
      )}

      {risks.length === 0 && !error && (
        <div style={s.emptyState}>
          Aucun risque — clique sur <strong>+ Nouveau risque</strong> pour commencer.
        </div>
      )}

      {/* Risk cards */}
      {risks.map(risk => (
        <RiskCard
          key={risk.id}
          risk={risk}
          indicators={indicators}
          rmms={rmms}
          keyPillars={keyPillars}
          onRefresh={load}
        />
      ))}

      {/* Global modals */}
      {modal === 'risk' && (
        <RiskModal onClose={() => setModal(null)} onSaved={load} />
      )}
      {modal === 'keyPillar' && (
        <KeyPillarModal onClose={() => setModal(null)} onSaved={load} />
      )}
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = {
  page:        { marginLeft: 240, padding: '36px 40px', backgroundColor: C.bg, minHeight: '100vh', fontFamily: 'system-ui, sans-serif' },
  pageHeader:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  pageTitle:   { margin: 0, fontSize: 26, fontWeight: 700, color: C.text },
  pageSubtitle:{ margin: '4px 0 0', fontSize: 13, color: C.muted },

  // Cards
  card:        { backgroundColor: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, padding: 20, marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' },
  cardHeader:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  riskName:    { margin: 0, fontSize: 16, fontWeight: 700, color: C.text },
  riskDesc:    { margin: '2px 0 0', fontSize: 12, color: C.muted },
  countBadge:  { backgroundColor: C.primaryL, color: C.primary, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  chevronBtn:  { background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 12, padding: 4 },

  // Tabs
  tabs:        { display: 'flex', gap: 0, borderBottom: `1px solid ${C.border}`, marginTop: 16 },
  tab:         { background: 'none', border: 'none', borderBottom: '2px solid transparent', padding: '8px 18px', fontSize: 13, fontWeight: 600, color: C.muted, cursor: 'pointer', marginBottom: -1 },
  tabActive:   { color: C.primary, borderBottomColor: C.primary },
  tabContent:  { paddingTop: 14 },
  tabToolbar:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  tabCount:    { fontSize: 12, color: C.muted },

  // Items
  itemRow:     { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0', borderBottom: `1px solid ${C.border}` },
  itemName:    { fontSize: 14, fontWeight: 600, color: C.text },
  itemDesc:    { margin: '2px 0 0', fontSize: 12, color: C.muted },
  itemActions: { display: 'flex', gap: 4, flexShrink: 0 },
  editBtn:     { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: '4px 6px', borderRadius: 6 },
  deleteBtn:   { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: '4px 6px', borderRadius: 6 },

  // Buttons
  primaryBtn:  { backgroundColor: C.primary, color: '#fff', border: 'none', padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  secondaryBtn:{ backgroundColor: C.surface, color: C.primary, border: `1px solid ${C.primary}`, padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  cancelBtn:   { backgroundColor: '#F1F5F9', color: C.text, border: 'none', padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  addBtn:      { backgroundColor: C.primary, color: '#fff', border: 'none', padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' },

  // Modal
  overlay:     { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,21,35,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 },
  modal:       { backgroundColor: C.surface, borderRadius: 16, padding: 28, width: 540, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  modalTitle:  { margin: 0, fontSize: 18, fontWeight: 700, color: C.text },
  modalSub:    { margin: '0 0 2px', fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' },
  modalFooter: { display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 },
  closeBtn:    { background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: C.muted },

  // Forms
  formGrid2:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  field:       { display: 'flex', flexDirection: 'column', gap: 5 },
  label:       { fontSize: 11, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  input:       { padding: '9px 12px', border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, color: C.text, outline: 'none', backgroundColor: '#FAFBFC', fontFamily: 'inherit' },

  // Messages
  errorBox:    { backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '12px 16px', borderRadius: 10, marginBottom: 16, fontSize: 13 },
  emptyState:  { backgroundColor: '#FFF9E6', border: '1px solid #FDE68A', color: '#92400E', padding: '14px 18px', borderRadius: 10, fontSize: 13, marginBottom: 16 },
  emptyMsg:    { color: C.muted, fontSize: 13, fontStyle: 'italic', padding: '4px 0' },
  kpBar:       { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: '10px 16px', marginBottom: 20 },

  pill: (bg, color) => ({ backgroundColor: bg, color, padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 }),
};