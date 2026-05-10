import { useState, useRef } from "react";
import { Folder } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  FolderOpen,
  FolderClosed,
  FileText,
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Languages,
  Sun,
  Moon,
  Lock,
  LayoutDashboard,
  BookOpen,
  ArrowLeftRight,
  Settings,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { usePin } from "@/lib/pin";
import { PinSettings } from "@/components/layout/pin-lock";

type View = 'dashboard' | 'ledger' | 'exchange';

type Actions = {
  addFolder: (name: string) => void;
  updateFolder: (id: string, name: string) => void;
  deleteFolder: (id: string) => void;
  addFile: (folderId: string, name: string) => void;
  updateFile: (folderId: string, fileId: string, name: string) => void;
  deleteFile: (folderId: string, fileId: string) => void;
};

type Props = {
  folders: Folder[];
  selectedFileId: string | null;
  onSelectFile: (id: string) => void;
  activeView: View;
  onChangeView: (v: View) => void;
  actions: Actions;
};

function InlineRename({ value, onConfirm, onCancel }: { value: string; onConfirm: (v: string) => void; onCancel: () => void; }) {
  const [val, setVal] = useState(value);
  return (
    <input
      autoFocus
      className="flex-1 min-w-0 bg-transparent border-b border-primary outline-none text-sm px-0.5 text-foreground"
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={() => { if (val.trim()) onConfirm(val.trim()); else onCancel(); }}
      onKeyDown={(e) => {
        if (e.key === "Enter") { if (val.trim()) onConfirm(val.trim()); else onCancel(); }
        if (e.key === "Escape") onCancel();
      }}
    />
  );
}

