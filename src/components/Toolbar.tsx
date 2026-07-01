/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, 
  AlignRight, AlignJustify, Indent, Outdent, CheckSquare, List, 
  ListOrdered, Paintbrush, Highlighter, Trash, EyeOff, Clipboard,
  Undo2, Redo2, ZoomIn, ZoomOut, Check, Sliders, Type, HelpCircle, FileDown,
  FolderOpen, Search, Home, User
} from 'lucide-react';
import { 
  SYSTEM_FONTS, FONT_SIZES, TEXT_COLORS, HIGHLIGHT_COLORS, LINE_SPACINGS 
} from '../constants';
import { ListType, TextStyle } from '../types';

interface ToolbarProps {
  currentStyle: TextStyle;
  currentType: ListType;
  onApplyStyle: (style: TextStyle) => void;
  onApplyType: (type: ListType) => void;
  onFormatPainterClick: () => void;
  isFormatPainterActive: boolean;
  onClearFormat: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  currentZoom: number;
  hideCompleted: 'all' | 'hide-completed' | 'only-incomplete';
  onChangeHideCompleted: (mode: 'all' | 'hide-completed' | 'only-incomplete') => void;
  // Stats
  progressPercent: number;
  completedCount: number;
  totalCount: number;
  onOpenPreview: () => void;
  onTriggerSave: () => void;

  // Toggle Panel Props
  showExplorerSidebar: boolean;
  onToggleExplorer: () => void;
  showBuilderPanel: boolean;
  onToggleBuilder: () => void;
  onTriggerFind: () => void;

  // Home Screen and Command Search Options
  showHomeScreen: boolean;
  onToggleHomeScreen: () => void;
  onTriggerOptionSearch: () => void;

  // Collaboration and login Props
  currentUser: string;
  roomSessionId: string;
  onOpenCollab: () => void;
  highlightIndent?: boolean;
}

