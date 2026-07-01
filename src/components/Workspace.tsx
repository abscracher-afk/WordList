/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronDown, ChevronRight, CheckCircle2, Circle, MoreVertical, 
  Trash2, Copy, FileText, Calendar, Tag, AlertCircle, Plus, 
  Paperclip, ExternalLink, Image, Lock, ShieldAlert, Folder, Grid, ChevronUp, Link as LinkIcon,
  Sliders, Eye, EyeOff, Sparkles
} from 'lucide-react';
import { WorkspaceItem, ListDoc, TextStyle, ListType, Category } from '../types';
import { INDENT_MULTIPLIER } from '../constants';

const TUTORIAL_STEPS = [
  {
    title: "1. Completing Checklist Items 🎯",
    description: "Learn to tick items! Try checking or unchecking a checklist row below on your list page (such as the third item). Checked items get beautifully strikes with lower opacity for progress tracking.",
    actionHint: "Look for the flashing highlight boxes next to checklists down below and click them!",
    highlightId: "row-checkboxes"
  },
  {
    title: "2. Practice Indentation & Indent Buttons 🎯",
    description: "Nesting lets you construct complex expandable hierarchies. Select 'Click this line to edit. Try pressing Tab...' and press the Tab key on your keyboard, or click the Indent buttons (→) in the formatting toolbar above!",
    actionHint: "This instantly builds relative parents-children groupings. You can also fold or expand nested lists using the arrow icon markers.",
    highlightId: "toolbar-indent-btn"
  },
  {
    title: "3. Values, Quantities & Custom Metrics 🎯",
    description: "Add dimensions and parameters to your rows. Select the metrics item ('This item has a custom value...') and look at the 'Builder Panel' sidebar on the right! Under the 'Custom Metrics' columns, try changing the unit (e.g. choose grams 'g' or pounds 'lb')!",
    actionHint: "Adding dimensions formats values next to checklist markers in elegant high-contrast pairing configurations.",
    highlightId: "builder-custom-metrics"
  },
  {
    title: "4. Presentation View Mode 🎯",
    description: "Toggle between design and execution. Click the 'View Mode' eye icon button in the header card above to make the layout distraction-free. It completely hides sidebars, editing boxes, and clutter so you can focus!",
    actionHint: "Toggling back to Editor Mode brings back all structuring toolbars instantly.",
    highlightId: "toggle-view-mode-btn"
  },
  {
    title: "5. Beautiful Print Guides & Premium Exports 🎯",
    description: "Go to 'File -> Print & Zoom Preview' in the Menu Bar or click 'Export Options...' (Ctrl + E) to launch the Print & Export Sandbox! There you'll find custom portrait or square paper size sheet guides, Word (.docx) formats, PowerPoint outline decks, and photo generators!",
    actionHint: "Use the sizing guides in the Sandbox to compile portrait layouts, clean squares, or landscape grids instantly. Tap button below to launch directly!",
    highlightId: "menu-file-export"
  }
];

interface WorkspaceProps {
  doc: ListDoc | undefined;
  categories: Category[];
  onUpdateItems: (items: WorkspaceItem[]) => void;
  onUpdateMetadata: (meta: Partial<Omit<ListDoc, 'id' | 'items' | 'builderItems'>>) => void;
  selectedIds: string[];
  onSelectIds: (ids: string[]) => void;
  formatPainter: TextStyle | null;
  onClearFormatPainter: () => void;
  hideCompletedMode: 'all' | 'hide-completed' | 'only-incomplete';
  isPresenterMode: boolean;
  setIsPresenterMode: (val: boolean) => void;
  
  // Interactive Tutorial Keys
  isTutorialDoc?: boolean;
  activeTutorialStep?: number;
  setActiveTutorialStep?: (val: number | ((prev: number) => number)) => void;
  onOpenPreview?: () => void;
}

