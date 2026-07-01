/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShortcutAction, AppSettings, ListDoc, Category, Folder } from './types';

export const SYSTEM_FONTS = [
  'Inter',
  'Space Grotesk',
  'JetBrains Mono',
  'Georgia',
  'Times New Roman',
  'Arial',
  'Courier New',
  'Trebuchet MS',
  'Merriweather'
];

export const FONT_SIZES = [
  '11px',
  '12px',
  '13px',
  '14px',
  '15px',
  '16px',
  '18px',
  '20px',
  '24px',
  '28px',
  '32px',
  '36px'
];

export const LINE_SPACINGS = ['1.0', '1.15', '1.5', '2.0', '2.5'];

export const INDENT_MULTIPLIER = 24; // px indentation per level

export const TEXT_COLORS = [
  { name: 'Default', value: 'inherit' },
  { name: 'Dark Charcoal', value: '#1C1917' },
  { name: 'Warm Amber', value: '#D97706' },
  { name: 'Ruby Dark', value: '#DC2626' },
  { name: 'Emerald Green', value: '#059669' },
  { name: 'Royal Blue', value: '#2563EB' },
  { name: 'Grape Violet', value: '#7C3AED' },
  { name: 'Rose', value: '#DB2777' }
];

export const HIGHLIGHT_COLORS = [
  { name: 'No Highlight', value: 'transparent' },
  { name: 'Canary Yellow', value: '#FEF08A' },
  { name: 'Mint Green', value: '#A7F3D0' },
  { name: 'Ice Blue', value: '#BFDBFE' },
  { name: 'Blush Pink', value: '#FBCFE8' },
  { name: 'Peach', value: '#FED7AA' },
  { name: 'Amethyst Light', value: '#E9D5FF' }
];

