import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router';
import { rmmsApi, type RMM } from '../../services/api';
import { ArrowLeft, Download, Save } from 'lucide-react';

export function MechanismAnalysis() {
  const { id } = useParams();
  const location = useLocation();
  const state = location.state as { riskLabel?: string } | null;
  const [mechanism, setMechanism] = useState<RMM | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [analysis, setAnalysis] = useState('');

  useEffect(() => {
    const parsedId = id ? parseInt(id, 10) : NaN;
    if (Number.isNaN(parsedId)) {
      setLoading(false);
      setNotFound(true);
      return;
    }

    rmmsApi
      .get(parsedId)
      .then((data) => {
        setMechanism(data);
        setNotFound(false);
      })
      .catch(() => {
        setMechanism(null);
        setNotFound(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const riskLabel = state?.riskLabel ?? mechanism?.associated_risk_name ?? id ?? 'risque';
  const isGenericRisk = !mechanism && !loading;

  if (loading) {
    return (
      <div className="p-8">
        <div className="rounded-3xl border border-gray-200 bg-white p-12 text-center text-gray-600 shadow-sm">
          Chargement de l'analyse du mécanisme...
        </div>
      </div>
    );
  }

  if (isGenericRisk) {
    return (
      <div className="p-8">
        <div className="mb-6">
          <Link
            to="/results"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour au tableau de bord
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">
            Analyse détaillée du risque
          </h1>
          <p className="text-gray-600 mt-2">{riskLabel}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <p className="text-sm text-gray-600">
            Aucune analyse de mécanisme disponible pour ce risque. Utilisez
            cette page pour documenter vos observations sur le risque.
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Analyse et recommandations
          </h3>
          <textarea
            value={analysis}
            onChange={(e) => setAnalysis(e.target.value)}
            placeholder="Saisissez votre analyse ici..."
            className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-4">
          <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Save className="w-5 h-5" />
            Valider l'analyse
          </button>
          <button className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-5 h-5" />
            Exporter en PDF
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <Link
          to="/results"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au tableau de bord
        </Link>
        <h1 className="text-3xl font-semibold text-gray-900">
          Analyse détaillée du mécanisme
        </h1>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {mechanism?.name}
            </h2>
            <p className="text-gray-600 mt-1">
              Risque associé: {mechanism?.associated_risk_name}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 mb-1">Poids configuré</p>
            <p className="text-3xl font-semibold text-blue-600">
              {mechanism?.kp_weights.length ? `${mechanism.kp_weights.length} piliers` : 'Aucun pilier'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Poids par pilier
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Pilier
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Poids
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {mechanism?.kp_weights.map((weight) => (
                <tr key={weight.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-900 font-medium">
                    {weight.key_pillar_name}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium">
                      {(weight.weight * 100).toFixed(0)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Analyse et recommandations
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Rédigez vos observations et recommandations pour ce mécanisme de mitigation.
        </p>
        <textarea
          value={analysis}
          onChange={(e) => setAnalysis(e.target.value)}
          placeholder="Saisissez votre analyse ici..."
          className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex gap-4">
        <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Save className="w-5 h-5" />
          Valider l'analyse
        </button>
        <button className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
          <Download className="w-5 h-5" />
          Exporter en PDF
        </button>
      </div>
    </div>
  );
}
