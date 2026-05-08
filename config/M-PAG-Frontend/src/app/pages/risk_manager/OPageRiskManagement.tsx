import React, { useState, useEffect } from 'react';
import { opageApi, pillarsApi, type OPageKeyPillar, type OPageRisk } from '../../services/api';
import { AlertTriangle, RefreshCw, ShieldAlert, Activity } from 'lucide-react';

const getCategoryColor = (category: string) => {
  switch (category?.toUpperCase()) {
    case 'LOW':
      return { bg: 'bg-green-100', text: 'text-green-800', label: 'Faible' };
    case 'MODERATE':
      return { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Modéré' };
    case 'HIGH':
      return { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Élevé' };
    case 'CRITICAL':
      return { bg: 'bg-red-100', text: 'text-red-800', label: 'Critique' };
    default:
      return { bg: 'bg-gray-100', text: 'text-gray-800', label: 'N/A' };
  }
};

const getLatestScore = (risk: OPageRisk) => {
  if (risk.scores && risk.scores.length > 0) {
    return risk.scores[risk.scores.length - 1];
  }
  return null;
};

export function OPageRiskManagement() {
  const [risks, setRisks] = useState<OPageRisk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showCreateRisk, setShowCreateRisk] = useState(false);
  const [showCreatePillar, setShowCreatePillar] = useState(false);
  const [newRiskName, setNewRiskName] = useState('');
  const [newRiskDescription, setNewRiskDescription] = useState('');
  const [newPillarName, setNewPillarName] = useState('');
  const [newPillarType, setNewPillarType] = useState('');
  const [keyPillars, setKeyPillars] = useState<OPageKeyPillar[]>([]);
  const [showEditPillar, setShowEditPillar] = useState(false);
  const [selectedPillarToEdit, setSelectedPillarToEdit] = useState<OPageKeyPillar | null>(null);
  const [editPillarName, setEditPillarName] = useState('');
  const [editPillarType, setEditPillarType] = useState('');
  const [showCreateIndicator, setShowCreateIndicator] = useState(false);
  const [selectedRiskForIndicator, setSelectedRiskForIndicator] = useState<OPageRisk | null>(null);
  const [newIndicatorLabel, setNewIndicatorLabel] = useState('');
  const [newIndicatorWeight, setNewIndicatorWeight] = useState('0.1');
  const [newIndicatorStatus, setNewIndicatorStatus] = useState('POSITIVE');
  const [newIndicatorMin, setNewIndicatorMin] = useState('0');
  const [newIndicatorMax, setNewIndicatorMax] = useState('10');
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchRisks = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await opageApi.risks();
      setRisks(Array.isArray(data) ? data : (data as any).results || []);
    } catch (e: any) {
      setError(e.message || 'Impossible de récupérer les risques depuis O-PAGe');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRisks();
    fetchKeyPillars();
  }, []);

  const fetchKeyPillars = async () => {
    try {
      const data = await opageApi.keyPillars();
      setKeyPillars(Array.isArray(data) ? data : (data as any).results || []);
    } catch (e: any) {
      console.error('Impossible de récupérer les Key Pillars O-PAGe', e);
    }
  };

  const createRisk = async () => {
    if (!newRiskName.trim()) {
      setError('Le nom du risque est obligatoire.');
      return;
    }
    setSubmitLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      await opageApi.createRisk({
        name: newRiskName.trim(),
        description: newRiskDescription.trim(),
      });
      setSuccessMessage('Nouveau risque créé avec succès.');
      setShowCreateRisk(false);
      setNewRiskName('');
      setNewRiskDescription('');
      fetchRisks();
    } catch (e: any) {
      setError(e.message || 'Impossible de créer le risque.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const createKeyPillar = async () => {
    if (!newPillarName.trim() || !newPillarType.trim()) {
      setError('Le nom et le type du Key Pillar sont obligatoires.');
      return;
    }
    setSubmitLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      await opageApi.createKeyPillar({
        name: newPillarName.trim(),
        type: newPillarType.trim(),
      });

      // Auto-create corresponding M-PAGe pillar using the O-PAGe type directly.
      const pillarType = (newPillarType.trim() || newPillarName.trim() || `opage-${Date.now()}`).toLowerCase();
      const normalizedCode = pillarType.replace(/\s+/g, '-') || `opage-${Date.now()}`;

      try {
        await pillarsApi.create({
          name: newPillarName.trim(),
          code: normalizedCode,
          pillar_type: pillarType,
        });
      } catch (e) {
        console.warn('Could not auto-create M-PAGe pillar:', e);
      }

      setSuccessMessage('Nouveau Key Pillar créé avec succès. Utilisez "Configuration Référentiel" pour ajouter des dimensions.');
      setShowCreatePillar(false);
      setNewPillarName('');
      setNewPillarType('');
      fetchRisks();
      fetchKeyPillars();
    } catch (e: any) {
      setError(e.message || 'Impossible de créer le Key Pillar.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const openCreateIndicator = (risk: OPageRisk) => {
    setSelectedRiskForIndicator(risk);
    setShowCreateIndicator(true);
    setNewIndicatorLabel('');
    setNewIndicatorWeight('0.1');
    setNewIndicatorStatus('POSITIVE');
    setNewIndicatorMin('0');
    setNewIndicatorMax('10');
    setError('');
    setSuccessMessage('');
  };

  const createIndicator = async () => {
    if (!selectedRiskForIndicator) {
      setError('Aucun risque sélectionné pour l\'indicateur.');
      return;
    }
    if (!newIndicatorLabel.trim()) {
      setError('Le libellé de l\'indicateur est obligatoire.');
      return;
    }
    const weight = parseFloat(newIndicatorWeight);
    const val_min = parseFloat(newIndicatorMin);
    const val_max = parseFloat(newIndicatorMax);
    if (Number.isNaN(weight) || Number.isNaN(val_min) || Number.isNaN(val_max)) {
      setError('Le poids et les valeurs mini/maxi doivent être des nombres.');
      return;
    }
    setSubmitLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      await opageApi.createIndicator({
        risk: selectedRiskForIndicator.id,
        label: newIndicatorLabel.trim(),
        weight,
        status: newIndicatorStatus,
        val_min,
        val_max,
      });
      setSuccessMessage('Indicateur créé avec succès.');
      setShowCreateIndicator(false);
      setSelectedRiskForIndicator(null);
      fetchRisks();
    } catch (e: any) {
      setError(e.message || 'Impossible de créer l\'indicateur.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const openEditPillar = (pillar: OPageKeyPillar) => {
    setSelectedPillarToEdit(pillar);
    setEditPillarName(pillar.name);
    setEditPillarType(pillar.type);
    setShowEditPillar(true);
    setError('');
    setSuccessMessage('');
  };

  const updateKeyPillar = async () => {
    if (!selectedPillarToEdit) {
      setError('Aucun Key Pillar sélectionné pour la modification.');
      return;
    }
    if (!editPillarName.trim() || !editPillarType.trim()) {
      setError('Le nom et le type du Key Pillar sont obligatoires.');
      return;
    }
    setSubmitLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      await opageApi.updateKeyPillar(selectedPillarToEdit.id, {
        name: editPillarName.trim(),
        type: editPillarType.trim(),
      });
      setSuccessMessage('Key Pillar mis à jour avec succès.');
      setShowEditPillar(false);
      setSelectedPillarToEdit(null);
      setEditPillarName('');
      setEditPillarType('');
      fetchKeyPillars();
    } catch (e: any) {
      setError(e.message || 'Impossible de mettre à jour le Key Pillar.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const deleteLinkedMpagePillars = async (pillar: OPageKeyPillar) => {
    try {
      const existingPillars = await pillarsApi.list();
      const normalizedType = pillar.type?.trim().toLowerCase();
      const normalizedCode = normalizedType?.replace(/\s+/g, '-') || '';
      const normalizedName = pillar.name?.trim().toLowerCase();
      const normalizedNameCode = normalizedName?.replace(/\s+/g, '-') || '';

      const toRemove = existingPillars.filter((mp) => {
        const mpType = mp.pillar_type?.trim().toLowerCase();
        const mpCode = mp.code?.trim().toLowerCase();
        const mpName = mp.name?.trim().toLowerCase();

        const matchesType = normalizedType && (
          mpType === normalizedType ||
          mpType.startsWith(normalizedType) ||
          normalizedType.startsWith(mpType)
        );
        const matchesCode = normalizedCode && (
          mpCode === normalizedCode ||
          mpCode.startsWith(normalizedCode) ||
          mpCode === normalizedNameCode
        );
        const matchesName = normalizedName && (
          mpName === normalizedName ||
          mpName.startsWith(normalizedName) ||
          normalizedName.startsWith(mpName)
        );

        return matchesType || matchesCode || matchesName;
      });

      await Promise.all(toRemove.map((mp) => pillarsApi.delete(mp.id)));
    } catch (e) {
      console.warn('Impossible de supprimer les piliers M-PAGe liés:', e);
    }
  };

  const deleteKeyPillar = async (pillar: OPageKeyPillar) => {
    if (!window.confirm(`Supprimer définitivement le Key Pillar « ${pillar.name} » ?`)) {
      return;
    }
    setSubmitLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      await opageApi.deleteKeyPillar(pillar.id);
      await deleteLinkedMpagePillars(pillar);
      setSuccessMessage('Key Pillar supprimé avec succès.');
      window.dispatchEvent(new CustomEvent('opageKeyPillarUpdated', { detail: { id: pillar.id } }));
      fetchKeyPillars();
      fetchRisks();
    } catch (e: any) {
      setError(e.message || 'Impossible de supprimer le Key Pillar.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const totalRisks = risks.length;
  const risksWithScores = risks.filter((risk: OPageRisk) => getLatestScore(risk));
  const criticalCount = risksWithScores.filter((risk: OPageRisk) => getLatestScore(risk)?.category?.toUpperCase() === 'CRITICAL').length;
  const highCount = risksWithScores.filter((risk: OPageRisk) => getLatestScore(risk)?.category?.toUpperCase() === 'HIGH').length;

  return (
    <div className="p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Gestion des risques O-PAGe</h1>
          <p className="text-gray-600 mt-2">
            Suivi des actions de mitigation et recommandations pour les risques identifiés par O-PAGe.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowCreateRisk(true)}
            className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Nouveau risque
          </button>
          <button
            onClick={() => setShowCreatePillar(true)}
            className="rounded-2xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-900"
          >
            + Nouveau Key Pillar
          </button>
          <button
            onClick={fetchRisks}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>
      </div>
      {successMessage && (
        <div className="mb-6 rounded-3xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {(showCreateRisk || showCreatePillar || showCreateIndicator || showEditPillar) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  {showCreateRisk
                    ? 'Nouveau risque'
                    : showCreateIndicator
                    ? 'Nouvel indicateur'
                    : showEditPillar
                    ? 'Modifier le Key Pillar'
                    : 'Nouveau Key Pillar'}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {showCreateRisk
                    ? 'Saisissez le nom et la description du risque O-PAGe.'
                    : showCreateIndicator
                    ? 'Ajoutez un indicateur au risque sélectionné avant de saisir ses valeurs.'
                    : showEditPillar
                    ? 'Modifiez le nom ou le type du Key Pillar.'
                    : 'Saisissez le nom et le type du Key Pillar.'}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowCreateRisk(false);
                  setShowCreatePillar(false);
                  setShowCreateIndicator(false);
                  setShowEditPillar(false);
                  setError('');
                }}
                className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {showCreateRisk ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nom du risque</label>
                    <input
                      value={newRiskName}
                      onChange={(e) => setNewRiskName(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                      placeholder="Ex : Biais algorithmique"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={newRiskDescription}
                      onChange={(e) => setNewRiskDescription(e.target.value)}
                      className="mt-2 h-28 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                      placeholder="Description du risque..."
                    />
                  </div>
                </>
              ) : showCreateIndicator ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Risque associé</label>
                    <input
                      value={selectedRiskForIndicator?.name || ''}
                      disabled
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-slate-100 px-4 py-3 text-sm text-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Libellé de l'indicateur</label>
                    <input
                      value={newIndicatorLabel}
                      onChange={(e) => setNewIndicatorLabel(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                      placeholder="Ex : Taux de conformité"
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Poids</label>
                      <input
                        value={newIndicatorWeight}
                        onChange={(e) => setNewIndicatorWeight(e.target.value)}
                        className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                        placeholder="0.1"
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Type</label>
                      <select
                        value={newIndicatorStatus}
                        onChange={(e) => setNewIndicatorStatus(e.target.value)}
                        className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                      >
                        <option value="POSITIVE">POSITIF</option>
                        <option value="NEGATIVE">NÉGATIF</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Valeur min</label>
                      <input
                        value={newIndicatorMin}
                        onChange={(e) => setNewIndicatorMin(e.target.value)}
                        className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                        type="number"
                        step="0.1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Valeur max</label>
                      <input
                        value={newIndicatorMax}
                        onChange={(e) => setNewIndicatorMax(e.target.value)}
                        className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                        type="number"
                        step="0.1"
                      />
                    </div>
                  </div>
                </>
              ) : showEditPillar ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nom du Key Pillar</label>
                    <input
                      value={editPillarName}
                      onChange={(e) => setEditPillarName(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                      placeholder="Ex : KP1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Type</label>
                    <input
                      value={editPillarType}
                      onChange={(e) => setEditPillarType(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                      placeholder="Ex : Gouvernance"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nom du Key Pillar</label>
                    <input
                      value={newPillarName}
                      onChange={(e) => setNewPillarName(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                      placeholder="Ex : KP1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Type</label>
                    <input
                      value={newPillarType}
                      onChange={(e) => setNewPillarType(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                      placeholder="Ex : Gouvernance"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={showCreateRisk ? createRisk : showCreateIndicator ? createIndicator : showEditPillar ? updateKeyPillar : createKeyPillar}
                disabled={submitLoading}
                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {submitLoading
                  ? 'Enregistrement...'
                  : showCreateRisk
                  ? 'Créer le risque'
                  : showCreateIndicator
                  ? 'Créer l\'indicateur'
                  : showEditPillar
                  ? 'Mettre à jour le Key Pillar'
                  : 'Créer le Key Pillar'}
              </button>
              <button
                onClick={() => {
                  setShowCreateRisk(false);
                  setShowCreatePillar(false);
                  setShowCreateIndicator(false);
                  setShowEditPillar(false);
                  setSelectedRiskForIndicator(null);
                  setError('');
                }}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-1 h-5 w-5 text-red-600" />
            <div>
              <p className="font-semibold text-red-900">Erreur de connexion</p>
              <p>{error}</p>
              <p className="mt-1 text-xs text-red-600">Assurez-vous que l’API O-PAGe est disponible depuis la plateforme.</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-slate-500">Risques suivis</p>
            <Activity className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-5 text-3xl font-semibold text-gray-900">{totalRisks}</p>
          <p className="mt-2 text-sm text-slate-500">Risques récupérés depuis O-PAGe</p>
        </div>
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-slate-500">Critiques</p>
            <ShieldAlert className="h-5 w-5 text-red-600" />
          </div>
          <p className="mt-5 text-3xl font-semibold text-gray-900">{criticalCount}</p>
          <p className="mt-2 text-sm text-slate-500">Risques critiques à prioriser</p>
        </div>
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-slate-500">Élevés</p>
            <AlertTriangle className="h-5 w-5 text-orange-600" />
          </div>
          <p className="mt-5 text-3xl font-semibold text-gray-900">{highCount}</p>
          <p className="mt-2 text-sm text-slate-500">Risques nécessitant un plan d’action</p>
        </div>
      </div>
      <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm mb-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-gray-900">Key Pillars créés</p>
            <p className="mt-1 text-sm text-slate-500">Piliers ajoutés par le responsable des risques.</p>
          </div>
          <button
            onClick={() => {
              setShowCreatePillar(true);
              setShowEditPillar(false);
            }}
            className="rounded-2xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-900"
          >
            + Nouveau Key Pillar
          </button>
        </div>
        {keyPillars.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
            Aucun Key Pillar créé pour le moment.
          </div>
        ) : (
          <div className="space-y-4">
            {keyPillars.map((pillar) => (
              <div key={pillar.id} className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{pillar.name}</p>
                  <p className="mt-1 text-sm text-slate-500">Type : {pillar.type}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => openEditPillar(pillar)}
                    className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => deleteKeyPillar(pillar)}
                    className="rounded-2xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-600 shadow-sm">
          <RefreshCw className="mx-auto h-10 w-10 animate-spin text-blue-600" />
          <p className="mt-4">Chargement des données O-PAGe...</p>
        </div>
      ) : risks.length === 0 ? (
        <div className="rounded-3xl border border-gray-200 bg-white p-12 text-center text-slate-600 shadow-sm">
          <p className="text-lg font-semibold text-gray-900">Aucun risque à gérer pour le moment</p>
          <p className="mt-2 text-sm text-slate-500">Aucune donnée n’a été renvoyée par l’observatoire O-PAGe.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {risks.map((risk) => {
            const latestScore = getLatestScore(risk);
            const category = getCategoryColor(latestScore?.category || '');
            return (
              <div key={risk.id} className="rounded-3xl border border-gray-200 bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-lg font-semibold text-gray-900">{risk.name}</p>
                    {risk.description && <p className="mt-2 text-sm text-slate-600">{risk.description}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${category.bg} ${category.text}`}>{category.label}</span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">{risk.indicators?.length || 0} indicateurs</span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">{risk.rmms?.length || 0} RMM</span>
                  </div>
                </div>
                <div className="p-6 border-b border-slate-200 text-right">
                  <button
                    onClick={() => openCreateIndicator(risk)}
                    className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    + Ajouter indicateur
                  </button>
                </div>
                <div className="space-y-4 border-t border-slate-200 p-6">
                  {risk.indicators && risk.indicators.length > 0 ? (
                    <div className="space-y-3">
                      {risk.indicators.map((indicator) => (
                        <div
                          key={indicator.id}
                          className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="font-semibold text-gray-900">{indicator.label}</p>
                              <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
                                <span className="rounded-full bg-slate-100 px-2 py-1">W: {indicator.weight}</span>
                                <span className={`rounded-full px-2 py-1 ${indicator.status === 'POSITIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                                  {indicator.status === 'POSITIVE' ? 'POSITIF' : 'NÉGATIF'}
                                </span>
                                <span className="rounded-full bg-slate-100 px-2 py-1">{indicator.val_min} - {indicator.val_max}</span>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="rounded-full bg-amber-100 px-2 py-1 font-semibold text-amber-800">
                                {indicator.latest_value ? 'Valeur enregistrée' : 'En attente de valeur'}
                              </span>
                              {indicator.latest_value && (
                                <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">
                                  {indicator.latest_value.raw_value} / {indicator.latest_value.normalized_value.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                      Aucun indicateur rattaché pour ce risque.
                    </div>
                  )}
                </div>
                <div className="grid gap-6 p-6 lg:grid-cols-3">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm uppercase tracking-wide text-slate-500">Action de gestion</p>
                    <p className="mt-3 text-sm text-slate-700">Réviser les mécanismes associés et aligner les contrôles sur les facteurs clés.</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm uppercase tracking-wide text-slate-500">Indicateurs</p>
                    <p className="mt-3 text-sm text-slate-700">Vérifier les seuils de l’indicateur et calibrer les alertes opérationnelles.</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm uppercase tracking-wide text-slate-500">Recommandation</p>
                    <p className="mt-3 text-sm text-slate-700">Mettre en place des plans de mitigation et suivre l’évolution des scores.</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
