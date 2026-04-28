export default function Dashboard() {
  return (
    <div style={{ marginLeft: 240, padding: '36px 40px', minHeight: '100vh', backgroundColor: '#F0F2F7', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#0F1523' }}>Dashboard</h1>
        <p style={{ margin: '12px 0 24px', color: '#64748B', fontSize: 14 }}>
          Vue d'ensemble de la plateforme. Cette page affichera les indicateurs clés, les scores O-PAGe et l'état des risques.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 18 }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, border: '1px solid #E4E8F0', padding: 24 }}>
            <div style={{ fontSize: 12, color: '#64748B', marginBottom: 10 }}>Total Risks</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#0F1523' }}>--</div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, border: '1px solid #E4E8F0', padding: 24 }}>
            <div style={{ fontSize: 12, color: '#64748B', marginBottom: 10 }}>Risk Score</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#0F1523' }}>--</div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, border: '1px solid #E4E8F0', padding: 24 }}>
            <div style={{ fontSize: 12, color: '#64748B', marginBottom: 10 }}>Mitigation Readiness</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#0F1523' }}>--</div>
          </div>
        </div>
      </div>
    </div>
  );
}
