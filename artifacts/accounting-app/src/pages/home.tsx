import { useState } from 'react';
import { useAccounting } from '@/hooks/use-accounting';
import { Sidebar } from '@/components/layout/sidebar';
import { MainPanel } from '@/components/layout/main-panel';
import { LedgerFile, Folder } from '@/lib/types';
import { useLang } from '@/lib/i18n';

export default function Home() {
  const { folders, isLoaded, ...actions } = useAccounting();
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const { t } = useLang();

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

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar
        folders={folders}
        selectedFileId={selectedFileId}
        onSelectFile={setSelectedFileId}
        actions={actions}
      />
      <main className="flex-1 min-w-0 h-full overflow-hidden flex flex-col bg-card border-s border-border shadow-sm z-10">
        {selectedFile && selectedFolder ? (
          <MainPanel
            folderId={selectedFolder.id}
            file={selectedFile}
            actions={actions}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-folder-open text-primary"><path d="m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2"/></svg>
            </div>
            <div>
              <h2 className="text-xl font-medium text-foreground">{t.noLedgerSelected}</h2>
              <p className="mt-1 max-w-sm mx-auto">{t.selectFileHint}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
