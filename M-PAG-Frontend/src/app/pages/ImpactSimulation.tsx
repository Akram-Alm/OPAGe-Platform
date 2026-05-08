import React, { useState } from 'react';

const steps = ['Paramètres', 'Simulation', 'Matrice d’impact', 'Résultats'];

const defaultRisks = [
  {
    id: 1,
    name: 'R-05 Discrimination algorithmique',
    description:
      'Risque lié aux décisions discriminatoires générées par un algorithme sur l’accès aux prestations.',
    score: 0.78,
    level: 'HIGH',
  },
  {
    id: 2,
    name: 'R-02 Non-conformité réglementaire',
    description:
      'Risque de non-respect des obligations légales et réglementaires du système algorithmique.',
    score: 0.52,
    level: 'MODERATE',
  },
];

const defaultScenarios = [
  {
    id: 1,
    name: 'Renforcement gouvernance & technique',
    description:
      'Scénario combinant contrôles de gouvernance et actions techniques pour réduire le risque.',
  },
  {
    id: 2,
    name: 'Approche focalisée sur la conformité',
    description:
      'Scénario centré sur la conformité réglementaire et les audits formels.',
  },
];

const defaultMethods = ['Propagation linéaire', 'Monte Carlo simplifié', 'Modèle de diffusion'];
const defaultConfidences = ['Faible (25%)', 'Moyen (50%)', 'Élevé (75%)'];
const defaultHorizons = ['6 mois', '12 mois', '18 mois', '24 mois'];
const defaultPeriods = ['Mensuel', 'Trimestriel'];

const indicators = [
  'Taux d’erreurs',
  'Biais algorithmique',
  'Transparence',
  'Nombre de plaintes',
  'Délai de traitement',
  'Conformité réglementaire',
];

const defaultMechanisms = [
  {
    id: 1,
    name: 'Audit algorithmique régulier',
    description: 'Réalisation d’audits périodiques des algorithmes et des données utilisées.',
    active: true,
    level: 0.8,
    effects: {
      'Taux d’erreurs': 0.8,
      'Biais algorithmique': 0.7,
      Transparence: 0.6,
      'Nombre de plaintes': 0.4,
      'Délai de traitement': 0.3,
      'Conformité réglementaire': 0.6,
    },
  },
  {
    id: 2,
    name: 'Amélioration technique des données',
    description: 'Renforcement de la qualité, diversité et gouvernance des données.',
    active: true,
    level: 0.6,
    effects: {
      'Taux d’erreurs': 0.7,
      'Biais algorithmique': 0.5,
      Transparence: 0.2,
      'Nombre de plaintes': 0.1,
      'Délai de traitement': 0.6,
      'Conformité réglementaire': 0.3,
    },
  },
  {
    id: 3,
    name: 'Transparence et explicabilité',
    description: 'Mise en place de pratiques de transparence et d’explicabilité.',
    active: false,
    level: 0.7,
    effects: {
      'Taux d’erreurs': 0.2,
      'Biais algorithmique': 0.6,
      Transparence: 0.8,
      'Nombre de plaintes': 0.3,
      'Délai de traitement': 0.1,
      'Conformité réglementaire': 0.4,
    },
  },
  {
    id: 4,
    name: 'Formation & sensibilisation',
    description: 'Formation continue des équipes et sensibilisation aux risques.',
    active: true,
    level: 0.5,
    effects: {
      'Taux d’erreurs': 0.3,
      'Biais algorithmique': 0.6,
      Transparence: 0.4,
      'Nombre de plaintes': 0.2,
      'Délai de traitement': 0.1,
      'Conformité réglementaire': 0.2,
    },
  },
  {
    id: 5,
    name: 'Gouvernance des données',
    description: 'Mise en place d’une gouvernance robuste des données et des modèles.',
    active: false,
    level: 0.6,
    effects: {
      'Taux d’erreurs': 0.6,
      'Biais algorithmique': 0.4,
      Transparence: 0.3,
      'Nombre de plaintes': 0.3,
      'Délai de traitement': 0.2,
      'Conformité réglementaire': 0.6,
    },
  },
  {
    id: 6,
    name: 'Réglementation & conformité',
    description: 'Alignement avec les normes et réglementations en vigueur.',
    active: false,
    level: 0.0,
    effects: {
      'Taux d’erreurs': 0.1,
      'Biais algorithmique': 0.2,
      Transparence: 0.1,
      'Nombre de plaintes': 0.0,
      'Délai de traitement': 0.0,
      'Conformité réglementaire': 0.4,
    },
  },
];

interface ImpactSimulationForm {
  organization: string;
  campaign: string;
  department: string;
  riskId: number;
  scenarioId: number;
  horizon: string;
  period: string;
  indicatorWeightMode: 'existing' | 'custom';
  method: string;
  confidence: string;
  iterations: number;
}

interface MechanismState {
  id: number;
  name: string;
  description: string;
  active: boolean;
  level: number;
  effects: Record<string, number>;
}