export default function Toolbar({
  currentStyle,
  currentType,
  onApplyStyle,
  onApplyType,
  onFormatPainterClick,
  isFormatPainterActive,
  onClearFormat,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  currentZoom,
  hideCompleted,
  onChangeHideCompleted,
  progressPercent,
  completedCount,
  totalCount,
  onOpenPreview,
  onTriggerSave,
  showExplorerSidebar,
  onToggleExplorer,
  showBuilderPanel,
  onToggleBuilder,
  onTriggerFind,
  showHomeScreen,
  onToggleHomeScreen,
  onTriggerOptionSearch,
  currentUser,
  roomSessionId,
  onOpenCollab,
  highlightIndent
}: ToolbarProps) {
  const [showColorDropdown, setShowColorDropdown] = useState(false);
  const [showBgDropdown, setShowBgDropdown] = useState(false);
  const [showSpacingDropdown, setShowSpacingDropdown] = useState(false);

  const toggleBold = () => onApplyStyle({ bold: !currentStyle.bold });
  const toggleItalic = () => onApplyStyle({ italic: !currentStyle.italic });
  const toggleUnderline = () => onApplyStyle({ underline: !currentStyle.underline });
  const toggleStrikethrough = () => onApplyStyle({ strikethrough: !currentStyle.strikethrough });
  const toggleSuperscript = () => onApplyStyle({ superscript: !currentStyle.superscript, subscript: false });
  const toggleSubscript = () => onApplyStyle({ subscript: !currentStyle.subscript, superscript: false });

  return (
    <div 
      className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-3 py-2 flex flex-wrap items-center justify-between gap-y-2 select-none"
      id="word-toolbar-root"
    >
      <div className="flex flex-wrap items-center gap-1.5 lg:gap-2 text-neutral-700 dark:text-neutral-300">
        
        {/* Rapid File Operations */}
        <div className="flex items-center space-x-1.5 border-r border-neutral-200 dark:border-neutral-800 pr-1.5 lg:pr-2">
          {/* Main Menu Button */}
          <button
            type="button"
            onClick={onToggleHomeScreen}
            className={`p-1.5 rounded-lg border transition-all flex items-center space-x-1 ${
              showHomeScreen 
                ? 'bg-blue-105 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900 font-bold' 
                : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 font-bold hover:bg-neutral-100 dark:hover:bg-neutral-850'
            }`}
            title="Return to Main Menu Screen dashboard"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="text-[10px]">Home Menu</span>
          </button>

          {/* User Profile Login / Live Collaboration Badge Button */}
          <button
            type="button"
            onClick={onOpenCollab}
            className={`p-1.5 rounded-lg border transition-all flex items-center space-x-1 font-bold ${
              roomSessionId
                ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-250 dark:border-emerald-800'
                : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-850'
            }`}
            title="Log in switcher or manage team collaboration session rooms"
          >
            <User className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="text-[10px] max-w-[70px] truncate">{currentUser}</span>
            {roomSessionId && (
              <span className="flex items-center space-x-0.5 bg-emerald-500 text-white rounded-full text-[7.5px] px-1 font-mono uppercase tracking-widest leading-none shrink-0 scale-90">
                Live
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onTriggerSave}
            className="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
            title="Save List Progress (Ctrl+S)"
          >
            <FileDown className="w-4 h-4 text-blue-600 dark:text-blue-500" />
          </button>
          <button
            type="button"
            onClick={onUndo}
            className="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
            title="Undo Last Action (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            className="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
            title="Redo Actions (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dynamic Panels Config Toggle list */}
        <div className="flex items-center space-x-1.5 border-r border-neutral-200 dark:border-neutral-800 pr-1.5 lg:pr-2" id="workspace-panel-ribbon">
          <button
            type="button"
            onClick={onToggleExplorer}
            className={`p-1.5 rounded-lg border transition-all ${
              showExplorerSidebar 
                ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900 font-semibold' 
                : 'bg-white dark:bg-neutral-950 border-neutral-200/80 dark:border-neutral-800 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-850'
            }`}
            title="Toggle Organizer Folder Directory (Ctrl+O)"
          >
            <FolderOpen className="w-4 h-4" />
          </button>
          
          <button
            type="button"
            onClick={onToggleBuilder}
            className={`p-1.5 rounded-lg border transition-all ${
              showBuilderPanel 
                ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900 font-semibold' 
                : 'bg-white dark:bg-neutral-950 border-neutral-200/80 dark:border-neutral-800 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-850'
            }`}
            title="Toggle Raw Builder Queue Panel (Ctrl+Shift+B)"
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onTriggerFind}
            className="p-1.5 rounded-lg border bg-white dark:bg-neutral-950 border-neutral-200/80 dark:border-neutral-800 text-neutral-505 hover:bg-neutral-100 dark:hover:bg-neutral-850 hover:text-blue-600 transition-all"
            title="Find & Highlight in Sheet (Ctrl+F)"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Option Search / Action Finder triggers command palette */}
          <button
            type="button"
            onClick={onTriggerOptionSearch}
            className="p-1.5 rounded-lg border bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/60 dark:border-blue-900 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/40 transition-all flex items-center space-x-1.5 font-bold shadow-xs ml-1"
            title="Search task options and command features (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-blue-500" />
            <span className="text-[10px]">Option Finder</span>
          </button>
        </div>

        {/* Fonts & Typography dropdowns */}
        <div className="flex items-center space-x-1 border-r border-neutral-200 dark:border-neutral-800 pr-1.5 lg:pr-2">
          {/* Family */}
          <select
            value={currentStyle.fontFamily || 'Inter'}
            onChange={(e) => onApplyStyle({ fontFamily: e.target.value })}
            className="text-xs bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded px-1.5 py-1 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-[110px]"
            title="Change Document Font Face (Ctrl+F)"
          >
            {SYSTEM_FONTS.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          {/* Size */}
          <select
            value={currentStyle.fontSize || '14px'}
            onChange={(e) => onApplyStyle({ fontSize: e.target.value })}
            className="text-xs bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded px-1 py-1 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
            title="Set Active Font Size font size"
          >
            {FONT_SIZES.map(sz => (
              <option key={sz} value={sz}>{sz}</option>
            ))}
          </select>
        </div>

        {/* Text styling buttons */}
        <div className="flex items-center space-x-1 border-r border-neutral-200 dark:border-neutral-800 pr-1.5 lg:pr-2">
          <button
            type="button"
            onClick={toggleBold}
            className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentStyle.bold ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Bold Text (Ctrl+B)"
          >
            <Bold className="w-4 h-4 font-bold" />
          </button>
          
          <button
            type="button"
            onClick={toggleItalic}
            className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentStyle.italic ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Italicize Text (Ctrl+I)"
          >
            <Italic className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleUnderline}
            className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentStyle.underline ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Underline Text (Ctrl+U)"
          >
            <Underline className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleStrikethrough}
            className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentStyle.strikethrough ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Strikethrough Text (Ctrl+Shift+S)"
          >
            <Strikethrough className="w-4 h-4" />
          </button>
        </div>

        {/* Color Palette Popovers */}
        <div className="flex items-center space-x-1 border-r border-neutral-200 dark:border-neutral-800 pr-1.5 lg:pr-2 relative">
          
          {/* Text Color */}
          <div className="relative">
            <button
              onClick={() => { setShowColorDropdown(!showColorDropdown); setShowBgDropdown(false); setShowSpacingDropdown(false); }}
              type="button"
              className="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 flex flex-col items-center justify-center transition-colors"
              title="Set Active Text Paint Color"
            >
              <Type className="w-4 h-4" style={{ color: currentStyle.color !== 'inherit' ? currentStyle.color : undefined }} />
              <div className="w-3.5 h-0.5 mt-0.5 rounded-full" style={{ backgroundColor: currentStyle.color !== 'inherit' && currentStyle.color ? currentStyle.color : '#6B7280' }} />
            </button>
            {showColorDropdown && (
              <div className="absolute left-0 mt-1 w-44 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 shadow-xl rounded-lg py-1 px-1.5 z-50 grid grid-cols-4 gap-1">
                {TEXT_COLORS.map(c => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => { onApplyStyle({ color: c.value }); setShowColorDropdown(false); }}
                    className="w-8 h-8 rounded border border-neutral-200 dark:border-neutral-800 flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                    style={{ backgroundColor: c.value === 'inherit' ? 'transparent' : c.value }}
                    title={c.name}
                  >
                    {c.value === 'inherit' && <span className="text-[9px] text-neutral-400 font-mono">D</span>}
                    {currentStyle.color === c.value && <Check className="w-3.5 h-3.5 text-white bg-black/60 rounded-full p-0.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Highlight Color */}
          <div className="relative">
            <button
              onClick={() => { setShowBgDropdown(!showBgDropdown); setShowColorDropdown(false); setShowSpacingDropdown(false); }}
              type="button"
              className="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 flex flex-col items-center justify-center transition-colors"
              title="Highlight Background Text Color"
            >
              <Highlighter className="w-4 h-4" style={{ color: currentStyle.highlight !== 'transparent' ? currentStyle.highlight : undefined }} />
              <div className="w-3.5 h-0.5 mt-0.5 rounded-full" style={{ backgroundColor: currentStyle.highlight !== 'transparent' && currentStyle.highlight ? currentStyle.highlight : 'transparent' }} />
            </button>
            {showBgDropdown && (
              <div className="absolute left-0 mt-1 w-44 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 shadow-xl rounded-lg py-1 px-1.5 z-50 grid grid-cols-4 gap-1">
                {HIGHLIGHT_COLORS.map(h => (
                  <button
                    key={h.name}
                    type="button"
                    onClick={() => { onApplyStyle({ highlight: h.value }); setShowBgDropdown(false); }}
                    className="w-8 h-8 rounded border border-neutral-200 dark:border-neutral-800 flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                    style={{ backgroundColor: h.value === 'transparent' ? 'transparent' : h.value }}
                    title={h.name}
                  >
                    {h.value === 'transparent' && <span className="text-[9px] text-neutral-400 font-mono">X</span>}
                    {currentStyle.highlight === h.value && <Check className="w-3.5 h-3.5 text-neutral-800" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Alignment controls */}
        <div className="flex items-center space-x-1 border-r border-neutral-200 dark:border-neutral-800 pr-1.5 lg:pr-2">
          {['left', 'center', 'right', 'justify'].map((align) => {
            const Icon = align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : align === 'right' ? AlignRight : AlignJustify;
            const isSel = currentStyle.align === align || (!currentStyle.align && align === 'left');
            return (
              <button
                key={align}
                type="button"
                onClick={() => onApplyStyle({ align: align as TextStyle['align'] })}
                className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
                  isSel ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
                }`}
                title={`${align.charAt(0).toUpperCase() + align.slice(1)} Align Paragraph`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        {/* List Types Pickers */}
        <div className="flex items-center space-x-1 border-r border-neutral-200 dark:border-neutral-800 pr-1.5 lg:pr-2">
          <button
            type="button"
            onClick={() => onApplyType('checklist')}
            className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentType === 'checklist' ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Convert to Checklist Row Symbol"
          >
            <CheckSquare className="w-4 h-4 text-green-600 dark:text-green-500" />
          </button>

          <button
            type="button"
            onClick={() => onApplyType('bullet')}
            className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentType === 'bullet' ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Convert to Standard Circular Bullet"
          >
            <List className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onApplyType('numbered')}
            className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentType === 'numbered' ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Convert to Standard Arabic Numeric list"
          >
            <ListOrdered className="w-4 h-4" />
          </button>

          <select
            value={currentType}
            onChange={(e) => onApplyType(e.target.value as ListType)}
            className="text-[10px] uppercase font-mono bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            title="Selected List Symbol Engine"
          >
            <option value="checklist">Checklist</option>
            <option value="bullet">Bullet</option>
            <option value="numbered">Numbered</option>
            <option value="roman">Roman</option>
            <option value="alpha">Alpha</option>
          </select>
        </div>

        {/* Indent Controls, Sub/Superscript */}
        <div className="flex items-center space-x-1 border-r border-neutral-200 dark:border-neutral-800 pr-1.5 lg:pr-2">
          <button
            type="button"
            onClick={() => onApplyStyle({ indent: Math.max(0, (currentStyle.indent || 0) - 1) })}
            className="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
            title="Outdent Item Level (Shift+Tab)"
          >
            <Outdent className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => onApplyStyle({ indent: Math.min(5, (currentStyle.indent || 0) + 1) })}
              className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
                highlightIndent ? 'ring-4 ring-indigo-505 animate-bounce bg-indigo-100 dark:bg-indigo-950/50 scale-110 z-10' : ''
              }`}
              title="Indent Item Level (Tab)"
            >
              <Indent className="w-4 h-4" />
            </button>
            {highlightIndent && (
              <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-indigo-650 text-white text-[9px] font-black px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-50 animate-pulse uppercase tracking-wider">
                ✨ Click here to indent!
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleSuperscript}
            className={`p-1 text-[10px] font-bold rounded min-w-[24px] text-center hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentStyle.superscript ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Superscript text styling (Ctrl+Shift++)"
          >
            X<sup>2</sup>
          </button>

          <button
            type="button"
            onClick={toggleSubscript}
            className={`p-1 text-[10px] font-bold rounded min-w-[24px] text-center hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              currentStyle.subscript ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' : ''
            }`}
            title="Subscript text styling (Ctrl+=)"
          >
            X<sub>2</sub>
          </button>
        </div>

        {/* Format painter & clean sweep */}
        <div className="flex items-center space-x-1">
          <button
            type="button"
            onClick={onFormatPainterClick}
            className={`p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors ${
              isFormatPainterActive ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 animate-pulse' : ''
            }`}
            title={isFormatPainterActive ? "Format painter loaded! Highlight text line to paint styling." : "Format Painter - Copy row-level styles to apply elsewhere"}
          >
            <Paintbrush className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClearFormat}
            className="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 text-red-500 dark:text-red-400 transition-colors"
            title="Clear and reset formattings to system standards (Ctrl+\)"
          >
            <Trash className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Progress & Live Filters */}
      <div className="flex items-center space-x-3.5 ml-auto text-xs text-neutral-600 dark:text-neutral-400">
        
        {/* Workspace Display Mode Filter */}
        <div className="flex items-center space-x-1.5 bg-neutral-200/50 dark:bg-neutral-950/40 p-0.5 rounded-lg border border-neutral-200 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => onChangeHideCompleted('all')}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
              hideCompleted === 'all' 
                ? 'bg-white dark:bg-neutral-900 shadow-sm text-neutral-900 dark:text-white' 
                : 'hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
            title="Show all items"
          >
            All Items
          </button>

          <button
            type="button"
            onClick={() => onChangeHideCompleted('hide-completed')}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
              hideCompleted === 'hide-completed' 
                ? 'bg-white dark:bg-neutral-900 shadow-sm text-neutral-900 dark:text-white' 
                : 'hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
            title="Hide all completed rows"
          >
            Hide Done
          </button>

          <button
            type="button"
            onClick={() => onChangeHideCompleted('only-incomplete')}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
              hideCompleted === 'only-incomplete' 
                ? 'bg-white dark:bg-neutral-900 shadow-sm text-neutral-900 dark:text-white' 
                : 'hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
            title="Display only unchecked items explicitly"
          >
            Incomplete
          </button>
        </div>

        {/* Progress Tracker Bar */}
        {totalCount > 0 && (
          <div className="flex items-center space-x-2 border-l border-neutral-200 dark:border-neutral-800 pl-3">
            <div className="flex flex-col text-right">
              <span className="text-[10px] font-semibold text-neutral-700 dark:text-neutral-300 leading-tight">
                {completedCount}/{totalCount} Completed
              </span>
              <span className="text-[9px] font-mono font-bold text-neutral-400 dark:text-neutral-500">
                {progressPercent}% Complete
              </span>
            </div>
            
            {/* Minimal Circular or Linear Progress */}
            <div className="w-16 h-2 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Quick View Live Print Layout window */}
        <button
          onClick={onOpenPreview}
          type="button"
          className="bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 px-2.5 py-1 rounded shadow-sm text-[11px] font-semibold transition-colors flex items-center space-x-1"
          title="Open Layout Print Sandbox Preview (Ctrl+P)"
        >
          <span>Layout Preview</span>
        </button>
      </div>
    </div>
  );
}
