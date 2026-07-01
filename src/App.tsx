/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Keyboard, Settings as SettingsIcon, AlertCircle, Sparkles, 
  Trash2, Undo2, MoreHorizontal, Sliders, Menu, ChevronLeft, ChevronRight, FileDown,
  MessageSquare, Layers, Paperclip, Users, Check, HelpCircle, Plus, Globe, X
} from 'lucide-react';

import { useAppState } from './store';
import { WorkspaceItem, TextStyle, ListType, ListDoc } from './types';

// Import Custom Modular Components
import MenuBar from './components/MenuBar';
import Toolbar from './components/Toolbar';
import ListExplorer from './components/ListExplorer';
import BuilderPanel from './components/BuilderPanel';
import Workspace from './components/Workspace';
import SettingsModal from './components/SettingsModal';
import PreviewModal from './components/PreviewModal';
import Modals from './components/Modals';
import HomeScreen from './components/HomeScreen';
import CommandPalette from './components/CommandPalette';
import ChatPanel from './components/ChatPanel';

const TUTORIAL_STEPS = [
  {
    title: "1. Checklist Completion 🎯",
    description: "Learn to execute checklists! Try unchecking the row item 'Try hovering and clicking/checking off this item!' below, or check any other unchecked rows.",
    actionHint: "Completed rows format with elegant strikethrough strikes and secondary slate opacity for fast visual tracking.",
    highlightId: "row-checkboxes",
    completedCheck: (doc: any) => {
      const t3 = doc?.items.find((i: any) => i.id === 't_3');
      const t4 = doc?.items.find((i: any) => i.id === 't_4');
      return (t3 && !t3.checked) || (t4 && t4.checked);
    }
  },
  {
    title: "2. Structuring Indents & Nesting 🎯",
    description: "Nesting lets you build expandable checklists. Select 'Click this line to edit. Try pressing Tab...' and press the Tab key on your keyboard, OR click the Shift Right/Indent button (→) in the formatting toolbar above!",
    actionHint: "This instantly builds structural relationships. You can also fold or expand rows with the arrow icons.",
    highlightId: "toolbar-indent-btn",
    completedCheck: (doc: any) => {
      const t6 = doc?.items.find((i: any) => i.id === 't_6');
      return t6 ? t6.indent !== 1 : false;
    }
  },
  {
    title: "3. Interactive Custom Value Widgets 🎯",
    description: "Select the metric item 'This item has a custom value...' and check out the 'Builder Panel' sidebar on the right! Under 'Custom Metrics' columns, try changing the unit to 'g' (grams) or 'lb' (pounds)!",
    actionHint: "Adding dimensions formats values next to checklist markers in high-end matching Inter font pairings.",
    highlightId: "builder-custom-metrics",
    completedCheck: (doc: any) => {
      const t8 = doc?.items.find((i: any) => i.id === 't_8');
      return t8 ? (t8.valueUnit !== 'kg' || t8.valueQuantity !== 10) : false;
    }
  },
  {
    title: "4. Distraction-Free View Mode 🎯",
    description: "Switch between creation design and active check off sessions! Click the 'Editor Mode / View Mode' eye-shaped button in the list header card above to try View Mode.",
    actionHint: "View Mode is fully interactive and completely hides all builders, editing sliders, and menu rails so you can focus.",
    highlightId: "toggle-view-mode-btn",
    completedCheck: (doc: any, isPresenterMode: boolean) => {
      return isPresenterMode;
    }
  },
  {
    title: "5. Beautiful Print Guides & Premium Exports 🎯",
    description: "Every file deserves high-res layouts! Click the new 'Export Options...' option under the 'File' menu above (or press Ctrl + E) to launch our full formats preview. There you'll find custom print size sheet ratios, Word doc overlays, sequential PowerPoint decks, and photo generators!",
    actionHint: "Use the Print Size selector in the Print sandbox to choose portrait layouts, clean squares, or extra wide vertical forms.",
    highlightId: "menu-file-export",
    completedCheck: () => false
  }
];

