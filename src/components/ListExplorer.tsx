/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FolderIcon, Tag, Star, Trash2, Clock, Plus, FolderGit2, 
  Settings as SettingsIcon, ShieldClose, Archive, FileText, 
  HelpCircle, Search, Upload, Download, Sparkles, ChevronLeft 
} from 'lucide-react';
import { ListDoc, Category, Folder } from '../types';

interface ListExplorerProps {
  docs: ListDoc[];
  categories: Category[];
  folders: Folder[];
  activeDocId: string;
  onSelectDoc: (id: string) => void;
  onCreateDoc: () => void;
  onOpenSettings: () => void;
  onOpenTrash: () => void;
  onOpenBackups: () => void;
  onOpenHelp: () => void;
  onTriggerImport: () => void;
  onOpenTemplateLoader: () => void;
  
  // Dynamic parameters
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedTag: string | null;
  setSelectedTag: (tag: string | null) => void;
  selectedCategory: string | null;
  setSelectedCategory: (catId: string | null) => void;
  selectedFolder: string | null;
  setSelectedFolder: (fldId: string | null) => void;
  filterMode: 'all' | 'favorites' | 'archived' | 'trash';
  setFilterMode: (m: 'all' | 'favorites' | 'archived' | 'trash') => void;

  // Custom additions
  onAddCategory: (name: string, color: string) => void;
  onDeleteCategory: (id: string) => void;
  archiveListDoc: (id: string) => void;
  trashListDoc: (id: string) => void;
  onStartTutorial?: () => void;

  // Resizing and Collapsibility Props
  width?: number;
  onClose?: () => void;
}

