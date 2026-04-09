import { useState, useEffect } from 'react';
import { getRisks, getIndicators, postIndicatorValue, computeScore } from '../services/api';

function RiskAssessment() {
    const [risks, setRisks]               = useState([]);
    const [indicators, setIndicators]     = useState([]);
    const [values, setValues]             = useState({});
    const [result, setResult]             = useState(null);
    const [selectedRisk, setSelectedRisk] = useState(null);
    const [loading, setLoading]           = useState(false);
    const [error, setError]               = useState(null);

    // Charger les risques au démarrage
    useEffect(() => {
        getRisks()
            .then(res => {
                setRisks(res.data);
                if (res.data.length > 0) {
                    setSelectedRisk(res.data[0]);
                }
            })
            .catch(() => setError('Impossible de charger les risques. Le backend est-il lancé ?'));
    }, []);

    // Charger les indicateurs quand un risque est sélectionné
    useEffect(() => {
        if (!selectedRisk) return;

        getIndicators()
            .then(res => {
                // "risk" est le champ ForeignKey dans Indicator → filtre par risk id
                const filtered = res.data.filter(ind => ind.risk === selectedRisk.id);
                setIndicators(filtered);
                const init = {};
                filtered.forEach(ind => { init[ind.id] = 0; });
                setValues(init);
                setResult(null);
            })
            .catch(() => setError('Impossible de charger les indicateurs.'));
    }, [selectedRisk]);

    const handleChange = (indId, val) => {
        setValues(prev => ({ ...prev, [indId]: val }));
    };

    const handleCompute = async () => {
        if (!selectedRisk) {
            setError('Aucun risque sélectionné.');
            return;
        }
        if (indicators.length === 0) {
            setError('Aucun indicateur trouvé pour ce risque.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            for (const ind of indicators) {
                await postIndicatorValue({
                    indicator: ind.id,
                    raw_value: parseFloat(values[ind.id]) || 0,
                });
            }
            const res = await computeScore(selectedRisk.id);
            setResult(res.data);
        } catch (err) {
            setError('Erreur lors du calcul. Vérifie la console.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Couleur du niveau de risque
    const getLevelColor = (category) => {
        switch (category) {
            case 'LOW':      return '#2e7d32';
            case 'MODERATE': return '#f57c00';
            case 'HIGH':     return '#e65100';
            case 'CRITICAL': return '#c62828';
            default:         return '#444';
        }
    };

    return (
        <div style={styles.page}>
            <h1 style={styles.title}>Risk Assessment (O-PAGe)</h1>
            <p style={styles.subtitle}>Enter indicator values to compute the overall risk score</p>

            {/* Message d'erreur */}
            {error && (
                <div style={styles.errorBox}>{error}</div>
            )}

            {/* Aucun risque dans la base */}
            {risks.length === 0 && !error && (
                <div style={styles.emptyBox}>
                    Aucun risque trouvé. Ajoute d'abord un Risk dans{' '}
                    <a href="http://localhost:8000/admin" target="_blank" rel="noreferrer">
                        Django Admin
                    </a>.
                </div>
            )}

            {/* Sélecteur de risque — "name" est le champ correct */}
            {risks.length > 0 && (
                <div style={styles.riskSelector}>
                    <label style={styles.selectorLabel}>Risque évalué : </label>
                    <select
                        value={selectedRisk?.id || ''}
                        onChange={e => {
                            const r = risks.find(r => r.id === parseInt(e.target.value));
                            setSelectedRisk(r);
                        }}
                        style={styles.select}
                    >
                        {risks.map(r => (
                            <option key={r.id} value={r.id}>
                                {r.name}  {/* ✅ "name" et non "nom" */}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Liste des indicateurs */}
            {indicators.length > 0 && (
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Risk Indicators</h3>

                    {indicators.map(ind => (
                        <div key={ind.id} style={styles.indicatorRow}>
                            <div style={styles.indicatorHeader}>
                                {/* ✅ "label" et non "libelle" */}
                                <span style={styles.indName}>{ind.label}</span>
                                {/* ✅ "weight" identique */}
                                <span style={styles.badge}>
                                    Weight: {(ind.weight * 100).toFixed(0)}%
                                </span>
                                {/* ✅ "val_min" et "val_max" identiques */}
                                <span style={styles.range}>
                                    Range: {ind.val_min} - {ind.val_max}
                                </span>
                                {/* ✅ "status" et non "statut" */}
                                <span style={styles.statusBadge}>
                                    {ind.status}
                                </span>
                            </div>
                            <div style={styles.inputRow}>
                                <input
                                    type="number"
                                    value={values[ind.id] ?? 0}
                                    onChange={e => handleChange(ind.id, e.target.value)}
                                    style={styles.input}
                                    min={ind.val_min}
                                    max={ind.val_max}
                                    step="0.1"
                                />
                                <input
                                    type="range"
                                    value={values[ind.id] ?? 0}
                                    onChange={e => handleChange(ind.id, e.target.value)}
                                    style={styles.slider}
                                    min={ind.val_min}
                                    max={ind.val_max}
                                    step="0.1"
                                />
                                <span style={styles.score}>
                                    Score: {(parseFloat(values[ind.id] || 0) * ind.weight).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    ))}

                    <button
                        onClick={handleCompute}
                        style={{ ...styles.button, opacity: loading ? 0.6 : 1 }}
                        disabled={loading}
                    >
                        {loading ? 'Calcul en cours...' : 'Compute Risk Score'}
                    </button>
                </div>
            )}

            {/* Résultat — ✅ "score" et "category" (non "categorie") */}
            {result && (
                <div style={styles.resultCard}>
                    <div>
                        <p style={styles.resultLabel}>COMPUTED RISK SCORE</p>
                        <p style={styles.resultScore}>
                            {parseFloat(result.score).toFixed(2)}
                        </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p style={styles.resultLabel}>RISK LEVEL</p>
                        <p style={{
                            ...styles.resultLevel,
                            color: getLevelColor(result.category)  // ✅ "category"
                        }}>
                            {result.category}  {/* ✅ "category" et non "categorie" */}
                        </p>
                    </div>
                    <div>
                        <p style={styles.resultLabel}>DATE</p>
                        <p style={styles.resultDate}>
                            {result.calculated_date}  {/* ✅ "calculated_date" */}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    page:            { marginLeft: '240px', padding: '40px', backgroundColor: '#f5f7fa', minHeight: '100vh' },
    title:           { fontSize: '22px', fontWeight: '600', margin: 0 },
    subtitle:        { color: '#888', fontSize: '13px', marginBottom: '24px' },
    errorBox:        { backgroundColor: '#fdecea', border: '1px solid #f5c6cb', color: '#c0392b', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' },
    emptyBox:        { backgroundColor: '#fff8e1', border: '1px solid #ffe082', color: '#7a6000', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' },
    riskSelector:    { marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' },
    selectorLabel:   { fontSize: '14px', fontWeight: '500' },
    select:          { padding: '8px 12px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px' },
    card:            { backgroundColor: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '20px' },
    cardTitle:       { fontSize: '16px', fontWeight: '600', marginBottom: '20px' },
    indicatorRow:    { marginBottom: '24px', borderBottom: '1px solid #f0f0f0', paddingBottom: '20px' },
    indicatorHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' },
    indName:         { fontSize: '14px', fontWeight: '500' },
    badge:           { backgroundColor: '#e8f0fe', color: '#1a73e8', padding: '2px 8px', borderRadius: '12px', fontSize: '12px' },
    statusBadge:     { backgroundColor: '#f3e5f5', color: '#6a1b9a', padding: '2px 8px', borderRadius: '12px', fontSize: '12px' },
    range:           { fontSize: '12px', color: '#888' },
    inputRow:        { display: 'flex', alignItems: 'center', gap: '12px' },
    input:           { width: '80px', padding: '8px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' },
    slider:          { flex: 1, accentColor: '#1a73e8' },
    score:           { fontSize: '13px', color: '#444', minWidth: '80px', textAlign: 'right' },
    button:          { backgroundColor: '#1a73e8', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', marginTop: '12px' },
    resultCard:      { backgroundColor: '#e8f5e9', borderRadius: '12px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    resultLabel:     { fontSize: '11px', color: '#555', margin: '0 0 4px', fontWeight: '600', letterSpacing: '0.5px' },
    resultScore:     { fontSize: '32px', fontWeight: '700', color: '#1a73e8', margin: 0 },
    resultLevel:     { fontSize: '24px', fontWeight: '700', margin: 0 },
    resultDate:      { fontSize: '14px', color: '#555', margin: 0 },
};

export default RiskAssessment;