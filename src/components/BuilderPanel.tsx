/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, ArrowUp, ArrowDown, Trash2, Copy, Combine, ChevronRight, 
  Search, SlidersHorizontal, ChevronsRight, FileText, CheckSquare, ListPlus 
} from 'lucide-react';

interface BuilderPanelProps {
  items: string[];
  onChange: (items: string[]) => void;
  onInsertToEditor: (itemsToInsert: string[]) => void;
  statusBarMsg: string;
  setStatusBarMsg: (msg: string) => void;
  width?: number;
  onClose?: () => void;
}

export default function BuilderPanel({
  items,
  onChange,
  onInsertToEditor,
  statusBarMsg,
  setStatusBarMsg,
  width,
  onClose
}: BuilderPanelProps) {
  const [bulkMode, setBulkMode] = useState<boolean>(false);
  const [bulkText, setBulkText] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedIndexes, setSelectedIndexes] = useState<number[]>([]);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [tempEditValue, setTempEditValue] = useState<string>('');
  const [newItemText, setNewItemText] = useState<string>('');

  // Sync bulk text with items prop when toggling
  useEffect(() => {
    if (bulkMode) {
      setBulkText(items.join('\n'));
    }
  }, [bulkMode, items]);

  const handleBulkTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setBulkText(val);
    const splitLines = val.split('\n').map(l => l.trim()).filter(l => l !== '');
    onChange(splitLines);
  };

  const handleAddSingleItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    onChange([...items, newItemText.trim()]);
    setNewItemText('');
    setStatusBarMsg('Appended item to Builder queue');
  };

  const toggleSelectIndex = (index: number, event: React.MouseEvent) => {
    if (event.ctrlKey || event.metaKey) {
      setSelectedIndexes(prev => 
        prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
      );
    } else if (event.shiftKey && selectedIndexes.length > 0) {
      const start = Math.min(selectedIndexes[0], index);
      const end = Math.max(selectedIndexes[0], index);
      const range = Array.from({ length: end - start + 1 }, (_, i) => start + i);
      setSelectedIndexes(range);
    } else {
      setSelectedIndexes(prev => prev.includes(index) && prev.length === 1 ? [] : [index]);
    }
  };

  const handleMoveUp = () => {
    if (selectedIndexes.length === 0) return;
    const sortedSel = [...selectedIndexes].sort((a, b) => a - b);
    if (sortedSel[0] === 0) return; // Cant move top item higher

    const newItems = [...items];
    const newSelectedIndexes: number[] = [];

    sortedSel.forEach(idx => {
      const temp = newItems[idx - 1];
      newItems[idx - 1] = newItems[idx];
      newItems[idx] = temp;
      newSelectedIndexes.push(idx - 1);
    });

    onChange(newItems);
    setSelectedIndexes(newSelectedIndexes);
    setStatusBarMsg('Shifted Builder items level');
  };

  const handleMoveDown = () => {
    if (selectedIndexes.length === 0) return;
    const sortedSel = [...selectedIndexes].sort((a, b) => b - a); // reverse order
    if (sortedSel[0] === items.length - 1) return; // Cant move bottom item further

    const newItems = [...items];
    const newSelectedIndexes: number[] = [];

    sortedSel.forEach(idx => {
      const temp = newItems[idx + 1];
      newItems[idx + 1] = newItems[idx];
      newItems[idx] = temp;
      newSelectedIndexes.push(idx + 1);
    });

    onChange(newItems);
    setSelectedIndexes(newSelectedIndexes);
    setStatusBarMsg('Shifted Builder items level');
  };

  const handleDuplicate = () => {
    if (selectedIndexes.length === 0) return;
    const newItems = [...items];
    const sortedSel = [...selectedIndexes].sort((a, b) => a - b);
    
    let offset = 0;
    const addedIdx: number[] = [];
    
    sortedSel.forEach(idx => {
      const targetIdx = idx + offset + 1;
      newItems.splice(targetIdx, 0, prevItemText(newItems[idx + offset]));
      addedIdx.push(targetIdx);
      offset++;
    });

    onChange(newItems);
    setSelectedIndexes(addedIdx);
    setStatusBarMsg(`Duplicated ${selectedIndexes.length} builder rows`);
  };

  const prevItemText = (text: string) => {
    return text.includes('(Copy)') ? text : `${text} (Copy)`;
  };

  const handleDelete = () => {
    if (selectedIndexes.length === 0) return;
    const newItems = items.filter((_, idx) => !selectedIndexes.includes(idx));
    onChange(newItems);
    setSelectedIndexes([]);
    setStatusBarMsg('Removed items from Builder list');
  };

  const handleSortAlphabetical = () => {
    const sorted = [...items].sort((a, b) => a.localeCompare(b));
    onChange(sorted);
    setSelectedIndexes([]);
    setStatusBarMsg('Sorted builder list A-Z');
  };

  const handleRemoveDuplicates = () => {
    const unique = Array.from(new Set(items));
    onChange(unique);
    setSelectedIndexes([]);
    setStatusBarMsg(`Removed ${items.length - unique.length} duplicate items`);
  };

  const handleCopySelected = () => {
    const selectedText = items.filter((_, idx) => selectedIndexes.includes(idx)).join('\n');
    navigator.clipboard.writeText(selectedText);
    setStatusBarMsg('Copied builder selected lines to clipboard');
  };

  const handlePasteItems = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const lines = text.split('\n').map(l => l.trim()).filter(l => l !== '');
      if (lines.length > 0) {
        onChange([...items, ...lines]);
        setStatusBarMsg(`Pasted ${lines.length} lines into Builder`);
      }
    } catch (e) {
      setStatusBarMsg('Unable to read clipboard context');
    }
  };

  const handleInsertSelected = () => {
    if (selectedIndexes.length === 0) {
      setStatusBarMsg('Highlight specific items from panel below first');
      return;
    }
    const toInsert = items.filter((_, idx) => selectedIndexes.includes(idx));
    onInsertToEditor(toInsert);
    // Delete them from builder after insertion
    const remaining = items.filter((_, idx) => !selectedIndexes.includes(idx));
    onChange(remaining);
    setSelectedIndexes([]);
  };

  const handleInsertAll = () => {
    if (items.length === 0) {
      setStatusBarMsg('Raw builder list is empty');
      return;
    }
    onInsertToEditor(items);
    onChange([]);
    setSelectedIndexes([]);
  };

  const filteredItems = items
    .map((text, originalIndex) => ({ text, originalIndex }))
    .filter(item => item.text.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div 
      style={{ width: `${width || 320}px` }}
      className="border-r border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex flex-col h-full select-none shrink-0"
      id="builder-panel-container"
    >
      {/* Header Title with Item Count */}
      <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-100/50 dark:bg-neutral-900/50">
        <div className="flex items-center space-x-2">
          <Combine className="w-4 h-4 text-blue-600 dark:text-blue-500" />
          <span className="font-semibold text-xs tracking-wide uppercase text-neutral-700 dark:text-neutral-300">
            Raw List Builder
          </span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="text-[10px] font-bold font-mono bg-neutral-200 dark:bg-neutral-800 px-2 py-0.5 rounded-full text-neutral-600 dark:text-neutral-400">
            {items.length} Items
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded transition-colors text-neutral-455 hover:text-neutral-700 dark:hover:text-neutral-200"
              title="Close Raw list builder queue"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs Selector: Multi-line raw vs Structured editor */}
      <div className="flex border-b border-neutral-200 dark:border-neutral-800 text-xs">
        <button
          onClick={() => setBulkMode(false)}
          className={`flex-1 py-2 text-center font-medium transition-all ${
            !bulkMode 
              ? 'border-b-2 border-blue-600 font-semibold text-neutral-900 dark:text-white bg-white dark:bg-neutral-900/10' 
              : 'text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Structured List
        </button>
        <button
          onClick={() => setBulkMode(true)}
          className={`flex-1 py-1.5 text-center font-medium transition-all ${
            bulkMode 
              ? 'border-b-2 border-blue-600 font-semibold text-neutral-900 dark:text-white bg-white dark:bg-neutral-900/10' 
              : 'text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Bulk Textbox Editor
        </button>
      </div>

      {bulkMode ? (
        /* BULK TEXT AREA */
        <div className="flex-1 p-3 flex flex-col space-y-2">
          <label className="text-[10px] font-bold text-neural-500 uppercase tracking-widest text-neutral-400">
            Edit text one item per line
          </label>
          <textarea
            value={bulkText}
            onChange={handleBulkTextChange}
            placeholder="Paste raw notes here...&#10;Egg whites&#10;High fiber breads&#10;Detergent soap bar"
            className="flex-1 w-full border border-neutral-200 dark:border-neutral-800 p-2.5 rounded-lg bg-white dark:bg-neutral-950 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none font-mono resize-none leading-relaxed"
          />
          <div className="flex gap-2">
            <button
              onClick={handleInsertAll}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-1.5 rounded text-xs transition-colors shadow-sm flex items-center justify-center space-x-1"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
              <span>Insert All Row Cards</span>
            </button>
          </div>
        </div>
      ) : (
        /* STRUCTURED PANEL LIST */
        <div className="flex-1 flex flex-col overflow-hidden">
          
          {/* Quick Item Addition Form */}
          <form onSubmit={handleAddSingleItem} className="p-3 border-b border-neutral-200 dark:border-neutral-800 flex gap-1.5">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder="Add raw item to list..."
              className="flex-1 border border-neutral-200 dark:border-neutral-800 px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-neutral-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 rounded-lg text-xs transition-colors flex items-center justify-center p-1"
              title="Add Single Row"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          {/* Search bar inside Builder */}
          <div className="px-3 py-1.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center bg-white dark:bg-neutral-950">
            <Search className="w-3.5 h-3.5 text-neutral-400 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search builder queue..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-transparent focus:outline-none border-none p-0 text-neutral-800 dark:text-neutral-200 placeholder-neutral-400"
            />
          </div>

          {/* Micro-actions Toolbar */}
          <div className="px-3 py-1.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-1 bg-neutral-100/40 dark:bg-neutral-900/20">
            <div className="flex items-center space-x-1">
              <button
                onClick={handleMoveUp}
                disabled={selectedIndexes.length === 0}
                className="p-1 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 disabled:opacity-50 text-neutral-600 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-500"
                title="Move Row Selection Up (Alt+Up)"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleMoveDown}
                disabled={selectedIndexes.length === 0}
                className="p-1 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 disabled:opacity-50 text-neutral-600 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-500"
                title="Move Row Selection Down (Alt+Down)"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDuplicate}
                disabled={selectedIndexes.length === 0}
                className="p-1 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 disabled:opacity-50 text-neutral-600 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-500"
                title="Duplicate Selection (Ctrl+D)"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDelete}
                disabled={selectedIndexes.length === 0}
                className="p-1 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 disabled:opacity-50 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                title="Wipe Selection (Delete)"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                onClick={handleSortAlphabetical}
                className="text-[10px] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-1.5 py-1 rounded font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800"
                title="Sort items alphabetically"
              >
                Sort A-Z
              </button>
              <button
                onClick={handleRemoveDuplicates}
                className="text-[10px] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-1.5 py-1 rounded font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800"
                title="Deduplicate entire list"
              >
                Deduplicate
              </button>
            </div>
          </div>

          <div className="px-3 py-1 bg-neutral-200/50 dark:bg-neutral-900/30 text-[10px] flex justify-between text-neutral-500 select-none border-b border-neutral-200 dark:border-neutral-800">
            <span>Hold Ctrl/Shift to multi-select</span>
            <div className="flex space-x-1.5">
              <button onClick={handleCopySelected} className="hover:underline hover:text-blue-600">Copy</button>
              <span>•</span>
              <button onClick={handlePasteItems} className="hover:underline hover:text-blue-600">Paste</button>
            </div>
          </div>

          {/* Builder Line Scroll Box */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-white dark:bg-neutral-950">
            {filteredItems.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-center p-4">
                <FileText className="w-7 h-7 text-neutral-300 mb-1.5" />
                <span className="text-[11px] text-neutral-400 font-medium">No queue items found</span>
                <p className="text-[9px] text-neutral-400 max-w-[140px] mt-0.5">Use bulk editor or entry field above to load raw rows.</p>
              </div>
            ) : (
              filteredItems.map(({ text, originalIndex }) => {
                const isSelected = selectedIndexes.includes(originalIndex);
                const isEditing = editingItemIndex === originalIndex;

                return (
                  <div
                    key={originalIndex}
                    onClick={(e) => toggleSelectIndex(originalIndex, e)}
                    className={`group px-2.5 py-1.5 rounded-md border text-xs flex items-center justify-between transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60 text-blue-900 dark:text-blue-300' 
                        : 'bg-neutral-50 dark:bg-neutral-900/40 border-neutral-100 dark:border-neutral-950 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                    }`}
                  >
                    {isEditing ? (
                      <input
                        type="text"
                        value={tempEditValue}
                        onChange={(e) => setTempEditValue(e.target.value)}
                        className="flex-1 bg-white dark:bg-neutral-950 border border-blue-400 text-neutral-900 dark:text-white px-1 rounded py-0.5 max-w-[180px] focus:outline-none"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const updated = [...items];
                            updated[originalIndex] = tempEditValue.trim() || text;
                            onChange(updated);
                            setEditingItemIndex(null);
                          } else if (e.key === 'Escape') {
                            setEditingItemIndex(null);
                          }
                        }}
                        autoFocus
                      />
                    ) : (
                      <span 
                        className="truncate flex-1 max-w-[190px]"
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setEditingItemIndex(originalIndex);
                          setTempEditValue(text);
                        }}
                        title="Double-click to edit directly"
                      >
                        {text}
                      </span>
                    )}

                    <div className="flex opacity-0 group-hover:opacity-100 items-center space-x-1.5 transition-opacity pl-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const toAdd = [text];
                          onInsertToEditor(toAdd);
                          const remaining = items.filter((_, idx) => idx !== originalIndex);
                          onChange(remaining);
                          setSelectedIndexes(prev => prev.filter(i => i !== originalIndex));
                        }}
                        className="p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-blue-600 rounded"
                        title="Push into editor"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Action Footer: Insert selected, Insert All */}
          <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 flex flex-col gap-2 mt-auto">
            <button
              onClick={handleInsertSelected}
              disabled={selectedIndexes.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-1.5 rounded text-xs transition-colors shadow-sm flex items-center justify-center space-x-1"
            >
              <ChevronRight className="w-3.5 h-3.5" />
              <span>Insert Selected ({selectedIndexes.length})</span>
            </button>

            <button
              onClick={handleInsertAll}
              disabled={items.length === 0}
              className="w-full bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 disabled:opacity-50 text-neutral-700 dark:text-neutral-200 font-semibold py-1 rounded text-xs transition-colors flex items-center justify-center space-x-1"
              title="Push all items into Workspace list"
            >
              <ListPlus className="w-3.5 h-3.5" />
              <span>Insert All Into Workspace</span>
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