export default function ListExplorer({
  docs,
  categories,
  folders,
  activeDocId,
  onSelectDoc,
  onCreateDoc,
  onOpenSettings,
  onOpenTrash,
  onOpenBackups,
  onOpenHelp,
  onTriggerImport,
  onOpenTemplateLoader,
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
  onAddCategory,
  onDeleteCategory,
  archiveListDoc,
  trashListDoc,
  onStartTutorial,
  width,
  onClose
}: ListExplorerProps) {
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#2563EB');

  // Multi-level category colors preset
  const catColorsPreset = [
    { name: 'Blue', value: '#3B82F6' },
    { name: 'Green', value: '#10B981' },
    { name: 'Red', value: '#EF4444' },
    { name: 'Amber', value: '#F59E0B' },
    { name: 'Rose', value: '#EC4899' },
    { name: 'Purple', value: '#8B5CF6' }
  ];

  // Aggregate current active unique tags across valid documents
  const allTags = Array.from(
    new Set(
      docs
        .filter(d => !d.isTrash)
        .flatMap(d => d.tags)
    )
  );

  // Filter docs for listing
  const validDocs = docs.filter(d => {
    // Basic search override
    const searchMatch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (d.notes && d.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
                        d.items.some(i => i.text.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (!searchMatch) return false;

    // Filter modes
    if (filterMode === 'trash') return d.isTrash;
    if (d.isTrash) return false;

    if (filterMode === 'archived') {
      return d.isArchived;
    } else {
      if (d.isArchived) return false;
    }

    if (filterMode === 'favorites' && !d.isFavorite) return false;

    // Filters
    if (selectedCategory && d.categoryId !== selectedCategory) return false;
    if (selectedFolder && d.folderId !== selectedFolder) return false;
    if (selectedTag && !d.tags.includes(selectedTag)) return false;

    return true;
  });

  // Recently modified logs
  const recentDocs = [...docs]
    .filter(d => !d.isTrash && !d.isArchived)
    .sort((a, b) => new Date(b.lastModifiedDate).getTime() - new Date(a.lastModifiedDate).getTime())
    .slice(0, 5);

  const handleCreateCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory(newCatName.trim(), newCatColor);
    setNewCatName('');
    setShowAddCat(false);
  };

  const handleClearAllFilters = () => {
    setSelectedTag(null);
    setSelectedCategory(null);
    setSelectedFolder(null);
    setSearchQuery('');
    setFilterMode('all');
  };

  return (
    <div 
      style={{ width: `${width || 256}px` }}
      className="border-r border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 flex flex-col h-full select-none text-xs shrink-0"
      id="list-explorer-sidebar"
    >
      
      {/* Dynamic Header Close Banner */}
      <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-950/20 flex items-center justify-between shrink-0">
        <span className="font-bold text-[10.5px] uppercase tracking-wider text-neutral-500">
          List Organizer
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800/80 rounded transition-colors text-neutral-450 hover:text-neutral-700 dark:hover:text-neutral-100"
            title="Hide Organizer Sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {/* Search Header */}
      <div className="p-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 px-2.5 py-1.5 rounded-lg flex items-center shadow-xs">
          <Search className="w-3.5 h-3.5 text-neutral-400 mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search documents & notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent focus:outline-none w-full border-none p-0 text-neutral-800 dark:text-neutral-200"
          />
        </div>
      </div>

      {/* Main menu navigator */}
      <div className="p-2 border-b border-neutral-200 dark:border-neutral-800 space-y-0.5">
        <button
          onClick={onCreateDoc}
          type="button"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg flex items-center justify-center space-x-2 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Document List</span>
        </button>

        <button
          onClick={onOpenTemplateLoader}
          type="button"
          className="w-full bg-white dark:bg-neutral-950 hover:bg-neutral-50 dark:hover:bg-neutral-900 text-neutral-700 dark:text-neutral-300 font-semibold border border-neutral-200/60 dark:border-neutral-800/80 py-1.5 rounded-lg flex items-center justify-center space-x-1.5 transition-colors mt-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Templates Library</span>
        </button>

        {onStartTutorial && (
          <button
            onClick={onStartTutorial}
            type="button"
            className="w-full bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-extrabold border border-indigo-200/50 dark:border-indigo-900/40 py-1.5 rounded-lg flex items-center justify-center space-x-1.5 transition-all mt-1"
            id="sidebar-start-tutorial-btn"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0 hover:animate-bounce" />
            <span>App Tutorial 🚀</span>
          </button>
        )}
      </div>

      {/* Navigator Core Sections Scrollbox */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
        
        {/* Workspace Filters */}
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-450 text-neutral-400 block px-1">
            List Directories
          </span>
          <div className="space-y-0.5">
            <button
              onClick={() => { setFilterMode('all'); setSelectedCategory(null); setSelectedFolder(null); }}
              className={`w-full text-left px-2 py-1.5 rounded-md font-medium flex items-center space-x-2.5 transition-colors ${
                filterMode === 'all' && !selectedCategory && !selectedFolder && !selectedTag
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-white font-semibold' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/20'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0 text-blue-500" />
              <span>All Documents</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode('favorites')}
              className={`w-full text-left px-2 py-1.5 rounded-md font-medium flex items-center space-x-2.5 transition-colors ${
                filterMode === 'favorites' 
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-white font-semibold' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/20'
              }`}
            >
              <Star className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Pinned Favorites</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode('archived')}
              className={`w-full text-left px-2 py-1.5 rounded-md font-medium flex items-center space-x-2.5 transition-colors ${
                filterMode === 'archived' 
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-white font-semibold' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/20'
              }`}
            >
              <Archive className="w-4 h-4 shrink-0 text-amber-600" />
              <span>Archived Lists</span>
            </button>
          </div>
        </div>

        {/* Categories Tab selector */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-1 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">Categories</span>
            <button 
              onClick={() => setShowAddCat(!showAddCat)} 
              className="text-[10px] text-neutral-500 hover:text-blue-600"
            >
              + Create
            </button>
          </div>

          {showAddCat && (
            <form onSubmit={handleCreateCategorySubmit} className="p-2 border border-neutral-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-950 mb-2 gap-2 flex flex-col">
              <input
                type="text"
                required
                placeholder="Category name..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="w-full border border-neutral-200 dark:border-neutral-800 rounded px-2 py-1 bg-neutral-50 dark:bg-neutral-950 text-[11px]"
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {catColorsPreset.map(color => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => setNewCatColor(color.value)}
                      className="w-4.5 h-4.5 rounded-full border border-neutral-200"
                      style={{ backgroundColor: color.value }}
                    >
                      {newCatColor === color.value && <div className="w-1.5 h-1.5 bg-white rounded-full mx-auto" />}
                    </button>
                  ))}
                </div>
                <button type="submit" className="text-[10px] bg-blue-600 text-white rounded px-2 py-0.5">Add</button>
              </div>
            </form>
          )}

          <div className="space-y-0.5">
            {categories.map(cat => (
              <div key={cat.id} className="group flex items-center justify-between px-2 py-1 rounded hover:bg-neutral-200/45">
                <button
                  type="button"
                  onClick={() => { setSelectedCategory(selectedCategory === cat.id ? null : cat.id); setFilterMode('all'); }}
                  className={`flex-1 text-left font-medium flex items-center space-x-2.5 truncate ${
                    selectedCategory === cat.id ? 'font-bold text-neutral-900 dark:text-white' : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="truncate">{cat.name}</span>
                </button>

                {/* Trash custom categories */}
                <button 
                  onClick={() => onDeleteCategory(cat.id)}
                  className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 p-0.5 shrink-0"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Folders assignments */}
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block px-1 mb-1">Folders</span>
          <div className="space-y-0.5">
            {folders.map(fold => {
              const matches = selectedFolder === fold.id;
              return (
                <button
                  key={fold.id}
                  onClick={() => { setSelectedFolder(matches ? null : fold.id); setFilterMode('all'); }}
                  type="button"
                  className={`w-full text-left px-2 py-1.5 rounded-md font-medium flex items-center space-x-2.5 transition-colors ${
                    matches 
                      ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold' 
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/20'
                  }`}
                >
                  <FolderIcon className="w-4 h-4 shrink-0 text-amber-500" />
                  <span className="truncate">{fold.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tags catalog filters */}
        {allTags.length > 0 && (
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block px-1 mb-1">Filtered Tags</span>
            <div className="flex flex-wrap gap-1 px-1">
              {allTags.map(tag => {
                const isSelected = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => { setSelectedTag(isSelected ? null : tag); setFilterMode('all'); }}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-tight border transition-all ${
                      isSelected 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-xs' 
                        : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Clean Filter resets */}
        {(selectedCategory || selectedFolder || selectedTag || searchQuery || filterMode !== 'all') && (
          <button
            onClick={handleClearAllFilters}
            className="w-full py-1 text-center font-bold text-[10px] text-blue-600 hover:underline flex justify-center items-center"
          >
            Clear Active Filters ×
          </button>
        )}

        {/* Recently Opened Logs list */}
        <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-1.5">
          <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block px-1 flex items-center gap-1">
            <Clock className="w-3 h-3 text-neutral-400" />
            <span>Recent Activity Log</span>
          </span>

          <div className="space-y-1 block px-1">
            {recentDocs.map(d => (
              <button
                key={d.id}
                onClick={() => onSelectDoc(d.id)}
                className={`w-full text-left truncate hover:underline hover:text-blue-500 font-medium ${
                  activeDocId === d.id ? 'font-bold text-neutral-800 dark:text-white' : 'text-neutral-550 text-neutral-500'
                }`}
                title={`Last edited: ${new Date(d.lastModifiedDate).toLocaleString()}`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Docs Listing (Sidebar Bottom scrollarea or central area) */}
      <div className="p-2 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-950/20 max-h-[30vh] overflow-y-auto">
        <span className="text-[10.5] font-bold text-neutral-500 block px-2.5 py-1 uppercase tracking-widest">
          Catalog ({validDocs.length} Docs)
        </span>
        <div className="space-y-0.5 mt-1">
          {validDocs.map((item) => {
            const isSel = activeDocId === item.id;
            return (
              <div 
                key={item.id}
                onClick={() => onSelectDoc(item.id)}
                className={`group w-full text-left py-1.5 px-3 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                  isSel 
                    ? 'bg-blue-600 text-white font-semibold shadow-sm' 
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/50 dark:hover:bg-neutral-850/30'
                }`}
              >
                <div className="flex flex-col min-w-0 flex-1 pr-1.5">
                  <span className="truncate font-medium">{item.name || 'Untitled Document List'}</span>
                </div>

                {/* Operations side bar buttons */}
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      archiveListDoc(item.id);
                    }}
                    type="button"
                    className={`p-0.5 rounded ${isSel ? 'text-white hover:bg-blue-700' : 'text-neutral-400 hover:text-neutral-700'}`}
                    title={item.isArchived ? "De-archive list" : "Archive list"}
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      trashListDoc(item.id);
                    }}
                    type="button"
                    className={`p-0.5 rounded ${isSel ? 'text-white hover:bg-blue-700' : 'text-neutral-400 hover:text-red-500'}`}
                    title="Send to Trash"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
