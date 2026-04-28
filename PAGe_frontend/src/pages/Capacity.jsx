export default function Capacity() {
  return (
    <div style={{ marginLeft: 240, padding: '36px 40px', minHeight: '100vh', backgroundColor: '#F0F2F7', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 920, margin: '0 auto' }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#0F1523' }}>Capacity (M-PAGe)</h1>
        <p style={{ margin: '12px 0 24px', color: '#64748B', fontSize: 14 }}>Interface en cours de construction. Ici, l’utilisateur pourra évaluer les key pillars, dimensions, facteurs et items pour mesurer la capacité de mitigation.</p>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, border: '1px solid #E4E8F0', padding: 28, color: '#334155' }}>
          <p style={{ margin: 0, fontSize: 15 }}>Le module M-PAGe n’est pas encore implémenté dans cette version, mais il doit permettre :</p>
          <ul style={{ marginTop: 16, paddingLeft: 20, color: '#475569' }}>
            <li>Gestion des key pillars</li>
            <li>Gestion des dimensions, facteurs et items</li>
            <li>Saisie des réponses ordinales</li>
            <li>Calcul des niveaux RL, RMMC et RMC</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
