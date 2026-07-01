/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  X, Settings, Keyboard, ShieldAlert, BadgeInfo, Undo2, 
  Trash2, RefreshCw, Layers, Database, Palette, Check, Save 
} from 'lucide-react';
import { AppSettings, ShortcutAction, BackupItem } from '../types';
import { TEXT_COLORS } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (s: AppSettings) => void;
  shortcuts: ShortcutAction[];
  onUpdateShortcuts: (actionId: string, keys: string[]) => void;
  onResetShortcuts: () => void;
  backups: BackupItem[];
  onRestoreBackup: (id: string) => void;
  onTriggerBackup: (name: string) => void;
  statusBarMsg: string;
  onWipeAllData?: () => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  shortcuts,
  onUpdateShortcuts,
  onResetShortcuts,
  backups,
  onRestoreBackup,
  onTriggerBackup,
  statusBarMsg,
  onWipeAllData
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'appearance' | 'shortcuts' | 'editor' | 'sync'>('appearance');
  const [rekeyingActionId, setRekeyingActionId] = useState<string | null>(null);
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);
  const [newBackupName, setNewBackupName] = useState('');

  if (!isOpen) return null;

  const handleToggleCompactMode = () => {
    onUpdateSettings({ ...settings, compactMode: !settings.compactMode });
  };

  const handleThemeChange = (theme: AppSettings['theme']) => {
    onUpdateSettings({ ...settings, theme });
  };

  const handleCustomThemeChange = (customTheme: string) => {
    onUpdateSettings({ ...settings, customTheme });
  };

  // Shortcut keypress register capture
  const handleStartRekey = (actionId: string) => {
    setRekeyingActionId(actionId);
    setConflictWarning(null);
  };

  const handleRekeyKeyDown = (e: React.KeyboardEvent, actionId: string) => {
    e.preventDefault();
    e.stopPropagation();

    // Prevent orphan modifier registrations
    const key = e.key;
    if (['Control', 'Shift', 'Alt', 'Meta'].includes(key)) return;

    const parts: string[] = [];
    if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
    if (e.shiftKey) parts.push('Shift');
    if (e.altKey) parts.push('Alt');
    
    // Capitalize character
    let char = key;
    if (key === ' ') char = 'Space';
    else if (key === 'ArrowUp') char = 'ArrowUp';
    else if (key === 'ArrowDown') char = 'ArrowDown';
    else if (char.length === 1) char = char.toUpperCase();

    parts.push(char);
    const keyString = parts.join('+');

    // Conflict Check
    const normalizedTarget = keyString.replace(/\s+/g, '').toLowerCase();
    const existingConflict = shortcuts.find(s => 
      s.id !== actionId && s.keys.some(k => k.replace(/\s+/g, '').toLowerCase() === normalizedTarget)
    );

    if (existingConflict) {
      setConflictWarning(`Conflict: "${keyString}" is already registered to "${existingConflict.name}"`);
    } else {
      onUpdateShortcuts(actionId, [keyString]);
      setRekeyingActionId(null);
      setConflictWarning(null);
    }
  };

  const customThemes = [
    { id: 'none', name: 'Standard Light / Dark' },
    { id: 'sepia', name: 'Vintage Sepia Writing Papyrus' },
    { id: 'forest', name: 'Warm Forest Spruce' },
    { id: 'nord', name: 'Frost Glacier Nord (Ice Theme)' },
    { id: 'cosmic', name: 'Cosmic Slate Terminal' }
  ];

  const backupFrequencyOptions = [
    { value: 'daily', label: 'Daily Automatic Snapshot' },
    { value: 'weekly', label: 'Weekly Backup' },
    { value: 'every-save', label: 'Every Manual Save Checkpoint' }
  ];

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans antialiased"
      id="settings-modal-wrapper"
    >
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh] animate-in zoom-in-95 duration-100 text-xs">
        
        {/* Modal Title and close header */}
        <div className="p-4 border-b border-neutral-250 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900">
          <div className="flex items-center space-x-2.5">
            <Settings className="w-4.5 h-4.5 text-blue-600 dark:text-blue-500" />
            <h3 className="font-bold text-neutral-800 dark:text-neutral-100 text-sm">
              Document Processor Preferences & Settings Panel
            </h3>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-1 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Modular Tabs Area */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Vertical Navigation Bar */}
          <div className="w-52 border-r border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/20 py-2 space-y-1">
            <button
              onClick={() => setActiveTab('appearance')}
              className={`w-full text-left px-4 py-2.5 font-semibold flex items-center space-x-2.5 transition-colors ${
                activeTab === 'appearance' 
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-l-4 border-blue-600' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900/50'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>Appearance & Themes</span>
            </button>

            <button
              onClick={() => setActiveTab('editor')}
              className={`w-full text-left px-4 py-2.5 font-semibold flex items-center space-x-2.5 transition-colors ${
                activeTab === 'editor' 
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-l-4 border-blue-600' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900/50'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Editor Defaults</span>
            </button>

            <button
              onClick={() => setActiveTab('shortcuts')}
              className={`w-full text-left px-4 py-2.5 font-semibold flex items-center space-x-2.5 transition-colors ${
                activeTab === 'shortcuts' 
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-l-4 border-blue-600' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900/50'
              }`}
            >
              <Keyboard className="w-4 h-4 shrink-0" />
              <span>Keybind Manager</span>
            </button>

            <button
              onClick={() => setActiveTab('sync')}
              className={`w-full text-left px-4 py-2.5 font-semibold flex items-center space-x-2.5 transition-colors ${
                activeTab === 'sync' 
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-l-4 border-blue-600' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900/50'
              }`}
            >
              <Database className="w-4 h-4 shrink-0" />
              <span>Sync & Backups</span>
            </button>
          </div>

          {/* Settings Tab Pane viewports */}
          <div className="flex-1 p-5 overflow-y-auto bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300">
            
            {/* 1. APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <div className="space-y-5 animate-in fade-in duration-100">
                <h4 className="font-bold text-sm text-neutral-800 dark:text-neutral-200 border-b border-neutral-100 dark:border-neutral-900 pb-1.5 flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-blue-600" />
                  <span>Theming & Workspace Aesthetics</span>
                </h4>

                {/* Theme Mode toggler */}
                <div className="space-y-1.5">
                  <label className="font-bold text-neutral-500 uppercase tracking-widest text-[9px]">Interface Color Mode</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['light', 'dark', 'system'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleThemeChange(m as any)}
                        className={`py-2 px-3 border rounded-xl font-semibold capitalize transition-all ${
                          settings.theme === m 
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                            : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100'
                        }`}
                      >
                        {m} Mode
                      </button>
                    ))}
                  </div>
                </div>

                {/* Creative Custom Theme Presets */}
                <div className="space-y-1.5">
                  <label className="font-bold text-neutral-500 uppercase tracking-widest text-[9px]">Custom Ambient Themes</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {customThemes.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleCustomThemeChange(t.id)}
                        className={`text-left p-3 border rounded-xl flex items-center justify-between transition-all ${
                          settings.customTheme === t.id 
                            ? 'border-blue-600 bg-blue-50/25 dark:bg-blue-950/20' 
                            : 'border-neutral-200 dark:border-neutral-850 hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">{t.name}</span>
                        </div>
                        {settings.customTheme === t.id && (
                          <div className="bg-blue-600 text-white rounded-full p-0.5">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accent selection */}
                <div className="space-y-2">
                  <label className="font-bold text-neutral-500 uppercase tracking-widest text-[9px]">Interface Accent Selection</label>
                  <div className="flex flex-wrap gap-2">
                    {TEXT_COLORS.filter(c => c.value !== 'inherit').map(c => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, accentColor: c.value })}
                        className="w-9 h-9 rounded-full border border-neutral-200 dark:border-neutral-800 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
                        style={{ backgroundColor: c.value }}
                        title={c.name}
                      >
                        {settings.accentColor === c.value && (
                          <Check className="w-4 h-4 text-white bg-black/40 rounded-full p-0.5" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compact Mode and UI Scaling */}
                <div className="border border-neutral-100 dark:border-neutral-900 p-4 rounded-xl space-y-4 bg-neutral-50/50 dark:bg-neutral-900/10">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200">Compact Density Mode</span>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Shrinks padding, spacing and grid elements for high density views.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.compactMode}
                      onChange={handleToggleCompactMode}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200">UI Scale Layout</span>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Scale fonts, widgets and workspace sizes globally (0.8x to 1.2x).</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="0.8"
                        max="1.2"
                        step="0.1"
                        value={settings.uiScaling}
                        onChange={(e) => onUpdateSettings({ ...settings, uiScaling: parseFloat(e.target.value) })}
                        className="w-24 accent-blue-600"
                      />
                      <span className="font-mono font-bold text-neutral-500">{settings.uiScaling}x</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. EDITOR DEFAULT PANEL */}
            {activeTab === 'editor' && (
              <div className="space-y-4 animate-in fade-in duration-100">
                <h4 className="font-bold text-sm text-neutral-800 dark:text-neutral-200 border-b border-neutral-100 dark:border-neutral-900 pb-1.5 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span>Editor Document Configurations</span>
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1 flex flex-col">
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">Default Font Face</span>
                    <select
                      value={settings.defaultFontFamily}
                      onChange={(e) => onUpdateSettings({ ...settings, defaultFontFamily: e.target.value })}
                      className="border border-neutral-200 dark:border-neutral-800 rounded px-2 py-1.5 bg-neutral-50 dark:bg-neutral-950 focus:outline-none"
                    >
                      <option value="Inter">Inter UI Sans</option>
                      <option value="Space Grotesk">Space Grotesk Display</option>
                      <option value="JetBrains Mono">JetBrains Technical Mono</option>
                      <option value="Georgia">Georgia serif</option>
                      <option value="Arial">Arial sans-serif</option>
                    </select>
                  </div>

                  <div className="space-y-1 flex flex-col">
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">Default Font Size</span>
                    <select
                      value={settings.defaultFontSize}
                      onChange={(e) => onUpdateSettings({ ...settings, defaultFontSize: e.target.value })}
                      className="border border-neutral-200 dark:border-neutral-800 rounded px-2 py-1.5 bg-neutral-50 dark:bg-neutral-950 focus:outline-none"
                    >
                      <option value="12px">12px Small</option>
                      <option value="14px">14px Regular</option>
                      <option value="16px">16px Large</option>
                      <option value="18px">18px Executive</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1 flex flex-col">
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">Auto-save Interval frequency</span>
                    <select
                      value={settings.autoSaveInterval}
                      onChange={(e) => onUpdateSettings({ ...settings, autoSaveInterval: parseInt(e.target.value) })}
                      className="border border-neutral-200 dark:border-neutral-800 rounded px-2 py-1.5 bg-neutral-50 dark:bg-neutral-950 focus:outline-none"
                    >
                      <option value="5">Every 5 Seconds</option>
                      <option value="10">Every 10 Seconds (Recommended)</option>
                      <option value="30">Every 30 Seconds</option>
                      <option value="60">Every 60 Seconds</option>
                    </select>
                  </div>

                  <div className="space-y-1 flex flex-col">
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">Default Document Format type</span>
                    <select
                      value={settings.defaultExportFormat}
                      onChange={(e) => onUpdateSettings({ ...settings, defaultExportFormat: e.target.value })}
                      className="border border-neutral-200 dark:border-neutral-800 rounded px-2 py-1.5 bg-neutral-50 dark:bg-neutral-950"
                    >
                      <option value="lyst">.lyst Package File (Encapsulated JSON)</option>
                      <option value="markdown">Markdown Documents (.md)</option>
                      <option value="html">Web Page Format (.html)</option>
                      <option value="txt">Flat Text Format (.txt)</option>
                    </select>
                  </div>
                </div>

                {/* Built-in spell checks toggler */}
                <div className="border border-neutral-100 dark:border-neutral-900 p-4 rounded-xl space-y-3.5 bg-neutral-50/50 dark:bg-neutral-900/10 mt-3">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200">As-You-Type Spelling Highlight</span>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Identifies orthography slip-ups, typos and flags them red.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.spellCheck}
                      onChange={(e) => onUpdateSettings({ ...settings, spellCheck: e.target.checked })}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200">Grammar & Style Advisor</span>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Inspects listing cohesion, styling syntax and tone.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.grammarCheck}
                      onChange={(e) => onUpdateSettings({ ...settings, grammarCheck: e.target.checked })}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. KEYBIND MANAGER TAB */}
            {activeTab === 'shortcuts' && (
              <div className="space-y-4 animate-in fade-in duration-100">
                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900 pb-1.5">
                  <h4 className="font-bold text-sm text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                    <Keyboard className="w-4 h-4 text-blue-600" />
                    <span>Modular Keyboard Shortcut Manager</span>
                  </h4>
                  <button
                    onClick={onResetShortcuts}
                    className="text-[10px] bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 px-2 py-1 rounded border border-red-200 dark:border-red-900/40 hover:bg-red-100 transition-colors"
                  >
                    Reset All bindings
                  </button>
                </div>

                <p className="text-[11px] text-neutral-400 leading-tight">
                  Assign custom shortcuts by clicking "Remap". To assign, press combinations. Key conflicts are auto-detected and reported.
                </p>

                {conflictWarning && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400 rounded-xl flex items-center space-x-2 antialiased">
                    <ShieldAlert className="w-4.5 h-4.5 shrink-0" />
                    <span className="font-semibold">{conflictWarning}</span>
                  </div>
                )}

                {/* Keybind items grid */}
                <div className="space-y-1.5 max-h-[44vh] overflow-y-auto pr-1">
                  {shortcuts.map((sh) => {
                    const isRekeying = rekeyingActionId === sh.id;
                    return (
                      <div 
                        key={sh.id}
                        className="p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-900 hover:bg-neutral-50/50 dark:hover:bg-neutral-900/30 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-neutral-800 dark:text-neutral-200">{sh.name}</span>
                          <span className="text-[10px] text-neutral-400 truncate mt-0.5">{sh.description}</span>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0">
                          {isRekeying ? (
                            <div 
                              onKeyDown={(e) => handleRekeyKeyDown(e, sh.id)}
                              tabIndex={0}
                              className="px-2.5 py-1.5 bg-blue-100 border-2 border-blue-600 text-blue-700 rounded font-mono font-bold text-[10px] min-w-[120px] text-center focus:outline-none animate-pulse cursor-pointer shadow-sm"
                              title="Press custom keys combo (e.g., Ctrl+K)"
                            >
                              PRESS KEY COMBO...
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {sh.keys.map(k => (
                                <kbd 
                                  key={k} 
                                  className="px-2 py-0.5 bg-neutral-150 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[10px] font-bold font-mono rounded tracking-wider text-neutral-600 dark:text-neutral-450 shadow-xs"
                                >
                                  {k}
                                </kbd>
                              ))}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => (isRekeying ? setRekeyingActionId(null) : handleStartRekey(sh.id))}
                            className="bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 py-1 px-2.5 rounded text-[10px] font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300"
                          >
                            {isRekeying ? 'Cancel' : 'Remap'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. SYNC & BACKUPS TAB */}
            {activeTab === 'sync' && (
              <div className="space-y-5 animate-in fade-in duration-100">
                <h4 className="font-bold text-sm text-neutral-800 dark:text-neutral-200 border-b border-neutral-100 dark:border-neutral-900 pb-1.5 flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-blue-600" />
                  <span>Sync Controls & Backup Ledger</span>
                </h4>

                {/* Cloud sync togglers */}
                <div className="border border-neutral-100 dark:border-neutral-900 p-4 rounded-xl space-y-4 bg-neutral-50/50 dark:bg-neutral-900/10">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200">Enable Cloud Ledger Sync</span>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Saves listing data to secure offsite networks automatically.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.cloudSyncEnabled}
                      onChange={(e) => onUpdateSettings({ ...settings, cloudSyncEnabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200">Local Auto-Backup Engine</span>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Compiles state backups periodically to client storage.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.autoBackupEnabled}
                      onChange={(e) => onUpdateSettings({ ...settings, autoBackupEnabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>
                </div>

                {/* Backup Creation tool */}
                <div className="space-y-2 border border-neutral-100 dark:border-neutral-900 p-4 rounded-xl">
                  <span className="font-bold text-neutral-800 dark:text-neutral-200 text-xs">Compile Immediate Backup Snapshot</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter backup identifier... (e.g. Pre-flight Sprint checklist)"
                      value={newBackupName}
                      onChange={(e) => setNewBackupName(e.target.value)}
                      className="flex-1 border border-neutral-250 dark:border-neutral-800 rounded px-2.5 py-1.5 bg-neutral-50 dark:bg-neutral-950 focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        if (newBackupName.trim()) {
                          onTriggerBackup(newBackupName.trim());
                          setNewBackupName('');
                        }
                      }}
                      className="bg-blue-650 hover:bg-blue-700 bg-blue-600 text-white font-bold py-1 px-4 rounded shadow-sm text-xs transition-colors flex items-center space-x-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Take Backup</span>
                    </button>
                  </div>
                </div>

                 {/* Backups list */}
                <div className="space-y-2">
                  <span className="font-bold text-neutral-800 dark:text-neutral-200 block text-xs">Stored Backups Ledger</span>
                  {backups.length === 0 ? (
                    <span className="text-[10px] text-neutral-400 italic">No system backups secured yet.</span>
                  ) : (
                    <div className="space-y-1.5 max-h-[22vh] overflow-y-auto pr-1">
                      {backups.map((bk) => (
                        <div 
                          key={bk.id}
                          className="p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-900 bg-neutral-50/50 dark:bg-neutral-900/25 text-xs flex justify-between items-center gap-3"
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-neutral-800 dark:text-neutral-200 truncate">{bk.name}</span>
                            <span className="text-[9px] text-neutral-400 font-mono mt-0.5">Timestamp: {new Date(bk.timestamp).toLocaleString()} • Docs: {bk.docCount}</span>
                          </div>

                          <button
                            onClick={() => onRestoreBackup(bk.id)}
                            className="bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/40 py-1 px-2.5 rounded font-bold uppercase text-[9px] tracking-wider transition-colors"
                          >
                            Restore Data
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Wipe Application and Clear All Lists */}
                <div className="border border-red-200/60 dark:border-red-950/40 p-4 rounded-xl space-y-3 bg-red-500/5 mt-4">
                  <div className="flex flex-col">
                    <span className="font-extrabold text-red-700 dark:text-red-400 flex items-center gap-1.5 text-xs uppercase tracking-wide">
                      <Trash2 className="w-4 h-4" />
                      <span>Factory Soft-Reset</span>
                    </span>
                    <p className="text-[10px] text-neutral-400 mt-1 leading-relaxed">
                      Erase all listing files, custom workspaces, folder configurations, chat rooms, and logins. Your application memory will be completely wiped fresh.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("CRITICAL WARNING: Are you absolutely certain you want to wipe all your lists, notes, and local settings? This cannot be undone.")) {
                        if (onWipeAllData) {
                          onWipeAllData();
                          onClose();
                        }
                      }
                    }}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-3 rounded-lg text-[10px] tracking-wider uppercase transition-colors flex items-center justify-center space-x-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Confirm Soft Reset</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status bar inside Modal */}
        <div className="bg-neutral-100 dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 p-2.5 px-4 text-[10px] font-semibold text-neutral-500 flex justify-between items-center select-none shrink-0 font-mono">
          <span>Settings Status: {statusBarMsg}</span>
          <span>System Version: V1.8.8 Stable</span>
        </div>

      </div>
    </div>
  );
}
