import React from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Shield, Users, BarChart3, AlertTriangle, Settings, TrendingUp, Eye } from 'lucide-react';
import type { UserRole } from '../services/api';

export function Login() {
  const { quickLogin, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleLogin = async (role: UserRole) => {
    setLoading(true);
    setError('');
    try {
      const success = await quickLogin(role);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('Echec de connexion. Verifiez que le backend est demarre.');
      }
    } catch (e: any) {
      setError(e.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const userTypes = [
    {
      role: 'administrateur' as UserRole,
      title: 'Administrateur',
      description: 'Configuration système, paramètres globaux, gestion des campagnes',
      icon: Settings,
      bgColor: 'bg-red-100',
      hoverBg: 'hover:bg-red-500',
      iconColor: 'text-red-600',
      hoverIcon: 'group-hover:text-white',
      borderHover: 'hover:border-red-500',
    },
    {
      role: 'responsable_risques' as UserRole,
      title: 'Responsable des Risques',
      description: 'Évaluation et gestion des risques algorithmiques (O-PAGe)',
      icon: Shield,
      bgColor: 'bg-blue-100',
      hoverBg: 'hover:bg-blue-500',
      iconColor: 'text-blue-600',
      hoverIcon: 'group-hover:text-white',
      borderHover: 'hover:border-blue-500',
    },
    {
      role: 'responsable_org' as UserRole,
      title: 'Responsable Organisationnel',
      description: 'Remplissage questionnaires, planification mitigation',
      icon: Users,
      bgColor: 'bg-green-100',
      hoverBg: 'hover:bg-green-500',
      iconColor: 'text-green-600',
      hoverIcon: 'group-hover:text-white',
      borderHover: 'hover:border-green-500',
    },
    {
      role: 'auditeur' as UserRole,
      title: 'Auditeur / Expert',
      description: 'Analyse des résultats et sensibilité',
      icon: BarChart3,
      bgColor: 'bg-purple-100',
      hoverBg: 'hover:bg-purple-500',
      iconColor: 'text-purple-600',
      hoverIcon: 'group-hover:text-white',
      borderHover: 'hover:border-purple-500',
    },
    {
      role: 'decideur' as UserRole,
      title: 'Décideur',
      description: 'Simulations d\'impact et recalcul des risques',
      icon: TrendingUp,
      bgColor: 'bg-orange-100',
      hoverBg: 'hover:bg-orange-500',
      iconColor: 'text-orange-600',
      hoverIcon: 'group-hover:text-white',
      borderHover: 'hover:border-orange-500',
    },
    {
      role: 'observateur' as UserRole,
      title: 'Observateur',
      description: 'Consultation des rapports et tableaux de bord',
      icon: Eye,
      bgColor: 'bg-gray-100',
      hoverBg: 'hover:bg-gray-500',
      iconColor: 'text-gray-600',
      hoverIcon: 'group-hover:text-white',
      borderHover: 'hover:border-gray-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            PAGe Platform
          </h1>
          <p className="text-lg text-gray-600">
            Algorithmic AI Risk Governance & Assessment Platform
          </p>
        </div>

        {error && (
          <div className="mb-6 max-w-lg mx-auto bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userTypes.map((type) => {
            const Icon = type.icon;
            return (
              <button
                key={type.role}
                onClick={() => handleLogin(type.role)}
                disabled={loading}
                className={`bg-white rounded-xl p-8 border-2 border-gray-200 ${type.borderHover} hover:shadow-lg transition-all group disabled:opacity-50`}
              >
                <div className={`w-16 h-16 rounded-full ${type.bgColor} flex items-center justify-center mx-auto mb-4 ${type.hoverBg} transition-colors`}>
                  <Icon className={`w-8 h-8 ${type.iconColor} ${type.hoverIcon} transition-colors`} />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {type.title}
                </h2>
                <p className="text-sm text-gray-600">{type.description}</p>
                <div className="mt-6 text-sm font-medium text-gray-500 group-hover:text-blue-600">
                  {loading ? 'Connexion...' : 'Connexion →'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500">
            Version de demonstration - Connexion rapide par role
          </p>
        </div>
      </div>
    </div>
  );
}