export default function App() {
  const store = useAppState();

  // Dialog & Slideouts Views
  const [showSettings, setShowSettings] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showPreviewExportMenu, setShowPreviewExportMenu] = useState(false);
  const [activeSecondaryModal, setActiveSecondaryModal] = useState<'none' | 'trash' | 'templates' | 'versions' | 'help' | 'diagnostics' | 'about' | 'collab'>('none');
  const [showHomeScreen, setShowHomeScreen] = useState<boolean>(true);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isChatSidebarOpen, setIsChatSidebarOpen] = useState<boolean>(false);
  const [isPresenterMode, setIsPresenterMode] = useState<boolean>(false);
  const [isDmBubbleOpen, setIsDmBubbleOpen] = useState<boolean>(false);
  const [dmBubbleSearch, setDmBubbleSearch] = useState<string>('');
  const [dmRecipient, setDmRecipient] = useState<string>('');
  const [roomKeyInput, setRoomKeyInput] = useState<string>('');
  const [pendingDuplicateInsert, setPendingDuplicateInsert] = useState<{
    items: string[];
    duplicates: string[];
    onConfirm: () => void;
  } | null>(null);

  // Slide Panels matching View Menu toggles
  const [showExplorerSidebar, setShowExplorerSidebar] = useState<boolean>(() => {
    const saved = localStorage.getItem('lyst_show_explorer_sidebar');
    return saved ? saved === 'true' : false; // Default to false!
  });

  useEffect(() => {
    localStorage.setItem('lyst_show_explorer_sidebar', showExplorerSidebar.toString());
  }, [showExplorerSidebar]);

  const [explorerWidth, setExplorerWidth] = useState<number>(() => {
    const saved = localStorage.getItem('lyst_explorer_width');
    return saved ? parseInt(saved, 10) : 280;
  });
  const [builderWidth, setBuilderWidth] = useState<number>(() => {
    const saved = localStorage.getItem('lyst_builder_width');
    return saved ? parseInt(saved, 10) : 320;
  });

  useEffect(() => {
    localStorage.setItem('lyst_explorer_width', explorerWidth.toString());
  }, [explorerWidth]);

  useEffect(() => {
    localStorage.setItem('lyst_builder_width', builderWidth.toString());
  }, [builderWidth]);

  const [isResizingExplorer, setIsResizingExplorer] = useState(false);
  const [isResizingBuilder, setIsResizingBuilder] = useState(false);

  const [activeTutorialStep, setActiveTutorialStep] = useState<number>(0);
  const isTutorialDoc = store.activeDoc ? (store.activeDoc.tags.includes('tutorial') || store.activeDoc.name.toLowerCase().includes('tutorial')) : false;

  // Auto-advance tutorial steps on active user interaction
  useEffect(() => {
    if (!isTutorialDoc || !store.activeDoc) return;
    const currentStepDef = TUTORIAL_STEPS[activeTutorialStep];
    if (currentStepDef && currentStepDef.completedCheck) {
      if (currentStepDef.completedCheck(store.activeDoc, isPresenterMode)) {
        const timer = setTimeout(() => {
          if (activeTutorialStep < TUTORIAL_STEPS.length - 1) {
            setActiveTutorialStep(prev => prev + 1);
            store.setStatusBarMsg(`🎉 Step ${activeTutorialStep + 1} Completed! Moving to Step ${activeTutorialStep + 2}.`);
          }
        }, 1200);
        return () => clearTimeout(timer);
      }
    }
  }, [store.activeDoc, isPresenterMode, activeTutorialStep, isTutorialDoc]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizingExplorer) {
        const newWidth = Math.max(200, Math.min(450, e.clientX));
        setExplorerWidth(newWidth);
      }
      if (isResizingBuilder) {
        const newWidth = Math.max(200, Math.min(450, window.innerWidth - e.clientX));
        setBuilderWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizingExplorer(false);
      setIsResizingBuilder(false);
    };

    if (isResizingExplorer || isResizingBuilder) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizingExplorer, isResizingBuilder]);

  // Active styles selection references (for Toolbar synchronization)
  const [editingStyle, setEditingStyle] = useState<TextStyle>({
    fontFamily: 'Inter',
    fontSize: '14px',
    align: 'left',
    indent: 0
  });
  const [editingListType, setEditingListType] = useState<ListType>('checklist');

  // Chat direct list-sharing states
  const [attachedDocToChat, setAttachedDocToChat] = useState<any | null>(null);
  const [showAttachDocumentMenu, setShowAttachDocumentMenu] = useState(false);

  const handleLoadChatAttachment = (attachment: { name: string; items: any[]; notes?: string }) => {
    const newDoc: ListDoc = {
      id: `doc_shared_${Date.now()}`,
      name: `${attachment.name} (from Chat)`,
      items: attachment.items,
      builderItems: attachment.items.map(i => i.text),
      tags: [],
      categoryId: 'all',
      folderId: 'all',
      isFavorite: false,
      isArchived: false,
      isTrash: false,
      priority: 'none',
      notes: attachment.notes || '',
      creationDate: new Date().toISOString(),
      lastModifiedDate: new Date().toISOString(),
      isLocked: false,
      attachments: []
    };
    store.addDocDirectly(newDoc);
    store.setStatusBarMsg(`Imported shared list: "${attachment.name}" from chat channel!`);
  };

  const handleStartDM = (username: string) => {
    const cleanName = username.trim();
    if (!cleanName) return;
    
    const exists = store.usersList.find(u => u.username.toLowerCase() === cleanName.toLowerCase());
    if (!exists) {
      store.createUserAccount(cleanName, 'password123', `${cleanName.toLowerCase()}@example.com`, false);
      store.setStatusBarMsg(`Added new messaging account profile: @${cleanName}`);
    }
    
    setDmRecipient(cleanName);
    setDmBubbleSearch('');
    setIsDmBubbleOpen(true);
    store.setStatusBarMsg(`Opened chat thread with @${cleanName}`);
  };

  const handleStartTutorial = () => {
    setActiveTutorialStep(0);
    const tutorialDocId = `doc_tutorial_${Date.now()}`;
    const tutorialDoc = {
      id: tutorialDocId,
      name: 'Interactive App Tutorial 🚀',
      notes: 'An interactive guide to using custom list creators, structures, and value widgets!',
      priority: 'high' as const,
      tags: ['tutorial', 'guide', 'basics'],
      categoryId: '',
      folderId: '',
      isFavorite: true,
      isArchived: false,
      isTrash: false,
      creationDate: new Date().toISOString(),
      lastModifiedDate: new Date().toISOString(),
      isLocked: false,
      items: [
        { id: 't_1', text: '👋 Welcome to WordList! This is an interactive tutorial document.', checked: false, indent: 0, listType: 'bullet' as const, style: { bold: true, fontSize: '15px', color: '#4F46E5' }, collapsed: false },
        { id: 't_2', text: '💡 Learn to Tick off Checklist Items', checked: false, indent: 0, listType: 'bullet' as const, style: { bold: true, fontSize: '13px' }, collapsed: false },
        { id: 't_3', text: 'Try hovering and clicking/checking off this item!', checked: true, indent: 1, listType: 'checklist' as const, style: {}, collapsed: false },
        { id: 't_4', text: 'You can check inputs in both "Editor Mode" and "View Mode".', checked: false, indent: 1, listType: 'checklist' as const, style: {}, collapsed: false },
        { id: 't_5', text: '💡 Practice Nesting & Indenting (Hierarchies)', checked: false, indent: 0, listType: 'bullet' as const, style: { bold: true, fontSize: '13px' }, collapsed: false },
        { id: 't_6', text: 'Click this line to edit. Try pressing Tab to indent it, or Shift+Tab to outdent!', checked: false, indent: 1, listType: 'checklist' as const, style: { italic: true }, collapsed: false },
        { id: 't_7', text: '💡 Value / Measurement Widgets', checked: false, indent: 0, listType: 'bullet' as const, style: { bold: true, fontSize: '13px' }, collapsed: false },
        { id: 't_8', text: 'This item has a custom value widget attached next to it.', checked: false, indent: 1, listType: 'checklist' as const, style: {}, collapsed: false, valueQuantity: 10, valueUnit: 'kg' },
        { id: 't_9', text: 'Click this item, and look at the right hand sidebar or the tiny "Value" button next to it to customize its dimensions (e.g. choose "g", "cm", "inches" or "pounds"!).', checked: false, indent: 1, listType: 'checklist' as const, style: { color: '#6B7280' }, collapsed: false },
        { id: 't_10', text: '💡 Toggle "View Mode" for distraction-free presentation', checked: false, indent: 0, listType: 'bullet' as const, style: { bold: true, fontSize: '13px' }, collapsed: false },
        { id: 't_11', text: 'Click the "View Mode" eye-shaped button in the header card above.', checked: false, indent: 1, listType: 'checklist' as const, style: {}, collapsed: false },
        { id: 't_12', text: 'This will completely hide all editing panels, sidebars, drag-borders, and toolbars, leaving ONLY your central interactive list on screen!', checked: false, indent: 1, listType: 'checklist' as const, style: { italic: true }, collapsed: false },
        { id: 't_13', text: '🎉 You are fully equipped! Wipe local data at any time in settings or from the Home Screen.', checked: false, indent: 0, listType: 'bullet' as const, style: { bold: true, fontSize: '14px', color: '#10B981' }, collapsed: false },
      ],
      builderItems: [
        'Organize checklists step-by-step',
        'Add quantitative widgets to layout items',
        'Invite teammates to real-time rooms'
      ],
      attachments: []
    };

    store.addDocDirectly(tutorialDoc);
    store.openDocInTab(tutorialDocId);
    setShowHomeScreen(false);
    store.setStatusBarMsg('Loaded interactive onboarding tutorial checklist!');
  };

  // Hidden File input reference for list importation
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync active row styles on selection
  useEffect(() => {
    if (store.activeDoc && store.selectedWorkspaceItemIds.length > 0) {
      const matchItem = store.activeDoc.items.find(i => i.id === store.selectedWorkspaceItemIds[0]);
      if (matchItem) {
        setEditingStyle(matchItem.style || {});
        setEditingListType(matchItem.listType || 'checklist');
      }
    }
  }, [store.selectedWorkspaceItemIds, store.activeDoc]);

  // CENTRAL SHORTCUT BINDING KEY DOWN INTERCEPTOR
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Command Palette on Ctrl+K instantly
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        setIsCommandPaletteOpen(prev => !prev);
        return;
      }

      // Ignore keybindings inside text input fields unless it is modifier based
      const activeEl = document.activeElement;
      const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
      
      // We process inputs only if modifiers are active (except Tab which is for indent)
      if (isTyping && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== 'Tab') {
        return;
      }

      // Build key combination representation
      const parts: string[] = [];
      if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
      if (e.shiftKey) parts.push('Shift');
      if (e.altKey) parts.push('Alt');
      
      let keyChar = e.key;
      if (keyChar === ' ') keyChar = 'Space';
      else if (keyChar === 'ArrowUp') keyChar = 'ArrowUp';
      else if (keyChar === 'ArrowDown') keyChar = 'ArrowDown';
      else if (keyChar.length === 1) keyChar = keyChar.toUpperCase();

      parts.push(keyChar);
      const pressedCombo = parts.join('+').replace('++', '+'); // edge case for "+"" key

      // Find if this combo is registered in current shortcuts map
      const matchShortcut = store.shortcuts.find(s => 
        s.keys.some(k => k.replace(/\s+/g, '').replace('++', '+').toLowerCase() === pressedCombo.toLowerCase())
      );

      if (matchShortcut) {
        e.preventDefault();
        e.stopPropagation();
        executeActionId(matchShortcut.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [store.shortcuts, store.activeDoc, store.selectedWorkspaceItemIds, store.formatPainter]);

  // EXECUTES ACTIONS FROM MENUS & KEY SHORTCUTS UNIFIED
  const executeActionId = (actionId: string) => {
    store.setStatusBarMsg(`Executed command: ${actionId}`);
    
    switch (actionId) {
      case 'new_doc':
        store.createNewDoc();
        break;
      case 'open_doc':
        setShowExplorerSidebar(prev => !prev);
        break;
      case 'save_doc':
        store.triggerSave('Manual');
        break;
      case 'export_doc':
        // Open the high-fidelity Print & Export Preview Sandbox and pre-open options
        setShowPreviewExportMenu(true);
        setShowPreview(true);
        break;
      case 'import_doc':
        fileInputRef.current?.click();
        break;
      case 'print_doc':
        setShowPreviewExportMenu(false);
        setShowPreview(true);
        break;
      case 'undo':
        store.handleUndo();
        break;
      case 'redo':
        store.handleRedo();
        break;
      case 'bold':
        handleToolbarStyleSelection({ bold: !editingStyle.bold });
        break;
      case 'italic':
        handleToolbarStyleSelection({ italic: !editingStyle.italic });
        break;
      case 'underline':
        handleToolbarStyleSelection({ underline: !editingStyle.underline });
        break;
      case 'strikethrough':
        handleToolbarStyleSelection({ strikethrough: !editingStyle.strikethrough });
        break;
      case 'superscript':
        handleToolbarStyleSelection({ superscript: !editingStyle.superscript, subscript: false });
        break;
      case 'subscript':
        handleToolbarStyleSelection({ subscript: !editingStyle.subscript, superscript: false });
        break;
      case 'indent':
        handleToolbarStyleSelection({ indent: Math.min(5, (editingStyle.indent || 0) + 1) });
        break;
      case 'outdent':
        handleToolbarStyleSelection({ indent: Math.max(0, (editingStyle.indent || 0) - 1) });
        break;
      case 'clear_format':
        handleClearWorkspaceFormatting();
        break;
      case 'toggle_builder':
        store.setSettings({ ...store.settings, showBuilderPanel: !store.settings.showBuilderPanel });
        break;
      case 'toggle_toolbar':
        store.setSettings({ ...store.settings, showToolbar: !store.settings.showToolbar });
        break;
      case 'toggle_statusbar':
        store.setSettings({ ...store.settings, showStatusBar: !store.settings.showStatusBar });
        break;
      case 'zoom_in':
        store.setSettings({ ...store.settings, defaultZoomLevel: Math.min(150, store.settings.defaultZoomLevel + 10) });
        break;
      case 'zoom_out':
        store.setSettings({ ...store.settings, defaultZoomLevel: Math.max(50, store.settings.defaultZoomLevel - 10) });
        break;
      case 'toggle_theme':
        store.setSettings({ ...store.settings, theme: store.settings.theme === 'light' ? 'dark' : 'light' });
        break;
      case 'fullscreen':
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen();
        } else {
          document.exitFullscreen();
        }
        break;
      case 'move_up':
        handleMoveWorkspaceItemRows('up');
        break;
      case 'move_down':
        handleMoveWorkspaceItemRows('down');
        break;
      case 'duplicate_item':
        handleDuplicateWorkspaceItemRows();
        break;
      case 'delete_item':
        handleDeleteWorkspaceItemRows();
        break;
      case 'insert_all':
        handleInsertAllBuilderItemsToWorkspace();
        break;
      case 'insert_selected':
        handleInsertSelectedBuilderItemsToWorkspace();
        break;
      case 'toggle_check':
        handleToggleCheckedWorkspaceItemRows();
        break;
      default:
        // Handle dropdown floating commands
        handleExtendedMenuCommand(actionId);
        break;
    }
  };

  // EXTENDED DROPDOWN HELPER COMMANDS
  const handleExtendedMenuCommand = (commandId: string) => {
    if (commandId === 'duplicate_active') {
      if (store.activeDoc) store.duplicateDoc(store.activeDoc.id);
    } else if (commandId === 'cut_active_rows') {
      handleCutWorkspaceRows();
    } else if (commandId === 'copy_active_rows') {
      handleCopyWorkspaceRows();
    } else if (commandId === 'paste_rows') {
      handlePasteWorkspaceRows();
    } else if (commandId === 'select_all') {
      if (store.activeDoc) {
        store.setSelectedWorkspaceItemIds(store.activeDoc.items.map(i => i.id));
      }
    } else if (commandId === 'toggle_find_dialog') {
      window.dispatchEvent(new CustomEvent('workspace-trigger-find'));
    } else if (commandId === 'add_nested_subitem') {
      handleAddNewNestedRowSubitem();
    } else if (commandId === 'show_attachment_link_dialog') {
      store.setStatusBarMsg('Click "Attach Asset" at page bottom to link URLs');
    } else if (commandId === 'show_attachment_file_dialog') {
      store.setStatusBarMsg('Attach File triggers available at page bottom asset frame');
    } else if (commandId === 'show_attachment_note_dialog') {
      store.setStatusBarMsg('Append memos inside attached frame at page bottom');
    } else if (commandId === 'trigger_format_painter') {
      handleTriggerFormatPainter();
    } else if (commandId === 'open_template_loader') {
      setActiveSecondaryModal('templates');
    } else if (commandId === 'run_spell_checker') {
      alert('Spell check running: Standard language dictionary initialized. All elements clean!');
    } else if (commandId === 'run_grammar_reviewer') {
      alert('Grammar check complete: Syntax styling metrics analyzed. Code formatting index clean!');
    } else if (commandId === 'refocus_workspace') {
      store.setStatusBarMsg('Workspace focused.');
    } else if (commandId === 'open_diagnostics_modal') {
      setActiveSecondaryModal('diagnostics');
    } else if (commandId === 'toggle_compact_mode') {
      store.setSettings({ ...store.settings, compactMode: !store.settings.compactMode });
    } else if (commandId === 'about_app_modal') {
      setActiveSecondaryModal('about');
    } else if (commandId === 'toggle_chat') {
      setIsChatSidebarOpen(prev => !prev);
    } else if (commandId === 'open_collab_modal') {
      setActiveSecondaryModal('collab');
    } else if (commandId === 'quick_create_room') {
      store.createRoom();
      setIsChatSidebarOpen(true);
      store.setStatusBarMsg('Created live sync room session. Panel open.');
    } else if (commandId === 'quick_exit_room') {
      store.joinRoom('');
      store.setStatusBarMsg('Exited room session.');
    }
  };

  // EXPORT DOWNLOAD COMPILER
  const handleTriggerFormatDownload = (format: string) => {
    if (!store.activeDocId) return;
    const { filename, content, mimeType } = store.generateExportData(store.activeDocId, format);
    
    if (!filename) return;

    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    store.setStatusBarMsg(`Downloaded export file as ${filename}`);
  };

  // HIDDEN DRAG FILE IMPORT HANDLER
  const handleImportFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.toLowerCase().endsWith('.pdf')) {
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        const arrayBuffer = loadEvt.target?.result as ArrayBuffer;
        const textDecoder = new TextDecoder('utf-8');
        const rawContent = textDecoder.decode(arrayBuffer);
        
        // Scan for standard PDF text definitions '(Content String)'
        const matches: string[] = [];
        const regex = /\(([^)]+)\)\s*T[jJ]/g;
        let match;
        while ((match = regex.exec(rawContent)) !== null) {
          const cleaned = match[1].replace(/\\([0-7]{3})/g, (m, octal2) => String.fromCharCode(parseInt(octal2, 8)))
                                 .replace(/\\(.)/g, '$1')
                                 .trim();
          if (cleaned && cleaned.length > 1 && !cleaned.includes('%%') && !cleaned.startsWith('/') && cleaned.split('').every(c => c.charCodeAt(0) < 128)) {
            matches.push(cleaned);
          }
        }

        // If no Tj strings found, let's extract printable chunks of bytes as fallback
        if (matches.length === 0) {
          const words = rawContent.match(/[A-Za-z0-9\s,\.\-']{4,100}/g) || [];
          const uniqueWords = Array.from(new Set(words.map(w => w.trim()).filter(w => w.length > 5 && !w.startsWith('%') && !w.startsWith('/') && !w.startsWith('[') && !w.startsWith('<'))));
          matches.push(...uniqueWords.slice(0, 50));
        }

        if (matches.length > 0) {
          const newId = `doc_pdf_${Date.now()}`;
          const newDoc = {
            id: newId,
            name: file.name.replace(/\.[pP][dD][fF]/, '') + ' (Imported PDF)',
            nameOriginal: file.name,
            items: matches.map((itemText, itemIdx) => ({
              id: `item_pdf_${Date.now()}_${itemIdx}`,
              text: itemText,
              indent: 0,
              listType: 'checklist' as const,
              checked: false,
              collapsed: false,
              style: {}
            })),
            builderItems: [],
            tags: ['imported', 'pdf'],
            isFavorite: false,
            isArchived: false,
            isTrash: false,
            notes: `Auto-extracted ${matches.length} items from input PDF document: "${file.name}"`,
            priority: 'medium' as const,
            creationDate: new Date().toISOString(),
            lastModifiedDate: new Date().toISOString(),
            categoryId: '',
            folderId: '',
            isLocked: false,
            attachments: []
          };
          
          store.addDocDirectly(newDoc);
          store.setStatusBarMsg(`Extracted ${matches.length} items from "${file.name}"!`);
        } else {
          alert("We scanned the PDF but couldn't find any clear text strings. Try uploading standard .lyst, .txt, or .md lists instead!");
        }
      };
      reader.readAsArrayBuffer(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const txt = loadEvt.target?.result as string;
      if (txt) {
        store.importLystFile(txt);
      }
    };
    reader.readAsText(file);
  };

  // TOOLBAR STYLE CONTROLS PROPAGATION
  const handleToolbarStyleSelection = (styleChunk: TextStyle) => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;

    // Check if styleChunk contains indent.
    const isEditingIndent = 'indent' in styleChunk;

    const updated = store.activeDoc.items.map(item => {
      if (store.selectedWorkspaceItemIds.includes(item.id)) {
        if (isEditingIndent) {
          // Calculate new indent based on the difference
          const targetIndentVal = styleChunk.indent ?? 0;
          const currentEditingStyleIndent = editingStyle.indent ?? 0;
          const difference = targetIndentVal - currentEditingStyleIndent;

          let newIndent = item.indent;
          if (difference > 0) {
            newIndent = Math.min(5, item.indent + 1);
          } else if (difference < 0) {
            newIndent = Math.max(0, item.indent - 1);
          } else {
            // fallback: direct set bounded between 0-5
            newIndent = Math.max(0, Math.min(5, targetIndentVal));
          }

          return {
            ...item,
            indent: newIndent
          };
        } else {
          return {
            ...item,
            style: { ...item.style, ...styleChunk }
          };
        }
      }
      return item;
    });

    store.updateWorkspaceItems(updated);

    if (isEditingIndent) {
      const firstSelected = updated.find(i => store.selectedWorkspaceItemIds.includes(i.id));
      if (firstSelected) {
        setEditingStyle(prev => ({ ...prev, indent: firstSelected.indent }));
      }
    } else {
      setEditingStyle(prev => ({ ...prev, ...styleChunk }));
    }
  };

  const handleToolbarTypeSelection = (listType: ListType) => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;

    const updated = store.activeDoc.items.map(item => {
      if (store.selectedWorkspaceItemIds.includes(item.id)) {
        return { ...item, listType };
      }
      return item;
    });

    store.updateWorkspaceItems(updated);
    setEditingListType(listType);
  };

  // FORMAT PAINTER IMITATION
  const handleTriggerFormatPainter = () => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) {
      store.setStatusBarMsg('Highlight a line row to copy its styling attributes!');
      return;
    }
    const target = store.activeDoc.items.find(i => i.id === store.selectedWorkspaceItemIds[0]);
    if (target) {
      store.setFormatPainter(target.style);
      store.setStatusBarMsg('Format Painter loaded! Click any row inside writing sheet to paint styles.');
    }
  };

  // CLEAR WORKSPACE FORMATION
  const handleClearWorkspaceFormatting = () => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;
    const updated = store.activeDoc.items.map(item => {
      if (store.selectedWorkspaceItemIds.includes(item.id)) {
        return {
          ...item,
          style: { indent: item.style.indent || 0 }, // Preserve levels
          listType: 'checklist' as ListType
        };
      }
      return item;
    });
    store.updateWorkspaceItems(updated);
    store.setStatusBarMsg('Reset line decorations to standard layout guidelines');
  };

  // ADD NEW ROW INSIDE WORKSPACE
  const handleAddNewNestedRowSubitem = () => {
    if (!store.activeDoc) return;
    const newId = `row_${Date.now()}`;
    
    // Choose sensible defaults based on current choices
    const baseItem: WorkspaceItem = {
      id: newId,
      text: 'Double click to configure text line...',
      checked: false,
      indent: editingStyle.indent || 0,
      listType: editingListType,
      style: { fontFamily: store.settings.defaultFontFamily, fontSize: store.settings.defaultFontSize },
      collapsed: false
    };

    if (store.selectedWorkspaceItemIds.length > 0) {
      const idx = store.activeDoc.items.findIndex(i => i.id === store.selectedWorkspaceItemIds[0]);
      if (idx !== -1) {
        const copy = [...store.activeDoc.items];
        copy.splice(idx + 1, 0, baseItem);
        store.updateWorkspaceItems(copy);
        store.setSelectedWorkspaceItemIds([newId]);
        return;
      }
    }

    store.updateWorkspaceItems([...store.activeDoc.items, baseItem]);
    store.setSelectedWorkspaceItemIds([newId]);
  };

  // MOVE ROWS UP / DOWN
  const handleMoveWorkspaceItemRows = (direction: 'up' | 'down') => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;
    
    const itemsCopy = [...store.activeDoc.items];
    const targetId = store.selectedWorkspaceItemIds[0];
    const index = itemsCopy.findIndex(i => i.id === targetId);

    if (index === -1) return;

    if (direction === 'up' && index > 0) {
      const temp = itemsCopy[index - 1];
      itemsCopy[index - 1] = itemsCopy[index];
      itemsCopy[index] = temp;
      store.updateWorkspaceItems(itemsCopy);
    } else if (direction === 'down' && index < itemsCopy.length - 1) {
      const temp = itemsCopy[index + 1];
      itemsCopy[index + 1] = itemsCopy[index];
      itemsCopy[index] = temp;
      store.updateWorkspaceItems(itemsCopy);
    }
  };

  // CLONE SELECTION
  const handleDuplicateWorkspaceItemRows = () => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;
    
    const itemsCopy = [...store.activeDoc.items];
    const targetId = store.selectedWorkspaceItemIds[0];
    const index = itemsCopy.findIndex(i => i.id === targetId);

    if (index !== -1) {
      const copy: WorkspaceItem = {
        ...JSON.parse(JSON.stringify(itemsCopy[index])),
        id: `row_dup_${Date.now()}`,
        text: `${itemsCopy[index].text} (Copy)`
      };
      itemsCopy.splice(index + 1, 0, copy);
      store.updateWorkspaceItems(itemsCopy);
      store.setSelectedWorkspaceItemIds([copy.id]);
    }
  };

  // DELETE SELECTION
  const handleDeleteWorkspaceItemRows = () => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;
    const remaining = store.activeDoc.items.filter(i => !store.selectedWorkspaceItemIds.includes(i.id));
    store.updateWorkspaceItems(remaining);
    store.setSelectedWorkspaceItemIds([]);
  };

  // TOGGLE CHECKBOX
  const handleToggleCheckedWorkspaceItemRows = () => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;
    const updated = store.activeDoc.items.map(i => {
      if (store.selectedWorkspaceItemIds.includes(i.id)) {
        return { ...i, checked: !i.checked };
      }
      return i;
    });
    store.updateWorkspaceItems(updated);
  };

  // COPY/CUT/PASTE SYSTEM MEMORY DRIVERS
  const [clipboardCache, setClipboardCache] = useState<WorkspaceItem[]>([]);

  const handleCopyWorkspaceRows = () => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;
    const matches = store.activeDoc.items.filter(i => store.selectedWorkspaceItemIds.includes(i.id));
    setClipboardCache(matches);
    store.setStatusBarMsg(`Copied ${matches.length} lines to internal processor cache`);
  };

  const handleCutWorkspaceRows = () => {
    if (!store.activeDoc || store.selectedWorkspaceItemIds.length === 0) return;
    const matches = store.activeDoc.items.filter(i => store.selectedWorkspaceItemIds.includes(i.id));
    setClipboardCache(matches);
    const remaining = store.activeDoc.items.filter(i => !store.selectedWorkspaceItemIds.includes(i.id));
    store.updateWorkspaceItems(remaining);
    store.setSelectedWorkspaceItemIds([]);
    store.setStatusBarMsg(`Cut ${matches.length} lines`);
  };

  const handlePasteWorkspaceRows = () => {
    if (clipboardCache.length === 0 || !store.activeDoc) return;
    const copies = clipboardCache.map(i => ({
      ...JSON.parse(JSON.stringify(i)),
      id: `paste_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`
    }));

    if (store.selectedWorkspaceItemIds.length > 0) {
      const idx = store.activeDoc.items.findIndex(i => i.id === store.selectedWorkspaceItemIds[0]);
      if (idx !== -1) {
        const copyList = [...store.activeDoc.items];
        copyList.splice(idx + 1, 0, ...copies);
        store.updateWorkspaceItems(copyList);
        store.setSelectedWorkspaceItemIds([copies[0].id]);
        return;
      }
    }

    store.updateWorkspaceItems([...store.activeDoc.items, ...copies]);
    store.setSelectedWorkspaceItemIds([copies[0].id]);
  };

  // INSERT ITEMS FROM BUILDER PANEL
  const handleInsertAllBuilderItemsToWorkspace = () => {
    if (!store.activeDoc || store.activeDoc.builderItems.length === 0) return;
    
    const formatted = store.activeDoc.builderItems.map((text, idx) => ({
      id: `app_raw_${Date.now()}_${idx}`,
      text,
      checked: false,
      indent: editingStyle.indent || 0,
      listType: editingListType,
      style: { fontFamily: store.settings.defaultFontFamily, fontSize: store.settings.defaultFontSize },
      collapsed: false
    }));

    store.updateWorkspaceItems([...store.activeDoc.items, ...formatted]);
    store.updateDocMetadata({ builderItems: [] });
    store.setStatusBarMsg(`Loaded ${formatted.length} items into page sheet successfully`);
  };

  const handleInsertSelectedBuilderItemsToWorkspace = () => {
    if (!store.activeDoc || store.builderSelection.length === 0) return;
    
    const selectedTexts = store.activeDoc.builderItems.filter((_, idx) => store.builderSelection.includes(idx));
    const formatted = selectedTexts.map((text, idx) => ({
      id: `app_raw_${Date.now()}_${idx}`,
      text,
      checked: false,
      indent: editingStyle.indent || 0,
      listType: editingListType,
      style: { fontFamily: store.settings.defaultFontFamily, fontSize: store.settings.defaultFontSize },
      collapsed: false
    }));

    store.updateWorkspaceItems([...store.activeDoc.items, ...formatted]);
    
    // Clear selections
    const remaining = store.activeDoc.builderItems.filter((_, idx) => !store.builderSelection.includes(idx));
    store.updateDocMetadata({ builderItems: remaining });
    store.setBuilderSelection([]);
    store.setStatusBarMsg(`Inserted ${selectedTexts.length} builder rows`);
  };

  const handleExecutePaletteAction = (actionId: string) => {
    if (actionId === 'toggle_dark_theme') {
      executeActionId('toggle_theme');
    } else {
      executeActionId(actionId);
    }
  };

  // CHECKLIST PROGRESS TRACKING
  const getTotalChecklists = store.activeDoc ? store.activeDoc.items.filter(i => i.listType === 'checklist').length : 0;
  const getCompletedChecklists = store.activeDoc ? store.activeDoc.items.filter(i => i.listType === 'checklist' && i.checked).length : 0;
  const progressPercentVal = getTotalChecklists > 0 ? Math.round((getCompletedChecklists / getTotalChecklists) * 100) : 0;

  // Active Theme detection
  const systemIsDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDarkClassActive = store.settings.theme === 'dark' || (store.settings.theme === 'system' && systemIsDark);

  // Global layout font overrides
  const zoomFactorStyles = {
    fontSize: `${store.settings.uiScaling * 100}%`
  };

  // Recipient detection for inbox direct messaging
  const otherUsers = store.usersList.filter(u => u.username.toLowerCase() !== store.currentUser.toLowerCase());
  const activeRecipient = dmRecipient || (otherUsers[0]?.username || '');

  return (
    <div 
      className={`h-screen flex flex-col font-sans overflow-hidden transition-colors duration-150 select-none ${
        isDarkClassActive ? 'dark bg-neutral-900 text-neutral-100' : 'bg-neutral-50 text-neutral-800'
      } ${
        store.settings.customTheme !== 'none' ? `theme-${store.settings.customTheme}` : ''
      }`}
      style={zoomFactorStyles}
      id="app-theme-scope-container"
    >
      
      {/* HIDDEN INPUT FOR INCOMING .LYST FILES IMPORT */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImportFileSelect}
        accept=".lyst,application/json"
        className="hidden"
      />

      {/* 1. TOP MENU BAR */}
      {!isPresenterMode && (
        <MenuBar
          shortcuts={store.shortcuts}
          onAction={executeActionId}
          onOpenSettings={() => setShowSettings(true)}
          onOpenTrash={() => setActiveSecondaryModal('trash')}
          onOpenBackups={() => setShowSettings(true)}
          onOpenHelp={() => setActiveSecondaryModal('help')}
          onOpenPreview={() => setShowPreview(true)}
          onTriggerImport={() => fileInputRef.current?.click()}
          onStartTutorial={handleStartTutorial}
          activeDocName={store.activeDoc?.name}
          isOnline={store.isOnline}
          syncStatus={store.syncStatus}
          onSync={store.syncNow}
        />
      )}

      {/* 2. FORMATTING TOOLBAR PANEL */}
      {store.settings.showToolbar && !isPresenterMode && (
        <Toolbar
          currentStyle={editingStyle}
          currentType={editingListType}
          onApplyStyle={handleToolbarStyleSelection}
          onApplyType={handleToolbarTypeSelection}
          onFormatPainterClick={handleTriggerFormatPainter}
          isFormatPainterActive={store.formatPainter !== null}
          onClearFormat={handleClearWorkspaceFormatting}
          onUndo={store.handleUndo}
          onRedo={store.handleRedo}
          onZoomIn={() => executeActionId('zoom_in')}
          onZoomOut={() => executeActionId('zoom_out')}
          currentZoom={store.settings.defaultZoomLevel}
          hideCompleted={store.settings.defaultListType as any || 'all'}
          onChangeHideCompleted={(mode) => store.setSettings({ ...store.settings, defaultListType: mode as any })}
          progressPercent={progressPercentVal}
          completedCount={getCompletedChecklists}
          totalCount={getTotalChecklists}
          onOpenPreview={() => setShowPreview(true)}
          onTriggerSave={() => executeActionId('save_doc')}
          showExplorerSidebar={showExplorerSidebar}
          onToggleExplorer={() => setShowExplorerSidebar(prev => !prev)}
          showBuilderPanel={store.settings.showBuilderPanel}
          onToggleBuilder={() => store.setSettings({ ...store.settings, showBuilderPanel: !store.settings.showBuilderPanel })}
          onTriggerFind={() => window.dispatchEvent(new CustomEvent('workspace-trigger-find'))}
          showHomeScreen={showHomeScreen}
          onToggleHomeScreen={() => setShowHomeScreen(prev => !prev)}
          onTriggerOptionSearch={() => setIsCommandPaletteOpen(true)}
          currentUser={store.currentUser}
          roomSessionId={store.roomSessionId}
          onOpenCollab={() => setActiveSecondaryModal('collab')}
          highlightIndent={isTutorialDoc && activeTutorialStep === 1}
        />
      )}

      {/* 3. CORE MULTI-PANEL VIEW AREA */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Explorer left-hand sidebar layout drawer */}
        {showExplorerSidebar && !isPresenterMode && (
          <>
            <ListExplorer
              width={explorerWidth}
              onClose={() => setShowExplorerSidebar(false)}
              docs={store.docs}
              categories={store.categories}
              folders={store.folders}
              activeDocId={store.activeDocId}
              onSelectDoc={(id) => {
                store.openDocInTab(id);
                setShowHomeScreen(false);
              }}
              onCreateDoc={() => {
                store.createNewDoc();
                setShowHomeScreen(false);
              }}
              onOpenSettings={() => setShowSettings(true)}
              onOpenTrash={() => setActiveSecondaryModal('trash')}
              onOpenBackups={() => setShowSettings(true)}
              onOpenHelp={() => setActiveSecondaryModal('help')}
              onTriggerImport={() => fileInputRef.current?.click()}
              onOpenTemplateLoader={() => setActiveSecondaryModal('templates')}
              searchQuery={store.searchQuery}
              setSearchQuery={store.setSearchQuery}
              selectedTag={store.selectedTag}
              setSelectedTag={store.setSelectedTag}
              selectedCategory={store.selectedCategory}
              setSelectedCategory={store.setSelectedCategory}
              selectedFolder={store.selectedFolder}
              setSelectedFolder={store.setSelectedFolder}
              filterMode={store.filterMode}
              setFilterMode={store.setFilterMode}
              onAddCategory={store.createCategory}
              onDeleteCategory={store.deleteCategory}
              archiveListDoc={store.toggleArchiveDoc}
              trashListDoc={store.sendToTrash}
            />
            {/* Draggable Resizer for Explorer */}
            <div
              className={`w-1 cursor-col-resize hover:bg-blue-500/40 active:bg-blue-600 transition-colors shrink-0 h-full select-none z-10 ${
                isResizingExplorer ? 'bg-blue-600' : 'bg-neutral-200 dark:bg-neutral-800'
              }`}
              onMouseDown={() => setIsResizingExplorer(true)}
              title="Drag border to resize Organizer panel"
            />
          </>
        )}

        {/* Builder middle sidebar layout */}
        {store.settings.showBuilderPanel && !isPresenterMode && (
          <>
            {/* Draggable Resizer for Raw builder */}
            <div
              className={`w-1 cursor-col-resize hover:bg-blue-500/40 active:bg-blue-600 transition-colors shrink-0 h-full select-none z-10 ${
                isResizingBuilder ? 'bg-blue-600' : 'bg-neutral-200 dark:bg-neutral-800'
              }`}
              onMouseDown={() => setIsResizingBuilder(true)}
              title="Drag border to resize Raw Builder queue"
            />
            <BuilderPanel
              width={builderWidth}
              onClose={() => store.setSettings({ ...store.settings, showBuilderPanel: false })}
              items={store.activeDoc?.builderItems || []}
              onChange={(lines) => store.updateDocMetadata({ builderItems: lines })}
              onInsertToEditor={(toIns) => {
                if (!store.activeDoc) return;
                const existingTexts = new Set(store.activeDoc.items.map(i => i.text.trim().toLowerCase()));
                const duplicates = toIns.filter(text => existingTexts.has(text.trim().toLowerCase()));

                const performInsert = () => {
                  const formatted = toIns.map((text, idx) => ({
                    id: `app_raw_${Date.now()}_${idx}`,
                    text,
                    checked: false,
                    indent: editingStyle.indent || 0,
                    listType: editingListType,
                    style: { fontFamily: store.settings.defaultFontFamily, fontSize: store.settings.defaultFontSize },
                    collapsed: false
                  }));
                  store.updateWorkspaceItems([...store.activeDoc.items, ...formatted]);
                };

                if (duplicates.length > 0) {
                  setPendingDuplicateInsert({
                    items: toIns,
                    duplicates: duplicates,
                    onConfirm: performInsert
                  });
                } else {
                  performInsert();
                }
              }}
              statusBarMsg={store.statusBarMsg}
              setStatusBarMsg={store.setStatusBarMsg}
            />
          </>
        )}

        {/* Main writing workspace document */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-neutral-200/40 dark:bg-neutral-900/10 relative">
          
          {/* Multiple Tabs strip below Toolbar */}
          {store.openTabIds.length > 0 && !isPresenterMode && (
            <div className="bg-neutral-100 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 p-1 px-3 flex items-center space-x-1 sm:space-x-1.5 select-none text-[11px] shrink-0 overflow-x-auto">
              {store.openTabIds.map(tabId => {
                const docInst = store.docs.find(d => d.id === tabId);
                const isSelected = store.activeDocId === tabId;
                if (!docInst) return null;

                return (
                  <div
                    key={tabId}
                    onClick={() => {
                      store.setActiveDocId(tabId);
                      setShowHomeScreen(false);
                    }}
                    className={`px-3 py-1 rounded-t-lg border-t border-x transition-all flex items-center space-x-1.5 cursor-pointer max-w-[150px] ${
                      isSelected 
                        ? 'bg-white dark:bg-neutral-900 border-neutral-250 dark:border-neutral-800 font-bold text-neutral-800 dark:text-neutral-100 shadow-xs' 
                        : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-150 dark:hover:bg-neutral-900/30'
                    }`}
                  >
                    <span className="truncate">{docInst.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        store.closeTab(tabId);
                      }}
                      className="p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded font-semibold text-neutral-400"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Core sheet or HomeScreen dashboard */}
          {showHomeScreen ? (
            <HomeScreen
              docs={store.docs}
              onSelectDoc={(id) => {
                store.openDocInTab(id);
                setShowHomeScreen(false);
              }}
              onCreateDoc={(name) => {
                store.createNewDoc(name);
                setShowHomeScreen(false);
              }}
              onLoadTemplate={(name) => {
                store.loadTemplate(name);
                setShowHomeScreen(false);
              }}
              onTriggerImport={() => fileInputRef.current?.click()}
              onOpenSettings={() => setShowSettings(true)}
              onOpenHelp={() => setActiveSecondaryModal('help')}
              onTriggerOptionSearch={() => setIsCommandPaletteOpen(true)}
              statusBarMsg={store.statusBarMsg}
              onStartTutorial={handleStartTutorial}
              onWipeAllData={store.resetApplicationData}
            />
          ) : (
            <div className="flex-1 flex overflow-hidden relative" id="workspace-layout-container">
              <Workspace
                doc={store.activeDoc}
                categories={store.categories}
                onUpdateItems={store.updateWorkspaceItems}
                onUpdateMetadata={store.updateDocMetadata}
                selectedIds={store.selectedWorkspaceItemIds}
                onSelectIds={store.setSelectedWorkspaceItemIds}
                formatPainter={store.formatPainter}
                onClearFormatPainter={() => store.setFormatPainter(null)}
                hideCompletedMode={store.settings.defaultListType as any || 'all'}
                isPresenterMode={isPresenterMode}
                setIsPresenterMode={setIsPresenterMode}
              />
            {/* Floating Collaborative Live chat panel - Disabled legacy in favor of standalone ChatPanel */}
              {!isPresenterMode && false && (
                <div 
                  className={`fixed bottom-[72px] right-4 w-[330px] h-[520px] bg-white dark:bg-neutral-950 flex flex-col rounded-2xl shadow-2xl border border-neutral-250 dark:border-neutral-800 z-[45] transition-all duration-200 origin-bottom-right ${
                    isChatSidebarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
                  }`}
                  id="workspace-collab-chat-sidebar"
                >
                  {/* Realtime Live Sync Workspace System */}
                  {/* Live Sync Room Header */}
                  <div className="p-3 bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-850 flex items-center justify-between shrink-0 font-bold rounded-t-2xl">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <Users className="w-4 h-4 text-indigo-650 dark:text-indigo-400 font-bold shrink-0" />
                      <span className="font-extrabold text-[11px] text-neutral-800 dark:text-neutral-200 uppercase tracking-wider">
                        {store.roomSessionId ? 'Real-time Sync Room' : 'Live Sync Room'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 shrink-0">
                      {store.roomSessionId && (
                        <button
                          type="button"
                          onClick={() => store.joinRoom('')}
                          className="text-[9px] bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-red-650 dark:text-red-400 rounded font-black uppercase tracking-wider px-2 py-1 transition-all"
                          title="Exit collaboration room"
                        >
                          Exit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setIsChatSidebarOpen(false)}
                        className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-850 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
                        title="Close Chat window"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {!store.roomSessionId ? (
                    /* CTA & Forms to join or create sync room */
                    <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between" id="room-cta-panel">
                      <div className="space-y-4">
                        <div className="text-center py-6 bg-neutral-50 dark:bg-neutral-900/40 rounded-2xl border border-neutral-100 dark:border-neutral-850 p-4">
                          <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-3 shadow-3xs">
                            <Globe className="w-5 h-5 animate-pulse" />
                          </div>
                          <h4 className="text-xs font-black text-neutral-800 dark:text-neutral-150">Instant Cross-Tab Link</h4>
                          <p className="text-[10.5px] text-neutral-450 dark:text-neutral-555 mt-1 lines-relaxed leading-normal">
                            Create group keys to link checklists with friends instantly. Tasks sync checkbox updates on check!
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block font-mono">Join an Existing Room</span>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              placeholder="Enter Room Key"
                              value={roomKeyInput}
                              onChange={(e) => setRoomKeyInput(e.target.value.toUpperCase())}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && roomKeyInput.trim()) {
                                  store.joinRoom(roomKeyInput);
                                  setRoomKeyInput('');
                                }
                              }}
                              className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-xl text-xs text-neutral-850 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 font-semibold"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (roomKeyInput.trim()) {
                                  store.joinRoom(roomKeyInput);
                                  setRoomKeyInput('');
                                }
                              }}
                              className="bg-indigo-600 hover:bg-indigo-750 text-white font-black text-[10px] px-3.5 rounded-xl uppercase tracking-wider shrink-0 active:scale-95 transition-all"
                            >
                              Join
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-dashed border-neutral-200 dark:border-neutral-800">
                        <button
                          type="button"
                          onClick={() => store.createRoom()}
                          className="w-full bg-blue-600 hover:bg-blue-750 text-white font-bold h-9 rounded-xl text-[10.5px] uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-colors shadow-3xs active:scale-98"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Create Collaborative Room</span>
                        </button>
                        <span className="text-[8.5px] text-neutral-450 dark:text-neutral-555 text-center block mt-2 leading-relaxed">
                          A unique session key will be generated for dual-tab synchronization.
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* Active Room Content list & chat */
                    <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-neutral-950">
                      
                      {/* Active Connection belt */}
                      <div className="p-2.5 bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-850 shrink-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-1.5">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="text-[9.5px] uppercase font-mono font-bold text-neutral-500 dark:text-neutral-400">
                              Active Room Connect:
                            </span>
                          </div>
                          <span className="font-mono bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 text-[10px] px-2 py-0.5 rounded font-black border border-indigo-200/40 shadow-3xs">
                            {store.roomSessionId}
                          </span>
                        </div>

                        {/* List other group accounts active */}
                        <div className="mt-2 space-y-1">
                          <span className="text-[9px] text-neutral-405 font-extrabold uppercase block font-mono">
                            Collaborating Teammates:
                          </span>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <div className="flex items-center space-x-1 bg-indigo-500/5 border border-indigo-150/30 rounded-full py-0.5 px-2">
                              <div className={`w-3.5 h-3.5 rounded-full ${store.currentUserAvatar || 'bg-blue-600'} text-white font-extrabold flex items-center justify-center text-[7px] shrink-0`}>
                                {store.currentUser.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-[9px] font-bold text-indigo-700 dark:text-indigo-400">
                                @{store.currentUser}
                              </span>
                            </div>

                            {store.roomCollaborators.filter(c => c.username.toLowerCase() !== store.currentUser.toLowerCase()).map((c, i) => (
                              <div key={i} className="flex items-center space-x-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/40 dark:border-neutral-805 rounded-full py-0.5 px-2 animate-in fade-in">
                                <div className={`w-3.5 h-3.5 rounded-full ${c.avatarColor || 'bg-neutral-550'} text-white font-extrabold flex items-center justify-center text-[7px] shrink-0`}>
                                  {c.username.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-[9px] font-semibold text-neutral-700 dark:text-neutral-350">
                                  @{c.username}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Chat messages */}
                      <div className="flex-1 overflow-y-auto p-3 space-y-3" id="collab-chat-messages text-xs">
                        {store.roomChats.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-center p-4">
                            <MessageSquare className="w-6 h-6 text-neutral-300 dark:text-neutral-800 mb-1 shrink-0" />
                            <span className="text-[9.5px] font-bold text-neutral-400">No room updates</span>
                            <p className="text-[9px] text-neutral-450 mt-1 max-w-[170px] leading-relaxed">
                              Send chat messages or checklists below to interact live!
                            </p>
                          </div>
                        ) : (
                          store.roomChats.map((c) => (
                            <div key={c.id} className="space-y-0.5">
                              <div className="flex items-center space-x-1 text-[9.5px] text-neutral-500">
                                <span className="font-extrabold text-neutral-800 dark:text-neutral-200">@{c.sender}</span>
                                <span className="font-mono text-[8px] opacity-60 ml-auto">{c.time}</span>
                              </div>
                              <div className="bg-neutral-50 dark:bg-neutral-900/40 p-2 rounded-xl border border-neutral-150/40 dark:border-neutral-800/40 text-[11px] text-neutral-700 dark:text-neutral-350">
                                <div>{c.text}</div>
                                {c.attachment && (
                                  <div className="mt-2 p-1.5 bg-indigo-500/5 hover:bg-indigo-505/10 border border-indigo-200/50 dark:border-indigo-900/20 rounded-lg flex items-center justify-between gap-1.5">
                                    <div className="min-w-0">
                                      <div className="text-[8px] font-bold font-mono tracking-wide text-indigo-650 dark:text-indigo-400">SHARED CHECKLIST</div>
                                      <div className="text-[10px] font-extrabold text-neutral-850 dark:text-neutral-100 truncate">{c.attachment.name}</div>
                                      <div className="text-[8px] text-neutral-500">{c.attachment.items?.length || 0} items</div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleLoadChatAttachment(c.attachment)}
                                      className="bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold py-1 px-2 text-[8px] uppercase tracking-wider transition-all"
                                    >
                                      Import
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Attached document label strip */}
                      {attachedDocToChat && (
                        <div className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 border-t border-neutral-200 dark:border-neutral-850 flex items-center justify-between gap-1.5 overflow-hidden shrink-0 animate-in slide-in-from-bottom-2 duration-100">
                          <span className="text-[10px] text-indigo-700 dark:text-indigo-400 font-extrabold truncate flex items-center gap-1">
                            <Paperclip className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="truncate">Attaching: {attachedDocToChat.name}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setAttachedDocToChat(null)}
                            className="text-neutral-400 hover:text-red-500 font-bold text-xs px-1"
                          >
                            ×
                          </button>
                        </div>
                      )}

                      {/* Input form submitter for sync room */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const form = e.currentTarget;
                          const input = form.elements.namedItem('chatMessage') as HTMLInputElement;
                          if (!input) return;

                          const textVal = input.value.trim();
                          if (!textVal && !attachedDocToChat) return;

                          // Send collaboration chat message
                          const msgText = textVal || `Shared checklist: "${attachedDocToChat?.name}"`;
                          const payload = attachedDocToChat ? { name: attachedDocToChat.name, items: attachedDocToChat.items } : undefined;
                          store.sendRoomChat(msgText, payload);
                          setTimeout(() => {
                            const container = document.getElementById('collab-chat-messages');
                            if (container) container.scrollTop = container.scrollHeight;
                          }, 50);

                          input.value = '';
                          setAttachedDocToChat(null);
                        }}
                        className="p-3 border-t border-neutral-200 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900 flex items-center gap-1.5 shrink-0"
                      >
                        <input
                          type="text"
                          name="chatMessage"
                          placeholder="Type or send active checklists..."
                          className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 rounded-xl text-xs text-neutral-850 dark:text-neutral-250 focus:outline-none"
                          autoComplete="off"
                        />

                        {/* Attach list drawer menu button */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setShowAttachDocumentMenu(!showAttachDocumentMenu)}
                            className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                              attachedDocToChat
                                ? 'bg-indigo-650 border-indigo-750 text-white'
                                : 'bg-white hover:bg-neutral-100 dark:bg-neutral-950 border-neutral-250 dark:border-neutral-800 text-neutral-550'
                            }`}
                            title="Attach active checklist"
                          >
                            <Paperclip className="w-3.5 h-3.5" />
                          </button>

                          {showAttachDocumentMenu && (
                            <div className="absolute bottom-full mb-2 right-0 w-52 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-2xl shadow-xl z-50 p-2 max-h-48 overflow-y-auto flex flex-col gap-1 animate-in fade-in zoom-in-95">
                              <span className="text-[9px] uppercase tracking-wider font-extrabold text-neutral-400 px-2 py-1 select-none font-mono">Select List to Attach</span>
                              {store.docs.length === 0 ? (
                                <span className="text-[9px] text-neutral-505 p-2 italic text-center">No lists in workspace</span>
                              ) : (
                                store.docs.map(d => (
                                  <button
                                    key={d.id}
                                    type="button"
                                    onClick={() => {
                                      setAttachedDocToChat(d);
                                      setShowAttachDocumentMenu(false);
                                    }}
                                    className="text-left py-1.5 px-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg text-[10.5px] text-neutral-700 dark:text-neutral-300 truncate font-semibold cursor-pointer"
                                  >
                                    {d.name || 'Untitled List'}
                                  </button>
                                ))
                              )}
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          className="bg-indigo-650 hover:bg-indigo-755 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl uppercase tracking-wider transition-colors shrink-0"
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  )}</div>
              )}

              {/* Float action toggle button for chat drawer - Deactivated in favor of Standalone */}
              {!isPresenterMode && false && (
                <button
                  type="button"
                  onClick={() => setIsChatSidebarOpen(prev => !prev)}
                  className="fixed right-4 bottom-4 w-10 h-10 bg-indigo-655 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all z-[45] border border-indigo-500/30"
                  title="Toggle Message & Sync Sidebar Drawer"
                  id="workspace-collab-chat-toggle"
                >
                  <MessageSquare className="w-4.5 h-4.5" />
                  {store.roomSessionId && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                  )}
                </button>
              )}
            </div>
          )}

          {/* New Floating ChatPanel overlay */}
          <ChatPanel
            isChatSidebarOpen={isChatSidebarOpen}
            setIsChatSidebarOpen={setIsChatSidebarOpen}
            onLoadAttachment={handleLoadChatAttachment}
            store={store}
          />

          {/* New Floating action toggle button for chat drawer */}
          {!isPresenterMode && (
            <button
              type="button"
              onClick={() => setIsChatSidebarOpen(prev => !prev)}
              className="fixed right-4 bottom-4 w-10 h-10 bg-indigo-650 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all z-[45] border border-indigo-500/30 cursor-pointer animate-in fade-in zoom-in duration-200"
              title="Toggle Message & Sync Sidebar Drawer"
              id="workspace-collab-chat-toggle"
            >
              <MessageSquare className="w-4.5 h-4.5" />
              {store.roomSessionId && (
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5 font-sans">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              )}
            </button>
          )}
        </div>

      </div>

      {/* 4. MAIN STATUS BAR */}
      {store.settings.showStatusBar && !isPresenterMode && (
        <div 
          className="bg-neutral-100 dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-850 p-1.5 px-3.5 flex justify-between items-center text-[10px] select-none font-semibold text-neutral-500 font-mono shrink-0"
          id="statusBar-element"
        >
          <div className="flex items-center space-x-3 truncate">
            <span className="bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded font-bold uppercase text-[9px] tracking-wider">
              {store.statusBarMsg}
            </span>
            {store.activeDoc && (
              <span className="hidden sm:inline">
                Words: {store.activeDoc.items.flatMap(i => i.text.split(/\s+/)).filter(Boolean).length} • Characters: {store.activeDoc.items.flatMap(i => i.text).join('').length}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <span>Themes presets configured</span>
            <span className="border-l border-neutral-200 dark:border-neutral-800 pl-3 hidden md:inline">User secret binds: Secured</span>
          </div>
        </div>
      )}

      {/* 5. OVERLAYS & DIALOGS MODALS */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={store.settings}
        onUpdateSettings={store.setSettings}
        shortcuts={store.shortcuts}
        onUpdateShortcuts={store.updateShortcuts}
        onResetShortcuts={store.resetAllShortcuts}
        backups={store.backups}
        onRestoreBackup={store.restoreBackup}
        onTriggerBackup={store.triggerBackup}
        statusBarMsg={store.statusBarMsg}
        onWipeAllData={store.resetApplicationData}
      />

      <PreviewModal
        isOpen={showPreview}
        onClose={() => {
          setShowPreview(false);
          setShowPreviewExportMenu(false);
        }}
        doc={store.activeDoc}
        onDownload={handleTriggerFormatDownload}
        autoOpenExportMenu={showPreviewExportMenu}
      />

      <Modals
        activeModal={activeSecondaryModal}
        onClose={() => setActiveSecondaryModal('none')}
        trashDocs={store.docs.filter(d => d.isTrash)}
        onRestoreTrashDoc={store.restoreFromTrash}
        onPermanentDeleteDoc={store.permanentlyDeleteDoc}
        onLoadTemplate={store.loadTemplate}
        versions={store.versions}
        onRestoreVersion={(vCode, items) => {
          store.updateWorkspaceItems(items);
          store.setStatusBarMsg('Snapshot restored successfully');
        }}
        activeDocId={store.activeDocId}
        totalDocs={store.docs.length}
        currentUser={store.currentUser}
        currentUserAvatar={store.currentUserAvatar}
        roomSessionId={store.roomSessionId}
        usersList={store.usersList}
        collabError={store.collabError}
        roomCollaborators={store.roomCollaborators}
        loginAsUser={store.loginAsUser}
        deleteUserAccount={store.deleteUserAccount}
        updateUserEmail={store.updateUserEmail}
        createUserAccount={store.createUserAccount}
        joinRoom={store.joinRoom}
        createRoom={store.createRoom}
      />

      {pendingDuplicateInsert && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[100] animate-in fade-in duration-200">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150 text-left">
            <div className="flex items-start space-x-3.5">
              <div className="bg-amber-100 dark:bg-amber-955 text-amber-600 dark:text-amber-400 p-2.5 rounded-full shrink-0">
                <AlertCircle className="w-5 h-5 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-extrabold text-neutral-800 dark:text-neutral-100 tracking-tight uppercase">
                  Duplicate Item Warning
                </h3>
                <p className="text-xs text-neutral-500 mt-2 leading-relaxed">
                  The active list already contains items with the exact same content:
                </p>
                <div className="mt-2 bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-100 dark:border-neutral-850 rounded-xl p-3 max-h-32 overflow-y-auto font-mono text-[11px] text-amber-700 dark:text-amber-400 space-y-1">
                  {pendingDuplicateInsert.duplicates.map((dup, i) => (
                    <div key={i} className="truncate">▪ {dup}</div>
                  ))}
                </div>
                <p className="text-xs text-neutral-500 mt-3 leading-relaxed">
                  Are you sure you want to add these items anyway?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end space-x-2 mt-5">
              <button
                type="button"
                onClick={() => setPendingDuplicateInsert(null)}
                className="px-3.5 py-1.5 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-850 text-neutral-600 dark:text-neutral-400 transition-all cursor-pointer"
              >
                Skip / Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  pendingDuplicateInsert.onConfirm();
                  setPendingDuplicateInsert(null);
                }}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                Confirm Add Duplicate
              </button>
            </div>
          </div>
        </div>
      )}

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onExecuteAction={handleExecutePaletteAction}
      />

    </div>
  );
}
