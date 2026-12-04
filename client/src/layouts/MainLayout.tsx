import { Outlet } from 'react-router-dom';
import { AnnouncementBar } from '../components/layout/AnnouncementBar.tsx';
import { Footer } from '../components/layout/Footer.tsx';
import { Header } from '../components/layout/Header.tsx';
import { MobileNavDrawer } from '../components/layout/MobileNavDrawer.tsx';
import { SearchModal } from '../components/layout/SearchModal.tsx';
import { SideCartDrawer } from '../components/layout/SideCartDrawer.tsx';
import { useUI } from '../contexts/UIContext.tsx';

export function MainLayout() {
  const { toasts, dismissToast } = useUI();

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <SideCartDrawer />
      <SearchModal />
      <MobileNavDrawer />

      {/* Toast Container */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-xs w-full">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              onClick={() => dismissToast(toast.id)}
              className={`px-4 py-3 rounded shadow-lg text-sm font-medium text-white cursor-pointer ${
                toast.type === 'error'
                  ? 'bg-red-600'
                  : toast.type === 'success'
                    ? 'bg-emerald-600'
                    : 'bg-ink'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
