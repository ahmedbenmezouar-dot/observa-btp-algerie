import './globals.css';
import type { Metadata, Viewport } from 'next';
import { AppProvider } from '../context/AppContext';
import NetworkStatusBar from '../components/NetworkStatusBar';
import Navbar from '../components/Navbar';
import MobileDock from '../components/MobileDock';
import DesktopSidebar from '../components/DesktopSidebar';
import RoleSelectorModal from '../components/RoleSelectorModal';

export const metadata: Metadata = {
  title: 'OBSERVA BTP Algérie • Suivi & Levée de Réserves Chantier',
  description: 'Application terrain & direction de suivi des observations et réserves de chantier BTP en Algérie (CTC, BET, MOE, Sous-traitants). Mode hors-ligne intégré.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="bg-canvas text-slate-900 min-h-screen flex flex-col font-sans">
        <AppProvider>
          <NetworkStatusBar />
          <Navbar />
          <div className="flex-1 flex w-full max-w-7xl mx-auto">
            <DesktopSidebar />
            <main className="flex-1 w-full pb-24 md:pb-8 p-4 md:p-6 overflow-x-hidden">
              {children}
            </main>
          </div>
          <MobileDock />
          <RoleSelectorModal />
        </AppProvider>
      </body>
    </html>
  );
}