export default function Workspace({
  doc,
  categories,
  onUpdateItems,
  onUpdateMetadata,
  selectedIds,
  onSelectIds,
  formatPainter,
  onClearFormatPainter,
  hideCompletedMode,
  isPresenterMode,
  setIsPresenterMode,
  isTutorialDoc,
  activeTutorialStep = 0,
  setActiveTutorialStep,
  onOpenPreview
}: WorkspaceProps) {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingItemText, setEditingItemText] = useState<string>('');
  const [quickItemText, setQuickItemText] = useState<string>('');
  const [localPendingDuplicate, setLocalPendingDuplicate] = useState<{
    text: string;
    onConfirm: () => void;
  } | null>(null);
  
  const [widgetPopoverItemId, setWidgetPopoverItemId] = useState<string | null>(null);
  
  // Right-click Context Menu State
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; itemId: string } | null>(null);
  
  // Drag and drop sorting states
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);
  const [dragOverItemId, setDragOverItemId] = useState<string | null>(null);

  // Password Locker inputs
  const [passwordInput, setPasswordInput] = useState('');
  const [isLocking, setIsLocking] = useState(false);
  const [passwordRequiredText, setPasswordRequiredText] = useState('');

  // Floating attachment creation modal/popovers
  const [showAttachPopover, setShowAttachPopover] = useState(false);
  const [attachType, setAttachType] = useState<'link' | 'file' | 'image' | 'note'>('link');
  const [attachName, setAttachName] = useState('');
  const [attachUrl, setAttachUrl] = useState('');
  const [attachNoteText, setAttachNoteText] = useState('');

  // Find in document states
  const [showFindBar, setShowFindBar] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const findInputRef = useRef<HTMLInputElement>(null);

  const workspaceRef = useRef<HTMLDivElement>(null);

  // Close context menu and popovers
  useEffect(() => {
    const handleOutsideClick = () => {
      setContextMenu(null);
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  // Find in Workspace Keyboard and Event Hooks
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setShowFindBar(true);
        setTimeout(() => {
          findInputRef.current?.focus();
        }, 50);
      }
    };
    const handleTriggerFind = () => {
      setShowFindBar(true);
      setTimeout(() => {
        findInputRef.current?.focus();
      }, 50);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('workspace-trigger-find', handleTriggerFind);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('workspace-trigger-find', handleTriggerFind);
    };
  }, []);

  // Compute matched IDs
  const matchingItemIds = findQuery && doc
    ? doc.items
        .filter(item => item.text.toLowerCase().includes(findQuery.toLowerCase()))
        .map(item => item.id)
    : [];

  const handleFindNext = () => {
    if (matchingItemIds.length === 0) return;
    setCurrentMatchIndex(prev => (prev + 1) % matchingItemIds.length);
  };

  const handleFindPrev = () => {
    if (matchingItemIds.length === 0) return;
    setCurrentMatchIndex(prev => (prev - 1 + matchingItemIds.length) % matchingItemIds.length);
  };

  // Select and view active matched item
  useEffect(() => {
    if (matchingItemIds.length > 0 && showFindBar) {
      const activeMatchId = matchingItemIds[currentMatchIndex];
      if (activeMatchId) {
        onSelectIds([activeMatchId]);
        const el = document.getElementById(`item-${activeMatchId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }
  }, [currentMatchIndex, matchingItemIds, showFindBar]);

  const renderHighlightedText = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')})`, 'gi'));
    return (
      <>
        {parts.map((part, i) => 
          part.toLowerCase() === query.toLowerCase() ? (
            <mark key={i} className="bg-amber-150 dark:bg-amber-950 font-semibold px-0.5 rounded text-amber-900 dark:text-amber-200">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  if (!doc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-neutral-400 font-sans select-none" id="empty-workspace-state">
        <ShieldAlert className="w-12 h-12 text-neutral-300 mb-3" />
        <h3 className="font-semibold text-neutral-700 dark:text-neutral-300">No active document</h3>
        <p className="text-xs text-neutral-400 max-w-sm text-center mt-1">
          Select an existing list from the organizer, open a workspace template, or click "New List" in the Menu Bar to begin processing.
        </p>
      </div>
    );
  }

  // Password Unlock Check
  if (doc.isLocked && passwordRequiredText !== doc.password) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-neutral-100 dark:bg-neutral-950 font-sans" id="locked-workspace-state">
        <div className="bg-white dark:bg-neutral-900 p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xl max-w-md w-full text-center">
          <Lock className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h3 className="font-semibold text-neutral-800 dark:text-neutral-200 text-sm">Protected List Document</h3>
          <p className="text-xs text-neutral-400 mt-1 mb-4">
            "${doc.name}" is password locked. Provide the password criteria below to unlock edit capabilities.
          </p>
          <div className="flex flex-col gap-2">
            <input
              type="password"
              placeholder="Enter list password..."
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="border border-neutral-200 dark:border-neutral-800 px-3 py-2 rounded text-xs bg-neutral-50 dark:bg-neutral-950 w-full focus:outline-none focus:ring-1 focus:ring-blue-500"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setPasswordRequiredText(passwordInput);
                }
              }}
            />
            <button
              onClick={() => setPasswordRequiredText(passwordInput)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1.5 rounded text-xs transition-colors shadow-sm"
            >
              Verify Credentials
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Checklist Completion Stats
  const checklists = doc.items.filter(i => i.listType === 'checklist');
  const completedChecklists = checklists.filter(i => i.checked);

  // Nesting Collapsed Helper
  // Decides whether an item is hidden because one of its ancestors is collapsed
  const isHiddenByCollapse = (item: WorkspaceItem) => {
    const listIndex = doc.items.findIndex(i => i.id === item.id);
    if (listIndex === -1) return false;

    // Look backwards for active collapsed parent and check if current level is nested inside
    for (let i = listIndex - 1; i >= 0; i--) {
      const prev = doc.items[i];
      if (prev.indent < item.indent) {
        if (prev.collapsed) return true;
        // Check nesting further up
        if (isHiddenByCollapse(prev)) return true;
        break;
      }
    }
    return false;
  };

  // Check if item has children (nested items immediately following it)
  const hasChildren = (item: WorkspaceItem) => {
    const listIndex = doc.items.findIndex(i => i.id === item.id);
    if (listIndex === -1 || listIndex === doc.items.length - 1) return false;
    return doc.items[listIndex + 1].indent > item.indent;
  };

  // Toggle Collapse
  const toggleCollapse = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateItems(doc.items.map(item => item.id === itemId ? {
      ...item,
      collapsed: !item.collapsed
    } : item));
  };

  // Convert numbering prefix based on list formatting type
  const getListItemPrefix = (item: WorkspaceItem, index: number) => {
    if (item.listType === 'bullet') return '•';
    if (item.listType === 'checklist') return ''; // checkboxes handled as separate nodes
    
    // Custom number listing calculation
    // Look backward to calculate active sequential count on same item tier
    let sequentialIndex = 1;
    for (let i = index - 1; i >= 0; i--) {
      const prev = doc.items[i];
      if (prev.indent === item.indent && prev.listType === item.listType) {
        sequentialIndex++;
      } else if (prev.indent < item.indent) {
        break;
      }
    }

    if (item.listType === 'numbered') return `${sequentialIndex}.`;
    if (item.listType === 'roman') {
      const romanNumerals = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
      return romanNumerals[sequentialIndex % romanNumerals.length] || 'I.';
    }
    if (item.listType === 'alpha') {
      const alphabet = 'abcdefghijklmnopqrstuvwxyz';
      const letter = alphabet[(sequentialIndex - 1) % 26];
      return `${letter}.`;
    }
    return '•';
  };

  // Context Menu Handler
  const handleContextMenu = (e: React.MouseEvent, itemId: string) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      itemId
    });
  };

  // In-line single item click editing
  const handleStartEdit = (item: WorkspaceItem) => {
    // If Format Painter is active, click paints style instead of entering edit mode!
    if (formatPainter) {
      onUpdateItems(doc.items.map(i => i.id === item.id ? {
        ...i,
        style: { ...formatPainter }
      } : i));
      onClearFormatPainter();
      return;
    }

    setEditingItemId(item.id);
    setEditingItemText(item.text);
  };

  const handleFinishEdit = (itemId: string) => {
    onUpdateItems(doc.items.map(i => i.id === itemId ? {
      ...i,
      text: editingItemText.trim() || i.text
    } : i));
    setEditingItemId(null);
  };

  // Drag operations
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggingItemId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (id !== draggingItemId) {
      setDragOverItemId(id);
    }
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggingItemId || draggingItemId === targetId) return;

    const itemsCopy = [...doc.items];
    const draggingIndex = itemsCopy.findIndex(i => i.id === draggingItemId);
    const targetIndex = itemsCopy.findIndex(i => i.id === targetId);

    if (draggingIndex !== -1 && targetIndex !== -1) {
      const [draggedItem] = itemsCopy.splice(draggingIndex, 1);
      itemsCopy.splice(targetIndex, 0, draggedItem);
      onUpdateItems(itemsCopy);
    }

    setDraggingItemId(null);
    setDragOverItemId(null);
  };

  const handleQuickAddItem = () => {
    const trimmed = quickItemText.trim();
    if (!trimmed || !doc) return;

    const duplicateExists = doc.items.some(
      i => i.text.trim().toLowerCase() === trimmed.toLowerCase()
    );

    const doAdd = () => {
      const newItem: WorkspaceItem = {
        id: `added_quick_${Date.now()}`,
        text: trimmed,
        checked: false,
        indent: 0,
        listType: 'checklist',
        style: {},
        collapsed: false
      };
      onUpdateItems([...doc.items, newItem]);
      setQuickItemText('');
    };

    if (duplicateExists) {
      setLocalPendingDuplicate({
        text: trimmed,
        onConfirm: () => {
          doAdd();
          setLocalPendingDuplicate(null);
        }
      });
    } else {
      doAdd();
    }
  };

  // Checklist ticking
  const toggleChecked = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateItems(doc.items.map(item => item.id === itemId ? {
      ...item,
      checked: !item.checked
    } : item));
  };

  // Add tag metadata
  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const val = e.currentTarget.value.trim();
    if (e.key === 'Enter' && val) {
      if (!doc.tags.includes(val)) {
        onUpdateMetadata({ tags: [...doc.tags, val] });
      }
      e.currentTarget.value = '';
    }
  };

  const handleRemoveTag = (tag: string) => {
    onUpdateMetadata({ tags: doc.tags.filter(t => t !== tag) });
  };

  // Attachments Submitter
  const handleAddAttachmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attachName.trim()) return;

    const newAttach = {
      id: `at_${Date.now()}`,
      name: attachName.trim(),
      type: attachType,
      url: attachUrl.trim() || '#',
      content: attachNoteText.trim()
    };

    onUpdateMetadata({
      attachments: [...doc.attachments, newAttach]
    });

    // Reset Form
    setAttachName('');
    setAttachUrl('');
    setAttachNoteText('');
    setShowAttachPopover(false);
  };

  const handleRemoveAttachment = (id: string) => {
    onUpdateMetadata({
      attachments: doc.attachments.filter(a => a.id !== id)
    });
  };

  // Toggle Password Locker Setup
  const handleApplyLockSecurity = () => {
    const val = passwordInput.trim();
    if (val) {
      onUpdateMetadata({
        isLocked: true,
        password: val
      });
      setPasswordRequiredText(val); // Keep unlocked for current creator
      setPasswordInput('');
      setIsLocking(false);
    }
  };

  const handleUnlockAndPermanentlyClear = () => {
    onUpdateMetadata({
      isLocked: false,
      password: ''
    });
    setPasswordRequiredText('');
  };

  // Context Items helper executors
  const contextAction = (type: string, id: string) => {
    if (type === 'delete') {
      onUpdateItems(doc.items.filter(i => i.id !== id));
    } else if (type === 'duplicate') {
      const idx = doc.items.findIndex(i => i.id === id);
      if (idx !== -1) {
        const copy = { ...JSON.parse(JSON.stringify(doc.items[idx])), id: `at_clone_${Date.now()}` };
        const updated = [...doc.items];
        updated.splice(idx + 1, 0, copy);
        onUpdateItems(updated);
      }
    } else if (type === 'indent') {
      onUpdateItems(doc.items.map(i => i.id === id ? { ...i, indent: Math.min(5, i.indent + 1) } : i));
    } else if (type === 'outdent') {
      onUpdateItems(doc.items.map(i => i.id === id ? { ...i, indent: Math.max(0, i.indent - 1) } : i));
    } else if (type === 'toggle_check') {
      onUpdateItems(doc.items.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
    } else if (type.startsWith('priority_')) {
      const p = type.split('_')[1] as ListDoc['priority'];
      onUpdateMetadata({ priority: p });
    }
    setContextMenu(null);
  };

  const currentCategory = categories.find(c => c.id === doc.categoryId);
  const isShoppingTheme = currentCategory?.name?.toLowerCase() === 'shopping';

  let paperStyle: React.CSSProperties = {};
  let paperClasses = "flex-1 bg-white dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800/80 rounded-xl shadow-lg p-5 lg:p-8 flex flex-col relative transition-all duration-300";

  if (isShoppingTheme) {
    paperClasses = "flex-1 border rounded-xl shadow-2xl p-5 lg:p-8 pl-14 lg:pl-16 flex flex-col relative transition-all duration-300 " + 
      "bg-[#fdfbf7] dark:bg-[#1e1d1a] border-[#ebdcb9] dark:border-[#383321]";
    
    paperStyle = {
      backgroundImage: 'linear-gradient(to bottom, transparent 27px, rgba(14, 116, 144, 0.08) 27px, rgba(14, 116, 144, 0.08) 28px, transparent 28px)',
      backgroundSize: '100% 28px',
      boxShadow: 'inset 3.25rem 0 0 -3.15rem rgba(220, 38, 38, 0.25)',
    };
  }

  return (
    <div 
      className={`flex-1 flex flex-col h-full overflow-y-auto font-sans p-4 lg:p-6 transition-colors duration-300 ${
        isShoppingTheme 
          ? 'bg-[#edf1f2] dark:bg-[#100f0f] bg-radial from-neutral-100 to-[#e2ebf0] dark:from-neutral-950 dark:to-neutral-900' 
          : 'bg-neutral-200/40 dark:bg-neutral-900/40'
      }`}
      ref={workspaceRef}
      id="workspace-primary-container"
    >
      
      {/* WORD FIND-IN-DOCUMENT RIBBON */}
      {showFindBar && (
        <div className="bg-white dark:bg-neutral-950 border border-neutral-205 dark:border-neutral-800 rounded-xl p-3 mb-4 flex items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-1 duration-100">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <span className="text-xs font-semibold tracking-wide uppercase text-neutral-400 shrink-0 select-none">
              Find In List:
            </span>
            <input
              ref={findInputRef}
              type="text"
              value={findQuery}
              onChange={(e) => {
                setFindQuery(e.target.value);
                setCurrentMatchIndex(0);
              }}
              placeholder="Start searching for content details..."
              className="bg-neutral-50 dark:bg-neutral-900 text-xs text-neutral-850 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 flex-1 min-w-0 font-medium"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleFindNext();
                } else if (e.key === 'Escape') {
                  setShowFindBar(false);
                  setFindQuery('');
                }
              }}
            />
            {findQuery && (
              <span className="text-[11px] font-mono font-bold bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full text-neutral-500 shrink-0 select-none">
                {matchingItemIds.length > 0 ? `${currentMatchIndex + 1} of ${matchingItemIds.length}` : '0 of 0 matches'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleFindPrev}
              disabled={matchingItemIds.length <= 1}
              className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg disabled:opacity-50 transition-colors"
              title="Previous Match (Shift+Enter)"
            >
              <ChevronUp className="w-5 h-5 text-neutral-500" />
            </button>
            <button
              type="button"
              onClick={handleFindNext}
              disabled={matchingItemIds.length <= 1}
              className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg disabled:opacity-50 transition-colors"
              title="Next Match (Enter)"
            >
              <ChevronDown className="w-5 h-5 text-neutral-500" />
            </button>
            <div className="w-[1px] h-4 bg-neutral-200 dark:bg-neutral-700 mx-1" />
            <button
              type="button"
              onClick={() => {
                setShowFindBar(false);
                setFindQuery('');
              }}
              className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md text-neutral-450 hover:text-red-500 transition-colors font-bold text-xs font-mono px-2"
              title="Close and Clear finder"
            >
              Close ×
            </button>
          </div>
        </div>
      )}
        {/* 1. DOCUMENT TOP METADATA PANEL CARD */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800/80 rounded-xl shadow-sm p-4 lg:p-5 mb-5 space-y-4">
        
        {/* Document Header Name & Priority Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {isPresenterMode ? (
            <h2 className="flex-1 text-base lg:text-lg font-bold text-neutral-800 dark:text-neutral-100 px-2 py-1.5 align-middle select-text">
              {doc.name}
            </h2>
          ) : (
            <input
              type="text"
              value={doc.name}
              onChange={(e) => onUpdateMetadata({ name: e.target.value })}
              className="flex-1 text-base lg:text-lg font-bold tracking-tight bg-transparent text-neutral-800 dark:text-neutral-100 hover:bg-neutral-100/50 dark:hover:bg-neutral-900/50 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-xl transition-all"
              title="Edit Document Name"
            />
          )}

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode vs Editor Mode Toggle */}
            <div className="relative">
              <button
                onClick={() => setIsPresenterMode(!isPresenterMode)}
                type="button"
                className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all border flex items-center gap-1.5 cursor-pointer ${
                  isPresenterMode 
                    ? 'bg-indigo-650 text-white border-indigo-605 shadow-sm' 
                    : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-605 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/55'
                } ${
                  isTutorialDoc && activeTutorialStep === 3
                    ? 'ring-4 ring-indigo-500 animate-bounce bg-indigo-55 dark:bg-indigo-950 font-black'
                    : ''
                }`}
                title="Toggle View Mode (Allows ticking checkboxes, hides editing sliders/inputs)"
              >
                {isPresenterMode ? (
                  <>
                    <Eye className="w-3.5 h-3.5 text-white animate-pulse" />
                    <span>View Mode (Active Checkboxes, No Edit Toolbars)</span>
                  </>
                ) : (
                  <>
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Editor Mode</span>
                  </>
                )}
              </button>
              {isTutorialDoc && activeTutorialStep === 3 && (
                <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-indigo-650 text-white text-[9px] font-black px-2.5 py-1 rounded shadow-lg whitespace-nowrap z-50 animate-pulse uppercase tracking-wider">
                  ✨ Click here for View Mode!
                </div>
              )}
            </div>

            {/* Priority Selector */}
            <select
              value={doc.priority}
              disabled={isPresenterMode}
              onChange={(e) => onUpdateMetadata({ priority: e.target.value as ListDoc['priority'] })}
              className={`text-xs uppercase font-mono font-bold tracking-wide rounded px-2.5 py-1.5 focus:outline-none disabled:opacity-75 ${
                doc.priority === 'high' 
                  ? 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 border border-red-200/50 dark:border-red-905/30'
                  : doc.priority === 'medium'
                  ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-905/30'
                  : doc.priority === 'low'
                  ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 border border-blue-205/50 dark:border-blue-905/30'
                  : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <option value="none">Priority: None</option>
              <option value="low">Priority: Low</option>
              <option value="medium">Priority: Med</option>
              <option value="high">Priority: High</option>
            </select>

            {/* Category Selector */}
            <select
              value={doc.categoryId}
              disabled={isPresenterMode}
              onChange={(e) => onUpdateMetadata({ categoryId: e.target.value })}
              className="text-xs font-semibold bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-800 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-75"
            >
              <option value="">No Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            {/* Password security toggle */}
            {doc.password ? (
              <button
                onClick={handleUnlockAndPermanentlyClear}
                className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 text-xs py-1 px-2.5 rounded hover:bg-red-100 transition-colors flex items-center space-x-1 font-semibold"
                title={`${doc.name} secure protection configured. Click to release password locking.`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Locked</span>
              </button>
            ) : (
              <div className="relative">
                {isLocking ? (
                  <div className="absolute right-0 top-0 mt-8 w-48 p-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg shadow-xl z-50 mt-1 flex flex-col gap-1.5">
                    <input
                      type="password"
                      placeholder="Set Lock code..."
                      className="border border-neutral-200 dark:border-neutral-800 px-2 py-1 text-xs bg-neutral-50 dark:bg-neutral-950 w-full rounded focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleApplyLockSecurity();
                      }}
                      onChange={(e) => setPasswordInput(e.target.value)}
                    />
                    <div className="flex gap-1">
                      <button 
                        onClick={handleApplyLockSecurity}
                        className="bg-blue-600 text-white rounded text-[10px] uppercase font-bold py-1 px-1.5 flex-1 hover:bg-blue-700"
                      >
                        Set
                      </button>
                      <button 
                        onClick={() => setIsLocking(false)}
                        className="bg-neutral-200 dark:bg-neutral-800 rounded text-[10px] uppercase font-bold py-1 px-1.5 flex-1 hover:bg-neutral-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => setIsLocking(!isLocking)}
                  className="bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 font-semibold text-xs border border-neutral-200 dark:border-neutral-800 rounded py-1 px-2.5 transition-all flex items-center space-x-1"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock List</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Due Calendar and Tag additions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          
          {/* Due dates and scheduler */}
          <div className="flex items-center space-x-2 border border-neutral-100 dark:border-neutral-900 p-2.5 rounded-lg bg-neutral-50/50 dark:bg-neutral-900/20">
            <Calendar className="w-4 h-4 text-neutral-400 mr-1.5 shrink-0" />
            <div className="flex flex-col flex-1">
              <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Due Schedule</span>
              <input
                type="date"
                disabled={isPresenterMode}
                value={doc.dueDate || ''}
                onChange={(e) => onUpdateMetadata({ dueDate: e.target.value })}
                className="bg-transparent text-neutral-700 dark:text-neutral-300 font-medium focus:outline-none w-full p-0 border-none cursor-pointer disabled:opacity-75"
              />
            </div>
          </div>

          {/* Tags assignment input */}
          <div className="flex flex-col border border-neutral-100 dark:border-neutral-900 p-2.5 rounded-lg bg-neutral-50/50 dark:bg-neutral-900/20 justify-center">
            <div className="flex items-center space-x-1">
              <Tag className="w-3.5 h-3.5 text-neutral-400 mr-1" />
              <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Document Tags</span>
            </div>
            
            {/* Embedded Tags Bubble */}
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              {doc.tags.map(t => (
                <span 
                  key={t} 
                  className="bg-blue-100/50 dark:bg-blue-950/20 border border-blue-200/50 dark:border-blue-900/30 text-blue-700 dark:text-blue-400 px-1.5 py-0.5 rounded text-[10px] font-semibold flex items-center space-x-0.5"
                >
                  <span>{t}</span>
                  {!isPresenterMode && (
                    <button 
                      onClick={() => handleRemoveTag(t)}
                      className="hover:bg-blue-200 dark:hover:bg-blue-900 rounded p-0.5 cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}
              {!isPresenterMode && (
                <input
                  type="text"
                  placeholder="New tag..."
                  onKeyDown={handleAddTag}
                  className="flex-1 bg-transparent text-[11px] placeholder-neutral-400 focus:outline-none py-0.5 max-w-[100px]"
                />
              )}
            </div>

            {/* Suggested Tags Addition */}
            {!isPresenterMode && (
              <div className="flex flex-wrap gap-1 mt-2 items-center select-none text-[9px] text-neutral-400">
                <span className="font-semibold uppercase tracking-wider">Suggested:</span>
                {['electronics', 'hobby', 'work', 'personal', 'shopping', 'health'].map(suggestedTag => {
                  const alreadyHas = doc.tags.includes(suggestedTag);
                  if (alreadyHas) return null;
                  return (
                    <button
                      key={suggestedTag}
                      type="button"
                      onClick={() => onUpdateMetadata({ tags: [...doc.tags, suggestedTag] })}
                      className="bg-white hover:bg-blue-50 dark:bg-neutral-950 dark:hover:bg-blue-955/20 text-neutral-600 dark:text-neutral-400 hover:text-blue-600 px-1.5 py-0.5 rounded border border-neutral-200 dark:border-neutral-800 cursor-pointer transition-all font-mono"
                    >
                      +{suggestedTag}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* List Description/Notes Text area */}
        <div className="flex flex-col space-y-1">
          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1.5 p-0.5">
            <FileText className="w-3.5 h-3.5 text-neutral-400" />
            <span>General Notes & Synopsis</span>
          </label>
          {isPresenterMode ? (
            doc.notes ? (
              <div className="w-full border border-neutral-150 dark:border-neutral-800/80 p-3 rounded-lg bg-neutral-50/20 dark:bg-neutral-900/10 text-xs text-neutral-700 dark:text-neutral-300 leading-normal font-serif italic text-left select-text">
                {doc.notes}
              </div>
            ) : null
          ) : (
            <textarea
              value={doc.notes}
              onChange={(e) => onUpdateMetadata({ notes: e.target.value })}
              placeholder="Document notes... E.g., This document details the engineering release checklists."
              className="w-full border border-neutral-200 dark:border-neutral-800/80 p-2 rounded-lg bg-neutral-50/40 dark:bg-neutral-950 text-xs text-neutral-700 dark:text-neutral-300 leading-normal focus:outline-none focus:ring-1 focus:ring-blue-500"
              rows={2}
            />
          )}
        </div>
      </div>

      {/* Interactive Onboarding Tutorial Companion Card */}
      {isTutorialDoc && setActiveTutorialStep && (
        <div className="bg-gradient-to-r from-blue-50/90 to-indigo-50/90 dark:from-indigo-950/25 dark:to-neutral-950 border border-blue-200 dark:border-indigo-900/60 rounded-xl p-4 mb-5 shadow-xs relative overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150 text-left">
          {/* Decorative background visual */}
          <div className="absolute right-3 top-3 opacity-15 pointer-events-none select-none">
            <Sparkles className="w-16 h-16 text-indigo-600 dark:text-indigo-400" />
          </div>

          <div className="flex items-center space-x-2 mb-2">
            <div className="bg-indigo-600 text-white rounded-full p-1 text-[9px] px-2 font-mono font-black shadow-xs tracking-tight">
              TUTORIAL
            </div>
            <h3 className="text-sm font-extrabold text-indigo-950 dark:text-indigo-200 font-sans tracking-tight">
              Interactive Onboarding Tutorial Companion
            </h3>
          </div>

          {/* Step Title & Instruction */}
          <div className="mb-3">
            <div className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-0.5">
              Step {activeTutorialStep + 1} of 5: {TUTORIAL_STEPS[activeTutorialStep]?.title}
            </div>
            <p className="text-xs text-neutral-800 dark:text-neutral-300 font-medium leading-relaxed font-sans max-w-2xl select-text">
              {TUTORIAL_STEPS[activeTutorialStep]?.description}
            </p>
            <div className="mt-2 bg-white/60 dark:bg-neutral-900/40 p-2.5 rounded-lg border border-indigo-100 dark:border-indigo-950/70 text-[11px] text-indigo-900/80 dark:text-indigo-300 italic flex items-start gap-1.5 font-medium select-text">
              <span className="font-bold shrink-0 not-italic">✨ Pro Tip:</span>
              <span>{TUTORIAL_STEPS[activeTutorialStep]?.actionHint}</span>
            </div>
          </div>

          {/* Buttons and Progress Indicators */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-indigo-100/30 dark:border-indigo-900/20">
            {/* Steps Navigation Pips */}
            <div className="flex items-center space-x-1.5">
              {TUTORIAL_STEPS.map((step, idx) => {
                const isCompleted = idx < activeTutorialStep;
                const isActive = idx === activeTutorialStep;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveTutorialStep(idx)}
                    className={`w-6 h-6 rounded-lg text-[10px] font-extrabold flex items-center justify-center transition-all cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : isActive
                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-300 dark:ring-indigo-900 shadow-sm'
                        : 'bg-neutral-200/50 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-850 text-neutral-500 dark:text-neutral-400'
                    }`}
                    title={`Jump to step ${idx + 1}`}
                  >
                    {isCompleted ? "✓" : idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Control Buttons */}
            <div className="flex items-center space-x-2">
              {activeTutorialStep > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTutorialStep(prev => prev - 1)}
                  className="text-[11px] font-bold px-3 py-1.5 rounded-lg bg-neutral-200/50 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-850 text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
                >
                  ◀ Back
                </button>
              )}

              {/* Step 5 Custom button: Launch Print */}
              {activeTutorialStep === 4 && (
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenPreview) {
                      onOpenPreview();
                    }
                  }}
                  className="text-[11px] font-black uppercase px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-705 text-white shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer animate-pulse"
                >
                  <span>🚀 Launch export options</span>
                </button>
              )}

              {activeTutorialStep < TUTORIAL_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveTutorialStep(prev => prev + 1)}
                  className="text-[11px] font-extrabold px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs hover:shadow-sm transition-colors cursor-pointer"
                >
                  Skip ➔
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateMetadata({ tags: ['tutorial-completed'] });
                  }}
                  className="text-[11px] font-black uppercase px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs hover:shadow-sm transition-colors cursor-pointer"
                >
                  Finish Tutorial 🎉
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. THE PHYSICAL WRITING PAGE SHEET */}
      <div 
        className={paperClasses}
        style={paperStyle}
        id="word-paper-canvas"
      >
        {/* Empty Canvas Indicator */}
        {doc.items.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center p-8 text-center bg-neutral-50/30 dark:bg-neutral-900/10 rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800">
            <FileText className="w-10 h-10 text-neutral-300 mb-2" />
            <h4 className="font-semibold text-neutral-700 dark:text-neutral-300 text-xs">A completely blank page</h4>
            <p className="text-[11px] text-neutral-400 max-w-xs mt-1 leading-relaxed">
              Drag list items directly from the Raw Builder Panel or type text lines below. You can also import templates.
            </p>
          </div>
        ) : (
          /* SCRIPT EDITOR ROWS CONTAINER */
          <div className="space-y-1.5 flex-1 select-none">
            {doc.items.map((item, index) => {
              // Filters checking
              const isChecked = item.checked;
              if (hideCompletedMode === 'hide-completed' && isChecked) return null;
              if (hideCompletedMode === 'only-incomplete' && isChecked) return null;
              
              // Ancestry nesting hide rules
              if (isHiddenByCollapse(item)) return null;

              const isEditing = editingItemId === item.id;
              const isSelected = selectedIds.includes(item.id);
              const parentArrow = hasChildren(item);

              // Inline styles extraction
              const textStyles: React.CSSProperties = {
                fontWeight: item.style.bold ? 'bold' : 'normal',
                fontStyle: item.style.italic ? 'italic' : 'normal',
                textDecoration: [
                  item.style.underline ? 'underline' : '',
                  item.style.strikethrough ? 'line-through' : ''
                ].filter(Boolean).join(' ') || undefined,
                color: item.style.color || undefined,
                backgroundColor: item.style.highlight || undefined,
                fontSize: item.style.fontSize || undefined,
                fontFamily: item.style.fontFamily || undefined,
                textAlign: item.style.align || undefined,
              } as React.CSSProperties;

              return (
                <div
                  key={item.id}
                  id={`item-${item.id}`}
                  draggable={!isPresenterMode}
                  onDragStart={(e) => !isPresenterMode && handleDragStart(e, item.id)}
                  onDragOver={(e) => !isPresenterMode && handleDragOver(e, item.id)}
                  onDrop={(e) => !isPresenterMode && handleDrop(e, item.id)}
                  onContextMenu={(e) => !isPresenterMode && handleContextMenu(e, item.id)}
                  className={`group flex items-start gap-1 py-1.5 px-2 rounded-lg relative ${
                    isPresenterMode ? 'cursor-default' : 'cursor-pointer'
                  } select-none transition-all duration-100 ${
                    isSelected && !isPresenterMode
                      ? 'bg-blue-50/50 dark:bg-blue-950/20 border-l-4 border-blue-500' 
                      : dragOverItemId === item.id && !isPresenterMode
                      ? 'border-t-2 border-dashed border-blue-500 bg-blue-100/10'
                      : 'hover:bg-neutral-50 dark:hover:bg-neutral-900/50 border-l-4 border-transparent'
                  }`}
                  style={{ marginLeft: `${item.indent * INDENT_MULTIPLIER}px` }}
                  onClick={(e) => {
                    if (isPresenterMode) return;
                    if (e.ctrlKey || e.metaKey) {
                      onSelectIds(
                        selectedIds.includes(item.id) 
                          ? selectedIds.filter(i => i !== item.id) 
                          : [...selectedIds, item.id]
                      );
                    } else {
                      onSelectIds([item.id]);
                    }
                  }}
                >
                  
                  {/* Draggable Reorder Handle icon on hover - Hidden in Presenter mode */}
                  {!isPresenterMode && (
                    <div 
                      className="opacity-0 group-hover:opacity-100 cursor-move text-neutral-400 absolute left-1 top-1/2 -translate-y-1/2 -translate-x-3.5 p-0.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 shrink-0 transition-opacity"
                      title="Drag grip to reorder row card inside Workspace"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </div>
                  )}

                  {/* Bullet Nesting Collapse/Expand Arrow Action */}
                  <div className="w-4 h-4 flex items-center justify-center mr-1 shrink-0">
                    {parentArrow && (
                      <button
                        type="button"
                        onClick={(e) => toggleCollapse(item.id, e)}
                        className="text-neutral-500 dark:text-neutral-400 p-0.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded"
                        title={item.collapsed ? "Expand sub-items" : "Collapse nested sub-hierarchy"}
                      >
                        {item.collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    )}
                  </div>

                  {/* LIST ROW ICON / SELECTOR SYMBOL */}
                  <div className="w-5 h-5 flex items-center justify-center shrink-0 mr-1.5 font-mono text-[13px] font-bold text-neutral-500 dark:text-neutral-400 relative">
                    {item.listType === 'checklist' ? (
                      <>
                        <button 
                          type="button" 
                          onClick={(e) => toggleChecked(item.id, e)}
                          className={`p-0.5 rounded transition-all focus:outline-none ${
                            isTutorialDoc && activeTutorialStep === 0 && (item.id === 't_3' || item.id === 't_4')
                              ? 'ring-4 ring-indigo-500/80 animate-bounce bg-indigo-100 dark:bg-indigo-950/40 p-1 scale-110 z-10'
                              : ''
                          }`}
                        >
                          {item.checked ? (
                            <CheckCircle2 className="w-4.5 h-4.5 text-green-600 dark:text-green-500 fill-green-50 dark:fill-green-950/10" />
                          ) : (
                            <Circle className="w-4.5 h-4.5 text-neutral-400 hover:text-neutral-600" />
                          )}
                        </button>
                        {isTutorialDoc && activeTutorialStep === 0 && item.id === 't_4' && !item.checked && (
                          <div className="absolute left-8 bg-indigo-650 text-white text-[9px] font-black px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-30 animate-pulse pointer-events-none uppercase tracking-wider">
                            👈 Click here to tick!
                          </div>
                        )}
                      </>
                    ) : (
                      <span>{getListItemPrefix(item, index)}</span>
                    )}
                  </div>

                  {/* EDITABLE TEXT NODE VALUE */}
                  <div className="flex-1 min-w-0" style={{ textAlign: item.style.align || 'left' }}>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editingItemText}
                        onChange={(e) => setEditingItemText(e.target.value)}
                        style={textStyles}
                        className="w-full bg-white dark:bg-neutral-900 border border-blue-500 focus:outline-none px-2 py-1 text-xs text-neutral-800 dark:text-white rounded font-medium"
                        onClick={(e) => e.stopPropagation()}
                        onBlur={() => handleFinishEdit(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleFinishEdit(item.id);
                          if (e.key === 'Escape') setEditingItemId(null);
                        }}
                        autoFocus
                      />
                    ) : (
                      <div className="flex flex-col relative">
                        <div 
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            if (!isPresenterMode) {
                              handleStartEdit(item);
                            }
                          }}
                          style={textStyles}
                          className={`text-neutral-700 dark:text-neutral-300 break-words leading-relaxed select-none ${
                            item.checked && item.listType === 'checklist'
                              ? 'line-through text-neutral-400 dark:text-neutral-500'
                              : ''
                          }`}
                        >
                          {item.style.subscript ? (
                            <sub>{renderHighlightedText(item.text, findQuery)}</sub>
                          ) : item.style.superscript ? (
                            <sup>{renderHighlightedText(item.text, findQuery)}</sup>
                          ) : (
                            renderHighlightedText(item.text, findQuery)
                          )}
                        </div>
                        {isTutorialDoc && activeTutorialStep === 1 && item.id === 't_6' && (
                          <div className="absolute left-0 -bottom-6 bg-blue-600 text-white text-[9px] font-black px-2 py-0.5 rounded shadow-lg animate-pulse uppercase tracking-wider z-20 pointer-events-none">
                            ☝️ Double-click to select, then press Tab key on keyboard!
                          </div>
                        )}

                        {/* LINE ITEM WIDGET PILLS DISPLAY */}
                        {(item.urgency && item.urgency !== 'none' || item.dueDate || item.link || (item.valueQuantity !== undefined)) && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-1 select-none" onClick={(e) => e.stopPropagation()}>
                            {/* Value / Dimension Widget Pill */}
                            {item.valueQuantity !== undefined && (
                              <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-900/30">
                                <span>{item.valueQuantity} {item.valueUnit || ''}</span>
                              </span>
                            )}

                            {/* Urgency Widget Pill */}
                            {item.urgency && item.urgency !== 'none' && (
                              <span className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold border transition-colors ${
                                item.urgency === 'high' 
                                  ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border-red-200/50 dark:border-red-900/30' 
                                  : item.urgency === 'medium'
                                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/30'
                                  : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/30'
                              }`}>
                                <AlertCircle className="w-2.5 h-2.5" />
                                <span className="capitalize">{item.urgency} Urgency</span>
                              </span>
                            )}

                            {/* Due Scheduled Date Pill */}
                            {item.dueDate && (
                              <span className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold border ${
                                (() => {
                                  if (!item.dueDate) return false;
                                  const today = new Date();
                                  today.setHours(0,0,0,0);
                                  const d = new Date(item.dueDate);
                                  return d.getTime() < today.getTime() && !item.checked;
                                })()
                                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/50 dark:border-rose-900/30'
                                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/30'
                              }`}>
                                <Calendar className="w-2.5 h-2.5" />
                                <span>Due: {item.dueDate}{item.dueTime ? ` @ ${item.dueTime}` : ''}</span>
                              </span>
                            )}

                            {/* Attached Hyperlink address */}
                            {item.link && (
                              <a
                                href={item.link.startsWith('http') ? item.link : `https://${item.link}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                referrerPolicy="no-referrer"
                                className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-purple-50 dark:bg-purple-950/40 text-purple-750 dark:text-purple-400 border border-purple-200/50 dark:border-purple-900/30 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-all cursor-pointer"
                                title={`Open URL: ${item.link}`}
                              >
                                <LinkIcon className="w-2.5 h-2.5" />
                                <span className="truncate max-w-[140px]">{item.link.replace(/https?:\/\/(www\.)?/, '')}</span>
                                <ExternalLink className="w-2.5 h-2.5 opacity-65" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Config Widgets button - Always visible for discoverability, hidden in Presenter Mode */}
                  {!isPresenterMode && (
                    <div className="flex items-center pr-1 shrink-0 ml-1 select-none">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setWidgetPopoverItemId(widgetPopoverItemId === item.id ? null : item.id);
                        }}
                        type="button"
                        className={`p-1.5 rounded transition-all cursor-pointer border relative ${
                          widgetPopoverItemId === item.id 
                            ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 border-blue-200 dark:border-blue-900' 
                            : 'text-neutral-400 hover:text-blue-500 hover:bg-neutral-100 dark:hover:bg-neutral-900 border-neutral-150 dark:border-neutral-805'
                        } ${
                          isTutorialDoc && activeTutorialStep === 2 && item.id === 't_8' && widgetPopoverItemId !== 't_8'
                            ? 'ring-4 ring-indigo-505 animate-bounce bg-indigo-100 dark:bg-indigo-950 scale-110 z-10 font-bold'
                            : ''
                        }`}
                        title="Add/Edit Row Widgets & Detailed Notes (Click here to customize date, priority, links, etc.)"
                      >
                        <Sliders className="w-3.5 h-3.5" />
                        {isTutorialDoc && activeTutorialStep === 2 && item.id === 't_8' && widgetPopoverItemId !== 't_8' && (
                          <div className="absolute right-8 top-0 bg-indigo-650 text-white text-[9px] font-black px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-30 animate-pulse pointer-events-none uppercase tracking-wider">
                            👈 Tap here to configure metrics!
                          </div>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Context menu/action button right hand side - Hidden in Presenter Mode */}
                  {!isPresenterMode && (
                    <div className="opacity-0 group-hover:opacity-100 flex items-center pr-1 shrink-0 ml-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleContextMenu(e, item.id);
                        }}
                        type="button"
                        className="p-1 rounded text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                        title="Row Options"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* ROW WIDGETS CONFIGURATION POP-PAD FIELD PANEL */}
                  {widgetPopoverItemId === item.id && (
                    <div 
                      className="absolute left-6 mt-9 w-72 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-4.5 rounded-xl shadow-2xl z-45 flex flex-col gap-3 text-xs text-neutral-700 dark:text-neutral-300 animate-in fade-in slide-in-from-top-2 duration-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between border-b border-neutral-150 dark:border-neutral-800 pb-2">
                        <span className="font-bold text-[10px] uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-blue-500" />
                          <span>Row Item Widgets Manager</span>
                        </span>
                        <button 
                          type="button"
                          onClick={() => setWidgetPopoverItemId(null)}
                          className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 text-sm font-semibold"
                        >
                          ×
                        </button>
                      </div>

                      {/* Urgency selection */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Urgency Level</label>
                        <div className="grid grid-cols-4 gap-1">
                          {(['none', 'low', 'medium', 'high'] as const).map((urg) => (
                            <button
                              key={urg}
                              type="button"
                              onClick={() => {
                                onUpdateItems(doc.items.map(i => i.id === item.id ? { ...i, urgency: urg } : i));
                              }}
                              className={`py-1 rounded text-[9px] uppercase font-mono font-bold transition-all border ${
                                (item.urgency || 'none') === urg
                                  ? urg === 'high' ? 'bg-red-650 text-white border-red-605' :
                                    urg === 'medium' ? 'bg-amber-500 text-neutral-905 border-amber-505' :
                                    urg === 'low' ? 'bg-blue-600 text-white border-blue-605' :
                                    'bg-neutral-800 text-white border-neutral-800 dark:bg-neutral-200 dark:text-neutral-900'
                                  : 'bg-neutral-50 dark:bg-neutral-900/40 border-neutral-200 dark:border-neutral-850 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                              }`}
                            >
                              {urg}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Date-time calendars */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Due Date</label>
                          <input
                            type="date"
                            value={item.dueDate || ''}
                            onChange={(e) => {
                              onUpdateItems(doc.items.map(i => i.id === item.id ? { ...i, dueDate: e.target.value || undefined } : i));
                            }}
                            className="border border-neutral-200 dark:border-neutral-800 px-2 py-1 bg-neutral-50 dark:bg-neutral-900 rounded focus:outline-none w-full text-[11px]"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Due Time</label>
                          <input
                            type="time"
                            value={item.dueTime || ''}
                            onChange={(e) => {
                              onUpdateItems(doc.items.map(i => i.id === item.id ? { ...i, dueTime: e.target.value || undefined } : i));
                            }}
                            className="border border-neutral-200 dark:border-neutral-800 px-2 py-1 bg-neutral-50 dark:bg-neutral-900 rounded focus:outline-none w-full text-[11px]"
                          />
                        </div>
                      </div>

                      {/* External URL link address */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Attach Web Link</label>
                        <input
                          type="text"
                          placeholder="e.g. www.google.com"
                          value={item.link || ''}
                          onChange={(e) => {
                            onUpdateItems(doc.items.map(i => i.id === item.id ? { ...i, link: e.target.value || undefined } : i));
                          }}
                          className="border border-neutral-200 dark:border-neutral-800 px-2 py-1 bg-neutral-50 dark:bg-neutral-900 rounded focus:outline-none text-[11px]"
                        />
                      </div>

                      {/* Value Widget Custom Quantity / Measurement Unit */}
                      <div className="flex flex-col gap-1 border-t border-neutral-150 dark:border-neutral-800 pt-2 pb-1">
                        <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Quantity & unit measurement</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            step="any"
                            placeholder="Value (e.g. 10)"
                            value={item.valueQuantity !== undefined ? item.valueQuantity : ''}
                            onChange={(e) => {
                              const num = e.target.value === '' ? undefined : parseFloat(e.target.value);
                              onUpdateItems(doc.items.map(i => i.id === item.id ? { ...i, valueQuantity: num } : i));
                            }}
                            className="border border-neutral-200 dark:border-neutral-800 px-2 py-1 bg-neutral-50 dark:bg-neutral-900 rounded focus:outline-none text-[11px] w-full"
                          />
                          <select
                            value={item.valueUnit || ''}
                            onChange={(e) => {
                              const s = e.target.value || undefined;
                              onUpdateItems(doc.items.map(i => i.id === item.id ? { ...i, valueUnit: s } : i));
                            }}
                            className={`border border-neutral-200 dark:border-neutral-800 px-2 py-1 bg-neutral-50 dark:bg-neutral-900 rounded focus:outline-none text-[11px] w-full ${
                              isTutorialDoc && activeTutorialStep === 2 && item.id === 't_8'
                                ? 'ring-4 ring-indigo-505 bg-indigo-100 dark:bg-indigo-950 font-black animate-pulse'
                                : ''
                            }`}
                          >
                            <option value="">No Unit</option>
                            <option value="kg">kg</option>
                            <option value="g">g</option>
                            <option value="m">m</option>
                            <option value="cm">cm</option>
                            <option value="inches">inches</option>
                            <option value="pounds">pounds</option>
                            <option value="lbs">lbs</option>
                            <option value="pcs">pcs</option>
                            <option value="pieces">pieces</option>
                            <option value="bags">bags</option>
                            <option value="boxes">boxes</option>
                            <option value="bottles">bottles</option>
                            <option value="liters">liters</option>
                          </select>
                        </div>
                      </div>

                      {/* Clear and Submit row */}
                      <div className="flex justify-between items-center gap-1.5 mt-1 pt-2 border-t border-neutral-100 dark:border-neutral-850">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateItems(doc.items.map(i => i.id === item.id ? { 
                              ...i, 
                              dueDate: undefined, 
                              dueTime: undefined, 
                              urgency: undefined, 
                              link: undefined,
                              valueQuantity: undefined,
                              valueUnit: undefined
                            } : i));
                            setWidgetPopoverItemId(null);
                          }}
                          className="text-[9px] font-bold uppercase text-neutral-455 hover:text-red-500 transition-colors"
                        >
                          Clear
                        </button>

                        <button
                          type="button"
                          onClick={() => setWidgetPopoverItemId(null)}
                          className="bg-blue-600 hover:bg-blue-700 text-white rounded font-bold py-1 px-3 transition-colors text-[9px] uppercase tracking-wider"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

        {/* 3. ATTACHMENT ASSETS BOARD */}
        <div className="border-t border-neutral-100 dark:border-neutral-900/60 pt-5 mt-8 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-[11px] font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5 text-neutral-400" />
              <span>Attached Documents & Links ({doc.attachments.length})</span>
            </h5>
            
            {/* Popover toggle for adding attachments */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAttachPopover(!showAttachPopover)}
                className="text-[10px] bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 font-semibold py-1 px-2.5 rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-800 flex items-center space-x-1"
              >
                <Plus className="w-3 h-3" />
                <span>Attach Asset</span>
              </button>

              {showAttachPopover && (
                <form 
                  onSubmit={handleAddAttachmentSubmit}
                  className="absolute right-0 bottom-full mb-2 w-72 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-4 rounded-xl shadow-2xl z-50 flex flex-col gap-2.5 antialiased animate-in fade-in slide-in-from-bottom-2 duration-100 text-xs text-neutral-700 dark:text-neutral-300"
                >
                  <h6 className="font-bold text-[11px] uppercase tracking-wider text-neutral-400">Add Attachment</h6>
                  
                  {/* Selector type */}
                  <div className="grid grid-cols-4 gap-1">
                    {['link', 'file', 'image', 'note'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setAttachType(type as any)}
                        className={`py-1 text-[10px] font-bold capitalize border rounded transition-colors ${
                          attachType === type 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Asset Title / Name"
                    value={attachName}
                    onChange={(e) => setAttachName(e.target.value)}
                    className="border border-neutral-200 dark:border-neutral-800 px-2 py-1.5 rounded bg-neutral-50 dark:bg-neutral-950"
                  />

                  {attachType !== 'note' ? (
                    <input
                      type="text"
                      placeholder={attachType === 'image' ? 'Image image reference link url' : 'File or URL Address'}
                      value={attachUrl}
                      onChange={(e) => setAttachUrl(e.target.value)}
                      className="border border-neutral-200 dark:border-neutral-800 px-2 py-1.5 rounded bg-neutral-50 dark:bg-neutral-950"
                    />
                  ) : (
                    <textarea
                      placeholder="Enter details..."
                      rows={2}
                      value={attachNoteText}
                      onChange={(e) => setAttachNoteText(e.target.value)}
                      className="border border-neutral-200 dark:border-neutral-800 px-2 py-1.5 rounded bg-neutral-50 dark:bg-neutral-950 text-[11px]"
                    />
                  )}

                  <div className="flex gap-1.5 pt-1">
                    <button 
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded font-bold py-1 px-2.5 flex-1 transition-colors"
                    >
                      Attach
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setShowAttachPopover(false)}
                      className="bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded font-semibold py-1 px-2 flex-1 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Render Attachment bubbles row */}
          {doc.attachments.length === 0 ? (
            <span className="text-[10px] text-neutral-400 italic block">No linked resources on this page document.</span>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {doc.attachments.map((at) => {
                const Icon = at.type === 'link' ? ExternalLink : at.type === 'image' ? Image : FileText;
                return (
                  <div 
                    key={at.id}
                    className="p-2 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center space-x-2 min-w-0 pr-1">
                      <div className="bg-neutral-200 dark:bg-neutral-800 text-neutral-500 rounded p-1.5 shrink-0 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-neutral-700 dark:text-neutral-300 truncate tracking-tight">{at.name}</span>
                        {at.type === 'link' ? (
                          <a 
                            href={at.url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-[10px] text-blue-600 hover:underline flex items-center space-x-0.5 truncate"
                          >
                            <span>Visit URL link</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ) : at.type === 'note' ? (
                          <span className="text-[9px] text-neutral-400 truncate italic">{at.content}</span>
                        ) : (
                          <span className="text-[9px] text-neutral-400 truncate">{at.url}</span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveAttachment(at.id)}
                      type="button"
                      className="text-red-500 dark:text-red-400 p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 shrink-0 select-none transition-colors"
                      title="De-attach item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* 4. DRAG-OVER OR ROW CONTEXT FLOATING MENU */}
      {contextMenu && (
        <div 
          className="fixed bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-2xl py-1 z-50 text-xs w-48 font-sans animation bg-opacity-100"
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-900 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
            Row Actions
          </div>
          <button
            onClick={() => contextAction('toggle_check', contextMenu.itemId)}
            className="w-full text-left px-3.5 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-700 dark:text-neutral-300 hover:text-blue-600 flex justify-between items-center transition-colors"
          >
            <span>Toggle State</span>
            <span className="text-[9px] font-mono opacity-50">(Ctrl+Space)</span>
          </button>
          
          <button
            onClick={() => contextAction('indent', contextMenu.itemId)}
            className="w-full text-left px-3.5 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-700 dark:text-neutral-300 hover:text-blue-600 flex justify-between items-center transition-colors"
          >
            <span>Indent Line</span>
            <span className="text-[9px] font-mono opacity-50">(Tab)</span>
          </button>

          <button
            onClick={() => contextAction('outdent', contextMenu.itemId)}
            className="w-full text-left px-3.5 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-700 dark:text-neutral-300 hover:text-blue-600 flex justify-between items-center transition-colors"
          >
            <span>Outdent Line</span>
            <span className="text-[9px] font-mono opacity-50">(Sh+Tab)</span>
          </button>

          <div className="my-1 border-t border-neutral-100 dark:border-neutral-900" />

          <button
            onClick={() => contextAction('duplicate', contextMenu.itemId)}
            className="w-full text-left px-3.5 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-700 dark:text-neutral-300 hover:text-blue-600 flex justify-between items-center transition-colors"
          >
            <span>Duplicate Row</span>
            <span className="text-[9px] font-mono opacity-50">(Ctrl+D)</span>
          </button>

          <button
            onClick={() => contextAction('delete', contextMenu.itemId)}
            className="w-full text-left px-3.5 py-1.5 hover:bg-red-50 dark:hover:bg-red-950/10 text-red-600 dark:text-red-400 flex justify-between items-center transition-colors"
          >
            <span>Delete Row</span>
            <span className="text-[9px] font-mono opacity-40">(Delete)</span>
          </button>
        </div>
      )}

      {/* Local Duplicate Warning Modal */}
      {localPendingDuplicate && (
        <div 
          className="fixed inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center z-[110] p-4 animate-in fade-in duration-200"
          id="duplicate-item-workspace-modal"
        >
          <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-5 shadow-2xl max-w-sm w-full space-y-4 animate-in zoom-in-95 duration-200 text-left">
            <div className="flex items-center space-x-3 text-amber-600 dark:text-amber-500">
              <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/40 rounded-full flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-neutral-800 dark:text-neutral-100">
                  Duplicate Item Warning
                </h4>
                <span className="text-[9px] text-neutral-450 dark:text-neutral-500 font-mono tracking-wider">
                  EXACT MATCH ALERT
                </span>
              </div>
            </div>

            <p className="text-[11.5px] text-neutral-600 dark:text-neutral-350 leading-relaxed">
              An identical task already exists in this checklist:
              <span className="block mt-2 p-2 bg-neutral-50 dark:bg-neutral-905 rounded-xl font-mono text-[10.5px] font-bold text-neutral-800 dark:text-neutral-100 border border-neutral-100 dark:border-neutral-850 truncate">
                "{localPendingDuplicate.text}"
              </span>
            </p>

            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setLocalPendingDuplicate(null)}
                className="flex-1 h-9 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 text-neutral-600 dark:text-neutral-300 font-bold text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel Add
              </button>
              <button
                type="button"
                onClick={() => {
                  localPendingDuplicate.onConfirm();
                }}
                className="flex-1 h-9 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] uppercase tracking-wider transition-colors shadow-3xs cursor-pointer"
              >
                Confirm Add
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
