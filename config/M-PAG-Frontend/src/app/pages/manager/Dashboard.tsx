import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { campaignsApi, type Campaign } from '../../services/api';
import { ClipboardList, CheckCircle, Clock, TrendingUp, AlertCircle } from 'lucide-react';

export function ManagerDashboard() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCampaigns = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await campaignsApi.list();
        setCampaigns(data);
      } catch (e: any) {
        setError(e.message || 'Impossible de charger les campagnes.');
      } finally {
        setLoading(false);
      }
    };

    loadCampaigns();
  }, []);

  const activeCampaigns = campaigns.filter((c) => c.status === 'in_progress');
  const completedCampaigns = campaigns.filter((c) => c.status === 'completed');
  const avgProgress =
    campaigns.length > 0
      ? campaigns.reduce((acc, c) => acc + c.progress, 0) / campaigns.length
      : 0;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900">
          Tableau de bord organisationnel
        </h1>
        <p className="text-gray-600 mt-2">
          Suivi de vos évaluations de capacité institutionnelle
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-gray-600">
          Chargement des campagnes...
        </div>
      ) : (
        <>
          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">
                  Campagnes actives
                </p>
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-semibold text-gray-900">
                {activeCampaigns.length}
              </p>
              <Link
                to="/campaigns"
                className="text-sm text-blue-600 hover:text-blue-800 mt-2 inline-block"
              >
                Voir →
              </Link>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">
                  Campagnes terminées
                </p>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-semibold text-gray-900">
                {completedCampaigns.length}
              </p>
              <p className="text-xs text-gray-500 mt-2">Évaluations complètes</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">
                  Progression moyenne
                </p>
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <p className="text-3xl font-semibold text-gray-900">
                {avgProgress.toFixed(0)}%
              </p>
              <p className="text-xs text-gray-500 mt-2">Toutes campagnes</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">
                  Questions répondues
                </p>
                <ClipboardList className="w-5 h-5 text-orange-600" />
              </div>
              <p className="text-3xl font-semibold text-gray-900">
                {campaigns.reduce((sum, c) => sum + c.answered_items, 0)}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Sur {campaigns.reduce((sum, c) => sum + c.total_items, 0)} questions
              </p>
            </div>
          </div>

          {/* Active Campaign Alert */}
          {activeCampaigns.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900 mb-2">
                    Campagne en cours
                  </h3>
                  <p className="text-blue-800 mb-4">
                    {activeCampaigns[0].name} -{' '}
                    {activeCampaigns[0].progress}% complété
                  </p>
                  <Link
                    to="/questionnaire"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Continuer l'évaluation
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Campaigns Overview */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Mes campagnes
            </h2>
            {campaigns.length === 0 ? (
              <p className="text-gray-600 text-center py-8">
                Aucune campagne disponible. Allez à la section Campagnes pour en créer une.
              </p>
            ) : (
              <div className="space-y-3">
                {campaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <p className="font-medium text-gray-900">{campaign.name}</p>
                        {campaign.status === 'completed' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            <CheckCircle className="w-3 h-3" />
                            Terminée
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                            <Clock className="w-3 h-3" />
                            En cours
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex-1 max-w-xs bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              campaign.status === 'completed'
                                ? 'bg-green-600'
                                : 'bg-blue-600'
                            }`}
                            style={{ width: `${campaign.progress}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600">
                          {campaign.progress}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        Lancée le{' '}
                        {new Date(campaign.launch_date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <Link
                      to={
                        campaign.status === 'completed'
                          ? '/campaigns'
                          : '/questionnaire'
                      }
                      className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      {campaign.status === 'completed' ? 'Voir' : 'Continuer'} →
                    </Link>
                  </div>
                ))}
              </div>
            )}
            <Link
              to="/campaigns"
              className="block mt-4 text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Voir toutes les campagnes →
            </Link>
          </div>

          {/* Help Section */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-3">
              Comment remplir le questionnaire M-PAGe
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span>
                  Répondez à toutes les questions sur une échelle de 1 (très faible) à 5 (très élevé)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span>
                  Ajoutez des commentaires pour justifier vos réponses si nécessaire
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span>
                  Vous pouvez sauvegarder un brouillon et revenir plus tard
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span>
                  Le bouton "Soumettre" sera activé une fois toutes les questions répondues
                </span>
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
