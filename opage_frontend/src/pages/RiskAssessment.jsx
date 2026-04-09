import { useState, useEffect } from 'react';
import { getRisks, getIndicators, postIndicatorValue, computeScore } from '../services/api';

function RiskAssessment() {
    const [risks, setRisks]           = useState([]);
    const [indicators, setIndicators] = useState([]);
    const [values, setValues]         = useState({});
    const [result, setResult]         = useState(null);
    const [selectedRisk, setSelectedRisk] = useState(null);

    // Charger les risques au démarrage
    useEffect(() => {
        getRisks().then(res => {
            setRisks(res.data);
            if (res.data.length > 0) setSelectedRisk(res.data[0]);
        });
    }, []);

    // Charger les indicateurs quand un risque est sélectionné
    useEffect(() => {
        if (selectedRisk) {
            getIndicators(selectedRisk.id).then(res => {
                setIndicators(res.data);
                // Initialiser les valeurs à 0
                const init = {};
                res.data.forEach(ind => init[ind.id] = 0);
                setValues(init);
            });
        }
    }, [selectedRisk]);

    const handleChange = (indId, val) => {
        setValues(prev => ({ ...prev, [indId]: val }));
    };

    const handleCompute = async () => {
        // 1. Envoyer toutes les valeurs
        for (const ind of indicators) {
            await postIndicatorValue({
                indicator: ind.id,
                raw_value: parseFloat(values[ind.id]) || 0,
            });
        }
        // 2. Calculer le score
        const res = await computeScore(selectedRisk.id);
        setResult(res.data);
    };

    return (
        <div style={styles.page}>
            <h1 style={styles.title}>Risk Assessment (O-PAGe)</h1>
            <p style={styles.subtitle}>Enter indicator values to compute the overall risk score</p>

            <div style={styles.card}>
                <h3 style={styles.cardTitle}>Risk Indicators</h3>

                {indicators.map(ind => (
                    <div key={ind.id} style={styles.indicatorRow}>
                        <div style={styles.indicatorHeader}>
                            <span style={styles.indName}>{ind.libelle}</span>
                            <span style={styles.badge}>Weight: {ind.weight * 100}%</span>
                            <span style={styles.range}>Range: {ind.val_min} - {ind.val_max}</span>
                        </div>
                        <div style={styles.inputRow}>
                            <input
                                type="number"
                                value={values[ind.id] || 0}
                                onChange={e => handleChange(ind.id, e.target.value)}
                                style={styles.input}
                                min={ind.val_min}
                                max={ind.val_max}
                                step="0.1"
                            />
                            <input
                                type="range"
                                value={values[ind.id] || 0}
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

                <button onClick={handleCompute} style={styles.button}>
                    Compute Risk Score
                </button>
            </div>

            {result && (
                <div style={styles.resultCard}>
                    <div>
                        <p style={styles.resultLabel}>COMPUTED RISK SCORE</p>
                        <p style={styles.resultScore}>{result.score?.toFixed(2)}</p>
                    </div>
                    <div>
                        <p style={styles.resultLabel}>RISK LEVEL</p>
                        <p style={styles.resultLevel}>{result.categorie}</p>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    page:        { marginLeft: '240px', padding: '40px', backgroundColor: '#f5f7fa', minHeight: '100vh' },
    title:       { fontSize: '22px', fontWeight: '600', margin: 0 },
    subtitle:    { color: '#888', fontSize: '13px', marginBottom: '24px' },
    card:        { backgroundColor: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '20px' },
    cardTitle:   { fontSize: '16px', fontWeight: '600', marginBottom: '20px' },
    indicatorRow:   { marginBottom: '24px', borderBottom: '1px solid #f0f0f0', paddingBottom: '20px' },
    indicatorHeader:{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
    indName:     { fontSize: '14px', fontWeight: '500' },
    badge:       { backgroundColor: '#e8f0fe', color: '#1a73e8', padding: '2px 8px', borderRadius: '12px', fontSize: '12px' },
    range:       { fontSize: '12px', color: '#888' },
    inputRow:    { display: 'flex', alignItems: 'center', gap: '12px' },
    input:       { width: '80px', padding: '8px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' },
    slider:      { flex: 1, accentColor: '#1a73e8' },
    score:       { fontSize: '13px', color: '#444', minWidth: '80px', textAlign: 'right' },
    button:      { backgroundColor: '#1a73e8', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', marginTop: '12px' },
    resultCard:  { backgroundColor: '#e8f5e9', borderRadius: '12px', padding: '24px', display: 'flex', justifyContent: 'space-between' },
    resultLabel: { fontSize: '11px', color: '#555', margin: '0 0 4px', fontWeight: '600', letterSpacing: '0.5px' },
    resultScore: { fontSize: '32px', fontWeight: '700', color: '#1a73e8', margin: 0 },
    resultLevel: { fontSize: '24px', fontWeight: '700', color: '#2e7d32', margin: 0, textAlign: 'right' },
};

export default RiskAssessment;