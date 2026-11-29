import './globals.css';
import type { Metadata, Viewport } from 'next';
import { AppProvider } from '../context/AppContext';
import { ThemeProvider } from '../context/ThemeContext';
import NetworkStatusBar from '../components/NetworkStatusBar';
import Navbar from '../components/Navbar';
import MobileDock from '../components/MobileDock';
import DesktopSidebar from '../components/DesktopSidebar';
import RoleSelectorModal from '../components/RoleSelectorModal';
import Footer from '../components/Footer';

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
    <html lang="fr" suppressHydrationWarning>
      <body className="bg-canvas dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 min-h-screen flex flex-col font-sans transition-colors duration-200">
        <ThemeProvider>
          <AppProvider>
            <NetworkStatusBar />
            <Navbar />
            <div className="flex-1 flex w-full max-w-7xl mx-auto">
              <DesktopSidebar />
              <main className="flex-1 w-full pb-24 md:pb-8 p-4 md:p-6 overflow-x-hidden">
                {children}
              </main>
            </div>
            <Footer />
            <MobileDock />
            <RoleSelectorModal />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
