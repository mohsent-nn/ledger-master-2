import { useState, useEffect, ComponentType } from 'react';
import { useAccounting } from '@/hooks/use-accounting';
import { Sidebar } from '@/components/layout/sidebar';
import { MainPanel } from '@/components/layout/main-panel';
import { LedgerFile, Folder } from '@/lib/types';
import { useLang } from '@/lib/i18n';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Menu, FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

type View = 'dashboard' | 'ledger' | 'exchange';

export default function Home() {
  const { folders, isLoaded, allTransactions, ...actions } = useAccounting();
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [view, setView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useLang();
  const isMobile = useIsMobile();

  if (!isLoaded) return null;

  let selectedFile: LedgerFile | undefined;
  let selectedFolder: Folder | undefined;

  if (selectedFileId) {
    for (const f of folders) {
      const file = f.files.find(file => file.id === selectedFileId);
      if (file) {
        selectedFile = file;
        selectedFolder = f;
        break;
      }
    }
  }

  const handleSelectFile = (id: string) => {
    setSelectedFileId(id);
    setView('ledger');
    if (isMobile) setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">

      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "shrink-0 h-full z-50 transition-transform duration-300",
        isMobile
          ? cn("fixed inset-y-0 start-0 w-72", sidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full")
          : "relative"
      )}>
        <Sidebar
          folders={folders}
          selectedFileId={selectedFileId}
          onSelectFile={handleSelectFile}
          activeView={view}
          onChangeView={(v) => { setView(v); if (isMobile) setSidebarOpen(false); }}
          actions={actions}
        />
      </div>

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">

        {/* Mobile header */}
        {isMobile && (
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <span className="font-semibold text-sm">{t.appName}</span>
            {selectedFile && view === 'ledger' && (
              <span className="text-xs text-muted-foreground truncate">/ {selectedFile.name}</span>
            )}
          </div>
        )}

        {/* Content */}
        <main className="flex-1 min-w-0 h-full overflow-hidden flex flex-col bg-card border-s border-border z-10">
          {view === 'dashboard' ? (
            <DashboardView allTransactions={allTransactions} folders={folders} actions={actions} />
          ) : view === 'exchange' ? (
            <ExchangeView />
          ) : (
            <>
              {selectedFile && selectedFolder ? (
                <MainPanel
                  folderId={selectedFolder.id}
                  file={selectedFile}
                  actions={actions}
                />
              ) : (
                <EmptyLedger t={t} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function EmptyLedger({ t }: { t: ReturnType<typeof useLang>['t'] }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
        <FolderOpen className="w-8 h-8 text-primary" />
      </div>
      <div>
        <h2 className="text-xl font-medium text-foreground">{t.noLedgerSelected}</h2>
        <p className="mt-1 max-w-sm mx-auto">{t.selectFileHint}</p>
      </div>
    </div>
  );
}

// Lazy-loaded exchange view
function ExchangeView() {
  type ExchangeComponent = ComponentType<Record<string, never>>;
  const [Exchange, setExchange] = useState<ExchangeComponent | null>(null);

  useEffect(() => {
    import('@/pages/exchange-ledger').then((m) => setExchange(() => m.default as ExchangeComponent));
  }, []);

  if (!Exchange) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <Exchange />;
}

// Lazy-loaded dashboard view
function DashboardView(_props: {
  allTransactions: ReturnType<typeof useAccounting>['allTransactions'];
  folders: Folder[];
  actions: object;
}) {
  type DashboardComponent = ComponentType<Record<string, never>>;
  const [Dashboard, setDashboard] = useState<DashboardComponent | null>(null);

  useEffect(() => {
    import('@/pages/dashboard').then((m) => setDashboard(() => m.default as DashboardComponent));
  }, []);

  if (!Dashboard) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <Dashboard />;
}
