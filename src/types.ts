/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TextStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  highlight?: string; // highligher color or undefined
  color?: string; // text color or undefined
  fontSize?: string; // e.g. "12px", "14px", "16px", "18px", "24px"
  fontFamily?: string; // e.g. "Inter", "Space Grotesk", "JetBrains Mono", "Georgia", "Times New Roman"
  align?: 'left' | 'center' | 'right' | 'justify';
  indent?: number; // indentation level 0-5
  lineSpacing?: string; // e.g., "1.0", "1.15", "1.5", "2.0"
  superscript?: boolean;
  subscript?: boolean;
}

export type ListType = 'bullet' | 'numbered' | 'checklist' | 'roman' | 'alpha' | 'custom';

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'file' | 'link' | 'note';
  url: string; // or base64 data URL
  content?: string; // text contents for custom note/link details
  size?: string;
}

export interface WorkspaceItem {
  id: string;
  text: string;
  checked: boolean;
  indent: number; // 0 for top level, 1, 2, 3 for sub-items
  listType: ListType;
  style: TextStyle;
  collapsed: boolean;
  notes?: string;
  dueDate?: string;      // Widget: optional date string
  dueTime?: string;      // Widget: optional time string
  urgency?: 'low' | 'medium' | 'high' | 'none'; // Widget: optional item urgency
  link?: string;         // Widget: optional item hyperlink web address
  valueQuantity?: number; // Widget: optional value / quantity
  valueUnit?: string;     // Widget: optional value measurement unit (e.g., kg, lbs, inches)
}

export interface ListDoc {
  id: string;
  name: string;
  items: WorkspaceItem[];
  builderItems: string[]; // Raw builder items (one per line representation)
  tags: string[];
  categoryId: string;
  folderId: string;
  isFavorite: boolean;
  isArchived: boolean;
  isTrash: boolean;
  notes: string;
  priority: 'low' | 'medium' | 'high' | 'none';
  creationDate: string;
  lastModifiedDate: string;
  isLocked: boolean;
  password?: string;
  dueDate?: string;
  reminderDate?: string;
  attachments: Attachment[];
}

export interface Category {
  id: string;
  name: string;
  color: string; // HEX color or tailwind accent keyword
}

export interface Folder {
  id: string;
  name: string;
  icon?: string;
}

export interface VersionHistory {
  id: string;
  docId: string;
  timestamp: string;
  docName: string;
  items: WorkspaceItem[];
  description: string;
}

export interface BackupItem {
  id: string;
  timestamp: string;
  name: string;
  docCount: number;
  data: string; // stringified JSON of all docs + custom settings
}

export interface ShortcutAction {
  id: string;
  name: string;
  category: 'File' | 'Edit' | 'View' | 'Format' | 'List' | 'Tools';
  description: string;
  keys: string[]; // Primary/Secondary bindings, e.g. ["Ctrl+S", "Ctrl+D"]
  defaultKeys: string[];
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  customTheme: string; // 'none', 'sepia', 'forest', 'nord', 'cosmic'
  accentColor: string; // HEX or Tailwind color code
  uiScaling: number; // 0.8, 0.9, 1.0, 1.1, 1.2
  compactMode: boolean;
  showBuilderPanel: boolean;
  showToolbar: boolean;
  showStatusBar: boolean;
  
  // Editor defaults
  defaultFontFamily: string;
  defaultFontSize: string;
  defaultListType: ListType;
  defaultZoomLevel: number;
  autoSaveInterval: number; // in seconds (e.g. 5, 10, 30)
  spellCheck: boolean;
  grammarCheck: boolean;
  defaultExportFormat: string;
  
  // Sync
  cloudSyncEnabled: boolean;
  syncFrequency: 'manual' | 'realtime' | 'every-minute' | 'every-5-minutes';
  autoBackupEnabled: boolean;
  backupFrequency: 'daily' | 'weekly' | 'every-save';
  
  // Accessibility
  highContrast: boolean;
  largeUIElements: boolean;
  reducedMotion: boolean;
}
