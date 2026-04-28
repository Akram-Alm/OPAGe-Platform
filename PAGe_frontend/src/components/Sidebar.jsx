import { NavLink } from 'react-router-dom';

function Sidebar() {
    const links = [
        { path: '/dashboard',        label: 'Dashboard' },
        { path: '/risk-management',  label: 'Risk Management'},
        { path: '/risk-assessment',  label: 'Risk Assessment (O-PAGe)' },
        { path: '/capacity',         label: 'Capacity (M-PAGe)' },
        { path: '/impact',           label: 'Impact Simulation (I-PAGe)' },
        { path: '/reports',          label: 'Reports' },
    ];

    return (
        <div style={styles.sidebar}>
            <div style={styles.logo}>
                <h2 style={styles.logoTitle}>PAGe</h2>
                <p style={styles.logoSub}>AI Risk Governance Platform</p>
            </div>
            <nav>
                {links.map(link => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        style={({ isActive }) => ({
                            ...styles.link,
                            backgroundColor: isActive ? '#e8f0fe' : 'transparent',
                            color: isActive ? '#1a73e8' : '#444',
                        })}
                    >
                        {link.label}
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}

const styles = {
    sidebar: {
        width: '220px',
        height: '100vh',
        backgroundColor: '#fff',
        borderRight: '1px solid #e0e0e0',
        padding: '20px 0',
        position: 'fixed',
    },
    logo: { padding: '0 20px 24px' },
    logoTitle: { margin: 0, fontSize: '20px', color: '#1a73e8' },
    logoSub: { margin: 0, fontSize: '11px', color: '#888' },
    link: {
        display: 'block',
        padding: '10px 20px',
        textDecoration: 'none',
        fontSize: '13px',
        borderRadius: '6px',
        margin: '2px 8px',
    },
};

export default Sidebar;