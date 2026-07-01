/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { 
  ListDoc, Category, Folder, WorkspaceItem, AppSettings, 
  BackupItem, ShortcutAction, VersionHistory, ListType, TextStyle 
} from './types';
import { 
  INITIAL_DOCS, INITIAL_CATEGORIES, INITIAL_FOLDERS, 
  DEFAULT_SETTINGS, DEFAULT_SHORTCUTS, TEMPLATES 
} from './constants';

export interface ShortcutConflict {
  keybind: string;
  actions: ShortcutAction[];
}

export function useAppState() {
  // core docs
  const [docs, setDocs] = useState<ListDoc[]>(() => {
    const saved = localStorage.getItem('doc_list_docs');
    return saved ? JSON.parse(saved) : INITIAL_DOCS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('doc_list_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [folders, setFolders] = useState<Folder[]>(() => {
    const saved = localStorage.getItem('doc_list_folders');
    return saved ? JSON.parse(saved) : INITIAL_FOLDERS;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('doc_list_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [shortcuts, setShortcuts] = useState<ShortcutAction[]>(() => {
    const saved = localStorage.getItem('doc_list_shortcuts');
    return saved ? JSON.parse(saved) : DEFAULT_SHORTCUTS;
  });

  const [backups, setBackups] = useState<BackupItem[]>(() => {
    const saved = localStorage.getItem('doc_list_backups');
    return saved ? JSON.parse(saved) : [];
  });

  const [versions, setVersions] = useState<VersionHistory[]>(() => {
    const saved = localStorage.getItem('doc_list_versions');
    return saved ? JSON.parse(saved) : [];
  });

  // UI state
  const [activeDocId, setActiveDocId] = useState<string>(() => {
    const activeDocsList = docs.filter(d => !d.isTrash && !d.isArchived);
    return activeDocsList.length > 0 ? activeDocsList[0].id : '';
  });

  // Multiple tabs support - stores open doc IDs
  const [openTabIds, setOpenTabIds] = useState<string[]>(() => {
    const activeDocsList = docs.filter(d => !d.isTrash && !d.isArchived);
    return activeDocsList.length > 0 ? [activeDocsList[0].id] : [];
  });

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'favorites' | 'archived' | 'trash'>('all');
  
  // Selection matching builder/workspace
  const [selectedWorkspaceItemIds, setSelectedWorkspaceItemIds] = useState<string[]>([]);
  const [builderSelection, setBuilderSelection] = useState<number[]>([]); // indexes

  // Format painter memory
  const [formatPainter, setFormatPainter] = useState<TextStyle | null>(null);

  // Sync state
  const [isOnline, setIsOnline] = useState(true);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'offline' | 'error'>('synced');
  const [syncQueueSize, setSyncQueueSize] = useState(0);

  // Undo/Redo stacks for Workspace changes
  const [undoStack, setUndoStack] = useState<Record<string, WorkspaceItem[][]>>({});
  const [redoStack, setRedoStack] = useState<Record<string, WorkspaceItem[][]>>({});

  // Active status bar action message
  const [statusBarMsg, setStatusBarMsg] = useState('Ready');

  const activeDoc = docs.find(d => d.id === activeDocId);

  // Persist documents
  useEffect(() => {
    localStorage.setItem('doc_list_docs', JSON.stringify(docs));
  }, [docs]);

  // Persist secondary maps
  useEffect(() => {
    localStorage.setItem('doc_list_categories', JSON.stringify(categories));
    localStorage.setItem('doc_list_folders', JSON.stringify(folders));
    localStorage.setItem('doc_list_settings', JSON.stringify(settings));
    localStorage.setItem('doc_list_shortcuts', JSON.stringify(shortcuts));
    localStorage.setItem('doc_list_backups', JSON.stringify(backups));
    localStorage.setItem('doc_list_versions', JSON.stringify(versions));
  }, [categories, folders, settings, shortcuts, backups, versions]);

  // Auto-Save background worker
  useEffect(() => {
    if (!activeDocId) return;
    const interval = setInterval(() => {
      triggerSave('Auto-save');
    }, settings.autoSaveInterval * 1000);

    return () => clearInterval(interval);
  }, [activeDocId, docs, settings.autoSaveInterval]);

  // Offline handler sync states
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (settings.cloudSyncEnabled) {
        syncNow();
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (!navigator.onLine) {
      setIsOnline(false);
      setSyncStatus('offline');
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [settings.cloudSyncEnabled]);

  // Undo / Redo helpers
  const pushToUndo = (docId: string, currentItems: WorkspaceItem[]) => {
    setUndoStack(prev => {
      const docHistory = prev[docId] || [];
      // Keep last 30 states
      const updated = [...docHistory, JSON.parse(JSON.stringify(currentItems))].slice(-30);
      return { ...prev, [docId]: updated };
    });
    // Clear Redo stack on new changes
    setRedoStack(prev => ({ ...prev, [docId]: [] }));
  };

  const handleUndo = () => {
    if (!activeDocId) return;
    const docHistory = undoStack[activeDocId] || [];
    if (docHistory.length === 0) {
      setStatusBarMsg('Nothing to undo');
      return;
    }

    const previousState = docHistory[docHistory.length - 1];
    const rest = docHistory.slice(0, -1);

    // Push current list state to Redo stack
    if (activeDoc) {
      setRedoStack(prev => {
        const docRedos = prev[activeDocId] || [];
        return {
          ...prev,
          [activeDocId]: [...docRedos, JSON.parse(JSON.stringify(activeDoc.items))]
        };
      });

      // Restore items
      setDocs(prev => prev.map(d => d.id === activeDocId ? {
        ...d,
        items: previousState,
        lastModifiedDate: new Date().toISOString()
      } : d));

      setUndoStack(prev => ({ ...prev, [activeDocId]: rest }));
      setStatusBarMsg('Undo performed');
    }
  };

  const handleRedo = () => {
    if (!activeDocId) return;
    const docRedos = redoStack[activeDocId] || [];
    if (docRedos.length === 0) {
      setStatusBarMsg('Nothing to redo');
      return;
    }

    const nextState = docRedos[docRedos.length - 1];
    const rest = docRedos.slice(0, -1);

    if (activeDoc) {
      // Push state back to Undo
      setUndoStack(prev => {
        const docUndos = prev[activeDocId] || [];
        return {
          ...prev,
          [activeDocId]: [...docUndos, JSON.parse(JSON.stringify(activeDoc.items))]
        };
      });

      setDocs(prev => prev.map(d => d.id === activeDocId ? {
        ...d,
        items: nextState,
        lastModifiedDate: new Date().toISOString()
      } : d));

      setRedoStack(prev => ({ ...prev, [activeDocId]: rest }));
      setStatusBarMsg('Redo performed');
    }
  };

  // Document Operations
  const createNewDoc = (name = 'Untitled Document List') => {
    const newId = `doc_${Date.now()}`;
    const newDoc: ListDoc = {
      id: newId,
      name,
      items: [],
      builderItems: [],
      tags: [],
      categoryId: '',
      folderId: '',
      isFavorite: false,
      isArchived: false,
      isTrash: false,
      notes: '',
      priority: 'none',
      creationDate: new Date().toISOString(),
      lastModifiedDate: new Date().toISOString(),
      isLocked: false,
      attachments: []
    };

    setDocs(prev => [newDoc, ...prev]);
    setActiveDocId(newId);
    
    // Add to tabs
    setOpenTabIds(prev => prev.includes(newId) ? prev : [...prev, newId]);
    
    setStatusBarMsg(`Created "${name}"`);
    return newId;
  };

  const loadTemplate = (templateName: string) => {
    const template = TEMPLATES.find(t => t.name === templateName);
    if (!template) return;

    const newId = `doc_${Date.now()}`;
    const fullDoc: ListDoc = {
      id: newId,
      name: template.items.name || template.name,
      items: template.items.items ? JSON.parse(JSON.stringify(template.items.items)) : [],
      builderItems: template.items.builderItems ? [...template.items.builderItems] : [],
      tags: template.items.tags ? [...template.items.tags] : [],
      categoryId: template.items.categoryId || '',
      folderId: template.items.folderId || '',
      isFavorite: false,
      isArchived: false,
      isTrash: false,
      notes: template.items.notes || '',
      priority: template.items.priority || 'none',
      creationDate: new Date().toISOString(),
      lastModifiedDate: new Date().toISOString(),
      isLocked: false,
      attachments: template.items.attachments ? JSON.parse(JSON.stringify(template.items.attachments)) : []
    };

    setDocs(prev => prev.some(d => d.id === newId) ? prev : [fullDoc, ...prev]);
    setActiveDocId(newId);
    setOpenTabIds(prev => prev.includes(newId) ? prev : [...prev, newId]);

    setStatusBarMsg(`Loaded template "${template.name}"`);
    // Seed action snapshot
    pushToUndo(newId, []);
  };

  const duplicateDoc = (docId: string) => {
    const orig = docs.find(d => d.id === docId);
    if (!orig) return;

    const clonedId = `doc_clone_${Date.now()}`;
    const cloned: ListDoc = {
      ...JSON.parse(JSON.stringify(orig)),
      id: clonedId,
      name: `${orig.name} (Copy)`,
      creationDate: new Date().toISOString(),
      lastModifiedDate: new Date().toISOString(),
      isFavorite: false
    };

    setDocs(prev => prev.some(d => d.id === clonedId) ? prev : [cloned, ...prev]);
    setActiveDocId(clonedId);
    setOpenTabIds(prev => prev.includes(clonedId) ? prev : [...prev, clonedId]);
    setStatusBarMsg(`Duplicated "${orig.name}"`);
  };

  const addDocDirectly = (newDoc: ListDoc) => {
    setDocs(prev => prev.some(d => d.id === newDoc.id) ? prev : [newDoc, ...prev]);
    setActiveDocId(newDoc.id);
    setOpenTabIds(prev => prev.includes(newDoc.id) ? prev : [...prev, newDoc.id]);
    pushToUndo(newDoc.id, []);
  };

  const renameDoc = (docId: string, newName: string) => {
    setDocs(prev => prev.map(d => d.id === docId ? {
      ...d,
      name: newName || 'Untitled Document List',
      lastModifiedDate: new Date().toISOString()
    } : d));
    setStatusBarMsg('Saved new document title');
  };

  const toggleArchiveDoc = (docId: string) => {
    setDocs(prev => prev.map(d => d.id === docId ? {
      ...d,
      isArchived: !d.isArchived,
      lastModifiedDate: new Date().toISOString()
    } : d));
    
    // If archiving current tab, close it or switch active tab
    const item = docs.find(d => d.id === docId);
    if (item && !item.isArchived) {
      setStatusBarMsg(`Archived "${item.name}"`);
    } else if (item) {
      setStatusBarMsg(`Restored "${item.name}" from Archive`);
    }
  };

  const toggleFavoriteDoc = (docId: string) => {
    setDocs(prev => prev.map(d => d.id === docId ? {
      ...d,
      isFavorite: !d.isFavorite,
      lastModifiedDate: new Date().toISOString()
    } : d));
  };

  const sendToTrash = (docId: string) => {
    const file = docs.find(d => d.id === docId);
    setDocs(prev => prev.map(d => d.id === docId ? {
      ...d,
      isTrash: true,
      lastModifiedDate: new Date().toISOString()
    } : d));
    
    // Close tab
    closeTab(docId);
    setStatusBarMsg(`Sent "${file?.name || 'document'}" to Recycle Bin`);
  };

  const restoreFromTrash = (docId: string) => {
    setDocs(prev => prev.map(d => d.id === docId ? {
      ...d,
      isTrash: false,
      lastModifiedDate: new Date().toISOString()
    } : d));
    setStatusBarMsg('Restored item from Recycle Bin');
  };

  const permanentlyDeleteDoc = (docId: string) => {
    setDocs(prev => prev.filter(d => d.id !== docId));
    // Remove versions
    setVersions(prev => prev.filter(v => v.docId !== docId));
    setStatusBarMsg('Permanently deleted list document');
  };

  const closeTab = (tabId: string) => {
    const updated = openTabIds.filter(id => id !== tabId);
    setOpenTabIds(updated);

    if (activeDocId === tabId) {
      if (updated.length > 0) {
        setActiveDocId(updated[updated.length - 1]);
      } else {
        // Find first remaining active file
        const remaining = docs.filter(d => !d.isTrash && !d.isArchived);
        if (remaining.length > 0) {
          setActiveDocId(remaining[0].id);
          setOpenTabIds([remaining[0].id]);
        } else {
          setActiveDocId('');
        }
      }
    }
  };

  const openDocInTab = (docId: string) => {
    setOpenTabIds(prev => prev.includes(docId) ? prev : [...prev, docId]);
    setActiveDocId(docId);
  };

  // Workspace list item modifications with proper Undo support
  const updateWorkspaceItems = (updatedItems: WorkspaceItem[]) => {
    if (!activeDocId || !activeDoc) return;
    pushToUndo(activeDocId, activeDoc.items);
    
    setDocs(prev => prev.map(d => d.id === activeDocId ? {
      ...d,
      items: updatedItems,
      lastModifiedDate: new Date().toISOString()
    } : d));

    if (settings.syncFrequency === 'realtime') {
      simulateNetworkActivity();
    }
  };

  const updateDocMetadata = (meta: Partial<Omit<ListDoc, 'id' | 'items'>>) => {
    if (!activeDocId) return;
    setDocs(prev => prev.map(d => d.id === activeDocId ? {
      ...d,
      ...meta,
      lastModifiedDate: new Date().toISOString()
    } : d));
  };

  // Sync Simulation
  const simulateNetworkActivity = () => {
    if (!isOnline || !settings.cloudSyncEnabled) {
      setSyncQueueSize(prev => prev + 1);
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    setStatusBarMsg('Uploading modifications to secure cloud ledger...');
    setTimeout(() => {
      setSyncStatus('synced');
      setSyncQueueSize(0);
      setStatusBarMsg('All cloud files successfully synchronized');
    }, 1200);
  };

  const syncNow = () => {
    if (!isOnline) {
      setStatusBarMsg('Offline sync failed — check network bindings');
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    setStatusBarMsg('Running full cloud catalog alignment (Syncing)...');
    setTimeout(() => {
      setSyncStatus('synced');
      setSyncQueueSize(0);
      setStatusBarMsg('Cloud synchronization finished. Ledger clean.');
    }, 1800);
  };

  // Manual save trigger & creates backup/version
  const triggerSave = (type: 'Manual' | 'Auto-save' = 'Manual') => {
    if (!activeDoc) return;
    
    // Save version history snapshot
    const versionId = `v_${Date.now()}`;
    const newVersion: VersionHistory = {
      id: versionId,
      docId: activeDoc.id,
      docName: activeDoc.name,
      timestamp: new Date().toISOString(),
      items: JSON.parse(JSON.stringify(activeDoc.items)),
      description: `${type} checkpoint saved`
    };

    setVersions(prev => [newVersion, ...prev].slice(0, 50)); // cap at 50

    // Auto-backup action
    if (settings.autoBackupEnabled && (settings.backupFrequency === 'every-save' || type === 'Manual')) {
      triggerBackup(`${activeDoc.name} [${type}]`);
    }

    setStatusBarMsg(`${type} complete. Saved backup state.`);
    simulateNetworkActivity();
  };

  const triggerBackup = (backupName: string) => {
    const backupDataStr = JSON.stringify({
      docs,
      categories,
      folders,
      settings
    });

    const newBackup: BackupItem = {
      id: `bk_${Date.now()}`,
      timestamp: new Date().toISOString(),
      name: backupName,
      docCount: docs.length,
      data: backupDataStr
    };

    setBackups(prev => [newBackup, ...prev].slice(0, 20)); // Keep latest 20
    setStatusBarMsg(`System backup "${backupName}" secured`);
  };

  const restoreBackup = (backupId: string) => {
    const target = backups.find(b => b.id === backupId);
    if (!target) return;

    try {
      const parsed = JSON.parse(target.data);
      if (parsed.docs) setDocs(parsed.docs);
      if (parsed.categories) setCategories(parsed.categories);
      if (parsed.folders) setFolders(parsed.folders);
      if (parsed.settings) setSettings(parsed.settings);
      
      setStatusBarMsg(`Successfully restored system image: ${target.name}`);
    } catch (e) {
      setStatusBarMsg('Backup restoration error: Data payload corrupted');
    }
  };

  // Export List Core
  const generateExportData = (docId: string, format: string): { filename: string; content: string; mimeType: string } => {
    const doc = docs.find(d => d.id === docId);
    if (!doc) return { filename: '', content: '', mimeType: '' };

    const cleanTitle = doc.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();

    if (format === 'lyst') {
      return {
        filename: `${cleanTitle}.lyst`,
        content: JSON.stringify(doc, null, 2),
        mimeType: 'application/json'
      };
    }

    if (format === 'markdown' || format === 'md') {
      let md = `# ${doc.name}\n\n`;
      if (doc.notes) md += `*Notes: ${doc.notes}*\n\n`;
      doc.items.forEach(item => {
        const space = '  '.repeat(item.indent);
        let prefix = '- ';
        if (item.listType === 'numbered') prefix = '1. ';
        else if (item.listType === 'roman') prefix = 'I. ';
        else if (item.listType === 'alpha') prefix = 'a. ';
        else if (item.listType === 'checklist') prefix = item.checked ? '[x] ' : '[ ] ';

        let itemText = item.text;
        if (item.style.bold) itemText = `**${itemText}**`;
        if (item.style.italic) itemText = `*${itemText}*`;
        if (item.style.strikethrough) itemText = `~~${itemText}~~`;

        md += `${space}${prefix}${itemText}\n`;
      });
      return {
        filename: `${cleanTitle}.md`,
        content: md,
        mimeType: 'text/markdown'
      };
    }

    if (format === 'txt') {
      let txt = `${doc.name}\n`;
      txt += '='.repeat(doc.name.length) + '\n\n';
      if (doc.notes) txt += `Notes: ${doc.notes}\n\n`;
      doc.items.forEach(item => {
        const space = '    '.repeat(item.indent);
        let prefix = '• ';
        if (item.listType === 'numbered') prefix = `${item.indent + 1}. `;
        else if (item.listType === 'checklist') prefix = item.checked ? '✔ ' : '☐ ';
        txt += `${space}${prefix}${item.text}\n`;
      });
      return {
        filename: `${cleanTitle}.txt`,
        content: txt,
        mimeType: 'text/plain'
      };
    }

    if (format === 'html') {
      let html = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; line-height: 1.6; max-width: 800px; margin: 40px auto; padding: 0 20px; }
    h1 { border-bottom: 2px solid #eaeaea; padding-bottom: 10px; }
    .notes { font-style: italic; color: #666; margin-bottom: 20px; }
    li { margin-top: 5px; }
    .checked { text-decoration: line-through; color: #999; }
  </style>
</head>
<body>
  <h1>${doc.name}</h1>
  ${doc.notes ? `<p class="notes">${doc.notes}</p>` : ''}
  <ul>
`;
      doc.items.forEach(item => {
        let styleStr = `margin-left: ${item.indent * 20}px;`;
        if (item.style.bold) styleStr += 'font-weight: bold;';
        if (item.style.italic) styleStr += 'font-style: italic;';
        if (item.style.underline) styleStr += 'text-decoration: underline;';
        if (item.style.color) styleStr += `color: ${item.style.color};`;
        if (item.style.highlight) styleStr += `background-color: ${item.style.highlight};`;

        let decorClass = item.checked ? 'class="checked"' : '';
        let prefixIcon = '';
        if (item.listType === 'checklist') {
          prefixIcon = item.checked ? '☑ ' : '☐ ';
        }

        html += `    <li style="${styleStr}" ${decorClass}>${prefixIcon}${item.text}</li>\n`;
      });

      html += `  </ul>
</body>
</html>`;
      return {
        filename: `${cleanTitle}.html`,
        content: html,
        mimeType: 'text/html'
      };
    }

    if (format === 'docx' || format === 'doc') {
      let docxHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <title>${doc.name}</title>
  <style>
    body { font-family: 'Arial', sans-serif; line-height: 1.6; padding: 40px; color: #111111; }
    h1 { font-size: 26px; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; color: #1e3a8a; }
    .meta { font-size: 11px; color: #666666; margin-bottom: 15px; }
    .notes { font-style: italic; background-color: #f3f4f6; border-left: 4px solid #3b82f6; padding: 12px; margin-bottom: 25px; border-radius: 4px; }
    .item-row { margin-bottom: 8px; font-size: 14px; }
    .checked { text-decoration: line-through; color: #9ca3af; }
  </style>
</head>
<body>
  <h1>${doc.name}</h1>
  <div class="meta">Priority: ${doc.priority} | Scheduled: ${doc.dueDate || 'None'}</div>
  ${doc.notes ? `<div class="notes">Notes: ${doc.notes}</div>` : ''}
  <div style="margin-top: 20px;">
`;
      doc.items.forEach((item, index) => {
        const space = item.indent * 24;
        let prefix = '• ';
        if (item.listType === 'checklist') {
          prefix = item.checked ? '☑ ' : '☐ ';
        } else if (item.listType === 'numbered') {
          prefix = `${index + 1}. `;
        }

        let styleStr = `margin-left: ${space}px;`;
        if (item.style.bold) styleStr += 'font-weight: bold;';
        if (item.style.italic) styleStr += 'font-style: italic;';
        if (item.style.underline) styleStr += 'text-decoration: underline;';
        if (item.style.color) styleStr += `color: ${item.style.color};`;
        if (item.style.highlight) styleStr += `background-color: ${item.style.highlight};`;

        const decorClass = item.checked && item.listType === 'checklist' ? 'checked' : '';
        docxHtml += `    <div class="item-row ${decorClass}" style="${styleStr}">
      <span>${prefix}</span>
      <span>${item.text}</span>
      ${item.dueDate ? ` <span style="font-size:10px;color:#ef4444;">(due ${item.dueDate})</span>` : ''}
    </div>\n`;
      });

      docxHtml += `  </div>\n</body>\n</html>`;
      return {
        filename: `${cleanTitle}.docx`,
        content: docxHtml,
        mimeType: 'application/msword;charset=utf-8'
      };
    }

    if (format === 'pptx' || format === 'ppt') {
      let pptLayout = `=========================================
POWERPOINT OUTLINE - ${doc.name.toUpperCase()}
=========================================
Created: ${doc.creationDate}
Total Items: ${doc.items.length}

SLIDE 1: Title & Overview
-----------------------------------------
Title: ${doc.name}
Description: ${doc.notes || 'No description listed'}
Priority: ${doc.priority}

`;
      let currentSlide = 2;
      let itemsPerSlide = 6;
      for (let i = 0; i < doc.items.length; i += itemsPerSlide) {
        pptLayout += `SLIDE ${currentSlide}: Content Outline (Part ${currentSlide - 1})
-----------------------------------------
`;
        const slice = doc.items.slice(i, i + itemsPerSlide);
        slice.forEach((item, idx) => {
          const depth = '  '.repeat(item.indent || 0);
          let prefix = '• ';
          if (item.listType === 'checklist') prefix = item.checked ? '[🗸] ' : '[ ] ';
          else if (item.listType === 'numbered') prefix = `${i + idx + 1}. `;
          pptLayout += `${depth}${prefix}${item.text}\n`;
        });
        pptLayout += `\n`;
        currentSlide++;
      }

      return {
        filename: `${cleanTitle}.pptx`,
        content: pptLayout,
        mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      };
    }

    // Default fallbacks for other mock formats in single file
    return {
      filename: `${cleanTitle}.${format}`,
      content: `[EXPORT FOR PORTABILITY]\nType: ${format}\nDocument: ${doc.name}\nCreated: ${doc.creationDate}\nItems: ${doc.items.length}`,
      mimeType: 'text/plain'
    };
  };

  const importLystFile = (contentStr: string) => {
    try {
      const parsed = JSON.parse(contentStr);
      if (parsed && parsed.name && Array.isArray(parsed.items)) {
        const importedId = `doc_imp_${Date.now()}`;
        const newDoc: ListDoc = {
          ...parsed,
          id: importedId,
          creationDate: new Date().toISOString(),
          lastModifiedDate: new Date().toISOString()
        };
        setDocs(prev => prev.some(d => d.id === importedId) ? prev : [newDoc, ...prev]);
        setActiveDocId(importedId);
        setOpenTabIds(prev => prev.includes(importedId) ? prev : [...prev, importedId]);
        setStatusBarMsg(`Successfully imported "${newDoc.name}"`);
        return true;
      }
    } catch (e) {
      // Fallback: smart parse list line text files (.txt / .md)
      const rawLines = contentStr.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
      if (rawLines.length > 0) {
        const generatedItems = rawLines.map((line, idx) => {
          let checked = false;
          let text = line;
          let listType: 'checklist' | 'bullet' | 'numbered' = 'checklist';

          // Match Markdown tasks: - [ ] text, - [x] text, * [ ] text, * [x] text
          const taskMatch = line.match(/^[-*]\s+\[([ xX])\]\s*(.*)$/);
          if (taskMatch) {
            checked = taskMatch[1].toLowerCase() === 'x';
            text = taskMatch[2];
          } else {
            // Match plain brackets tasks: [ ] text, [x] text, [X] text
            const simpleBracketMatch = line.match(/^\[([ xX])\]\s*(.*)$/);
            if (simpleBracketMatch) {
              checked = simpleBracketMatch[1].toLowerCase() === 'x';
              text = simpleBracketMatch[2];
            } else {
              // Match bullets: - text, * text
              const bulletMatch = line.match(/^[-*]\s+(.*)$/);
              if (bulletMatch) {
                text = bulletMatch[1];
                listType = 'bullet';
              } else {
                // Match ordered index: 1. text, 2) text
                const orderedMatch = line.match(/^(\d+)[.)]\s+(.*)$/);
                if (orderedMatch) {
                  text = orderedMatch[2];
                  listType = 'numbered';
                }
              }
            }
          }

          return {
            id: `item_raw_${Date.now()}_${idx}`,
            text: text.trim(),
            indent: 0,
            listType,
            checked,
            collapsed: false,
            style: {}
          };
        });

        const importedId = `doc_txt_${Date.now()}`;
        const newDoc: ListDoc = {
          id: importedId,
          name: 'Imported List Sheet',
          items: generatedItems,
          builderItems: [],
          tags: ['imported', 'converted'],
          isFavorite: false,
          isArchived: false,
          isTrash: false,
          notes: 'Auto-converted from custom line file payload contents.',
          priority: 'medium',
          creationDate: new Date().toISOString(),
          lastModifiedDate: new Date().toISOString(),
          categoryId: '',
          folderId: '',
          isLocked: false,
          attachments: []
        };

        setDocs(prev => prev.some(d => d.id === importedId) ? prev : [newDoc, ...prev]);
        setActiveDocId(importedId);
        setOpenTabIds(prev => prev.includes(importedId) ? prev : [...prev, importedId]);
        setStatusBarMsg(`Extracted ${generatedItems.length} lines into active checklist!`);
        return true;
      }
      setStatusBarMsg('Failed to parse file list contents');
    }
    return false;
  };

  // Keyboard Shortcuts Bind Manager logic
  const updateShortcuts = (actionId: string, customKeys: string[]) => {
    setShortcuts(prev => prev.map(s => s.id === actionId ? {
      ...s,
      keys: customKeys
    } : s));
  };

  const detectShortcutConflict = (keyString: string, currentActionId: string): ShortcutConflict | null => {
    const normalizedTarget = keyString.replace(/\s+/g, '').toLowerCase();
    const conflicts = shortcuts.filter(s => {
      if (s.id === currentActionId) return false;
      return s.keys.some(k => k.replace(/\s+/g, '').toLowerCase() === normalizedTarget);
    });

    if (conflicts.length > 0) {
      return {
        keybind: keyString,
        actions: conflicts
      };
    }
    return null;
  };

  const resetAllShortcuts = () => {
    setShortcuts(DEFAULT_SHORTCUTS);
    setStatusBarMsg('Reset all keybindings to factory mapping');
  };

  // Category & Folders mutations
  const createCategory = (name: string, color: string) => {
    const newCat = { id: `cat_${Date.now()}`, name, color };
    setCategories(prev => [...prev, newCat]);
    setStatusBarMsg(`Created workspace tab category: ${name}`);
  };

  const deleteCategory = (catId: string) => {
    setCategories(prev => prev.filter(c => c.id !== catId));
    setDocs(prev => prev.map(d => d.categoryId === catId ? { ...d, categoryId: '' } : d));
  };

  const createFolder = (name: string, icon = 'Folder') => {
    const newFld = { id: `fld_${Date.now()}`, name, icon };
    setFolders(prev => [...prev, newFld]);
    setStatusBarMsg(`Created workspace container: ${name}`);
  };

  const deleteFolder = (fldId: string) => {
    setFolders(prev => prev.filter(f => f.id !== fldId));
    setDocs(prev => prev.map(d => d.folderId === fldId ? { ...d, folderId: '' } : d));
  };

  // MULTI-USER LOGIN AND REAL-TIME COLLABORATION FRAMEWORK
  const [currentUser, setCurrentUser] = useState<string>(() => {
    return localStorage.getItem('collab_current_user') || 'Sara';
  });

  const [currentUserAvatar, setCurrentUserAvatar] = useState<string>(() => {
    return localStorage.getItem('collab_current_avatar') || 'bg-indigo-600';
  });

  const [usersList, setUsersList] = useState<{username: string; password?: string; avatarColor: string; email?: string}[]>(() => {
    const saved = localStorage.getItem('collab_users_list');
    return saved ? JSON.parse(saved) : [
      { username: 'Sara', password: 'password123', avatarColor: 'bg-indigo-600', email: 'sara@example.com' },
      { username: 'John', password: 'password123', avatarColor: 'bg-emerald-600', email: 'john@example.com' },
      { username: 'Alex', password: 'password123', avatarColor: 'bg-amber-600', email: 'alex@example.com' }
    ];
  });

  const [collabError, setCollabError] = useState<string>('');

  const [userMessages, setUserMessages] = useState<{
    id: string;
    sender: string;
    recipient: string;
    text: string;
    time: string;
    attachedDoc?: any;
  }[]>(() => {
    const saved = localStorage.getItem('collab_user_messages');
    return saved ? JSON.parse(saved) : [];
  });

  const [roomSessionId, setRoomSessionId] = useState<string>(() => {
    return localStorage.getItem('collab_room_id') || '';
  });

  const [roomChats, setRoomChats] = useState<{id: string; sender: string; avatarColor: string; text: string; time: string; attachment?: any}[]>(() => {
    const saved = localStorage.getItem(`collab_room_chats_${roomSessionId || 'none'}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [roomCollaborators, setRoomCollaborators] = useState<{name: string; status: 'active' | 'away'; avatarColor: string; isBot?: boolean}[]>([]);

  // Local storage synchronization of collaboration keys
  useEffect(() => {
    localStorage.setItem('collab_current_user', currentUser);
    localStorage.setItem('collab_current_avatar', currentUserAvatar);
    localStorage.setItem('collab_users_list', JSON.stringify(usersList));
    localStorage.setItem('collab_room_id', roomSessionId);
    localStorage.setItem('collab_user_messages', JSON.stringify(userMessages));
  }, [currentUser, currentUserAvatar, usersList, roomSessionId, userMessages]);

  useEffect(() => {
    if (roomSessionId) {
      localStorage.setItem(`collab_room_chats_${roomSessionId}`, JSON.stringify(roomChats));
    }
  }, [roomChats, roomSessionId]);

  // Real-time synchronization worker
  useEffect(() => {
    if (!roomSessionId) {
      setRoomCollaborators([]);
      return;
    }

    // Dynamic collaborators based on registered users + traditional teammates
    const otherRegistered = usersList.filter(u => u.username.toLowerCase() !== currentUser.toLowerCase());
    const collaborators = [
      { name: currentUser, status: 'active' as const, avatarColor: currentUserAvatar },
      ...otherRegistered.map(u => ({
        name: u.username,
        status: 'active' as const,
        avatarColor: u.avatarColor,
        isBot: false
      }))
    ];

    if (!collaborators.some(c => c.name.toLowerCase().startsWith('alex'))) {
      collaborators.push({ name: 'Alex (Teammate)', status: 'active', avatarColor: 'bg-amber-600', isBot: true });
    }
    if (!collaborators.some(c => c.name.toLowerCase().startsWith('john'))) {
      collaborators.push({ name: 'John (Teammate)', status: 'active', avatarColor: 'bg-emerald-600', isBot: true });
    }

    setRoomCollaborators(collaborators);

    const channel = new BroadcastChannel(`collab_room_${roomSessionId}`);
    channel.onmessage = (event) => {
      const { type, data } = event.data;
      if (type === 'MARK_CHECKED') {
        const { itemId, checked, sender } = data;
        setDocs(prev => prev.map(d => {
          return {
            ...d,
            items: d.items.map(item => item.id === itemId ? { ...item, checked } : item)
          };
        }));
        setStatusBarMsg(`${sender} updated unchecked/checked items in real-time!`);
      } else if (type === 'ADD_CHAT') {
        setRoomChats(prev => {
          if (prev.some(c => c.id === data.id)) return prev;
          return [...prev, data];
        });
      }
    };

    return () => {
      channel.close();
    };
  }, [roomSessionId, currentUser, currentUserAvatar, usersList]);

  const loginAsUser = (username: string, password?: string) => {
    setCollabError('');
    const matched = usersList.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
    if (matched) {
      if (matched.password && matched.password !== password) {
        setCollabError('Access denied: Incorrect password for this profile account!');
        setStatusBarMsg(`Login failed: Incorrect password for "${matched.username}"`);
        return false;
      }
      setCurrentUser(matched.username);
      setCurrentUserAvatar(matched.avatarColor);
      setStatusBarMsg(`Security identity loaded: "${matched.username}"`);
      setCollabError('');
      return true;
    }
    setCollabError(`Account username "${username}" not registered list.`);
    setStatusBarMsg(`Incorrect user credential lookup for "${username}"`);
    return false;
  };

  const deleteUserAccount = (username: string) => {
    const targetLower = username.toLowerCase();
    
    setUsersList(prev => {
      const updated = prev.filter(u => u.username.toLowerCase() !== targetLower);
      
      // Update currentUser inside if it matches, using the up-to-date 'updated' list
      if (currentUser.toLowerCase() === targetLower) {
        if (updated.length > 0) {
          setCurrentUser(updated[0].username);
          setCurrentUserAvatar(updated[0].avatarColor);
        } else {
          setCurrentUser('');
          setCurrentUserAvatar('bg-neutral-600');
        }
      }
      return updated;
    });
    
    setStatusBarMsg(`Account "${username}" removed successfully.`);
  };

  const updateUserEmail = (email: string) => {
    setUsersList(prev => prev.map(u => 
      u.username.toLowerCase() === currentUser.toLowerCase() 
        ? { ...u, email: email.trim() } 
        : u
    ));
    setStatusBarMsg(`Checklist profile email updated to ${email.trim() || 'blank'}`);
  };

  const createUserAccount = (username: string, password = 'password123', email?: string, switchUser = true) => {
    setCollabError('');
    if (!username.trim()) {
      setCollabError('Username cannot be blank.');
      return false;
    }
    if (!password.trim()) {
      setCollabError('Password cannot be blank.');
      return false;
    }
    if (usersList.some(u => u.username.toLowerCase() === username.trim().toLowerCase())) {
      const errorMsg = `The username "${username.trim()}" is already registered. Please choose another!`;
      setCollabError(errorMsg);
      setStatusBarMsg('Registration failed: Username taken.');
      return false;
    }
    const colors = ['bg-blue-600', 'bg-purple-600', 'bg-pink-600', 'bg-lime-600', 'bg-violet-600', 'bg-amber-600', 'bg-rose-600', 'bg-indigo-600', 'bg-emerald-600'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const newUser = { 
      username: username.trim(), 
      password: password.trim(), 
      avatarColor: randomColor, 
      email: email?.trim() || '' 
    };
    setUsersList(prev => [...prev, newUser]);
    if (switchUser) {
      setCurrentUser(username.trim());
      setCurrentUserAvatar(randomColor);
    }
    setStatusBarMsg(`Successfully registered user profile "${username.trim()}"`);
    return true;
  };

  const sendUserMessage = (recipient: string, text: string, attachedDocId?: string) => {
    let attachedDocData = undefined;
    if (attachedDocId) {
      const doc = docs.find(d => d.id === attachedDocId);
      if (doc) {
        attachedDocData = {
          name: doc.name,
          notes: doc.notes,
          priority: doc.priority,
          items: JSON.parse(JSON.stringify(doc.items)),
          builderItems: [...doc.builderItems]
        };
      }
    }

    const newMsg = {
      id: `msg_${Date.now()}_${Math.random()}`,
      sender: currentUser,
      recipient,
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachedDoc: attachedDocData
    };

    setUserMessages(prev => [...prev, newMsg]);
    setStatusBarMsg(`Direct message sent to ${recipient}`);

    // Automated companion reply simulator for realistic feel
    if (recipient === 'Alex' || recipient === 'John') {
      setTimeout(() => {
        const botAnswers = [
          "Wow, thanks for sharing this list! I'll take a look and get right on it.",
          "Awesome checklist! I've imported it into my workspace to run some diagnostics.",
          "Got it! Let's collaborate and coordinate on these checklist items.",
          "Thanks for the update! This formatting looks incredibly clean.",
          "I received the list sheet you shared. Let's work through this tomorrow!"
        ];
        const replyText = botAnswers[Math.floor(Math.random() * botAnswers.length)];
        const replyMsg = {
          id: `msg_reply_${Date.now()}`,
          sender: recipient,
          recipient: currentUser,
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          attachedDoc: undefined
        };
        setUserMessages(prev => [...prev, replyMsg]);
        setStatusBarMsg(`New message received from ${recipient}!`);
      }, 1500);
    }
  };

  const joinRoom = (roomId: string) => {
    const cleanRoom = roomId.trim().toUpperCase();
    setRoomSessionId(cleanRoom);
    setRoomChats([]);
    if (cleanRoom) {
      setStatusBarMsg(`Joined collaborative group session: ${cleanRoom}`);
    } else {
      setStatusBarMsg('Exited collaborative room');
    }
  };

  const createRoom = () => {
    const randomId = `ROOM-${Math.floor(1000 + Math.random() * 9000)}`;
    joinRoom(randomId);
    setStatusBarMsg(`Created and joined new collaborate room session: ${randomId}`);
    return randomId;
  };

  const sendRoomChat = (text: string, attachment?: { name: string; items: any[]; notes?: string }) => {
    if (!roomSessionId) return;
    const cleanMsg = {
      id: `chat_${Date.now()}_${Math.random()}`,
      sender: currentUser,
      avatarColor: currentUserAvatar,
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: attachment || undefined
    };
    setRoomChats(prev => [...prev, cleanMsg]);

    try {
      const channel = new BroadcastChannel(`collab_room_${roomSessionId}`);
      channel.postMessage({
        type: 'ADD_CHAT',
        data: cleanMsg
      });
      channel.close();
    } catch (e) {
      console.log(e);
    }

    // Interactive Bot reply simulator if "Alex (Teammate)" is active
    if (!attachment && (text.toLowerCase().includes('help') || text.toLowerCase().includes('anyone') || text.toLowerCase().includes('shopping') || text.toLowerCase().includes('hi') || Math.random() < 0.4)) {
      setTimeout(() => {
        const botReplies = [
          "Perfect! I'm on it. Checking off some items right now.",
          "I will pick up the items in the shopping/electronics category.",
          "Let me verify if this is in stock.",
          "Awesome. I'm actively viewing the document with you in real-time!",
          "Ticked that for you! It's matching perfectly.",
          "Should we change this item priority to high hierarchy?"
        ];
        const randomReply = botReplies[Math.floor(Math.random() * botReplies.length)];
        const botMsg = {
          id: `chat_bot_${Date.now()}`,
          sender: 'Alex (Teammate)',
          avatarColor: 'bg-amber-600',
          text: randomReply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          attachment: undefined
        };
        setRoomChats(prev => [...prev, botMsg]);

        try {
          const ch = new BroadcastChannel(`collab_room_${roomSessionId}`);
          ch.postMessage({ type: 'ADD_CHAT', data: botMsg });
          ch.close();
        } catch(err){}
      }, 1500);
    }
  };

  const resetApplicationData = () => {
    // Purge localStorage
    localStorage.clear();

    // Reset simple values
    setDocs([]);
    setCategories(INITIAL_CATEGORIES);
    setFolders(INITIAL_FOLDERS);
    setSettings(DEFAULT_SETTINGS);
    setShortcuts(DEFAULT_SHORTCUTS);
    setBackups([]);
    setVersions([]);
    
    setActiveDocId('');
    setOpenTabIds([]);
    setCurrentUser('Sara');
    setCurrentUserAvatar('bg-indigo-600');
    setUsersList([
      { username: 'Sara', avatarColor: 'bg-indigo-600', email: 'sara@example.com' },
      { username: 'John', avatarColor: 'bg-emerald-600', email: 'john@example.com' },
      { username: 'Alex', avatarColor: 'bg-amber-600', email: 'alex@example.com' }
    ]);
    setCollabError('');
    setUserMessages([]);
    setRoomSessionId('');
    setRoomChats([]);
    setRoomCollaborators([]);

    setStatusBarMsg('All application lists, personal accounts, and local documents have been completely erased! Default user is now Sara.');
  };

  return {
    docs,
    categories,
    folders,
    settings,
    shortcuts,
    backups,
    versions,
    activeDocId,
    setActiveDocId,
    openTabIds,
    setOpenTabIds,
    activeDoc,
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    selectedCategory,
    setSelectedCategory,
    selectedFolder,
    setSelectedFolder,
    filterMode,
    setFilterMode,
    selectedWorkspaceItemIds,
    setSelectedWorkspaceItemIds,
    builderSelection,
    setBuilderSelection,
    formatPainter,
    setFormatPainter,
    isOnline,
    setIsOnline,
    syncStatus,
    setSyncStatus,
    syncQueueSize,
    statusBarMsg,
    setStatusBarMsg,
    
    // Actions
    pushToUndo,
    handleUndo,
    handleRedo,
    createNewDoc,
    loadTemplate,
    duplicateDoc,
    renameDoc,
    toggleArchiveDoc,
    toggleFavoriteDoc,
    sendToTrash,
    restoreFromTrash,
    permanentlyDeleteDoc,
    closeTab,
    openDocInTab,
    updateWorkspaceItems,
    updateDocMetadata,
    syncNow,
    triggerSave,
    triggerBackup,
    restoreBackup,
    generateExportData,
    importLystFile,
    addDocDirectly,
    updateShortcuts,
    detectShortcutConflict,
    resetAllShortcuts,
    setSettings,
    createCategory,
    deleteCategory,
    createFolder,
    deleteFolder,
    currentUser,
    currentUserAvatar,
    usersList,
    collabError,
    userMessages,
    roomSessionId,
    roomChats,
    roomCollaborators,
    loginAsUser,
    deleteUserAccount,
    updateUserEmail,
    createUserAccount,
    sendUserMessage,
    joinRoom,
    createRoom,
    sendRoomChat,
    resetApplicationData,
  };
}
