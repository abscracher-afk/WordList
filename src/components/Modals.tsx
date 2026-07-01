/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  X, Trash2, Undo2, ArrowUp, Calendar, Tag, Sparkles, 
  HelpCircle, Search, Terminal, AlertTriangle, Cpu, Layers,
  User, Users, Share2, LogOut, Globe, Key, MessageSquare, Plus, Check
} from 'lucide-react';
import { ListDoc, VersionHistory, Category } from '../types';
import { TEMPLATES } from '../constants';

interface ModalsProps {
  activeModal: 'none' | 'trash' | 'templates' | 'versions' | 'help' | 'diagnostics' | 'about' | 'collab';
  onClose: () => void;
  // Trash
  trashDocs: ListDoc[];
  onRestoreTrashDoc: (id: string) => void;
  onPermanentDeleteDoc: (id: string) => void;
  // Templates
  onLoadTemplate: (name: string) => void;
  // Versions
  versions: VersionHistory[];
  onRestoreVersion: (vCode: string, items: any[]) => void;
  activeDocId: string;
  // Info
  totalDocs: number;

  // New multi-user support props
  currentUser?: string;
  currentUserAvatar?: string;
  roomSessionId?: string;
  usersList?: { username: string; password?: string; avatarColor: string; email?: string }[];
  collabError?: string;
  roomCollaborators?: { name: string; status: 'active' | 'away'; avatarColor: string; isBot?: boolean }[];
  loginAsUser?: (username: string, password?: string) => boolean;
  deleteUserAccount?: (username: string) => void;
  updateUserEmail?: (email: string) => void;
  createUserAccount?: (username: string, password?: string, email?: string) => boolean;
  joinRoom?: (roomId: string) => void;
  createRoom?: () => string;
}

