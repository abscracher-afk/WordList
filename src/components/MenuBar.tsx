/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  File, Edit3, Eye, Type, Sliders, Grid, HelpCircle, 
  ChevronDown, Settings as SettingsIcon, AlertCircle, Users
} from 'lucide-react';
import { ShortcutAction } from '../types';

interface MenuBarProps {
  shortcuts: ShortcutAction[];
  onAction: (actionId: string) => void;
  onOpenSettings: () => void;
  onOpenTrash: () => void;
  onOpenBackups: () => void;
  onOpenHelp: () => void;
  onOpenPreview: () => void;
  onTriggerImport: () => void;
  onStartTutorial?: () => void;
  activeDocName?: string;
  isOnline: boolean;
  syncStatus: 'synced' | 'syncing' | 'offline' | 'error';
  onSync: () => void;
}

export default function MenuBar({
  shortcuts,
  onAction,
  onOpenSettings,
  onOpenTrash,
  onOpenBackups,
  onOpenHelp,
  onOpenPreview,
  onTriggerImport,
  onStartTutorial,
  activeDocName,
  isOnline,
  syncStatus,
  onSync
}: MenuBarProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getShortcutStr = (actionId: string) => {
    const action = shortcuts.find(s => s.id === actionId);
    return action && action.keys.length > 0 ? action.keys[0] : '';
  };

  const handleItemClick = (actionId: string) => {
    setActiveMenu(null);
    onAction(actionId);
  };

  const menus = [
    {
      id: 'file',
      label: 'File',
      icon: File,
      items: [
        { label: 'New List', id: 'new_doc', action: () => handleItemClick('new_doc') },
        { label: 'Open List Organizer', id: 'open_doc', action: () => handleItemClick('open_doc') },
        { divider: true },
        { label: 'Save', id: 'save_doc', action: () => handleItemClick('save_doc') },
        { label: 'Save As (Duplicate)', id: 'duplicate', action: () => onAction('duplicate_active') },
        { divider: true },
        { label: 'Import List File (.lyst)', id: 'import_doc', action: onTriggerImport },
        { label: 'Export Options...', id: 'export_doc', action: () => handleItemClick('export_doc') },
        { divider: true },
        { label: 'Print & Zoom Preview', id: 'print_doc', action: onOpenPreview },
        { divider: true },
        { label: 'Manage Backups', id: 'backup_restore', action: onOpenBackups },
        { label: 'Exit Application', id: 'exit', action: () => alert('Confirm exit: Closing current browser page frame is recommended in this environment.') }
      ]
    },
    {
      id: 'edit',
      label: 'Edit',
      icon: Edit3,
      items: [
        { label: 'Undo', id: 'undo', action: () => handleItemClick('undo') },
        { label: 'Redo', id: 'redo', action: () => handleItemClick('redo') },
        { divider: true },
        { label: 'Cut Row', id: 'cut_item', action: () => onAction('cut_active_rows') },
        { label: 'Copy Row', id: 'copy_item', action: () => onAction('copy_active_rows') },
        { label: 'Paste Row Items', id: 'paste_item', action: () => onAction('paste_rows') },
        { divider: true },
        { label: 'Select All Workspace', id: 'select_all', action: () => handleItemClick('select_all') },
        { divider: true },
        { label: 'Find / Replace...', id: 'find', action: () => onAction('toggle_find_dialog') }
      ]
    },
    {
      id: 'view',
      label: 'View',
      icon: Eye,
      items: [
        { label: 'Toggle Builder Panel', id: 'toggle_builder', action: () => handleItemClick('toggle_builder') },
        { label: 'Toggle Formatting Toolbars', id: 'toggle_toolbar', action: () => handleItemClick('toggle_toolbar') },
        { label: 'Toggle Live Status Bar', id: 'toggle_statusbar', action: () => handleItemClick('toggle_statusbar') },
        { divider: true },
        { label: 'Zoom In (+)', id: 'zoom_in', action: () => handleItemClick('zoom_in') },
        { label: 'Zoom Out (-)', id: 'zoom_out', action: () => handleItemClick('zoom_out') },
        { divider: true },
        { label: 'Dark Mode / Light Mode', id: 'toggle_theme', action: () => onAction('toggle_dark_theme') },
        { label: 'Toggle Fullscreen Mode', id: 'fullscreen', action: () => onAction('toggle_fullscreen') }
      ]
    },
    {
      id: 'insert',
      label: 'Insert',
      icon: File, // we can use File or others
      items: [
        { label: 'Insert Row Sub-item', id: 'insert_item_sub', action: () => onAction('add_nested_subitem') },
        { label: 'Insert All Builder Rows', id: 'insert_all', action: () => handleItemClick('insert_all') },
        { label: 'Insert Selected Builder Rows', id: 'insert_selected', action: () => handleItemClick('insert_selected') },
        { divider: true },
        { label: 'Attach Link URL', id: 'attach_link', action: () => onAction('show_attachment_link_dialog') },
        { label: 'Attach File Reference', id: 'attach_file', action: () => onAction('show_attachment_file_dialog') },
        { label: 'Attach Text Memo', id: 'attach_note', action: () => onAction('show_attachment_note_dialog') }
      ]
    },
    {
      id: 'format',
      label: 'Format',
      icon: Type,
      items: [
        { label: 'Bold Styling', id: 'bold', action: () => handleItemClick('bold') },
        { label: 'Italic Styling', id: 'italic', action: () => handleItemClick('italic') },
        { label: 'Underline Styling', id: 'underline', action: () => handleItemClick('underline') },
        { label: 'Strikethrough', id: 'strikethrough', action: () => handleItemClick('strikethrough') },
        { divider: true },
        { label: 'Superscript Text', id: 'superscript', action: () => handleItemClick('superscript') },
        { label: 'Subscript Text', id: 'subscript', action: () => handleItemClick('subscript') },
        { divider: true },
        { label: 'Left Align', id: 'align_left', action: () => onAction('align_left') },
        { label: 'Center Align', id: 'align_center', action: () => onAction('align_center') },
        { label: 'Right Align', id: 'align_right', action: () => onAction('align_right') },
        { divider: true },
        { label: 'Shift Right (Indent)', id: 'indent', action: () => handleItemClick('indent') },
        { label: 'Shift Left (Outdent)', id: 'outdent', action: () => handleItemClick('outdent') },
        { divider: true },
        { label: 'Copy Formatting (format painter)', id: 'copy_format_paint', action: () => onAction('trigger_format_painter') },
        { label: 'Clear Selected Formatting', id: 'clear_format', action: () => handleItemClick('clear_format') }
      ]
    },
    {
      id: 'tools',
      label: 'Tools',
      icon: Sliders,
      items: [
        { label: 'Interactive Template Library', id: 'load_template', action: () => onAction('open_template_loader') },
        { label: 'Keybind Shortcut Customizer', id: 'shortcuts', action: onOpenSettings },
        { label: 'Recycle Bin / Trash Recovery', id: 'trash_recovery', action: onOpenTrash },
        { divider: true },
        { label: 'Spell Checker Check-up', id: 'run_spell_check', action: () => onAction('run_spell_checker') },
        { label: 'Grammar Optimization Review', id: 'run_grammar_check', action: () => onAction('run_grammar_reviewer') },
        { divider: true },
        { label: 'Application Preferences...', id: 'app_preferences', action: onOpenSettings }
      ]
    },
    {
      id: 'window',
      label: 'Window',
      icon: Grid,
      items: [
        { label: 'Focus Current Active Document', id: 'win_focus', action: () => onAction('refocus_workspace') },
        { label: 'Show Diagnostics Monitor', id: 'win_diagnostic', action: () => onAction('open_diagnostics_modal') },
        { label: 'Toggle Compact View Layout', id: 'toggle_compact_mode', action: () => onAction('toggle_compact_mode') }
      ]
    },
    {
      id: 'collab',
      label: 'Collaboration',
      icon: Users,
      items: [
        { label: 'Toggle Live Chat Panel', id: 'toggle_chat', action: () => onAction('toggle_chat') },
        { label: 'Room Session & Profile Manager...', id: 'open_collab_modal', action: () => onAction('open_collab_modal') },
        { divider: true },
        { label: 'Create New Sync Room', id: 'quick_create', action: () => onAction('quick_create_room') },
        { label: 'Exit Active Session Room', id: 'quick_exit', action: () => onAction('quick_exit_room') }
      ]
    },
    {
      id: 'help',
      label: 'Help',
      icon: HelpCircle,
      items: [
        { label: '🚀 Start Interactive Tutorial', id: 'start_tutorial', action: onStartTutorial || (() => {}) },
        { divider: true },
        { label: 'Quick Keyboard Shortcuts Manual', id: 'help_cheat', action: onOpenHelp },
        { label: 'List Processor Guidebook', id: 'help_user_man', action: onOpenHelp },
        { label: 'Theme Configuration Wizard', id: 'help_themes', action: onOpenSettings },
        { divider: true },
        { label: 'Vitals & Environment Version info', id: 'about', action: () => onAction('about_app_modal') }
      ]
    }
  ];

  return (
    <div 
      className="bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-3 py-1.5 flex items-center justify-between text-xs font-sans select-none"
      ref={containerRef}
      id="menu-bar-root"
    >
      <div className="flex items-center space-x-1">
        {/* App Logo Emblem */}
        <div className="flex items-center space-x-1.5 mr-4 font-semibold text-neutral-800 dark:text-neutral-100">
          <div className="bg-blue-600 dark:bg-blue-500 text-white rounded p-1 flex items-center justify-center">
            <span className="font-mono text-xs tracking-tight font-bold px-0.5">W</span>
          </div>
          <span className="tracking-tight antialiased">WordList</span>
        </div>

        {/* Dropdowns */}
        {menus.map((m) => {
          const isOpen = activeMenu === m.id;
          return (
            <div key={m.id} className="relative">
              <button
                type="button"
                className={`px-3 py-1 rounded transition-colors text-neutral-700 dark:text-neutral-300 font-medium flex items-center space-x-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-800 ${
                  isOpen ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100' : ''
                }`}
                onClick={() => setActiveMenu(isOpen ? null : m.id)}
                onMouseEnter={() => {
                  if (activeMenu !== null) {
                    setActiveMenu(m.id);
                  }
                }}
              >
                <span>{m.label}</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {isOpen && (
                <div 
                  className="absolute left-0 mt-1 w-64 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg shadow-xl py-1 z-50 animate-in fade-in duration-75"
                >
                  {m.items.map((item, index) => {
                    if ('divider' in item) {
                      return (
                        <div 
                          key={`div-${index}`} 
                          className="my-1 border-t border-neutral-100 dark:border-neutral-900" 
                        />
                      );
                    }

                    const keyStr = getShortcutStr(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          item.action();
                          setActiveMenu(null);
                        }}
                        className="w-full text-left px-4 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-700 dark:text-neutral-300 hover:text-blue-700 dark:hover:text-blue-400 flex justify-between items-center transition-colors text-xs"
                      >
                        <span className="font-medium">{item.label}</span>
                        {keyStr && (
                          <span className="text-[10px] font-mono tracking-wider text-neutral-400 dark:text-neutral-500 bg-neutral-50 dark:bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-100 dark:border-neutral-800">
                            {keyStr}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Right Actions & Synchronizations */}
      <div className="flex items-center space-x-3 text-[11px]">
        {activeDocName && (
          <span className="text-neutral-400 dark:text-neutral-500 font-mono italic max-w-xs truncate hidden md:inline">
            Active: {activeDocName}
          </span>
        )}

        {/* Sync Indicator */}
        <button
          onClick={onSync}
          type="button"
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full border transition-all hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer ${
            syncStatus === 'offline' 
              ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-900/30 text-amber-700 dark:text-amber-400'
              : syncStatus === 'syncing'
              ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-200/50 dark:border-blue-900/30 text-blue-700 dark:text-blue-400 animate-pulse'
              : 'bg-emerald-50 dark:bg-emerald-950/10 border-emerald-200/40 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400'
          }`}
          title={
            syncStatus === 'offline' 
              ? 'Local Mode / Connection Offline. Click to attempt Sync.' 
              : syncStatus === 'syncing'
              ? 'Synchronizing secure catalogs...'
              : 'Your lists are safely stored & synced to cloud'
          }
        >
          <div className={`w-1.5 h-1.5 rounded-full ${
            syncStatus === 'offline' 
              ? 'bg-amber-500'
              : syncStatus === 'syncing'
              ? 'bg-blue-500 animate-ping'
              : 'bg-emerald-500'
          }`} />
          <span className="font-medium tracking-tight">
            {syncStatus === 'offline' ? 'Offline' : syncStatus === 'syncing' ? 'Syncing...' : 'Synced'}
          </span>
        </button>

        {/* Rapid Preferences Trigger */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="p-1 text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded transition-colors"
          title="WordList Preferences & Keybind Manager"
        >
          <SettingsIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
