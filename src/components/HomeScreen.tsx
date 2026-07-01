import React from 'react';
import { 
  FilePlus, FileUp, Sparkles, Clock, FolderGit2, BookOpen, 
  Settings, HelpCircle, Save, Download, Keyboard, Search, Play, Star, Trash2
} from 'lucide-react';
import { ListDoc } from '../types';
import { TEMPLATES } from '../constants';

interface HomeScreenProps {
  docs: ListDoc[];
  onSelectDoc: (id: string) => void;
  onCreateDoc: (name?: string) => void;
  onLoadTemplate: (name: string) => void;
  onTriggerImport: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onTriggerOptionSearch: () => void;
  statusBarMsg?: string;
  onStartTutorial: () => void;
  onWipeAllData: () => void;
}

export default function HomeScreen({
  docs,
  onSelectDoc,
  onCreateDoc,
  onLoadTemplate,
  onTriggerImport,
  onOpenSettings,
  onOpenHelp,
  onTriggerOptionSearch,
  statusBarMsg,
  onStartTutorial,
  onWipeAllData
}: HomeScreenProps) {
  // Filter recently modified lists that are active
  const recentDocs = [...docs]
    .filter(d => !d.isTrash && !d.isArchived)
    .sort((a, b) => new Date(b.lastModifiedDate).getTime() - new Date(a.lastModifiedDate).getTime())
    .slice(0, 5);

  // Dynamic status-focused statistics computation
  const activeDocsCount = docs.filter(d => !d.isTrash && !d.isArchived).length;
  const totalItemsCount = docs.reduce((acc, d) => acc + d.items.length, 0);
  const remainingItemsCount = docs.reduce((acc, d) => acc + d.items.filter(i => !i.checked).length, 0);
  const highUrgencyCount = docs.reduce((acc, d) => acc + d.items.filter(i => i.urgency === 'high' && !i.checked).length, 0);
  const scheduledCount = docs.reduce((acc, d) => acc + d.items.filter(i => i.dueDate && !i.checked).length, 0);

  return (
    <div className="flex-1 overflow-y-auto bg-neutral-50 dark:bg-neutral-950 p-6 lg:p-12 animate-in fade-in duration-200">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Aesthetic Branding Header Area */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-neutral-200 dark:border-neutral-800 pb-8 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="bg-blue-600 dark:bg-blue-500 text-white rounded px-2 py-1 font-mono text-[10px] uppercase font-black tracking-wider leading-none shadow-xs">
                WordList v2.6
              </span>
              <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 flex items-center space-x-1.5">
                <Star className="w-3 h-3 text-amber-500 shrink-0 fill-amber-500" />
                <span>Next-gen Checklist & Writing Organizer</span>
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-55 bg-gradient-to-r from-neutral-900 to-neutral-600 dark:from-neutral-100 dark:to-neutral-400 bg-clip-text text-transparent">
              Checking & Formatting Sheet
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-xl font-medium">
              Create structured lists, paint rich typography styles, and maintain bullet architectures. Double click any row in your sheet to write.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            <button
              onClick={onTriggerOptionSearch}
              className="px-4 py-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-700 dark:text-neutral-300 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-850 hover:border-blue-500/50 transition-all flex items-center space-x-2 font-bold shadow-xs active:scale-98"
              title="Open Feature Option Search Palette"
            >
              <Search className="w-4 h-4 text-neutral-400" />
              <span>Search Options & Tools</span>
              <kbd className="font-mono bg-neutral-100 dark:bg-neutral-850 px-1.5 py-0.5 rounded border border-neutral-200/50 dark:border-neutral-850 text-[9px] text-neutral-400 font-bold ml-1">Ctrl+K</kbd>
            </button>
          </div>
        </div>

        {/* Sleek Bento Dynamic Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-3xs flex flex-col justify-between h-[90px]">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 dark:text-neutral-500">Active Lists</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-extrabold text-neutral-800 dark:text-neutral-100">{activeDocsCount}</span>
              <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium">/ {docs.length} total</span>
            </div>
          </div>
          
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-3xs flex flex-col justify-between h-[90px]">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 dark:text-neutral-500">Unresolved Items</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-extrabold text-neutral-800 dark:text-neutral-100">{remainingItemsCount}</span>
              <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium">remaining</span>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-3xs flex flex-col justify-between h-[90px]">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 dark:text-neutral-500 flex items-center justify-between">
              <span>High Urgency</span>
              {highUrgencyCount > 0 && <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shrink-0" />}
            </span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className={`text-2xl font-extrabold ${highUrgencyCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-neutral-800 dark:text-neutral-100'}`}>
                {highUrgencyCount}
              </span>
              <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium">critical rows</span>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-3xs flex flex-col justify-between h-[90px]">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 dark:text-neutral-500">Deadlines Due</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className={`text-2xl font-extrabold ${scheduledCount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-800 dark:text-neutral-100'}`}>
                {scheduledCount}
              </span>
              <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium">time schedules</span>
            </div>
          </div>
        </div>

        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Main Quick Action Cards Area */}
          <div className="md:col-span-4 space-y-6">
            <h2 className="text-xs uppercase font-extrabold tracking-wider text-neutral-400 dark:text-neutral-500 flex items-center gap-2">
              <span>Quick Actions</span>
            </h2>
            
            <div className="grid grid-cols-1 gap-4">
              {/* New Blank List Action Card */}
              <button
                onClick={() => onCreateDoc('My New Document List')}
                className="w-full text-left p-4 bg-white dark:bg-neutral-900 hover:bg-blue-50/20 dark:hover:bg-blue-950/10 border border-neutral-200 dark:border-neutral-800 hover:border-blue-500/40 dark:hover:border-blue-500/30 rounded-2xl transition-all group relative flex items-start space-x-3.5 shadow-sm active:scale-98"
              >
                <div className="bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 p-3 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                  <FilePlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    New Blank List
                  </h3>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                    Create a blank canvas with checklists, numbered sub-rows, and custom styles.
                  </p>
                </div>
                <kbd className="absolute right-3 top-3 font-mono text-[9px] text-neutral-300 dark:text-neutral-600">Ctrl+N</kbd>
              </button>

              {/* Import Area Action Card */}
              <button
                onClick={onTriggerImport}
                className="w-full text-left p-4 bg-white dark:bg-neutral-900 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/10 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/30 rounded-2xl transition-all group relative flex items-start space-x-3.5 shadow-sm active:scale-98"
              >
                <div className="bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 p-3 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                  <FileUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    Import List File
                  </h3>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                    Upload and restore compatible list formats: <strong className="font-semibold text-neutral-600 dark:text-neutral-300">.lyst</strong> JSON payloads, Markdown, or text files.
                  </p>
                </div>
                <kbd className="absolute right-3 top-3 font-mono text-[9px] text-neutral-300 dark:text-neutral-600">Ctrl+I</kbd>
              </button>

              {/* Optional App Tutorial Action Card */}
              <button
                onClick={onStartTutorial}
                className="w-full text-left p-4 bg-gradient-to-br from-indigo-50/40 to-white dark:from-indigo-950/10 dark:to-neutral-900 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/20 border border-indigo-200/50 dark:border-indigo-900/40 hover:border-indigo-500/40 dark:hover:border-indigo-500/35 rounded-2xl transition-all group relative flex items-start space-x-3.5 shadow-sm active:scale-98"
              >
                <div className="bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 p-3 rounded-xl shrink-0 group-hover:scale-105 transition-transform border border-indigo-200/30">
                  <BookOpen className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-neutral-800 dark:text-neutral-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex items-center gap-1.5">
                    <span>Interactive App Tutorial</span>
                  </h3>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                    Instantly load an interactive tutorial list guiding you through nesting structures, view-mode toggling, and quantitative value widgets!
                  </p>
                </div>
                <Play className="absolute right-3 top-3 w-3 h-3 text-indigo-400 opacity-60 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>

            {/* Quick Walkthrough: Save and Import Workflows */}
            <div className="bg-neutral-100/60 dark:bg-neutral-900/30 border border-neutral-200/80 dark:border-neutral-800/80 p-4.5 rounded-2xl space-y-3">
              <span className="text-[10px] font-black uppercase text-neutral-400 tracking-wider">
                Straightforward Workflow Guide
              </span>
              <ul className="text-[11px] text-neutral-500 dark:text-neutral-450 space-y-3 leading-relaxed">
                <li className="flex items-start gap-2">
                  <div className="w-4 h-4 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">1</div>
                  <span>
                    <strong className="font-bold text-neutral-700 dark:text-neutral-300">Immediate Auto-Save</strong>: Your changes are safely committed in background. Keybind <kbd className="font-mono bg-white dark:bg-neutral-900 border px-1 rounded">Ctrl+S</kbd> manually backups immediately.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-4 h-4 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">2</div>
                  <span>
                    <strong className="font-bold text-neutral-700 dark:text-neutral-300">Clear Exports</strong>: Click <kbd className="font-mono bg-white dark:bg-neutral-900 border px-1 rounded">Ctrl+E</kbd> or choose File &rarr; Export to pull clean Markdown or rich self-contained HTML list pages onto your device.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-4 h-4 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">3</div>
                  <span>
                    <strong className="font-bold text-neutral-700 dark:text-neutral-300">Fast Customization</strong>: Run command searches to easily apply font weight changes, indents, format paint codes, or theme styles instantly.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Recently Edited Lists Section */}
          <div className="md:col-span-4 space-y-6">
            <h2 className="text-xs uppercase font-extrabold tracking-wider text-neutral-400 dark:text-neutral-500 flex items-center gap-2">
              <Clock className="w-4 h-4 text-neutral-400 shrink-0" />
              <span>Recent Document Lists ({docs.length})</span>
            </h2>

            <div className="space-y-3.5">
              {recentDocs.length > 0 ? (
                recentDocs.map((doc) => {
                  const itemsCount = doc.items.length;
                  const compCount = doc.items.filter(i => i.listType === 'checklist' && i.checked).length;
                  const totalCheck = doc.items.filter(i => i.listType === 'checklist').length;
                  const mTime = new Date(doc.lastModifiedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const mDate = new Date(doc.lastModifiedDate).toLocaleDateString([], { month: 'short', day: 'numeric' });

                  return (
                    <div
                      key={doc.id}
                      onClick={() => onSelectDoc(doc.id)}
                      className="p-4 bg-white dark:bg-neutral-900 hover:bg-neutral-100/50 dark:hover:bg-neutral-850/40 border border-neutral-200 dark:border-neutral-800 rounded-xl cursor-pointer transition-colors flex flex-col justify-between group h-[100px] shadow-2xs relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 pr-2">
                          <h4 className="text-[13px] font-bold text-neutral-800 dark:text-neutral-200 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors truncate">
                            {doc.name}
                          </h4>
                          <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium my-0.5 flex items-center gap-1">
                            <span>Modified {mDate} at {mTime}</span>
                          </span>
                        </div>
                        {doc.priority !== 'none' && (
                          <span className={`text-[8.5px] uppercase font-bold px-1.5 py-0.5 rounded ${
                            doc.priority === 'high' ? 'bg-red-50 dark:bg-red-950/25 text-red-600 dark:text-red-400' :
                            doc.priority === 'medium' ? 'bg-amber-50 dark:bg-amber-950/25 text-amber-600 dark:text-amber-400' :
                            'bg-blue-50 dark:bg-blue-950/25 text-blue-600 dark:text-blue-400'
                          }`}>
                            {doc.priority}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[10.5px] text-neutral-500 dark:text-neutral-450 mt-1">
                        <span className="font-mono bg-neutral-100 dark:bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-200/50 dark:border-neutral-850">
                          {itemsCount} lines
                        </span>
                        {totalCheck > 0 && (
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-[10px]">
                            {compCount}/{totalCheck} Completed ({Math.round(compCount/totalCheck*100)}%)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center bg-neutral-100/30 dark:bg-neutral-900/10 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-850 flex flex-col items-center justify-center text-neutral-405">
                  <FolderGit2 className="w-8 h-8 text-neutral-300 mb-1" />
                  <p className="text-[11px] font-semibold text-neutral-500">No active lists found</p>
                  <span className="text-[10px] text-neutral-400 mt-1">Create your first checklist!</span>
                </div>
              )}
            </div>
          </div>

          {/* Templates Library Section */}
          <div className="md:col-span-4 space-y-6">
            <h2 className="text-xs uppercase font-extrabold tracking-wider text-neutral-400 dark:text-neutral-500 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-neutral-400 shrink-0" />
              <span>Interactive Templates Library</span>
            </h2>

            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {TEMPLATES.map((tmpl) => (
                <div
                  key={tmpl.name}
                  onClick={() => onLoadTemplate(tmpl.name)}
                  className="p-3.5 bg-white dark:bg-neutral-900 border border-neutral-208 dark:border-neutral-800 hover:border-sky-500/40 dark:hover:border-sky-500/20 hover:bg-neutral-50 dark:hover:bg-neutral-900/40 transition-all rounded-xl cursor-pointer group flex flex-col justify-between"
                  title="Click to instantly instantiate this template list"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-[12px] font-extrabold text-neutral-850 dark:text-neutral-200 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                      {tmpl.name}
                    </span>
                    <Play className="w-3 h-3 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity mt-0.5" />
                  </div>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-450 mt-1.5 leading-normal">
                    {tmpl.description}
                  </p>
                  <span className="text-[8.5px] uppercase font-mono font-bold text-neutral-400 mt-2 hover:underline">
                    Quick load configuration &rarr;
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Global Action Sync Info Footer */}
        <div className="bg-neutral-100/60 dark:bg-neutral-950/20 border-t border-neutral-200 dark:border-neutral-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-450 dark:text-neutral-400 font-medium select-none">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse mr-1" />
            <span>Database Status: Active Local Storage Storage System Engaged</span>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={onOpenSettings}
              className="hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors flex items-center space-x-1"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
            <span>•</span>
            <button
              onClick={onOpenHelp}
              className="hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors flex items-center space-x-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Keyboard Manual</span>
            </button>
            <span>•</span>
            <button
              onClick={() => {
                if (window.confirm("CRITICAL WARNING: Are you absolutely sure you want to wipe all lists, folders, personal accounts, and local documents? This cannot be undone.")) {
                  onWipeAllData();
                }
              }}
              className="text-red-650 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-bold transition-colors flex items-center space-x-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset All App Data</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
