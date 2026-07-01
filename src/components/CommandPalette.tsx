import React, { useState, useEffect, useRef } from 'react';
import { Search, Sparkles, Keyboard, Check, Play, CornerDownLeft } from 'lucide-react';

interface CommandItem {
  id: string;
  name: string;
  description: string;
  category: string;
  shortcut?: string;
  keywords: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteAction: (actionId: string) => void;
}

export default function CommandPalette({ isOpen, onClose, onExecuteAction }: CommandPaletteProps) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands: CommandItem[] = [
    {
      id: 'new_doc',
      name: 'New Document List',
      description: 'Create a brand new empty list document.',
      category: 'File',
      shortcut: 'Ctrl + N',
      keywords: ['new', 'create', 'blank', 'list', 'document', 'add']
    },
    {
      id: 'save_doc',
      name: 'Save Document',
      description: 'Manually save current document and trigger backup snapshot.',
      category: 'File',
      shortcut: 'Ctrl + S',
      keywords: ['save', 'store', 'manual', 'persist', 'backup']
    },
    {
      id: 'export_doc',
      name: 'Export Options...',
      description: 'Export list to .lyst JSON, Markdown, Plain Text or HTML.',
      category: 'File',
      shortcut: 'Ctrl + E',
      keywords: ['export', 'download', 'markdown', 'json', 'html', 'text', 'txt', 'share']
    },
    {
      id: 'import_doc',
      name: 'Import List File (.lyst)',
      description: 'Upload and parse a compatible .lyst list file to workspace.',
      category: 'File',
      shortcut: 'Ctrl + I',
      keywords: ['import', 'upload', 'load', 'file', 'read']
    },
    {
      id: 'open_doc',
      name: 'Toggle Organizer Sidebar',
      description: 'Show or hide the folders, tags, and category list organizer.',
      category: 'View',
      shortcut: 'Ctrl + O',
      keywords: ['sidebar', 'explorer', 'folders', 'tags', 'organizer', 'toggle']
    },
    {
      id: 'toggle_builder',
      name: 'Toggle Raw Builder Panel',
      description: 'Open or close the multi-line raw list builder queue.',
      category: 'View',
      shortcut: 'Ctrl + Shift + B',
      keywords: ['builder', 'raw', 'queue', 'bulk', 'multi-line']
    },
    {
      id: 'print_doc',
      name: 'Print & Zoom Preview',
      description: 'Open the printable zoom document layout card.',
      category: 'View',
      shortcut: 'Ctrl + P',
      keywords: ['print', 'preview', 'zoom', 'fullscreen', 'modal']
    },
    {
      id: 'bold',
      name: 'Bold Row Text Style',
      description: 'Toggle bold formatting weight on currently selected row lines.',
      category: 'Format',
      shortcut: 'Ctrl + B',
      keywords: ['bold', 'style', 'text', 'weight', 'heavy', 'thick']
    },
    {
      id: 'italic',
      name: 'Italic Row Text Style',
      description: 'Toggle italic font posture on currently selected row lines.',
      category: 'Format',
      shortcut: 'Ctrl + I',
      keywords: ['italic', 'style', 'text', 'slant', 'oblique']
    },
    {
      id: 'underline',
      name: 'Underline Row Text Style',
      description: 'Draw or clear underline formatting decoration on selected row lines.',
      category: 'Format',
      shortcut: 'Ctrl + U',
      keywords: ['underline', 'style', 'text', 'decoration', 'line']
    },
    {
      id: 'strikethrough',
      name: 'Strikethrough Row Text',
      description: 'Toggle crossed-out line-through styling on selected lines.',
      category: 'Format',
      shortcut: 'Ctrl + Shift + S',
      keywords: ['strike', 'crossing', 'line', 'delete', 'done', 'strikethrough']
    },
    {
      id: 'indent',
      name: 'Increase Indent (Shift Right)',
      description: 'Indent selected row to create a nested child sub-item.',
      category: 'Format',
      shortcut: 'Tab',
      keywords: ['indent', 'right', 'shift', 'nest', 'child', 'sub-item', 'level']
    },
    {
      id: 'outdent',
      name: 'Decrease Indent (Shift Left)',
      description: 'Outdent selected row to shift it left to a parent list level.',
      category: 'Format',
      shortcut: 'Shift + Tab',
      keywords: ['outdent', 'left', 'shift', 'parent', 'nest', 'level']
    },
    {
      id: 'clear_format',
      name: 'Clear Formattings',
      description: 'Wipe all user fonts, text colors, and highlights from rows.',
      category: 'Format',
      shortcut: 'Ctrl + \\',
      keywords: ['clear', 'reset', 'clean', 'format', 'font', 'color']
    },
    {
      id: 'undo',
      name: 'Undo Action',
      description: 'Revert the last modification to the sheet items.',
      category: 'Edit',
      shortcut: 'Ctrl + Z',
      keywords: ['undo', 'revert', 'back', 'step']
    },
    {
      id: 'redo',
      name: 'Redo Action',
      description: 'Re-apply the reverted modification to the sheet items.',
      category: 'Edit',
      shortcut: 'Ctrl + Y',
      keywords: ['redo', 'forward', 'step']
    },
    {
      id: 'toggle_dark_theme',
      name: 'Toggle Dark / Light Theme',
      description: 'Switch between light paper canvas and eye-safe twilight dark mode.',
      category: 'View',
      keywords: ['theme', 'dark', 'light', 'contrast', 'color', 'black', 'white', 'sun', 'moon']
    },
    {
      id: 'toggle_compact_mode',
      name: 'Toggle Compact View Layout',
      description: 'Collapse row margins to increase visible info density.',
      category: 'View',
      keywords: ['compact', 'dense', 'layout', 'tight', 'view']
    },
    {
      id: 'open_template_loader',
      name: 'Open Interactive Templates Library',
      description: 'Browse pre-made task lists, weekly planners, and structures.',
      category: 'Tools',
      keywords: ['template', 'library', 'preset', 'loader', 'example', 'planner']
    },
    {
      id: 'open_diagnostics_modal',
      name: 'Inspect System Diagnostics & Vitals',
      description: 'View file system size, integrity checks, and sync logs.',
      category: 'Tools',
      keywords: ['diagnostics', 'vitals', 'integrity', 'monitor', 'logs']
    },
    {
      id: 'run_spell_checker',
      name: 'Analyze Spelling System Check',
      description: 'Verify spellings of all lines in active editor.',
      category: 'Tools',
      keywords: ['spell', 'grammar', 'check', 'language', 'review']
    },
    {
      id: 'about_app_modal',
      name: 'Show WordList System Information',
      description: 'View build, environment, and metadata licenses.',
      category: 'Help',
      keywords: ['about', 'version', 'info', 'license']
    }
  ];

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  const filtered = commands.filter((cmd) => {
    const q = search.toLowerCase();
    return (
      cmd.name.toLowerCase().includes(q) ||
      cmd.description.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q) ||
      cmd.keywords.some((k) => k.includes(q))
    );
  });

  useEffect(() => {
    // Keep active selected command scrollable in view
    if (listRef.current) {
      const activeEl = listRef.current.children[selectedIndex] as HTMLElement;
      if (activeEl) {
        const listHeight = listRef.current.clientHeight;
        const itemTop = activeEl.offsetTop;
        const itemHeight = activeEl.clientHeight;
        const currentScroll = listRef.current.scrollTop;

        if (itemTop < currentScroll) {
          listRef.current.scrollTop = itemTop;
        } else if (itemTop + itemHeight > currentScroll + listHeight) {
          listRef.current.scrollTop = itemTop + itemHeight - listHeight;
        }
      }
    }
  }, [selectedIndex]);

  useEffect(() => {
    const handleGlobalShortcuts = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(); // parent handles toggle
      }
    };
    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        execute(filtered[selectedIndex].id);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const execute = (id: string) => {
    onExecuteAction(id);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-neutral-900/60 dark:bg-neutral-950/80 backdrop-blur-xs flex items-start justify-center pt-[10vh] px-4 z-50 animate-in fade-in duration-100"
      onClick={onClose}
      id="command-palette-backdrop"
    >
      <div 
        className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        id="command-palette-body"
      >
        {/* Search header indicator */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center space-x-3 bg-neutral-50/50 dark:bg-neutral-950/40">
          <Search className="w-5 h-5 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type task command or feature option to search... (e.g. bold, save, format)"
            className="bg-transparent text-sm text-neutral-850 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none flex-1 font-medium"
          />
          <div className="flex items-center space-x-1.5 bg-neutral-100 dark:bg-neutral-900 px-2.5 py-1 rounded-lg border border-neutral-205 dark:border-neutral-800 font-mono text-[10px] text-neutral-500">
            <span>ESC</span>
          </div>
        </div>

        {/* Results layout */}
        <div 
          ref={listRef}
          className="max-h-[350px] overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-900"
        >
          {filtered.length > 0 ? (
            filtered.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  onClick={() => execute(cmd.id)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`px-4 py-3 flex items-start justify-between cursor-pointer transition-colors ${
                    isSelected 
                      ? 'bg-blue-50/70 dark:bg-blue-950/30' 
                      : 'bg-transparent'
                  }`}
                >
                  <div className="flex flex-col flex-1 pr-4 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold uppercase font-mono px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-900 text-neutral-500 rounded border border-neutral-200/50 dark:border-neutral-800 shrink-0">
                        {cmd.category}
                      </span>
                      <span className={`text-[13px] font-bold truncate ${
                        isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-neutral-800 dark:text-neutral-200'
                      }`}>
                        {cmd.name}
                      </span>
                    </div>
                    <span className="text-[11px] text-neutral-450 dark:text-neutral-400 mt-1 truncate">
                      {cmd.description}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {cmd.shortcut && (
                      <span className="text-[10px] font-mono bg-neutral-50 dark:bg-neutral-900/60 text-neutral-400 dark:text-neutral-500 border border-neutral-200/60 dark:border-neutral-800 px-2 py-0.5 rounded shadow-2xs font-semibold">
                        {cmd.shortcut}
                      </span>
                    )}
                    {isSelected && (
                      <div className="text-blue-500 animate-pulse flex items-center pr-1">
                        <CornerDownLeft className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center flex flex-col items-center justify-center text-neutral-400">
              <Sparkles className="w-8 h-8 text-neutral-300 mb-1.5" />
              <p className="text-xs font-semibold">No commands matching your criteria</p>
              <span className="text-[10.5px] text-neutral-400 max-w-xs mt-1">
                Try searching for standard formatting keywords like "italic", view panels: "sidebar", or file: "save".
              </span>
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="bg-neutral-50 dark:bg-neutral-950/85 px-4 py-2.5 border-t border-neutral-250 dark:border-neutral-800 flex items-center justify-between text-[10px] font-medium text-neutral-450 dark:text-neutral-500 select-none">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1">
              <span className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-1 py-0.5 rounded leading-none">↑↓</span>
              <span>Navigate</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-1 py-0.5 rounded leading-none">Enter</span>
              <span>Execute</span>
            </span>
          </div>
          <div>
            <span>Press <kbd className="font-mono bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-1 py-0.5 rounded text-[9px]">Ctrl+K</kbd> anywhere</span>
          </div>
        </div>
      </div>
    </div>
  );
}