export const DEFAULT_SHORTCUTS: ShortcutAction[] = [
  // File Section
  { id: 'new_doc', name: 'New List', category: 'File', description: 'Create a brand new empty list document.', keys: ['Ctrl+N'], defaultKeys: ['Ctrl+N'] },
  { id: 'open_doc', name: 'Open Document', category: 'File', description: 'Show list of current items to open.', keys: ['Ctrl+O'], defaultKeys: ['Ctrl+O'] },
  { id: 'save_doc', name: 'Save Document', category: 'File', description: 'Manually save document state.', keys: ['Ctrl+S'], defaultKeys: ['Ctrl+S'] },
  { id: 'export_doc', name: 'Export Document', category: 'File', description: 'Export list to chosen formats.', keys: ['Ctrl+E'], defaultKeys: ['Ctrl+E'] },
  { id: 'import_doc', name: 'Import Document', category: 'File', description: 'Upload and parse a .lyst or other file.', keys: ['Ctrl+I'], defaultKeys: ['Ctrl+I'] },
  { id: 'print_doc', name: 'Print / Zoom Preview', category: 'File', description: 'Bring up the print preview dialog.', keys: ['Ctrl+P'], defaultKeys: ['Ctrl+P'] },
  
  // Edit Section
  { id: 'undo', name: 'Undo Change', category: 'Edit', description: 'Revert the last modification.', keys: ['Ctrl+Z'], defaultKeys: ['Ctrl+Z'] },
  { id: 'redo', name: 'Redo Change', category: 'Edit', description: 'Re-apply the reverted modification.', keys: ['Ctrl+Y'], defaultKeys: ['Ctrl+Y'] },
  { id: 'cut_item', name: 'Cut Selected', category: 'Edit', description: 'Cut current selected lines to clipboard.', keys: ['Ctrl+X'], defaultKeys: ['Ctrl+X'] },
  { id: 'copy_item', name: 'Copy Selected', category: 'Edit', description: 'Copy selected lines to clipboard.', keys: ['Ctrl+C'], defaultKeys: ['Ctrl+C'] },
  { id: 'paste_item', name: 'Paste List Items', category: 'Edit', description: 'Paste clipboard items into active panel.', keys: ['Ctrl+V'], defaultKeys: ['Ctrl+V'] },
  { id: 'select_all', name: 'Select All Workspace', category: 'Edit', description: 'Highlight all items in workspace.', keys: ['Ctrl+A'], defaultKeys: ['Ctrl+A'] },
  { id: 'find', name: 'Find Panel', category: 'Edit', description: 'Open search/highlight helper.', keys: ['Ctrl+F'], defaultKeys: ['Ctrl+F'] },
  
  // Format Section
  { id: 'bold', name: 'Bold Text', category: 'Format', description: 'Make selected text lines bold.', keys: ['Ctrl+B'], defaultKeys: ['Ctrl+B'] },
  { id: 'italic', name: 'Italic Text', category: 'Format', description: 'Italicize selected text lines.', keys: ['Ctrl+I'], defaultKeys: ['Ctrl+I'] },
  { id: 'underline', name: 'Underline Text', category: 'Format', description: 'Draw underline on selected text lines.', keys: ['Ctrl+U'], defaultKeys: ['Ctrl+U'] },
  { id: 'strikethrough', name: 'Strikethrough Text', category: 'Format', description: 'Draw strike line on selected text lines.', keys: ['Ctrl+Shift+S'], defaultKeys: ['Ctrl+Shift+S'] },
  { id: 'superscript', name: 'Superscript', category: 'Format', description: 'Offset text slightly upwards.', keys: ['Ctrl+Shift++'], defaultKeys: ['Ctrl+Shift++'] },
  { id: 'subscript', name: 'Subscript', category: 'Format', description: 'Offset text slightly downwards.', keys: ['Ctrl+='], defaultKeys: ['Ctrl+='] },
  { id: 'indent', name: 'Increase Indent', category: 'Format', description: 'Shift item right to create sub-items.', keys: ['Tab'], defaultKeys: ['Tab'] },
  { id: 'outdent', name: 'Decrease Indent', category: 'Format', description: 'Shift item left to nesting structure.', keys: ['Shift+Tab'], defaultKeys: ['Shift+Tab'] },
  { id: 'clear_format', name: 'Clear Formattings', category: 'Format', description: 'Wipe all fonts, colors, and decorations.', keys: ['Ctrl+\\'], defaultKeys: ['Ctrl+\\'] },
  
  // View Section
  { id: 'toggle_builder', name: 'Toggle Builder Panel', category: 'View', description: 'Show/Hide Left Builder Panel.', keys: ['Ctrl+Shift+B'], defaultKeys: ['Ctrl+Shift+B'] },
  { id: 'toggle_toolbar', name: 'Toggle Main Toolbar', category: 'View', description: 'Show/Hide Word formatting bar.', keys: ['Ctrl+Shift+T'], defaultKeys: ['Ctrl+Shift+T'] },
  { id: 'toggle_statusbar', name: 'Toggle Status Bar', category: 'View', description: 'Show/Hide bottom diagnostic line.', keys: ['Ctrl+Shift+D'], defaultKeys: ['Ctrl+Shift+D'] },
  { id: 'zoom_in', name: 'Zoom Increase', category: 'View', description: 'Scale editor sizes larger.', keys: ['Ctrl+Shift+='], defaultKeys: ['Ctrl+Shift+='] },
  { id: 'zoom_out', name: 'Zoom Decrease', category: 'View', description: 'Scale editor sizes smaller.', keys: ['Ctrl+-'], defaultKeys: ['Ctrl+-'] },
  
  // List/Workspace
  { id: 'move_up', name: 'Move Item Up', category: 'List', description: 'Reorder selected list row upwards.', keys: ['Alt+ArrowUp'], defaultKeys: ['Alt+ArrowUp'] },
  { id: 'move_down', name: 'Move Item Down', category: 'List', description: 'Reorder selected list row downwards.', keys: ['Alt+ArrowDown'], defaultKeys: ['Alt+ArrowDown'] },
  { id: 'duplicate_item', name: 'Duplicate Item', category: 'List', description: 'Clone active list lines.', keys: ['Ctrl+D'], defaultKeys: ['Ctrl+D'] },
  { id: 'delete_item', name: 'Delete Item', category: 'List', description: 'Wipe highlighted line entries.', keys: ['Delete'], defaultKeys: ['Delete'] },
  { id: 'insert_selected', name: 'Insert Selected', category: 'List', description: 'Insert builder-selected rows into editor.', keys: ['Ctrl+Enter'], defaultKeys: ['Ctrl+Enter'] },
  { id: 'insert_all', name: 'Insert All Builder Items', category: 'List', description: 'Append all lines in Left Builder into Workspace.', keys: ['Ctrl+Shift+Enter'], defaultKeys: ['Ctrl+Shift+Enter'] },
  { id: 'toggle_check', name: 'Checkbox Toggle', category: 'List', description: 'Instantly toggle checked state.', keys: ['Ctrl+Space'], defaultKeys: ['Ctrl+Space'] },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  customTheme: 'none',
  accentColor: '#2563EB', // Tailwind Royal Blue
  uiScaling: 1.0,
  compactMode: false,
  showBuilderPanel: true,
  showToolbar: true,
  showStatusBar: true,
  defaultFontFamily: 'Inter',
  defaultFontSize: '14px',
  defaultListType: 'checklist',
  defaultZoomLevel: 100,
  autoSaveInterval: 10,
  spellCheck: true,
  grammarCheck: true,
  defaultExportFormat: 'lyst',
  cloudSyncEnabled: true,
  syncFrequency: 'realtime',
  autoBackupEnabled: true,
  backupFrequency: 'every-save',
  highContrast: false,
  largeUIElements: false,
  reducedMotion: false
};

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat_work', name: 'Work', color: '#3B82F6' },
  { id: 'cat_personal', name: 'Personal', color: '#10B981' },
  { id: 'cat_urgent', name: 'Urgent', color: '#EF4444' },
  { id: 'cat_shopping', name: 'Shopping', color: '#F59E0B' },
  { id: 'cat_health', name: 'Health & Wellness', color: '#EC4899' },
];