interface MechanismState {
  id: number;
  name: string;
  description: string;
  active: boolean;
  level: number;
}

export function ImpactSimulation() {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [form, setForm] = useState<ImpactSimulationForm>({
    organization: 'Agence Nationale de la Santé',
    campaign: 'Campagne 2024',
    department: 'Direction des Systèmes d’Information',
    riskId: defaultRisks[0].id,
    scenarioId: defaultScenarios[0].id,
    horizon: defaultHorizons[1],
    period: defaultPeriods[0],
    indicatorWeightMode: 'existing',
    method: defaultMethods[0],
    confidence: defaultConfidences[1],
    iterations: 1000,
  });

  const [mechanisms, setMechanisms] = useState<MechanismState[]>(defaultMechanisms);

  const selectedRisk = defaultRisks.find((risk) => risk.id === form.riskId);
  const selectedScenario = defaultScenarios.find((scenario) => scenario.id === form.scenarioId);

  const activeMechanisms = mechanisms.filter((mechanism) => mechanism.active);
  const activeCount = activeMechanisms.length;
  const averageDeployment = activeCount > 0 ? activeMechanisms.reduce((sum, item) => sum + item.level, 0) / activeCount : 0;
  const effectivenessScore = activeCount > 0 ? activeMechanisms.reduce((sum, item) => sum + getEffectiveness(item.level), 0) / activeCount : 0;
  const distribution = {
    high: activeMechanisms.filter((item) => getEffectiveness(item.level) === 3).length,
    medium: activeMechanisms.filter((item) => getEffectiveness(item.level) === 2).length,
    low: activeMechanisms.filter((item) => getEffectiveness(item.level) === 1).length,
  };

  const allActiveCellValues = activeMechanisms.flatMap((mechanism) => indicators.map((indicator) => mechanism.effects[indicator] ?? 0));
  const impactedIndicatorsCount = new Set(
    activeMechanisms.flatMap((mechanism) => indicators.filter((indicator) => (mechanism.effects[indicator] ?? 0) !== 0)),
  ).size;
  const matrixAverageImpact = allActiveCellValues.length > 0 ? allActiveCellValues.reduce((sum, value) => sum + value, 0) / allActiveCellValues.length : 0;
  const matrixMaxImpact = allActiveCellValues.length > 0 ? Math.max(...allActiveCellValues) : 0;
  const matrixMinImpact = allActiveCellValues.length > 0 ? Math.min(...allActiveCellValues) : 0;
  const matrixDistribution = {
    strong: allActiveCellValues.filter((value) => value >= 0.7).length,
    moderate: allActiveCellValues.filter((value) => value >= 0.3 && value < 0.7).length,
    weak: allActiveCellValues.filter((value) => value > 0 && value < 0.3).length,
    neutral: allActiveCellValues.filter((value) => value === 0).length,
    negative: allActiveCellValues.filter((value) => value < 0).length,
  };

  function getEffectiveness(level: number) {
    if (level >= 0.7) return 3;
    if (level >= 0.4) return 2;
    return 1;
  }

  function getEffectivenessLabel(level: number) {
    const value = getEffectiveness(level);
    return value === 3 ? 'Élevée' : value === 2 ? 'Moyenne' : 'Faible';
  }

  function getEffectivenessClass(level: number) {
    const value = getEffectiveness(level);
    return value === 3 ? 'bg-emerald-100 text-emerald-700' : value === 2 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700';
  }

  function getImpactCategory(value: number) {
    if (value >= 0.7) return { label: 'Impact fort', className: 'bg-emerald-100 text-emerald-700' };
    if (value >= 0.3) return { label: 'Impact modéré', className: 'bg-lime-100 text-lime-800' };
    if (value > 0) return { label: 'Impact faible', className: 'bg-slate-100 text-slate-700' };
    if (value === 0) return { label: 'Neutre', className: 'bg-slate-100 text-slate-700' };
    return { label: 'Impact négatif', className: 'bg-red-100 text-red-700' };
  }

  const getCellClasses = (value: number) => {
    if (value >= 0.7) return 'bg-emerald-500 text-white';
    if (value >= 0.3) return 'bg-emerald-200 text-slate-900';
    if (value > 0) return 'bg-emerald-100 text-slate-900';
    if (value === 0) return 'bg-slate-100 text-slate-700';
    return 'bg-red-100 text-red-700';
  };

  const [editingCell, setEditingCell] = useState<{ rmmId: number; indicator: string } | null>(null);

  const updateMechanism = (id: number, changes: Partial<MechanismState>) => {
    setMechanisms((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  };

  const updateMechanismEffect = (id: number, indicator: string, value: number) => {
    setMechanisms((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              effects: {
                ...item.effects,
                [indicator]: Number(value.toFixed(2)),
              },
            }
          : item,
      ),
    );
  };

  const resetMatrix = () => {
    setMechanisms((prev) =>
      prev.map((item) => {
        const defaultItem = defaultMechanisms.find((defaultMechanism) => defaultMechanism.id === item.id);
        return defaultItem ? { ...item, effects: { ...defaultItem.effects } } : item;
      }),
    );
  };

  const riskScoreInitial = selectedRisk?.score ?? 0.78;
  const riskScoreAfter = Math.max(0, riskScoreInitial - Math.min(0.35, matrixAverageImpact * 0.25));
  const reductionAbsolute = +(riskScoreAfter - riskScoreInitial).toFixed(2);
  const reductionRelative = riskScoreInitial > 0 ? +((reductionAbsolute / riskScoreInitial) * 100).toFixed(0) : 0;
  const riskLevelLabel = (score: number) => (score >= 0.75 ? 'HIGH' : score >= 0.4 ? 'MODERATE' : 'LOW');
  const riskLevelClass = (score: number) =>
    score >= 0.75
      ? 'bg-red-100 text-red-700'
      : score >= 0.4
      ? 'bg-amber-100 text-amber-800'
      : 'bg-emerald-100 text-emerald-700';

  const actualRiskTrend = [
    { label: 'Initial (t0)', value: riskScoreInitial },
    { label: '3 mois (t+1)', value: Math.max(0, riskScoreInitial - 0.07) },
    { label: '6 mois (t+2)', value: Math.max(0, riskScoreInitial - 0.14) },
    { label: '12 mois (t+3)', value: Math.max(0, riskScoreInitial - 0.18) },
  ];

  const afterRiskTrend = [
    { label: 'Initial (t0)', value: riskScoreAfter },
    { label: '3 mois (t+1)', value: Math.max(0, riskScoreAfter - 0.04) },
    { label: '6 mois (t+2)', value: Math.max(0, riskScoreAfter - 0.07) },
    { label: '12 mois (t+3)', value: Math.max(0, riskScoreAfter - 0.10) },
  ];

  const riskTrendValues = [...actualRiskTrend.map((item) => item.value), ...afterRiskTrend.map((item) => item.value)];
  const riskTrendMin = Math.min(...riskTrendValues, 0);
  const riskTrendMax = Math.max(...riskTrendValues, 1);
  const riskTrendRange = riskTrendMax - riskTrendMin || 1;
  const riskTrendPath = (trend: { label: string; value: number }[]) =>
    trend
      .map((point, index) => {
        const x = 40 + index * 120;
        const y = 210 - ((point.value - riskTrendMin) / riskTrendRange) * 150;
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');

  const actualRiskTrendPath = riskTrendPath(actualRiskTrend);
  const afterRiskTrendPath = riskTrendPath(afterRiskTrend);

  const impactCounts = {
    improved: matrixDistribution.strong + matrixDistribution.moderate + matrixDistribution.weak,
    stable: matrixDistribution.neutral,
    degraded: matrixDistribution.negative,
  };

  const indicatorImpactData = indicators.map((indicator) => {
    const value = activeMechanisms.length
      ? activeMechanisms.reduce((sum, mechanism) => sum + (mechanism.effects[indicator] ?? 0), 0) / activeMechanisms.length
      : 0;
    return {
      indicator,
      value: Math.round(value * 100),
    };
  });

  const contributionData = activeMechanisms
    .map((mechanism) => ({ name: mechanism.name, value: Math.round(mechanism.level * 100) }))
    .sort((a, b) => b.value - a.value);

  const scenarioComparisonData = [
    {
      name: selectedScenario?.name ?? 'Scénario 1 – Renforcement gouvernance & technique',
      initial: riskScoreInitial,
      after: riskScoreAfter,
      reduction: Math.abs(reductionRelative),
      level: riskLevelLabel(riskScoreAfter),
      best: true,
      confidence: 65,
    },
    {
      name: 'Scénario 2 – Approche technique',
      initial: riskScoreInitial,
      after: Math.max(0, riskScoreInitial - Math.min(0.22, Math.abs(reductionAbsolute) * 0.7)),
      reduction: 22,
      level: 'HIGH',
      best: false,
      confidence: 60,
    },
    {
      name: 'Scénario 3 – Approche minimale',
      initial: riskScoreInitial,
      after: Math.max(0, riskScoreInitial - Math.min(0.18, Math.abs(reductionAbsolute) * 0.5)),
      reduction: 18,
      level: 'HIGH',
      best: false,
      confidence: 55,
    },
  ];

  const handleFieldChange = (field: keyof ImpactSimulationForm, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const goNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const goBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900">I-PAGe Impact Simulation</h1>
        <p className="text-gray-600 mt-2">
          Configurez vos paramètres et simulez l’impact des mécanismes de mitigation sur vos risques.
        </p>
      </div>

      <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step} className="flex items-start gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                  index === currentStep ? 'bg-blue-600 text-white' : 'bg-white text-slate-500 shadow-sm'
                }`}
              >
                {index + 1}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{step}</p>
                <p className="text-sm text-slate-500">{index === 0 ? 'Paramétrer' : index === 1 ? 'Choix du scénario' : index === 2 ? 'Visualiser la matrice' : 'Résultats attendus'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {currentStep === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Paramètres de la simulation</h2>
              <p className="text-gray-600 mt-1">Définissez le contexte complet de la simulation avant de passer à l’étape suivante.</p>
            </div>
            <div className="grid gap-6 xl:grid-cols-3">
              <div className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Contexte de l’évaluation</p>
                    <p className="text-sm text-slate-500">Définissez où et dans quel contexte le risque est analysé.</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Organisation</label>
                    <select
                      value={form.organization}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFieldChange('organization', e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    >
                      <option>Agence Nationale de la Santé</option>
                      <option>Ministère de l’Éducation</option>
                      <option>Collectivité territoriale</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Campagne</label>
                    <select
                      value={form.campaign}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFieldChange('campaign', e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    >
                      <option>Campagne 2024</option>
                      <option>Campagne 2025</option>
                      <option>Audit semestriel</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Unité / Département</label>
                    <input
                      type="text"
                      value={form.department}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFieldChange('department', e.target.value)}
                      placeholder="Direction des Systèmes d’Information"
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Sélection du risque</p>
                    <p className="text-sm text-slate-500">Choisissez le risque sur lequel porte la simulation.</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Risque</label>
                    <select
                      value={form.riskId}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFieldChange('riskId', Number(e.target.value))}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    >
                      {defaultRisks.map((risk) => (
                        <option key={risk.id} value={risk.id}>{risk.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-white p-4">
                    <p className="text-sm font-semibold text-gray-900">{selectedRisk?.name}</p>
                    <p className="text-sm text-slate-600 mt-2">{selectedRisk?.description}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                      <span className="rounded-full bg-red-100 px-3 py-1 text-red-700">{selectedRisk?.level}</span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Score {selectedRisk?.score.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Scénario de simulation</p>
                    <p className="text-sm text-slate-500">Préconfigurez une stratégie de mitigation.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => alert('Création de scénario bientôt disponible')}
                    className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    + Nouveau scénario
                  </button>
                </div>
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-slate-600">Scénario</label>
                  <select
                    value={form.scenarioId}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFieldChange('scenarioId', Number(e.target.value))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                  >
                    {defaultScenarios.map((scenario) => (
                      <option key={scenario.id} value={scenario.id}>{scenario.name}</option>
                    ))}
                  </select>
                  <div className="rounded-3xl border border-slate-200 bg-white p-4">
                    <p className="text-sm font-semibold text-gray-900">{selectedScenario?.name}</p>
                    <p className="text-sm text-slate-600 mt-2">{selectedScenario?.description}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <div className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Horizon de simulation</p>
                  <p className="text-sm text-slate-500">Définissez la durée et la fréquence d’évolution.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Durée</label>
                    <select
                      value={form.horizon}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFieldChange('horizon', e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    >
                      {defaultHorizons.map((horizon) => (
                        <option key={horizon} value={horizon}>{horizon}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Type d’évolution</label>
                    <select
                      value={form.period}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFieldChange('period', e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    >
                      {defaultPeriods.map((period) => (
                        <option key={period} value={period}>{period}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Pondération des indicateurs</p>
                  <p className="text-sm text-slate-500">Contrôlez l’importance des indicateurs dans la simulation.</p>
                </div>
                <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-4">
                  <label className="flex items-center gap-3 text-sm text-slate-700">
                    <input
                      type="radio"
                      name="indicatorWeightMode"
                      checked={form.indicatorWeightMode === 'existing'}
                      onChange={() => handleFieldChange('indicatorWeightMode', 'existing')}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Utiliser les pondérations actuelles
                  </label>
                  <label className="flex items-center gap-3 text-sm text-slate-700">
                    <input
                      type="radio"
                      name="indicatorWeightMode"
                      checked={form.indicatorWeightMode === 'custom'}
                      onChange={() => handleFieldChange('indicatorWeightMode', 'custom')}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Personnaliser les pondérations
                  </label>
                </div>
                {form.indicatorWeightMode === 'custom' && (
                  <div className="rounded-3xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
                    Personnalisation avancée active. Vous pourrez ajuster les poids des indicateurs plus tard.
                  </div>
                )}
              </div>

              <div className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Options avancées</p>
                  <p className="text-sm text-slate-500">Affinez la simulation avec des paramètres experts.</p>
                </div>
                <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Méthode de simulation</label>
                    <select
                      value={form.method}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFieldChange('method', e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    >
                      {defaultMethods.map((method) => (
                        <option key={method} value={method}>{method}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Niveau de confiance</label>
                    <select
                      value={form.confidence}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFieldChange('confidence', e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    >
                      {defaultConfidences.map((confidence) => (
                        <option key={confidence} value={confidence}>{confidence}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Nombre d’itérations</label>
                    <input
                      type="number"
                      value={form.iterations}
                      min={100}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFieldChange('iterations', Number(e.target.value))}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Simulation</h2>
              <p className="text-gray-600 mt-1">Choisissez les mécanismes de mitigation et définissez leur niveau de déploiement.</p>
            </div>

            <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
              <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Liste des mécanismes (RMM)</p>
                    <p className="text-sm text-slate-500">Activez les mécanismes et définissez leur niveau de déploiement.</p>
                  </div>
                  <div className="rounded-2xl bg-slate-100 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
                    {activeCount}/{mechanisms.length} activés
                  </div>
                </div>

                <div className="space-y-4">
                  {mechanisms.map((mechanism) => (
                    <div key={mechanism.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">{mechanism.name}</p>
                          <p className="text-sm text-slate-500 mt-1">{mechanism.description}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                            <input
                              type="checkbox"
                              checked={mechanism.active}
                              onChange={(e) => updateMechanism(mechanism.id, { active: e.target.checked })}
                              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            Actif
                          </label>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-4">
                        <div className="flex items-center justify-between gap-4 text-sm text-slate-700">
                          <span>Niveau de déploiement</span>
                          <span className="font-semibold text-slate-900">{mechanism.level.toFixed(2)}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={mechanism.level}
                          disabled={!mechanism.active}
                          onChange={(e) => updateMechanism(mechanism.id, { level: Number(e.target.value) })}
                          className="w-full accent-blue-600"
                        />
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-slate-500">0 = non déployé</span>
                          <span className="text-slate-500">0.5 = partiellement</span>
                          <span className="text-slate-500">1 = totalement</span>
                        </div>
                        <div className="flex items-center justify-between gap-4 text-sm">
                          <span className="font-semibold">Efficacité estimée</span>
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getEffectivenessClass(mechanism.level)}`}>
                            {getEffectivenessLabel(mechanism.level)} ({mechanism.level.toFixed(2)})
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

              <aside className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Résumé de la sélection</p>
                  <div className="mt-5 space-y-4 text-sm text-slate-600">
                    <div className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="font-semibold text-slate-900">Mécanismes activés</p>
                      <p className="mt-2 text-3xl font-semibold text-blue-600">{activeCount} / {mechanisms.length}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="font-semibold text-slate-900">Niveau moyen de déploiement</p>
                      <p className="mt-2 text-3xl font-semibold text-blue-600">{averageDeployment.toFixed(2)} / 1.00</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="font-semibold text-slate-900">Efficacité globale attendue</p>
                      <p className="mt-2 text-3xl font-semibold text-emerald-700">{effectivenessScore.toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-900">Répartition par niveau</p>
                  <div className="mt-4 space-y-3 text-sm text-slate-700">
                    <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                      <span>Élevé</span>
                      <span>{distribution.high} mécanisme{distribution.high > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                      <span>Moyen</span>
                      <span>{distribution.medium} mécanisme{distribution.medium > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                      <span>Faible</span>
                      <span>{distribution.low} mécanisme{distribution.low > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-900">Graphique de déploiement</p>
                  <div className="mt-4 flex items-center justify-center">
                    <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-slate-100">
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500" style={{ clipPath: `polygon(50% 0%, 100% 0, 100% 100%, 0 100%, 0 0, 50% 0)` }} />
                      <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-white text-center">
                        <div>
                          <p className="text-2xl font-semibold text-slate-900">{(averageDeployment * 100).toFixed(0)}%</p>
                          <p className="text-xs text-slate-500">Déploiement moyen</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">Aide & explication</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5">
                    <li>Activez uniquement les mécanismes pertinents pour votre scénario.</li>
                    <li>Le niveau de déploiement représente l’intensité de mise en œuvre.</li>
                    <li>Une valeur proche de 1 signifie un déploiement complet.</li>
                    <li>Une valeur proche de 0 signifie que le mécanisme est peu ou pas appliqué.</li>
                  </ul>
                </div>

                <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                  <p className="font-semibold">Important</p>
                  <p className="mt-2">Vous pouvez ajuster ces paramètres après avoir consulté la matrice d’impact à l’étape suivante.</p>
                </div>
              </aside>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Matrice d’impact</h2>
              <p className="text-gray-600 mt-1">Définissez comment chaque mécanisme influence chaque indicateur de risque.</p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Matrice RMM → Indicateurs</p>
                  <p className="text-sm text-slate-500">Modifiez les coefficients d’impact pour affiner le calcul central.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={resetMatrix}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Réinitialiser la matrice
                  </button>
                  <button
                    type="button"
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Importer modèle
                  </button>
                  <button
                    type="button"
                    className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Sauvegarder matrice
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[2fr_1.1fr]">
              <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6">
                <div className="overflow-x-auto pb-2">
                  <table className="w-full table-auto border-separate border-spacing-0 text-sm text-slate-700">
                    <thead>
                      <tr>
                        <th className="sticky left-0 z-10 bg-white px-3 py-2 text-left font-semibold text-slate-900 shadow-sm">Mécanisme</th>
                        {indicators.map((indicator) => (
                          <th key={indicator} className="whitespace-normal break-words px-3 py-2 text-left font-semibold text-slate-900 max-w-[10rem]">
                            {indicator}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {mechanisms.map((mechanism) => (
                        <tr key={mechanism.id} className="border-t border-slate-200">
                          <td className="sticky left-0 z-10 bg-white px-3 py-3">
                            <div className="flex flex-col gap-2">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-900">{mechanism.name}</p>
                                  <p className="text-xs text-slate-500">{mechanism.description}</p>
                                </div>
                                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                                  <input
                                    type="checkbox"
                                    checked={mechanism.active}
                                    onChange={(e) => updateMechanism(mechanism.id, { active: e.target.checked })}
                                    className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  Actif
                                </label>
                              </div>
                            </div>
                          </td>
                          {indicators.map((indicator) => {
                            const value = mechanism.effects[indicator] ?? 0;
                            return (
                              <td key={indicator} className="px-2 py-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => setEditingCell({ rmmId: mechanism.id, indicator })}
                                  className={`mx-auto inline-flex min-w-[3rem] items-center justify-center rounded-xl px-2 py-1 text-xs font-semibold transition ${getCellClasses(value)}`}
                                >
                                  {value >= 0 ? '+' : ''}{value.toFixed(1)}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {editingCell && (
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Modifier l’impact</p>
                        <p className="text-sm text-slate-500">
                          {mechanisms.find((item) => item.id === editingCell.rmmId)?.name} → {editingCell.indicator}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingCell(null)}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                      >
                        Fermer
                      </button>
                    </div>
                    <div className="mt-5 space-y-4">
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={mechanisms.find((item) => item.id === editingCell.rmmId)?.effects[editingCell.indicator] ?? 0}
                        onChange={(e) => updateMechanismEffect(editingCell.rmmId, editingCell.indicator, Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-slate-500">-1 = impact négatif</span>
                        <span className="text-sm text-slate-500">0 = neutre</span>
                        <span className="text-sm text-slate-500">+1 = impact fort</span>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="space-y-2 text-sm text-slate-700">
                          Valeur exacte
                          <input
                            type="number"
                            min={-1}
                            max={1}
                            step={0.05}
                            value={mechanisms.find((item) => item.id === editingCell.rmmId)?.effects[editingCell.indicator] ?? 0}
                            onChange={(e) => updateMechanismEffect(editingCell.rmmId, editingCell.indicator, Number(e.target.value))}
                            className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                          />
                        </label>
                        <div className="rounded-3xl bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">
                          <p className="font-semibold text-slate-900">Interprétation</p>
                          <p className="mt-2">
                            {editingCell.indicator} sera ajusté selon le niveau choisi. Plus la valeur est élevée, plus le risque est réduit.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">Légende</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-emerald-500 px-3 py-3 text-white">Impact fort (+0.7 à +1)</div>
                    <div className="rounded-2xl bg-emerald-200 px-3 py-3 text-slate-900">Impact modéré (+0.3 à +0.7)</div>
                    <div className="rounded-2xl bg-emerald-100 px-3 py-3 text-slate-900">Impact faible (+0.0 à +0.3)</div>
                    <div className="rounded-2xl bg-slate-100 px-3 py-3 text-slate-700">Neutre (0)</div>
                    <div className="rounded-2xl bg-red-100 px-3 py-3 text-red-700">Impact négatif (-1 à -0.1)</div>
                  </div>
                </div>
              </div>

              <aside className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Résumé de la matrice</p>
                  <div className="mt-5 space-y-4 text-sm text-slate-700">
                    <div className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="font-semibold text-slate-900">Mécanismes actifs</p>
                      <p className="mt-2 text-3xl font-semibold text-blue-600">{activeCount} / {mechanisms.length}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="font-semibold text-slate-900">Indicateurs impactés</p>
                      <p className="mt-2 text-3xl font-semibold text-blue-600">{impactedIndicatorsCount} / {indicators.length}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="font-semibold text-slate-900">Impact moyen global</p>
                      <p className="mt-2 text-3xl font-semibold text-emerald-700">{matrixAverageImpact.toFixed(2)}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="font-semibold text-slate-900">Impact max / min</p>
                      <p className="mt-2 text-3xl font-semibold text-slate-900">{matrixMaxImpact.toFixed(2)} / {matrixMinImpact.toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-900">Distribution des impacts</p>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 text-center">
                      <div>
                        <p className="text-2xl font-semibold text-slate-900">{allActiveCellValues.length}</p>
                        <p className="text-xs text-slate-500">Impacts</p>
                      </div>
                    </div>
                    <div className="flex-1 space-y-3 text-sm text-slate-700">
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2">
                        <span>Impact fort</span>
                        <span>{matrixDistribution.strong} ({allActiveCellValues.length ? Math.round((matrixDistribution.strong / allActiveCellValues.length) * 100) : 0}%)</span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2">
                        <span>Impact modéré</span>
                        <span>{matrixDistribution.moderate} ({allActiveCellValues.length ? Math.round((matrixDistribution.moderate / allActiveCellValues.length) * 100) : 0}%)</span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2">
                        <span>Impact faible</span>
                        <span>{matrixDistribution.weak} ({allActiveCellValues.length ? Math.round((matrixDistribution.weak / allActiveCellValues.length) * 100) : 0}%)</span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2">
                        <span>Neutre</span>
                        <span>{matrixDistribution.neutral} ({allActiveCellValues.length ? Math.round((matrixDistribution.neutral / allActiveCellValues.length) * 100) : 0}%)</span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2">
                        <span>Impact négatif</span>
                        <span>{matrixDistribution.negative} ({allActiveCellValues.length ? Math.round((matrixDistribution.negative / allActiveCellValues.length) * 100) : 0}%)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">Comprendre la matrice</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5">
                    <li>Une cellule représente l’effet d’un mécanisme sur un indicateur.</li>
                    <li>Valeur positive = réduction attendue du risque.</li>
                    <li>Valeur négative = effet pervers possible.</li>
                    <li>0 signifie aucun impact attendu.</li>
                  </ul>
                </div>

                <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                  <p className="font-semibold">Important</p>
                  <p className="mt-2">Des impacts trop élevés peuvent biaiser les résultats. Basez-vous sur des données réelles.</p>
                </div>
              </aside>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Résultats & comparaison</h2>
              <p className="text-gray-600 mt-1">Analysez les résultats de votre simulation et comparez différents scénarios.</p>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
              <div className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">Risk score avant simulation</p>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-3xl font-semibold text-slate-900">{riskScoreInitial.toFixed(2)}</p>
                      <p className="text-sm text-slate-500">Niveau de risque : Élevé</p>
                    </div>
                    <div className="h-2 flex-1 rounded-full bg-red-100">
                      <div className="h-full w-[78%] rounded-full bg-red-600" />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">Risk score après simulation</p>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-3xl font-semibold text-slate-900">{riskScoreAfter.toFixed(2)}</p>
                      <p className="text-sm text-slate-500">Niveau de risque : {riskLevelLabel(riskScoreAfter) === 'HIGH' ? 'Élevé' : riskLevelLabel(riskScoreAfter) === 'MODERATE' ? 'Modéré' : 'Faible'}</p>
                    </div>
                    <div className="h-2 flex-1 rounded-full bg-amber-100">
                      <div className="h-full w-[52%] rounded-full bg-amber-600" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">Impact global</p>
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-3xl font-semibold text-emerald-700">{reductionAbsolute.toFixed(2)}</p>
                      <p className="text-sm text-slate-500">Réduction absolue du Risk Score</p>
                    </div>
                    <div className="rounded-3xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">{reductionRelative}%</div>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">Confiance des résultats</p>
                  <div className="mt-5 space-y-4">
                    <div>
                      <p className="text-3xl font-semibold text-slate-900">65%</p>
                      <p className="text-sm text-slate-500">Basé sur les paramètres et données actuelles</p>
                    </div>
                    <div className="inline-flex rounded-3xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                      Moyenne
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Indicateurs améliorés</p>
                <p className="mt-4 text-3xl font-semibold text-blue-600">{impactCounts.improved}</p>
                <p className="text-sm text-slate-500">Sur {indicators.length} indicateurs</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Indicateurs stables</p>
                <p className="mt-4 text-3xl font-semibold text-slate-900">{impactCounts.stable}</p>
                <p className="text-sm text-slate-500">Sur {indicators.length} indicateurs</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Indicateurs dégradés</p>
                <p className="mt-4 text-3xl font-semibold text-red-600">{impactCounts.degraded}</p>
                <p className="text-sm text-slate-500">Sur {indicators.length} indicateurs</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Impact maximal observé</p>
                <p className="mt-4 text-3xl font-semibold text-emerald-700">-{Math.max(...indicatorImpactData.map((item) => item.value))}%</p>
                <p className="text-sm text-slate-500">Sur le taux d’erreurs</p>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr_0.9fr]">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Évolution du Risk Score dans le temps</p>
                    <p className="text-sm text-slate-500">Situation actuelle vs après simulation.</p>
                  </div>
                  <span className="text-xs text-slate-500">T0 → T+3</span>
                </div>
                <div className="mt-6 rounded-3xl bg-slate-50 p-5">
                  <div className="relative h-52">
                    <svg viewBox="0 0 520 240" className="h-full w-full">
                      <path d="M40 30 L40 210 L500 210" stroke="#CBD5E1" strokeWidth="1" fill="none" />
                      <path d={actualRiskTrendPath} stroke="#4338CA" strokeWidth="3" fill="none" strokeLinecap="round" />
                      <path d={afterRiskTrendPath} stroke="#2563EB" strokeWidth="2" fill="none" strokeDasharray="8 6" strokeLinecap="round" />
                      {actualRiskTrend.map((point, index) => {
                        const x = 40 + index * 120;
                        const y = 210 - ((point.value - riskTrendMin) / riskTrendRange) * 150;
                        return (
                          <g key={`actual-${point.label}`}>
                            <circle cx={x} cy={y} r={5} fill="#4338CA" />
                            <text x={x} y={y - 12} textAnchor="middle" className="text-[11px] font-semibold" fill="#1F2937">
                              {point.value.toFixed(2)}
                            </text>
                            <text x={x} y={230} textAnchor="middle" className="text-[11px] fill-[#6B7280]">
                              {point.label}
                            </text>
                          </g>
                        );
                      })}
                      {afterRiskTrend.map((point, index) => {
                        const x = 40 + index * 120;
                        const y = 210 - ((point.value - riskTrendMin) / riskTrendRange) * 150;
                        return <circle key={`after-${point.label}`} cx={x} cy={y} r={4} fill="#2563EB" />;
                      })}
                    </svg>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#4338CA] block" />
                      Situation actuelle
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-block h-0.5 w-6 rounded-full bg-[#2563EB]" />
                      Après simulation
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Impact par indicateur</p>
                    <p className="text-sm text-slate-500">Réduction estimée par critère.</p>
                  </div>
                </div>
                <div className="mt-6 space-y-4">
                  {indicatorImpactData.map((item) => (
                    <div key={item.indicator} className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                        <span>{item.indicator}</span>
                        <span>-{item.value}%</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Math.max(0, item.value))}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Contribution des mécanismes</p>
                    <p className="text-sm text-slate-500">Impact global des RMM.</p>
                  </div>
                </div>
                <div className="mt-6 space-y-4">
                  {contributionData.map((item) => (
                    <div key={item.name} className="space-y-2">
                      <div className="flex items-center justify-between text-sm text-slate-700">
                        <span>{item.name}</span>
                        <span className="font-semibold text-slate-900">{item.value}%</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${item.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.7fr_0.8fr]">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Comparaison des scénarios</p>
                    <p className="text-sm text-slate-500">Trouvez le scénario le plus performant.</p>
                  </div>
                </div>
                <div className="mt-6 overflow-x-auto">
                  <table className="min-w-full text-left text-sm text-slate-700">
                    <thead>
                      <tr>
                        <th className="pb-3 font-semibold text-slate-900">Scénario</th>
                        <th className="pb-3 font-semibold text-slate-900">Risk Score init.</th>
                        <th className="pb-3 font-semibold text-slate-900">Risk Score après</th>
                        <th className="pb-3 font-semibold text-slate-900">Réduction</th>
                        <th className="pb-3 font-semibold text-slate-900">Niveau</th>
                        <th className="pb-3 font-semibold text-slate-900">Confiance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scenarioComparisonData.map((scenario) => (
                        <tr key={scenario.name} className={scenario.best ? 'bg-blue-50' : 'bg-white'}>
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-2">
                              {scenario.best && <span className="inline-flex h-6 items-center rounded-full bg-blue-600 px-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">Best</span>}
                              <span className="font-semibold text-slate-900">{scenario.name}</span>
                            </div>
                          </td>
                          <td className="py-4 pr-4 text-slate-500">{scenario.initial.toFixed(2)}</td>
                          <td className="py-4 pr-4 text-slate-900">{scenario.after.toFixed(2)}</td>
                          <td className="py-4 pr-4 text-slate-900">-{scenario.reduction}%</td>
                          <td className="py-4 pr-4">
                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${scenario.level === 'LOW' ? 'bg-emerald-100 text-emerald-700' : scenario.level === 'MODERATE' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700'}`}>
                              {scenario.level}
                            </span>
                          </td>
                          <td className="py-4 text-slate-500">{scenario.confidence}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <aside className="space-y-6">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">Analyse & recommandations</p>
                  <div className="mt-4 space-y-3 text-sm text-slate-700">
                    <p>Le scénario <strong>{scenarioComparisonData.find((scenario) => scenario.best)?.name}</strong> présente la meilleure réduction du risque.</p>
                    <p>Les mécanismes Audit algorithmique et Amélioration technique sont les principaux moteurs de la performance.</p>
                    <p>Aucun indicateur clé n’est dégradé dans ce scénario, ce qui renforce sa pertinence.</p>
                    <p>Réévaluez la stratégie après chaque modification des mécanismes pour affiner le pilotage.</p>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">Actions</p>
                  <div className="mt-4 space-y-3">
                    <button className="w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700">Sauvegarder les résultats</button>
                    <button className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100">Exporter (PDF)</button>
                    <button className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100">Exporter (CSV)</button>
                    <button className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100">Comparer avec un autre scénario</button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={goBack}
              disabled={currentStep === 0}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Retour
            </button>
            <button
              type="button"
              onClick={goNext}
              className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              {currentStep === steps.length - 1
                ? 'Voir le récapitulatif'
                : currentStep === 0
                ? 'Suivant : Simulation'
                : currentStep === 1
                ? 'Suivant : Matrice d’impact'
                : 'Suivant'}
            </button>
          </div>
          <p className="text-sm text-slate-500">Étape {currentStep + 1} sur {steps.length}</p>
        </div>
      </div>
    </div>
  );
}
