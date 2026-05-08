import React, { useMemo, useState } from 'react';
import { Outlet, Link, NavLink, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FileText,
  LogOut,
  BarChart3,
  Database,
  ClipboardList,
  Download,
  Shield,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from './ui/accordion';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeGroup, setActiveGroup] = useState<string | undefined>();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  const displayName = user.first_name
    ? `${user.first_name} ${user.last_name}`
    : user.username;

  const roleLabels: Record<string, string> = {
    administrateur: 'Administrateur',
    responsable_risques: 'Responsable des Risques',
    responsable_org: 'Responsable Organisationnel',
    auditeur: 'Auditeur / Expert',
    decideur: 'Décideur',
    observateur: 'Observateur',
  };

  const moduleGroups = useMemo(
    () => [
      {
        id: 'opage',
        label: 'O-PAGe',
        description: 'Risques Algorithmiques',
        items: [
          {
            path: '/opage-risks',
            label: 'Évaluation des risques',
            icon: AlertTriangle,
            roles: ['responsable_risques', 'auditeur'],
          },
          {
            path: '/opage-risk-management',
            label: 'Gestion des risques',
            icon: Database,
            roles: ['responsable_risques'],
          },
        ],
      },
      {
        id: 'mpage',
        label: 'M-PAGe',
        description: 'Capacité de Mitigation',
        items: [
          {
            path: '/dashboard',
            label: 'Tableau de bord',
            icon: LayoutDashboard,
            roles: ['administrateur', 'responsable_org', 'observateur'],
          },
          {
            path: '/reference',
            label: 'Configuration Référentiel',
            icon: Database,
            roles: ['administrateur'],
          },
          {
            path: '/mechanisms',
            label: 'Mécanismes de Mitigation',
            icon: Shield,
            roles: ['administrateur'],
          },
          {
            path: '/campaigns',
            label: 'Campagnes d\'Évaluation',
            icon: FileText,
            roles: ['administrateur', 'responsable_org'],
          },
          {
            path: '/questionnaire',
            label: 'Questionnaire',
            icon: ClipboardList,
            roles: ['responsable_org'],
          },
          {
            path: '/results',
            label: 'Résultats d\'Évaluation',
            icon: BarChart3,
            roles: ['auditeur', 'observateur'],
          },
          {
            path: '/comparative',
            label: 'Analyse Comparative',
            icon: FileText,
            roles: ['auditeur', 'observateur'],
          },
        ],
      },
      {
        id: 'ipage',
        label: 'I-PAGe',
        description: 'Simulation d\'Impact',
        items: [
          {
            path: '/impact-simulation',
            label: 'Impact Simulation',
            icon: TrendingUp,
            roles: ['responsable_org', 'decideur', 'observateur'],
          },
        ],
      },
      {
        id: 'reports',
        label: 'Reporting & Export',
        description: 'Documentation et export',
        items: [
          {
            path: '/export',
            label: 'Exporter',
            icon: Download,
            roles: ['administrateur', 'responsable_org', 'auditeur', 'decideur', 'observateur'],
          },
        ],
      },
    ],
    [],
  );

  const visibleGroups = moduleGroups.filter((group) =>
    group.items.some((item) => item.roles.includes(user.role)),
  );

  const currentPath = location.pathname;
  const currentActiveGroup =
    visibleGroups.find((group) =>
      group.items.some((item) => !item.external && currentPath.startsWith(item.path)),
    )?.id ?? 'mpage';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-80 flex-col border-r border-slate-200 bg-white px-4 py-6 lg:flex">
          <div className="mb-8 flex items-center gap-3 px-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-semibold">PAGe Platform</p>
              <p className="text-sm text-slate-500">Menu global des modules</p>
            </div>
          </div>

          <div className="space-y-3">
            <Accordion
              type="single"
              collapsible
              value={activeGroup ?? currentActiveGroup}
              onValueChange={(value) => setActiveGroup(value ?? undefined)}
              className="space-y-3"
            >
              {visibleGroups.map((group) => (
                <AccordionItem
                  key={group.id}
                  value={group.id}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50"
                >
                  <AccordionTrigger className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-100">
                    <span>{group.label}</span>
                    <span className="text-xs text-slate-500">Voir</span>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-2 px-4 pb-4 pt-2">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{group.description}</p>
                    <div className="space-y-1">
                      {group.items
                        .filter((item) => item.roles.includes(user.role))
                        .map((item) => {
                          const Icon = item.icon;
                          return item.external ? (
                            <a
                              key={item.label}
                              href={item.href}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
                            >
                              <Icon className="h-4 w-4" />
                              <span>{item.label}</span>
                            </a>
                          ) : (
                            <NavLink
                              key={item.path}
                              to={item.path}
                              className={({ isActive }) =>
                                `flex items-center gap-2 rounded-2xl px-3 py-2 text-sm transition ${
                                  isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-700 hover:bg-slate-100'
                                }`
                              }
                            >
                              <Icon className="h-4 w-4" />
                              <span>{item.label}</span>
                            </NavLink>
                          );
                        })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="mt-auto rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">{displayName}</p>
            <p className="text-xs text-slate-500">{roleLabels[user.role] || user.role}</p>
            <button
              onClick={handleLogout}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </button>
          </div>
        </aside>

        <div className="flex-1">
          <header className="border-b border-slate-200 bg-white px-6 py-4 lg:hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold">PAGe Platform</p>
                <p className="text-sm text-slate-500">Navigation globale</p>
              </div>
              <div className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-700">
                {roleLabels[user.role] || user.role}
              </div>
            </div>
          </header>

          <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