export const INITIAL_FOLDERS: Folder[] = [
  { id: 'fld_projects', name: 'Active Project Portfolios', icon: 'FolderGit2' },
  { id: 'fld_daily', name: 'Daily Organizers & Logs', icon: 'CalendarDays' },
  { id: 'fld_archives', name: 'Reference & Archives', icon: 'Archive' },
];

export const TEMPLATES: { name: string; description: string; items: Partial<ListDoc> }[] = [
  {
    name: 'Weekly Planner & Chore Board',
    description: 'Structure your workdays, household tasks, and health habits.',
    items: {
      name: 'Weekly Planner & Chore Board',
      notes: 'Contains important tasks for the week. High priority item needs to be completed by Wednesday.',
      priority: 'high',
      categoryId: 'cat_work',
      tags: ['weekly', 'productivity', 'habits'],
      items: [
        { id: 'tp1_1', text: '📅 Work Commitments', checked: false, indent: 0, listType: 'roman', style: { bold: true, fontSize: '16px', color: '#1E3A8A' }, collapsed: false },
        { id: 'tp1_2', text: 'Prepare the Q3 performance report deck', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp1_3', text: 'Client pitch reviews', checked: true, indent: 2, listType: 'bullet', style: { italic: true }, collapsed: false },
        { id: 'tp1_4', text: 'Weekly Sync with Product Team', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp1_5', text: '🧹 Home Management', checked: false, indent: 0, listType: 'roman', style: { bold: true, fontSize: '16px', color: '#1E3A8A' }, collapsed: false },
        { id: 'tp1_6', text: 'Groceries (Milk, Eggs, Spinach, Chicken Breast)', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp1_7', text: 'Deep-clean laundry area and dryer filters', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp1_8', text: '🌱 Health & Check-ins', checked: false, indent: 0, listType: 'roman', style: { bold: true, fontSize: '16px', color: '#1E3A8A' }, collapsed: false },
        { id: 'tp1_9', text: 'Drink 3L of filtered water daily', checked: true, indent: 1, listType: 'bullet', style: { italic: true, color: '#059669' }, collapsed: false },
        { id: 'tp1_10', text: '30-minute steady-state cardio session', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
      ],
      builderItems: [
        'Organize drawer files',
        'Call Aunt Martha on Saturday',
        'Order high-speed ethernet router',
        'Water the indoor jade plant',
        'Book oil-change appointment'
      ]
    }
  },
  {
    name: 'Software Project Sprint Board',
    description: 'Track epics, user stories, defects and architectural improvements.',
    items: {
      name: 'Software Project Sprint Board',
      notes: 'V1.0.0 product release checklist. Focus on structural bugs.',
      priority: 'high',
      categoryId: 'cat_work',
      tags: ['sprint', 'engineering', 'bugs'],
      items: [
        { id: 'tp2_1', text: '🚀 Feature Backlog (Sprint 12)', checked: false, indent: 0, listType: 'numbered', style: { bold: true, fontSize: '16px', color: '#2563EB' }, collapsed: false },
        { id: 'tp2_2', text: 'OAuth login authentication flow refinement', checked: true, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp2_3', text: 'Drag-and-drop hierarchy support in list tree', checked: false, indent: 1, listType: 'checklist', style: { bold: true }, collapsed: false },
        { id: 'tp2_4', text: 'Optimize CSS bundling payloads to decrease startup time', checked: false, indent: 2, listType: 'bullet', style: { italic: true }, collapsed: false },
        { id: 'tp2_5', text: '🐛 High-Severity Defect Resolution', checked: false, indent: 0, listType: 'numbered', style: { bold: true, fontSize: '16px', color: '#DC2626' }, collapsed: false },
        { id: 'tp2_6', text: 'Fix HMR freeze during concurrent modifications', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp2_7', text: 'Resolve keyboard shortcut overlap in settings dialogue', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
      ],
      builderItems: [
        'Refactor types.ts to support custom metadata',
        'Review Figma layouts for mobile responsive views',
        'Launch staging test suites',
        'Draft final changelog text files'
      ]
    }
  },
  {
    name: 'International Travel Packing Checklist',
    description: 'Complete list of documents, electronics, outfits and safety items.',
    items: {
      name: 'Europe Summer Trip Packing Guide',
      notes: 'Triple check passport expiry dates before booking flight transfers!',
      priority: 'medium',
      categoryId: 'cat_personal',
      tags: ['travel', 'summer', 'packing'],
      items: [
        { id: 'tp3_1', text: '🛂 Documents & Logistics', checked: false, indent: 0, listType: 'bullet', style: { bold: true, fontSize: '15px', color: '#7C3AED' }, collapsed: false },
        { id: 'tp3_2', text: 'Valid physical Passport & digital backup copies', checked: true, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp3_3', text: 'Rail passes & hotel booking confirmations printed', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp3_4', text: '🔌 Electronics & Hardware', checked: false, indent: 0, listType: 'bullet', style: { bold: true, fontSize: '15px', color: '#7C3AED' }, collapsed: false },
        { id: 'tp3_5', text: 'Universal power adapter block', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp3_6', text: 'Noise-canceling headphones & USB-C charges', checked: true, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp3_7', text: '👜 Outerwear & Clothing', checked: false, indent: 0, listType: 'bullet', style: { bold: true, fontSize: '15px', color: '#7C3AED' }, collapsed: false },
        { id: 'tp3_8', text: 'Water-resistant windbreaker jacket', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
        { id: 'tp3_9', text: 'Comfortable walking sneaker shoes', checked: false, indent: 1, listType: 'checklist', style: {}, collapsed: false },
      ],
      builderItems: [
        'Pack physical sunglasses holder',
        'Exchange 200 EUR physical currencies',
        'Set up out-of-office email auto-responders',
        'Buy travel-size dental toothpaste tubes'
      ]
    }
  }
];

export const INITIAL_DOCS: ListDoc[] = [];