export default function Modals({
  activeModal,
  onClose,
  trashDocs,
  onRestoreTrashDoc,
  onPermanentDeleteDoc,
  onLoadTemplate,
  versions,
  onRestoreVersion,
  activeDocId,
  totalDocs,
  currentUser = 'Sara',
  currentUserAvatar = 'bg-indigo-600',
  roomSessionId = '',
  usersList = [],
  collabError = '',
  roomCollaborators = [],
  loginAsUser = () => false,
  deleteUserAccount = () => {},
  updateUserEmail = () => {},
  createUserAccount = () => false,
  joinRoom = () => {},
  createRoom = () => ''
}: ModalsProps) {
  const [searchGuide, setSearchGuide] = useState('');
  const [searchTemplate, setSearchTemplate] = useState('');
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfilePassword, setNewProfilePassword] = useState('');
  const [newProfileEmail, setNewProfileEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [activeSwitchingUser, setActiveSwitchingUser] = useState<string | null>(null);
  const [switchPassword, setSwitchPassword] = useState('');
  const [activeUserEmail, setActiveUserEmail] = useState('');
  const [roomInput, setRoomInput] = useState(roomSessionId);
  const [collabSubTab, setCollabSubTab] = useState<'profile' | 'room'>('profile');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginErrorState, setLoginErrorState] = useState('');
  const [accountSubAction, setAccountSubAction] = useState<'register' | 'login'>('login');
  const [confirmDeleteUsername, setConfirmDeleteUsername] = useState<string | null>(null);

  // Keep internal local state for email synchronized with selected profile
  React.useEffect(() => {
    const activeUser = usersList.find(u => u.username.toLowerCase() === currentUser.toLowerCase());
    setActiveUserEmail(activeUser?.email || '');
  }, [currentUser, usersList]);

  if (activeModal === 'none') return null;

  // Render specific content based on state
  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans antialiased text-xs"
      id="secondary-modals-overlay"
    >
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden max-h-[80vh] animate-in zoom-in-95 duration-100 text-neutral-700 dark:text-neutral-300">
        
        {/* Header container */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900 shrink-0">
          <h3 className="font-bold text-neutral-800 dark:text-neutral-100 text-sm flex items-center gap-1.5 capitalize">
            {activeModal === 'trash' && 'Recycle Bin / Stored Trash'}
            {activeModal === 'templates' && 'Interactive List Templates'}
            {activeModal === 'versions' && 'Version history snapshot recovery'}
            {activeModal === 'help' && 'Quick Keyboard Shortcuts Manual'}
            {activeModal === 'diagnostics' && 'System Analytics & Diagnostic monitors'}
            {activeModal === 'about' && 'Document wordlist details'}
            {activeModal === 'collab' && 'User Login & Live Collaboration'}
          </h3>
          <button
            onClick={onClose}
            type="button"
            className="p-1 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Viewports */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* 1. RECYCLE BIN MODAL */}
          {activeModal === 'trash' && (
            <div className="space-y-4">
              <span className="text-neutral-400 block leading-normal text-[11px]">
                The files below were recycled. Recover lists back to the active Document Manager sidebar or wipe them permanently from localized state files.
              </span>

              {trashDocs.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center">
                  <Trash2 className="w-8 h-8 text-neutral-300 mb-1.5" />
                  <span className="font-semibold text-neutral-450 text-neutral-400 text-[11px]">Recycle Bin cleanly empty</span>
                </div>
              ) : (
                <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                  {trashDocs.map(doc => (
                    <div 
                      key={doc.id}
                      className="p-3 border border-neutral-200 dark:border-neutral-850 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 flex items-center justify-between transition-colors hover:bg-neutral-50"
                    >
                      <div className="flex flex-col min-w-0 pr-2">
                        <span className="font-bold text-neutral-800 dark:text-neutral-150 truncate">{doc.name}</span>
                        <span className="text-[9px] text-neutral-400 mt-0.5">Created: {new Date(doc.creationDate).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          onClick={() => onRestoreTrashDoc(doc.id)}
                          className="bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200/50 py-1 px-2.5 rounded font-bold uppercase text-[9px] tracking-wider transition-colors"
                        >
                          Restore
                        </button>
                        <button
                          onClick={() => onPermanentDeleteDoc(doc.id)}
                          className="bg-red-50 hover:bg-red-100 dark:bg-red-950/20 text-red-650 text-red-600 border border-red-200/50 py-1 px-2 rounded font-bold uppercase text-[9px] tracking-wider transition-colors"
                        >
                          Wipe
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. TEMPLATES LIBRARY */}
          {activeModal === 'templates' && (
            <div className="space-y-3.5">
              <span className="text-neutral-400 block leading-tight text-[11px]">
                Browse premade lists matching sprint boards, planners, or travel packing schedules. Loading a template creates a new workspace document.
              </span>

              {/* Template search */}
              <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 rounded-lg flex items-center mb-1">
                <Search className="w-3.5 h-3.5 text-neutral-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Filter templates..."
                  value={searchTemplate}
                  onChange={(e) => setSearchTemplate(e.target.value)}
                  className="bg-transparent focus:outline-none w-full text-xs text-neutral-800 dark:text-neutral-200"
                />
              </div>

              <div className="space-y-2 max-h-[46vh] overflow-y-auto">
                {TEMPLATES.filter(t => t.name.toLowerCase().includes(searchTemplate.toLowerCase())).map((t) => (
                  <div 
                    key={t.name}
                    className="p-3.5 border border-neutral-200 dark:border-neutral-850 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 hover:bg-neutral-100/40 dark:hover:bg-neutral-900/80 transition-colors flex flex-col"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-neutral-800 dark:text-neutral-100">{t.name}</span>
                      <button
                        onClick={() => { onLoadTemplate(t.name); onClose(); }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2 py-1 rounded text-[10px] uppercase shadow-xs transition-colors"
                      >
                        Load Template
                      </button>
                    </div>
                    <p className="text-[10px] text-neutral-450 text-neutral-400 leading-normal mt-1">{t.description}</p>
                    <div className="flex flex-wrap gap-1 mt-2 font-mono text-[9px] text-neutral-400">
                      <span>• {(t.items.items || []).length} items</span>
                      <span>• {(t.items.builderItems || []).length} builder queue</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. VERSION HISTORY RESTORER */}
          {activeModal === 'versions' && (
            <div className="space-y-3">
              <span className="text-neutral-400 block text-[11px] leading-tight">
                Inspect local auto-save and manual snapshot increments. Highlight a restoration state to roll back your canvas edit history.
              </span>

              {versions.filter(v => v.docId === activeDocId).length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center">
                  <Calendar className="w-8 h-8 text-neutral-300 mb-1.5" />
                  <span className="font-semibold text-neutral-400 text-[11px]">No saved version logs for active list</span>
                </div>
              ) : (
                <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                  {versions
                    .filter(v => v.docId === activeDocId)
                    .map((ver) => (
                      <div 
                        key={ver.id}
                        className="p-3 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-neutral-50 dark:bg-neutral-900/30 flex justify-between items-center transition-colors"
                      >
                        <div className="flex flex-col min-w-0 pr-2">
                          <span className="font-bold text-neutral-850 dark:text-neutral-150 truncate">{ver.description}</span>
                          <span className="text-[9px] text-neutral-400 font-mono mt-0.5">Timestamp: {new Date(ver.timestamp).toLocaleTimeString()} • {ver.items.length} items</span>
                        </div>

                        <button
                          onClick={() => { onRestoreVersion(ver.id, ver.items); onClose(); }}
                          className="bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200/40 py-1.5 px-3 rounded font-bold uppercase text-[9px] tracking-wider transition-all"
                        >
                          Restore State
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 4. HELP CHEAT SHEET */}
          {activeModal === 'help' && (
            <div className="space-y-3">
              <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 px-3 py-1.5 rounded-lg flex items-center mb-1">
                <Search className="w-3.5 h-3.5 text-neutral-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Filter shortcuts search..."
                  value={searchGuide}
                  onChange={(e) => setSearchGuide(e.target.value)}
                  className="bg-transparent focus:outline-none w-full text-xs text-neutral-800 dark:text-neutral-200"
                />
              </div>

              {/* Cheat sheets lists */}
              <div className="space-y-2 max-h-[48vh] overflow-y-auto pr-1 text-xs">
                {[
                  { keys: 'Ctrl + N', name: 'New List creation', desc: 'Create a brand new scratch list.' },
                  { keys: 'Ctrl + S', name: 'Manual Save', desc: 'Saves current list progress state manually.' },
                  { keys: 'Ctrl + P', name: 'Layout Sandbox Print', desc: 'Opens printing preview modal.' },
                  { keys: 'Ctrl + O', name: 'Open Document organizer', desc: 'Filter active directories.' },
                  { keys: 'Ctrl + Z', name: 'Undo row changes', desc: 'Roll back typing or level modifications.' },
                  { keys: 'Ctrl + Y', name: 'Redo changes', desc: 'Restore rolled-back lines.' },
                  { keys: 'Ctrl + B', name: 'Bold selected text lines', desc: 'Applies strong font weight.' },
                  { keys: 'Ctrl + I', name: 'Italic text lines', desc: 'Italicizes selection.' },
                  { keys: 'Ctrl + U', name: 'Underline selected text', desc: 'Applies underlining.' },
                  { keys: 'Tab', name: 'Indent row item', desc: 'Nests highlighted elements deeper.' },
                  { keys: 'Shift + Tab', name: 'Outdent row item', desc: 'Outdents nested rows.' },
                  { keys: 'Ctrl + D', name: 'Duplicate highlight', desc: 'Duplicates selected lines.' },
                  { keys: 'Delete', name: 'Delete list rows', desc: 'Deletes highlighted text.' },
                  { keys: 'Ctrl + Space', name: 'Toggle checklist checkboxes', desc: 'Toggle done/incomplete circles.' }
                ]
                  .filter(sh => sh.name.toLowerCase().includes(searchGuide.toLowerCase()) || sh.keys.toLowerCase().includes(searchGuide.toLowerCase()))
                  .map((sh, index) => (
                    <div key={index} className="flex justify-between items-center p-2 rounded bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-850">
                      <div className="flex flex-col">
                        <span className="font-bold text-neutral-800 dark:text-neutral-150">{sh.name}</span>
                        <p className="text-[10px] text-neutral-400 mt-0.5">{sh.desc}</p>
                      </div>
                      <kbd className="px-2 py-0.5 bg-neutral-150 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 font-mono text-[10px] text-neutral-600 dark:text-neutral-400 font-bold tracking-wider rounded h-fit">
                        {sh.keys}
                      </kbd>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 5. DIAGNOSTICS & SYSTEM VITALS */}
          {activeModal === 'diagnostics' && (
            <div className="space-y-4">
              <span className="text-neutral-450 text-neutral-400 text-[11px] block leading-tight">
                Live performance indices and platform allocations for current sandbox environment.
              </span>

              <div className="grid grid-cols-2 gap-3.5 text-center">
                <div className="p-3 border border-neutral-100 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900/30 rounded-xl">
                  <Terminal className="text-blue-500 w-5 h-5 mx-auto mb-1 shrink-0" />
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block font-bold">Total Catalog</span>
                  <p className="text-lg font-bold text-neutral-800 dark:text-neutral-150">{totalDocs} Docs</p>
                </div>

                <div className="p-3 border border-neutral-100 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900/30 rounded-xl">
                  <Cpu className="text-emerald-500 w-5 h-5 mx-auto mb-1 shrink-0" />
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block font-bold">Latency</span>
                  <p className="text-lg font-bold text-neutral-800 dark:text-neutral-155">2 ms (Local)</p>
                </div>
              </div>

              <div className="border border-neutral-150 dark:border-neutral-850 bg-neutral-950 p-3.5 rounded-xl text-neutral-350 font-mono text-[10px] text-green-400 leading-normal space-y-1">
                <div>[INFO] Storage: LocalStorage secured (Active)</div>
                <div>[INFO] Offsite Ledger: API Cloud sync simulation (Ready)</div>
                <div>[INFO] Keyboard conflicts: None active</div>
                <div>[INFO] Memory: Clean, zero-alloc state loop</div>
              </div>
            </div>
          )}

          {/* 6. ABOUT MODAL */}
          {activeModal === 'about' && (
            <div className="text-center p-4 space-y-3.5 text-neutral-600 dark:text-neutral-300">
              <div className="bg-blue-600 dark:bg-blue-500 text-white rounded p-3 inline-block font-mono text-xl tracking-tight font-bold mx-auto">
                W L P
              </div>
              <div>
                <h4 className="font-bold text-neutral-800 dark:text-neutral-100 text-sm">WordList Document Processor</h4>
                <p className="text-[10px] font-mono text-neutral-450 mt-0.5">Version 1.8.8 (Web Build)</p>
              </div>
              <p className="text-xs leading-relaxed max-w-sm mx-auto">
                Combining the structured listing capabilities of task organizers with the layout formatting features of Microsoft Word. Designed with responsive, dark-mode adaptive layers.
              </p>
              <div className="text-[10px] text-neutral-400 pt-2 font-mono border-t border-neutral-100 dark:border-neutral-900">
                Created: 2026. Antigravity Systems. All bounds respected.
              </div>
            </div>
          )}

          {/* 7. COLLABORATION & LOGIN HUB */}
          {activeModal === 'collab' && (
            <div className="space-y-4">
              {/* Tabs selector */}
              <div className="flex border-b border-neutral-200 dark:border-neutral-800 p-1 shrink-0 bg-neutral-100/50 dark:bg-neutral-900/60 rounded-xl">
                <button
                  type="button"
                  onClick={() => setCollabSubTab('profile')}
                  className={`flex-1 py-1.5 text-center rounded-lg font-bold flex items-center justify-center space-x-1.5 transition-all text-[11px] ${
                    collabSubTab === 'profile'
                      ? 'bg-white dark:bg-neutral-950 text-neutral-850 dark:text-neutral-100 shadow-3xs border border-neutral-200/50 dark:border-neutral-800'
                      : 'text-neutral-450 hover:text-neutral-600 dark:hover:text-neutral-200'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Roles & Identity ({usersList.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCollabSubTab('room')}
                  className={`flex-1 py-1.5 text-center rounded-lg font-bold flex items-center justify-center space-x-1.5 transition-all text-[11px] ${
                    collabSubTab === 'room'
                      ? 'bg-white dark:bg-neutral-950 text-neutral-850 dark:text-neutral-100 shadow-3xs border border-neutral-200/50 dark:border-neutral-800'
                      : 'text-neutral-450 hover:text-neutral-600 dark:hover:text-neutral-200'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Live Teammate Rooms</span>
                </button>
              </div>

              {/* VIEWPORTS SUBTABS */}
              {collabSubTab === 'profile' ? (
                <div className="space-y-4">
                  <div>
                    <span className="text-neutral-400 block text-[11px] leading-snug">
                      Register or switch user profiles. Each profile can update its email address, communicate directly via direct messages, and be completely deleted from this session.
                    </span>
                  </div>

                  {/* Active identity card and Email editor */}
                  <div className="p-3 bg-neutral-100/60 dark:bg-neutral-900/40 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-extrabold text-sm ${currentUserAvatar}`}>
                          {currentUser ? currentUser.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div>
                          <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold block">Current Active User</span>
                          <h4 className="font-extrabold text-neutral-850 dark:text-neutral-100 text-[13px]">{currentUser || 'Guest'}</h4>
                        </div>
                      </div>
                      <span className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-450 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 border border-emerald-200/30">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        Active Secure Session
                      </span>
                    </div>

                    {currentUser && (
                      <div className="border-t border-neutral-200 dark:border-neutral-800 pt-2.5 space-y-1.5">
                        <label className="text-[9px] uppercase font-extrabold text-neutral-400 tracking-wider block">Account Email Address</label>
                        <div className="flex gap-1.5">
                          <input
                            type="email"
                            placeholder="Add your email (e.g. sara@lyst.com)"
                            value={activeUserEmail}
                            onChange={(e) => setActiveUserEmail(e.target.value)}
                            className="flex-1 px-2.5 py-1 text-xs bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-lg text-neutral-850 dark:text-neutral-200 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (updateUserEmail) updateUserEmail(activeUserEmail);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-750 text-white rounded-lg py-1 px-3 text-[10px] font-bold uppercase tracking-wider"
                          >
                            Save Email
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tab Selector inside Profile panel */}
                  <div className="flex bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 gap-1 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountSubAction('login');
                        setLoginErrorState('');
                      }}
                      className={`flex-1 py-1 px-2.5 rounded-lg text-[10.5px] font-bold text-center transition-all ${
                        accountSubAction === 'login'
                          ? 'bg-white dark:bg-neutral-950 text-indigo-650 dark:text-indigo-400 shadow-sm border border-neutral-200/40 dark:border-neutral-800 font-extrabold'
                          : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                      }`}
                    >
                      Log In to Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountSubAction('register');
                        setLoginErrorState('');
                      }}
                      className={`flex-1 py-1 px-2.5 rounded-lg text-[10.5px] font-bold text-center transition-all ${
                        accountSubAction === 'register'
                          ? 'bg-white dark:bg-neutral-950 text-indigo-100 dark:text-indigo-400 shadow-sm border border-neutral-200/40 dark:border-neutral-800 font-extrabold'
                          : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                      }`}
                    >
                      Register New Profile
                    </button>
                </div>

                {accountSubAction === 'login' ? (
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      setLoginErrorState('');
                      if (loginUsername.trim()) {
                        const name = loginUsername.trim();
                        const found = usersList.find(u => u.username.toLowerCase() === name.toLowerCase());
                        if (found) {
                          const success = loginAsUser(found.username, loginPassword);
                          if (success) {
                            setLoginUsername('');
                            setLoginPassword('');
                          } else {
                            setLoginErrorState(`Incorrect password for user account "${name}".`);
                          }
                        } else {
                          setLoginErrorState(`Unknown username "${name}". Register under "Register New Profile" tab or check spelling!`);
                        }
                      }
                    }}
                    className="flex flex-col gap-2.5 p-3 bg-neutral-100/50 dark:bg-neutral-900/10 border border-neutral-200 dark:border-neutral-800 rounded-xl animate-in fade-in duration-100"
                  >
                    <span className="text-[10px] uppercase font-bold text-neutral-450">Log In to Existing Account</span>
                    
                    {loginErrorState && (
                      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-400 p-2 rounded-lg text-[10.5px] font-semibold leading-relaxed">
                        ⚠️ {loginErrorState}
                      </div>
                    )}

                    <div className="flex flex-col gap-2 md:flex-row">
                      <input
                        type="text"
                        placeholder="Type registered username (e.g. Sara)"
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-xl focus:outline-none text-neutral-800 dark:text-neutral-200 text-xs focus:ring-1 focus:ring-blue-500/50 font-semibold"
                        required
                      />
                      <input
                        type="password"
                        placeholder="Password (e.g. password123)"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-xl focus:outline-none text-neutral-800 dark:text-neutral-200 text-xs focus:ring-1 focus:ring-blue-500/50 font-semibold"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold h-8.5 w-full rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center space-x-1 whitespace-nowrap active:scale-98 transition-colors shrink-0"
                    >
                      <span>Sign In</span>
                    </button>
                  </form>
                ) : (
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newProfileName.trim() && createUserAccount) {
                        const success = createUserAccount(newProfileName.trim(), newProfilePassword.trim(), newProfileEmail.trim());
                        if (success) {
                          setNewProfileName('');
                          setNewProfilePassword('');
                          setNewProfileEmail('');
                          setAccountSubAction('login');
                        }
                      }
                    }}
                    className="flex flex-col gap-2.5 p-3 bg-neutral-100/50 dark:bg-neutral-900/10 border border-neutral-200 dark:border-neutral-800 rounded-xl animate-in fade-in duration-100"
                  >
                    <span className="text-[10px] uppercase font-bold text-neutral-450">Register new Account Profile</span>
                    
                    {collabError && (
                      <div className="bg-red-50 dark:bg-red-955/20 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-400 p-2 rounded-lg text-[10.5px] font-semibold leading-relaxed">
                        ⚠️ {collabError}
                      </div>
                    )}

                    <div className="flex flex-col gap-2 md:flex-row">
                      <input
                        type="text"
                        placeholder="Username (e.g. Sara)"
                        value={newProfileName}
                        onChange={(e) => setNewProfileName(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-xl focus:outline-none text-neutral-800 dark:text-neutral-200 text-xs focus:ring-1 focus:ring-blue-500/50"
                        required
                      />
                      <input
                        type="password"
                        placeholder="Required Password"
                        value={newProfilePassword}
                        onChange={(e) => setNewProfilePassword(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-xl focus:outline-none text-neutral-800 dark:text-neutral-200 text-xs focus:ring-1 focus:ring-blue-500/50 font-semibold"
                        required
                      />
                      <input
                        type="email"
                        placeholder="Email (optional)"
                        value={newProfileEmail}
                        onChange={(e) => setNewProfileEmail(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-xl focus:outline-none text-neutral-800 dark:text-neutral-200 text-xs focus:ring-1 focus:ring-blue-500/50"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-750 text-white font-bold h-8.5 w-full rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center space-x-1 whitespace-nowrap active:scale-98 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Register Account</span>
                    </button>
                  </form>
                )}

                  {/* Lists of profiles */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-wider block">
                      Choose Registered User Account
                    </span>
                    <div className="flex flex-col gap-2 max-h-[190px] overflow-y-auto pr-1">
                      {usersList.length === 0 ? (
                        <div className="text-center py-4 text-xs italic text-neutral-400 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
                          No registered profiles yet. Create one above!
                        </div>
                      ) : (
                        usersList.map((user) => {
                          const isSelf = user.username.toLowerCase() === currentUser.toLowerCase();
                          return (
                            <div
                              key={user.username}
                              className={`p-3 border rounded-xl transition-all flex flex-col gap-2 ${
                                isSelf
                                  ? 'border-sky-500/60 bg-sky-500/5 dark:bg-sky-550/5 font-bold'
                                  : 'border-neutral-200 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900/30 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div 
                                  className="flex-1 flex items-center space-x-2.5 min-w-0 cursor-pointer"
                                  onClick={() => {
                                    if (!isSelf) {
                                      setActiveSwitchingUser(user.username);
                                      setSwitchPassword('');
                                    }
                                  }}
                                  title="Click to switch to this profile"
                                >
                                  <div className={`w-7 h-7 rounded-full text-white font-black text-xs flex items-center justify-center shrink-0 ${user.avatarColor}`}>
                                    {user.username.charAt(0).toUpperCase()}
                                  </div>
                                  <div className="min-w-0 flex flex-col">
                                    <span className="font-bold text-neutral-850 dark:text-neutral-200 text-xs truncate">
                                      {user.username}
                                    </span>
                                    {user.email && (
                                      <span className="text-[9px] text-neutral-400 dark:text-neutral-500 truncate mt-0.5">
                                        ✉️ {user.email}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center space-x-1.5 shrink-0">
                                  {isSelf ? (
                                    <span className="bg-emerald-100 dark:bg-emerald-955/40 text-emerald-700 dark:text-emerald-400 py-0.5 px-2 rounded-full text-[8.5px] uppercase font-mono font-bold tracking-wider">Logged In</span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveSwitchingUser(user.username);
                                        setSwitchPassword('');
                                      }}
                                      className="bg-neutral-200 hover:bg-indigo-600 dark:bg-neutral-800 dark:hover:bg-indigo-650 hover:text-white px-2.5 py-1 rounded text-[9px] font-extrabold uppercase transition-all shrink-0"
                                    >
                                      Switch
                                    </button>
                                  )}

                                  {/* Delete Account Button */}
                                  {confirmDeleteUsername === user.username ? (
                                    <div className="flex items-center space-x-1 animate-in fade-in zoom-in-95 duration-100">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (deleteUserAccount) deleteUserAccount(user.username);
                                          setConfirmDeleteUsername(null);
                                        }}
                                        className="bg-red-650 hover:bg-red-750 text-white px-2 py-0.5 rounded text-[8.5px] uppercase font-mono font-bold tracking-wider"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteUsername(null)}
                                        className="bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 px-2 py-0.5 rounded text-[8.5px] uppercase font-mono font-bold"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={usersList.length <= 1}
                                      onClick={() => setConfirmDeleteUsername(user.username)}
                                      className={`p-1.5 text-neutral-400 hover:text-red-500 rounded hover:bg-red-50 dark:hover:bg-red-950/20 transition-all ${
                                        usersList.length <= 1 ? 'opacity-30 cursor-not-allowed' : ''
                                      }`}
                                      title="Remove account from this session"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {activeSwitchingUser === user.username && (
                                <div className="bg-white dark:bg-neutral-950 p-2 border border-neutral-250 dark:border-neutral-800 rounded-xl flex items-center gap-1.5 mt-1 animate-in slide-in-from-top-1 duration-150">
                                  <input
                                    type="password"
                                    placeholder="Enter your password"
                                    value={switchPassword}
                                    onChange={(e) => setSwitchPassword(e.target.value)}
                                    className="flex-1 px-2.5 py-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 rounded-lg text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                                    required
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        const success = loginAsUser(user.username, switchPassword);
                                        if (success) {
                                          setActiveSwitchingUser(null);
                                          setSwitchPassword('');
                                        }
                                      }
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const success = loginAsUser(user.username, switchPassword);
                                      if (success) {
                                        setActiveSwitchingUser(null);
                                        setSwitchPassword('');
                                      }
                                    }}
                                    className="bg-indigo-650 hover:bg-indigo-750 text-white text-[9px] uppercase tracking-wider font-extrabold px-3 h-7 rounded-lg"
                                  >
                                    Verify
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveSwitchingUser(null);
                                      setSwitchPassword('');
                                    }}
                                    className="bg-neutral-150 dark:bg-neutral-800 hover:bg-neutral-200 text-neutral-600 dark:text-neutral-300 text-[9px] uppercase font-bold px-3 h-7 rounded-lg"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className="text-neutral-400 block text-[11px] leading-snug">
                      Establish a synchronized team room key. Multiple browser windows connected to the identical key room will tick checkboxes and communicate instantly.
                    </span>
                  </div>

                  {/* Room submission form */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-wider">
                      Teammate Sync Room ID
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. SHOPPING-DAY, SPRINT-CHECKLIST"
                        value={roomInput}
                        onChange={(e) => setRoomInput(e.target.value)}
                        className="flex-1 px-3 py-2 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 rounded-xl focus:outline-none uppercase text-neutral-800 dark:text-neutral-200 font-bold font-mono tracking-wider focus:ring-1 focus:ring-sky-500/40"
                      />
                      <button
                        type="button"
                        onClick={() => joinRoom(roomInput)}
                        className={`font-semibold h-9 px-3.5 rounded-xl text-[10px] uppercase tracking-wider flex items-center space-x-1 transition-all active:scale-98 ${
                          roomSessionId && roomInput.trim().toUpperCase() === roomSessionId
                            ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-300'
                            : 'bg-indigo-600 hover:bg-indigo-750 text-white shadow-xs'
                        }`}
                      >
                        {roomSessionId && roomInput.trim().toUpperCase() === roomSessionId ? (
                          <span className="flex items-center gap-1"><Check className="w-3" /> Sync Connected</span>
                        ) : (
                          <span>Connect Room</span>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (createRoom) {
                          const generated = createRoom();
                          setRoomInput(generated);
                        }
                      }}
                      className="w-full bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 border border-neutral-250 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 py-2 rounded-xl text-[10px] uppercase font-bold tracking-wider flex items-center justify-center gap-1.5 active:scale-98 transition-all hover:border-indigo-550 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Collaboration Room</span>
                    </button>
                  </div>

                  {/* Connected Room block info */}
                  {roomSessionId ? (
                    <div className="p-3 bg-indigo-50/10 dark:bg-indigo-950/10 border border-indigo-200/50 dark:border-indigo-850/50 rounded-xl space-y-3.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-indigo-700 dark:text-indigo-450">
                        <span className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 animate-spin duration-7000 shrink-0" />
                          <span>Connected Session Room: #{roomSessionId}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { joinRoom(''); setRoomInput(''); }}
                          className="text-[9px] hover:underline uppercase font-bold text-red-500 shrink-0"
                        >
                          Disconnect
                        </button>
                      </div>

                      {/* Room occupants */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-wider block">
                          Active Roommates Synced ({roomCollaborators.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {roomCollaborators.map((collab, idx) => (
                            <div 
                              key={idx} 
                              className="px-2 py-0.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg flex items-center space-x-1.5 text-[10px] font-semibold text-neutral-700 dark:text-neutral-300 shadow-2xs"
                            >
                              <div className={`w-3.5 h-3.5 rounded-full ${collab.avatarColor} text-white font-bold text-[8px] flex items-center justify-center shrink-0`}>
                                {collab.name.charAt(0).toUpperCase()}
                              </div>
                              <span>{collab.name}</span>
                              {collab.isBot && <span className="bg-neutral-100 dark:bg-neutral-950 px-1 rounded text-[7.5px] text-neutral-400 shrink-0 font-bold uppercase">Teammate bot</span>}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white/40 dark:bg-black/20 p-2 border border-indigo-150 dark:border-neutral-900 rounded-lg text-[10px] text-indigo-600 dark:text-indigo-350 leading-relaxed">
                        💪 <strong>Multi-tab Testing Guide:</strong> Copy the browser URL link. Open a <strong>separate browser tab or side window</strong>. Open this modal and register a different nickname like "Alex", then connect the <strong>same</strong> room key name (e.g., <code>{roomSessionId}</code>). Ticking list checkboxes or chatting in either window will instantly update the other side!
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-neutral-50 dark:bg-neutral-900/40 rounded-xl border border-dashed border-neutral-250 dark:border-neutral-800 flex flex-col items-center justify-center text-neutral-450 grow">
                      <Users className="w-8 h-8 text-neutral-300 dark:text-neutral-700 mb-1.5 shrink-0" />
                      <span className="text-[11px] font-bold text-neutral-500 dark:text-neutral-450">Offline Session Mode</span>
                      <p className="text-[10px] text-neutral-450 leading-tight mt-1 max-w-[250px]">Enter an upper-case Room key code above to connect with partners, clients, or simulated teammate responders.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer info line */}
        <div className="bg-neutral-50 dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 p-2.5 px-4 text-[10px] font-semibold text-neutral-400 text-center select-none shrink-0 border-opacity-65">
          Press "Escape" or click close button to return to workspace page sheet.
        </div>

      </div>
    </div>
  );
}
