'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Check, HardHat, ShieldCheck, Ruler, Building, User, Crown } from 'lucide-react';
import { UserRole } from '../types';

export default function RoleSelectorModal() {
  const { isRoleModalOpen, setIsRoleModalOpen, currentUser, switchUser, allUsers } = useApp();

  if (!isRoleModalOpen) return null;

  const roleIcons: Record<UserRole, React.ReactNode> = {
    SUPER_ADMIN: <Crown className="w-6 h-6 text-purple-600" />,
    CHEF_CHANTIER: <HardHat className="w-6 h-6 text-primary" />,
    SOUS_TRAITANT: <Building className="w-6 h-6 text-blue-600" />,
    MOE: <Ruler className="w-6 h-6 text-purple-600" />,
    CTC_BET: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
    ADMIN: <User className="w-6 h-6 text-amber-600" />,
  };

  const roleDescriptions: Record<UserRole, string> = {
    SUPER_ADMIN: 'Super Administrateur Plateforme : gestion multi-tenants, facturation DZD, quotas et audits.',
    CHEF_CHANTIER: 'Crée des réserves terrain, gère les sous-traitants, contrôle les délais et la sécurité.',
    SOUS_TRAITANT: 'Reçoit ses réserves assignées, accepte, réalise les travaux et soumet la photo de levée.',
    MOE: 'Valide ou réouvre les réserves, émet des ordres de service (OS), accorde des dérogations.',
    CTC_BET: 'Émet des fiches de non-conformité structurelle (ferraillage, béton) et arrêts CTC bloquants.',
    ADMIN: 'Supervise l’ensemble des chantiers en Algérie, statistiques globales et annuaire.',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h3 className="font-display font-extrabold text-lg text-white">
              Sélectionnez votre Rôle Chantier
            </h3>
            <p className="text-xs text-slate-400">
              Basculez instantanément pour tester l’expérience de chaque acteur BTP
            </p>
          </div>
          <button
            onClick={() => setIsRoleModalOpen(false)}
            className="w-9 h-9 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Liste des rôles */}
        <div className="p-6 space-y-3 overflow-y-auto">
          {allUsers.map((user) => {
            const isSelected = currentUser.id === user.id;
            const isSuperAdmin = user.role === 'SUPER_ADMIN';

            return (
              <button
                key={user.id}
                onClick={() => {
                  switchUser(user.id);
                  setIsRoleModalOpen(false);
                }}
                className={`w-full p-4 rounded-xl border-2 text-left flex items-start gap-4 transition-all active:scale-[0.99] ${
                  isSelected
                    ? isSuperAdmin
                      ? 'border-purple-600 bg-purple-50/70 dark:bg-purple-950/40 shadow-md ring-2 ring-purple-400'
                      : 'border-primary bg-orange-50/50 shadow-sm'
                    : isSuperAdmin
                    ? 'border-purple-300 dark:border-purple-800 bg-purple-50/30 dark:bg-purple-950/10 hover:border-purple-500'
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                }`}
              >
                <div className={`p-2.5 rounded-xl shrink-0 ${isSuperAdmin ? 'bg-purple-100 text-purple-700' : 'bg-slate-100'}`}>
                  {roleIcons[user.role]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm text-slate-900 truncate flex items-center gap-2">
                      <span>{user.name}</span>
                      {isSuperAdmin && (
                        <span className="px-1.5 py-0.5 rounded-full bg-purple-600 text-amber-300 text-[9px] font-black uppercase">
                          Accès Racine
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                      {user.wilaya}
                    </span>
                  </div>
                  <div className={`text-xs font-bold mb-1 ${isSuperAdmin ? 'text-purple-600' : 'text-primary'}`}>
                    {user.roleLabel} • {user.company}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {roleDescriptions[user.role]}
                  </p>
                </div>

                {isSelected && (
                  <div className={`w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0 ${isSuperAdmin ? 'bg-purple-600' : 'bg-primary'}`}>
                    <Check className="w-4 h-4 font-black" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={() => setIsRoleModalOpen(false)}
            className="px-5 py-2.5 rounded-lg bg-slate-800 text-white font-bold text-xs hover:bg-slate-900 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