export function Sidebar({ folders, selectedFileId, onSelectFile, activeView, onChangeView, actions }: Props) {
  const { t, isRTL, toggleLang } = useLang();
  const { isDark, toggleTheme } = useTheme();
  const { isEnabled, lock } = usePin();

  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(folders.map(f => f.id)));
  const [newFolderName, setNewFolderName] = useState("");
  const [addingFolderOpen, setAddingFolderOpen] = useState(false);
  const [addingFileInFolder, setAddingFileInFolder] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState("");
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null);
  const [renamingFile, setRenamingFile] = useState<{ folderId: string; fileId: string } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const CollapseIcon = isRTL ? ChevronLeft : ChevronRight;

  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleAddFolder = () => {
    if (newFolderName.trim()) {
      actions.addFolder(newFolderName.trim());
      setNewFolderName("");
      setAddingFolderOpen(false);
    }
  };

  const handleAddFile = (folderId: string) => {
    if (newFileName.trim()) {
      actions.addFile(folderId, newFileName.trim());
      setNewFileName("");
      setAddingFileInFolder(null);
      setExpandedFolders(prev => new Set([...prev, folderId]));
    }
  };

  return (
    <aside className="w-64 h-full flex flex-col bg-card border-e border-border overflow-hidden">
      {/* App header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-foreground truncate">{t.appName}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            data-testid="button-toggle-lang"
            onClick={toggleLang}
            title={t.langToggleLabel}
            className="flex items-center gap-1 h-7 px-1.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.langToggleLabel}</span>
          </button>
          <button
            onClick={toggleTheme}
            className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title={isDark ? t.lightMode : t.darkMode}
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="px-2 py-2 border-b border-border flex gap-1">
        <button
          onClick={() => onChangeView('dashboard')}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 h-8 rounded-md text-xs font-medium transition-colors",
            activeView === 'dashboard'
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
          data-testid="nav-dashboard"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          {t.dashboard}
        </button>
        <button
          onClick={() => onChangeView('ledger')}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 h-8 rounded-md text-xs font-medium transition-colors",
            activeView === 'ledger'
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
          data-testid="nav-ledger"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {t.ledger}
        </button>
        <button
          onClick={() => onChangeView('exchange')}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 h-8 rounded-md text-xs font-medium transition-colors",
            activeView === 'exchange'
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
          data-testid="nav-exchange"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.exchangeLedger.split(' ')[0]}</span>
          <span className="sm:hidden">FX</span>
        </button>
      </div>

      {/* New folder input */}
      {addingFolderOpen && (
        <div className="px-3 py-2 border-b border-border bg-muted/50 flex gap-2 items-center">
          <Input
            autoFocus
            placeholder={t.folderNamePlaceholder}
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddFolder();
              if (e.key === "Escape") { setAddingFolderOpen(false); setNewFolderName(""); }
            }}
            className="h-7 text-xs"
            data-testid="input-new-folder"
          />
          <Button size="sm" className="h-7 px-2 text-xs shrink-0" onClick={handleAddFolder} data-testid="button-confirm-folder">{t.add}</Button>
          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs shrink-0" onClick={() => { setAddingFolderOpen(false); setNewFolderName(""); }}>✕</Button>
        </div>
      )}

      {/* Folder tree */}
      <div className="flex-1 overflow-y-auto py-2 space-y-0.5 px-1.5">
        {/* Folders header */}
        <div className="flex items-center justify-between px-2 mb-1">
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            {t.ledger}
          </span>
          <Button
            data-testid="button-add-folder"
            variant="ghost"
            size="icon"
            className="h-5 w-5 rounded hover:bg-muted"
            onClick={() => setAddingFolderOpen(true)}
            title={t.newFolder}
          >
            <Plus className="w-3 h-3 text-muted-foreground" />
          </Button>
        </div>

        {folders.map((folder) => {
          const isExpanded = expandedFolders.has(folder.id);
          return (
            <div key={folder.id}>
              <div
                className="group flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-muted cursor-pointer select-none"
                onClick={() => toggleFolder(folder.id)}
                data-testid={`folder-${folder.id}`}
              >
                <span className="text-muted-foreground w-4 shrink-0">
                  {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <CollapseIcon className="w-3.5 h-3.5" />}
                </span>
                {isExpanded
                  ? <FolderOpen className="w-4 h-4 text-primary shrink-0" />
                  : <FolderClosed className="w-4 h-4 text-primary shrink-0" />
                }
                {renamingFolder === folder.id ? (
                  <InlineRename
                    value={folder.name}
                    onConfirm={(v) => { actions.updateFolder(folder.id, v); setRenamingFolder(null); }}
                    onCancel={() => setRenamingFolder(null)}
                  />
                ) : (
                  <span className="flex-1 min-w-0 text-sm font-medium text-foreground truncate">{folder.name}</span>
                )}
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    data-testid={`button-add-file-${folder.id}`}
                    className="h-5 w-5 rounded flex items-center justify-center hover:bg-primary/10 text-muted-foreground hover:text-primary"
                    onClick={(e) => { e.stopPropagation(); setAddingFileInFolder(folder.id); setNewFileName(""); setExpandedFolders(prev => new Set([...prev, folder.id])); }}
                    title={t.addFile}
                  ><Plus className="w-3 h-3" /></button>
                  <button
                    data-testid={`button-rename-folder-${folder.id}`}
                    className="h-5 w-5 rounded flex items-center justify-center hover:bg-muted-foreground/10 text-muted-foreground"
                    onClick={(e) => { e.stopPropagation(); setRenamingFolder(folder.id); }}
                    title={t.rename}
                  ><Pencil className="w-3 h-3" /></button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button
                        data-testid={`button-delete-folder-${folder.id}`}
                        className="h-5 w-5 rounded flex items-center justify-center hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                        onClick={(e) => e.stopPropagation()}
                        title={t.deleteFolder}
                      ><Trash2 className="w-3 h-3" /></button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t.deleteFolderTitle(folder.name)}</AlertDialogTitle>
                        <AlertDialogDescription>{t.deleteFolderDesc}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                        <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => actions.deleteFolder(folder.id)}>{t.delete}</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              {isExpanded && (
                <div className="ms-6 space-y-0.5">
                  {folder.files.map((file) => (
                    <div
                      key={file.id}
                      className={cn(
                        "group flex items-center gap-1.5 px-2 py-1.5 rounded-md cursor-pointer select-none transition-colors",
                        selectedFileId === file.id && activeView === 'ledger'
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted text-foreground"
                      )}
                      onClick={() => onSelectFile(file.id)}
                      data-testid={`file-${file.id}`}
                    >
                      <FileText className={cn("w-3.5 h-3.5 shrink-0", selectedFileId === file.id && activeView === 'ledger' ? "text-primary" : "text-muted-foreground")} />
                      {renamingFile?.fileId === file.id ? (
                        <InlineRename
                          value={file.name}
                          onConfirm={(v) => { actions.updateFile(folder.id, file.id, v); setRenamingFile(null); }}
                          onCancel={() => setRenamingFile(null)}
                        />
                      ) : (
                        <span className="flex-1 min-w-0 text-xs font-medium truncate">{file.name}</span>
                      )}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          data-testid={`button-rename-file-${file.id}`}
                          className="h-5 w-5 rounded flex items-center justify-center hover:bg-muted-foreground/10 text-muted-foreground"
                          onClick={(e) => { e.stopPropagation(); setRenamingFile({ folderId: folder.id, fileId: file.id }); }}
                          title={t.rename}
                        ><Pencil className="w-3 h-3" /></button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <button
                              data-testid={`button-delete-file-${file.id}`}
                              className="h-5 w-5 rounded flex items-center justify-center hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                              onClick={(e) => e.stopPropagation()}
                              title={t.deleteFolder}
                            ><Trash2 className="w-3 h-3" /></button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t.deleteFileTitle(file.name)}</AlertDialogTitle>
                              <AlertDialogDescription>{t.deleteFileDesc}</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                              <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => actions.deleteFile(folder.id, file.id)}>{t.delete}</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))}
                  {addingFileInFolder === folder.id && (
                    <div className="flex items-center gap-1.5 px-2 py-1">
                      <FileText className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                      <input
                        autoFocus
                        placeholder={t.fileNamePlaceholder}
                        value={newFileName}
                        onChange={(e) => setNewFileName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddFile(folder.id);
                          if (e.key === "Escape") { setAddingFileInFolder(null); setNewFileName(""); }
                        }}
                        onBlur={() => { if (newFileName.trim()) handleAddFile(folder.id); else { setAddingFileInFolder(null); setNewFileName(""); } }}
                        className="flex-1 min-w-0 bg-transparent border-b border-primary outline-none text-xs px-0.5 text-foreground py-0.5"
                        data-testid="input-new-file"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {folders.length === 0 && (
          <div className="px-3 py-6 text-center text-xs text-muted-foreground">
            {t.noFoldersYet}<br />{t.noFoldersHint}
          </div>
        )}
      </div>

      {/* Bottom settings */}
      <div className="border-t border-border">
        <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen}>
          <CollapsibleTrigger asChild>
            <button className="w-full flex items-center gap-2 px-4 py-3 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              <Settings className="w-3.5 h-3.5" />
              <span>{t.settings}</span>
              <ChevronDown className={cn("w-3.5 h-3.5 ms-auto transition-transform", settingsOpen && "rotate-180")} />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="px-4 py-3 space-y-4 border-t border-border bg-muted/30">
              {/* Dark mode */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isDark ? <Moon className="w-4 h-4 text-muted-foreground" /> : <Sun className="w-4 h-4 text-muted-foreground" />}
                  <Label className="text-xs text-muted-foreground cursor-pointer">{isDark ? t.darkMode : t.lightMode}</Label>
                </div>
                <Switch checked={isDark} onCheckedChange={toggleTheme} />
              </div>

              {/* PIN settings */}
              <div className="pt-2">
                <PinSettings />
              </div>

              {/* Lock button (if PIN enabled) */}
              {isEnabled && (
                <Button variant="outline" size="sm" className="w-full gap-2" onClick={lock}>
                  <Lock className="w-3.5 h-3.5" />
                  {t.pinLock}
                </Button>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </aside>
  );
}
