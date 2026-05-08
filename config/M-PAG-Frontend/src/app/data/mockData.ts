// Mock data for the M-PAGe platform

export type UserRole = 'administrateur' | 'responsable_risques' | 'responsable_org' | 'auditeur' | 'decideur' | 'observateur';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  // Fields from API
  username?: string;
  first_name?: string;
  last_name?: string;
}

export interface Item {
  id: string;
  label: string;
  response?: number; // 1-5
  comment?: string;
}

export interface Factor {
  id: string;
  name: string;
  items: Item[];
}

export interface Dimension {
  id: string;
  name: string;
  factors: Factor[];
}

export interface Pillar {
  id: string;
  name: string;
  icon: string;
  weight: number;
  readinessLevel?: number; // RL score 0-1
  dimensions: Dimension[];
}

export interface RiskMitigationMechanism {
  id: string;
  name: string;
  associatedRisk: string;
  pillars: Pillar[];
  rmmc?: number; // Overall score 0-1
}

export interface Campaign {
  id: string;
  name: string;
  organizationId: string;
  launchDate: string;
  status: 'in_progress' | 'completed';
  progress: number;
}

export interface Risk {
  id: string;
  name: string;
  rmc?: number; // Risk mitigation capacity 0-1
}

// Mock users
export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Sophie Martin',
    email: 'risk_manager@page.fr',
    role: 'risk_manager',
  },
  {
    id: '2',
    name: 'Jean Dupont',
    email: 'manager@page.fr',
    role: 'manager',
    organization: 'TechCorp SA',
  },
  {
    id: '3',
    name: 'Marie Bernard',
    email: 'auditor@page.fr',
    role: 'auditor',
  },
];

// Mock pillars (6 key pillars)
export const mockPillars: Pillar[] = [
  {
    id: 'gov',
    name: 'Gouvernance',
    icon: 'shield',
    weight: 0.2,
    readinessLevel: 0.75,
    dimensions: [
      {
        id: 'gov-d1',
        name: 'Structure de gouvernance',
        factors: [
          {
            id: 'gov-d1-f1',
            name: 'Comité de supervision IA',
            items: [
              { id: 'gov-d1-f1-i1', label: 'Existence d\'un comité dédié à l\'IA', response: 4 },
              { id: 'gov-d1-f1-i2', label: 'Fréquence des réunions du comité', response: 3 },
            ],
          },
        ],
      },
      {
        id: 'gov-d2',
        name: 'Politiques et procédures',
        factors: [
          {
            id: 'gov-d2-f1',
            name: 'Documentation des politiques',
            items: [
              { id: 'gov-d2-f1-i1', label: 'Politique IA formalisée et approuvée', response: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'legal',
    name: 'Juridique',
    icon: 'scale',
    weight: 0.15,
    readinessLevel: 0.65,
    dimensions: [
      {
        id: 'legal-d1',
        name: 'Conformité réglementaire',
        factors: [
          {
            id: 'legal-d1-f1',
            name: 'Conformité RGPD',
            items: [
              { id: 'legal-d1-f1-i1', label: 'Analyse d\'impact RGPD réalisée', response: 5 },
              { id: 'legal-d1-f1-i2', label: 'Registre des traitements à jour', response: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'tech',
    name: 'Technique',
    icon: 'cpu',
    weight: 0.25,
    readinessLevel: 0.55,
    dimensions: [
      {
        id: 'tech-d1',
        name: 'Infrastructure technique',
        factors: [
          {
            id: 'tech-d1-f1',
            name: 'Capacités de calcul',
            items: [
              { id: 'tech-d1-f1-i1', label: 'Infrastructure adaptée aux modèles IA', response: 3 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'human',
    name: 'Humain',
    icon: 'users',
    weight: 0.15,
    readinessLevel: 0.45,
    dimensions: [
      {
        id: 'human-d1',
        name: 'Compétences',
        factors: [
          {
            id: 'human-d1-f1',
            name: 'Expertise IA',
            items: [
              { id: 'human-d1-f1-i1', label: 'Présence d\'experts IA dans l\'équipe', response: 2 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'org',
    name: 'Organisationnel',
    icon: 'building',
    weight: 0.15,
    readinessLevel: 0.7,
    dimensions: [
      {
        id: 'org-d1',
        name: 'Structure organisationnelle',
        factors: [
          {
            id: 'org-d1-f1',
            name: 'Équipes dédiées',
            items: [
              { id: 'org-d1-f1-i1', label: 'Équipe dédiée à la gestion des risques IA', response: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'financial',
    name: 'Financier',
    icon: 'euro',
    weight: 0.1,
    readinessLevel: 0.6,
    dimensions: [
      {
        id: 'fin-d1',
        name: 'Budget et ressources',
        factors: [
          {
            id: 'fin-d1-f1',
            name: 'Budget alloué',
            items: [
              { id: 'fin-d1-f1-i1', label: 'Budget dédié à la gouvernance IA', response: 3 },
            ],
          },
        ],
      },
    ],
  },
];

// Mock mechanisms
export const mockMechanisms: RiskMitigationMechanism[] = [
  {
    id: 'rmm-1',
    name: 'Mécanisme de validation des modèles',
    associatedRisk: 'Biais algorithmique',
    pillars: mockPillars,
    rmmc: 0.68,
  },
  {
    id: 'rmm-2',
    name: 'Contrôle de la qualité des données',
    associatedRisk: 'Données non représentatives',
    pillars: mockPillars.map(p => ({ ...p, weight: 1/6 })),
    rmmc: 0.72,
  },
  {
    id: 'rmm-3',
    name: 'Supervision humaine',
    associatedRisk: 'Décisions automatisées erronées',
    pillars: mockPillars.map(p => ({ ...p, weight: 1/6 })),
    rmmc: 0.55,
  },
];

// Mock campaigns
export const mockCampaigns: Campaign[] = [
  {
    id: 'camp-1',
    name: 'Évaluation Q1 2026',
    organizationId: 'org-1',
    launchDate: '2026-01-15',
    status: 'in_progress',
    progress: 65,
  },
  {
    id: 'camp-2',
    name: 'Évaluation annuelle 2025',
    organizationId: 'org-1',
    launchDate: '2025-12-01',
    status: 'completed',
    progress: 100,
  },
];

// Mock risks
export const mockRisks: Risk[] = [
  { id: 'risk-1', name: 'Biais algorithmique', rmc: 0.68 },
  { id: 'risk-2', name: 'Données non représentatives', rmc: 0.72 },
  { id: 'risk-3', name: 'Décisions automatisées erronées', rmc: 0.55 },
  { id: 'risk-4', name: 'Manque de transparence', rmc: 0.45 },
  { id: 'risk-5', name: 'Sécurité des modèles', rmc: 0.80 },
];
