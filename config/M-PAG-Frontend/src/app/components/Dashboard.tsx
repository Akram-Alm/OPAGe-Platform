import { useAuth } from '../context/AuthContext';
import { Shield, Users, BarChart3, FileText, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router';

export function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getWelcomeMessage = () => {
    switch (user?.role) {
      case 'risk_manager':
        return 'Saisissez les risques O-PAGe, gererez les mecanismes de mitigation et consultez le referentiel';
      case 'manager':
        return 'Completez vos evaluations de capacite institutionnelle';
      case 'auditor':
        return 'Analysez les resultats et redigez vos recommandations';
      default:
        return '';
    }
  };

  const getQuickActions = () => {
    if (user?.role === 'risk_manager') {
      return [
        {
          title: 'Saisie des risques O-PAGe',
          description: 'Entrer les indicateurs, normaliser les valeurs et générer les scores de risque',
          icon: AlertTriangle,
          color: 'bg-red-500',
          action: () => navigate('/opage-risks'),
        },
        {
          title: 'Gestion des risques O-PAGe',
          description: 'Analyser, suivre et prioriser les risques détectés par l\'observatoire',
          icon: Database,
          color: 'bg-slate-500',
          action: () => navigate('/opage-risk-management'),
        },
        {
          title: 'Mecanismes de mitigation',
          description: 'Gerer les RMM et configurer les poids des piliers',
          icon: Shield,
          color: 'bg-purple-500',
          action: () => navigate('/mechanisms'),
        },
        {
          title: 'Referentiel',
          description: 'Configurer les piliers, dimensions, facteurs et items',
          icon: FileText,
          color: 'bg-blue-500',
          action: () => navigate('/reference'),
        },
      ];
    }

    if (user?.role === 'manager') {
      return [
        {
          title: 'Mes campagnes',
          description: 'Voir et completer les evaluations en cours',
          icon: FileText,
          color: 'bg-blue-500',
          action: () => navigate('/campaigns'),
        },
      ];
    }

    if (user?.role === 'auditor') {
      return [
        {
          title: 'Resultats M-PAGe',
          description: 'Voir les tableaux de bord et analyses',
          icon: BarChart3,
          color: 'bg-green-500',
          action: () => navigate('/results'),
        },
        {
          title: 'Vue comparative',
          description: 'Comparer les evolutions entre campagnes',
          icon: BarChart3,
          color: 'bg-indigo-500',
          action: () => navigate('/comparative'),
        },
      ];
    }

    return [];
  };

  const quickActions = getQuickActions();
  const displayName = user?.first_name
    ? `${user.first_name} ${user.last_name}`
    : user?.username;

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bienvenue, {displayName}
          </h1>
          <p className="text-gray-600">{getWelcomeMessage()}</p>
        </div>

        {/* Info Card */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-8 text-white mb-8">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-2">Module M-PAGe</h2>
              <p className="text-blue-100 mb-4">
                Evaluation de la capacite institutionnelle a attenuer les risques algorithmiques
              </p>
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                <p className="text-sm">
                  Ce module evalue si votre organisation dispose des moyens humains, techniques, juridiques, 
                  financiers, organisationnels et de gouvernance pour repondre aux risques identifies.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions rapides</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={index}
                  onClick={action.action}
                  className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all text-left group"
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">{action.title}</h4>
                      <p className="text-sm text-gray-600">{action.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* System Info */}
        <div className="mt-8 bg-gray-100 rounded-xl p-6">
          <h4 className="font-semibold text-gray-900 mb-3">Structure de donnees M-PAGe</h4>
          <div className="text-sm text-gray-700 space-y-2">
            <p>Les scores remontent selon la hierarchie suivante :</p>
            <div className="bg-white rounded-lg p-4 font-mono text-xs space-y-1">
              <div>Items (1-5) → Score du Facteur</div>
              <div className="ml-4">Facteurs → Score de la Dimension</div>
              <div className="ml-8">Dimensions → Readiness Level (RL) du Pilier</div>
              <div className="ml-12">Piliers → RMMC du Mecanisme</div>
              <div className="ml-16">Mecanismes → RMC du Risque</div>
              <div className="ml-20">Risques → GPM (Score global)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
