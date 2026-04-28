export default function Reports() {
  return (
    <div style={{ marginLeft: 240, padding: '36px 40px', minHeight: '100vh', backgroundColor: '#F0F2F7', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 920, margin: '0 auto' }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#0F1523' }}>Reports</h1>
        <p style={{ margin: '12px 0 24px', color: '#64748B', fontSize: 14 }}>Page de rapports temps réel. À terme, cette section affichera les exports, les graphiques et les tableaux récapitulatifs.</p>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, border: '1px solid #E4E8F0', padding: 28, color: '#334155' }}>
          <p style={{ margin: 0, fontSize: 15 }}>Fonctionnalités attendues :</p>
          <ul style={{ marginTop: 16, paddingLeft: 20, color: '#475569' }}>
            <li>Export PDF / Excel</li>
            <li>Visualisation des scores O-PAGe, M-PAGe et I-PAGe</li>
            <li>Comparaison avant / après mitigation</li>
            <li>Cartographie des risques par organisation</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
