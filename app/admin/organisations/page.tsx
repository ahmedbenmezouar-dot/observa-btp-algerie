'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, Crown } from 'lucide-react';
import SuperAdminPage from '../page';

export default function AdminOrganisationsPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à la console Super Admin</span>
        </Link>
      </div>
      <SuperAdminPage />
    </div>
  );
}
