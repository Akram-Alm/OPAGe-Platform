import { Outlet, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  LogOut, 
  Shield,
  ClipboardList,
  BarChart3,
  BookOpen,
  Sliders,
  Download,
  User
} from 'lucide-react';
import { useEffect } from 'react';

export function Root() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getNavigationItems = () => {
    const baseItems = [
      { path: '/app', label: 'Tableau de bord', icon: LayoutDashboard },
    ];

    if (user.role === 'risk_manager') {
      return [
        ...baseItems,
        { path: '/app/mechanisms', label: 'Mécanismes', icon: Settings },
        { path: '/app/framework', label: 'Référentiel', icon: BookOpen },
        { path: '/app/export', label: 'Exporter', icon: Download },
      ];
    }

    if (user.role === 'manager') {
      return [
        ...baseItems,
        { path: '/app/campaigns', label: 'Campagnes', icon: ClipboardList },
        { path: '/app/export', label: 'Exporter', icon: Download },
      ];
    }

    if (user.role === 'auditor') {
      return [
        ...baseItems,
        { path: '/app/results', label: 'Résultats', icon: BarChart3 },
        { path: '/app/comparative', label: 'Comparatif', icon: Sliders },
        { path: '/app/export', label: 'Exporter', icon: Download },
      ];
    }

    return baseItems;
  };

  const navigationItems = getNavigationItems();

  const getRoleBadgeColor = () => {
    switch (user.role) {
      case 'risk_manager':
        return 'bg-purple-100 text-purple-700';
      case 'manager':
        return 'bg-blue-100 text-blue-700';
      case 'auditor':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getRoleLabel = () => {
    switch (user.role) {
      case 'risk_manager':
        return 'Responsable des Risques';
      case 'manager':
        return 'Responsable';
      case 'auditor':
        return 'Auditeur';
      default:
        return '';
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900">PAGe</h1>
              <p className="text-xs text-gray-500">M-PAGe Module</p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor()}`}>
                {getRoleLabel()}
              </span>
              {user.organization && (
                <p className="text-xs text-gray-600 mt-1">{user.organization}</p>
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
