/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  X, ZoomIn, ZoomOut, RotateCw, Printer, Download, Eye, FileText, 
  HelpCircle, RefreshCcw, ScrollText, CheckSquare, ListPlus 
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { ListDoc, WorkspaceItem } from '../types';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  doc: ListDoc | undefined;
  onDownload: (format: string) => void;
  autoOpenExportMenu?: boolean;
}

export default function PreviewModal({
  isOpen,
  onClose,
  doc,
  onDownload,
  autoOpenExportMenu
}: PreviewModalProps) {
  const [zoom, setZoom] = useState<number>(100);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<'A4' | '1x1' | '1x2' | 'normal'>('normal');
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);
  const printAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && autoOpenExportMenu) {
      setShowExportMenu(true);
    } else {
      setShowExportMenu(false);
    }
  }, [isOpen, autoOpenExportMenu]);

  if (!isOpen || !doc) return null;

  const handleExportPDF = async () => {
    if (!printAreaRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(printAreaRef.current, {
        scale: 2, // High resolution
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const formatSetting = pageSize === '1x1' ? [210, 210] : pageSize === '1x2' ? [210, 420] : 'a4';
      const pdf = new jsPDF('p', 'mm', formatSetting as any);
      const imgWidth = 210; // mm
      const pageHeight = pageSize === '1x1' ? 210 : pageSize === '1x2' ? 420 : 295; // mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        const nextPageSetting = pageSize === '1x1' ? [210, 210] : pageSize === '1x2' ? [210, 420] : 'a4';
        pdf.addPage(nextPageSetting as any);
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save(`${doc.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_export.pdf`);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportImage = async () => {
    if (!printAreaRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(printAreaRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `${doc.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_export.png`;
      link.click();
    } catch (err) {
      console.error('Image export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    // Elegant local window print action
    const printContent = printAreaRef.current?.innerHTML;
    const windowUrl = 'about:blank';
    const uniqueName = new Date().getTime();
    const printWindow = window.open(windowUrl, `_blank`, `left=50,top=50,width=800,height=900,toolbar=0,scrollbars=1,status=0`);
    
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>WordList Print - ${doc.name}</title>
            <style>
              @page {
                size: ${pageSize === 'A4' ? 'A4 portrait' : pageSize === '1x1' ? '210mm 210mm' : pageSize === '1x2' ? '210mm 420mm' : 'auto'};
                margin: 15mm;
              }
              body { 
                font-family: 'Inter', system-ui, -apple-system, sans-serif; 
                color: #1a1a1a; 
                line-height: 1.5; 
                padding: 40px; 
                max-width: ${pageSize === 'normal' ? '800px' : 'none'}; 
                margin: 0 auto; 
                ${pageSize === '1x1' ? 'aspect-ratio: 1/1; max-height: 210mm;' : pageSize === '1x2' ? 'aspect-ratio: 1/2; max-height: 420mm;' : ''}
              }
              h1 { font-size: 24px; font-weight: bold; margin-bottom: 5px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
              .notes { font-style: italic; color: #4b5563; font-size: 13px; margin-bottom: 25px; background: #f9fafb; padding: 10px; border-radius: 6px; border-left: 3px solid #3b82f6; }
              .row-item { display: flex; align-items: flex-start; margin-bottom: 6px; font-size: 14px; }
              .bullet-symbol { margin-right: 8px; font-weight: bold; width: 14px; text-align: center; color: #4b5563; }
              .completed { text-decoration: line-through; color: #9ca3af; }
              .priority-badge { font-family: monospace; font-size: 10px; font-weight: bold; border: 1px solid #e5e7eb; padding: 2px 6px; border-radius: 4px; display: inline-block; margin-bottom: 15px; text-transform: uppercase; }
            </style>
          </head>
          <body>
            <h1>${doc.name}</h1>
            ${doc.priority !== 'none' ? `<div class="priority-badge">Priority Level: ${doc.priority}</div>` : ''}
            ${doc.notes ? `<div class="notes">${doc.notes}</div>` : ''}
            <div style="margin-top: 20px;">
              ${doc.items.map((item, index) => {
                const space = item.indent * 24;
                let symbol = '•';
                if (item.listType === 'checklist') {
                  symbol = item.checked ? '☒' : '☐';
                } else if (item.listType === 'numbered') {
                  symbol = `${index + 1}.`;
                }

                // Compile styles matching previews
                let styleStr = `margin-left: ${space}px;`;
                if (item.style.bold) styleStr += 'font-weight: bold;';
                if (item.style.italic) styleStr += 'font-style: italic;';
                if (item.style.underline) styleStr += 'text-decoration: underline;';
                if (item.style.color) styleStr += `color: ${item.style.color};`;
                if (item.style.highlight) styleStr += `background-color: ${item.style.highlight};`;

                const textClass = item.checked && item.listType === 'checklist' ? 'completed' : '';

                return `
                  <div class="row-item" style="${styleStr}">
                    <span class="bullet-symbol">${symbol}</span>
                    <span class="${textClass}">${item.text}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  const handleStandaloneWindow = () => {
    const windowUrl = 'about:blank';
    const uniqueName = new Date().getTime();
    const previewWindow = window.open(windowUrl, `_blank`, `left=100,top=100,width=900,height=950,toolbar=1,scrollbars=1,status=1,resizable=1`);
    
    if (previewWindow) {
      previewWindow.document.write(`
        <html>
          <head>
            <title>WordList Standalone Preview - ${doc.name}</title>
            <style>
              body { 
                font-family: 'Inter', system-ui, -apple-system, sans-serif; 
                color: #1a1a1a; 
                background: #f3f4f6;
                padding: 40px 20px; 
              }
              .container {
                max-width: 850px; 
                margin: 0 auto; 
                background: white;
                padding: 50px;
                border-radius: 12px;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
              }
              h1 { font-size: 28px; font-weight: 850; margin-bottom: 5px; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px; color: #111827; }
              .notes { font-style: italic; color: #4b5563; font-size: 13px; margin-top: 15px; margin-bottom: 25px; background: #f9fafb; padding: 12px 16px; border-radius: 8px; border-left: 4px solid #3b82f6; }
              .row-item { display: flex; align-items: flex-start; margin-bottom: 8px; font-size: 14.5px; }
              .bullet-symbol { margin-right: 12px; font-weight: bold; width: 18px; text-align: center; color: #6b7280; font-family: monospace; }
              .completed { text-decoration: line-through; color: #9ca3af; }
              .priority-badge { font-family: monospace; font-size: 10px; font-weight: bold; border: 1px solid #e5e7eb; padding: 2px 8px; border-radius: 6px; display: inline-block; margin-bottom: 15px; text-transform: uppercase; background: #f9fafb; }
              .tag-badge { font-family: monospace; font-size: 10px; font-weight: bold; border: 1px solid #bfdbfe; color: #1d4ed8; background: #dbeafe; padding: 2px 8px; border-radius: 6px; display: inline-block; margin-bottom: 15px; margin-left: 6px; }
              .urgency-badge { font-family: monospace; font-size: 10px; font-weight: bold; padding: 2px 8px; border-radius: 6px; display: inline-block; margin-bottom: 15px; text-transform: uppercase; margin-right: 6px; }
              .urgency-high { background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; }
              .urgency-medium { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
              .urgency-low { background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; }
              .widget-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; margin-bottom: 2px; }
              .widget-badge { font-size: 11px; font-weight: 600; padding: 2px 6px; border-radius: 4px; display: inline-flex; align-items: center; border: 1px solid #e5e7eb; color: #4b5563; background: #f3f4f6; }
              .widget-link { color: #2563eb; text-decoration: none; font-weight: 600; }
              .widget-link:hover { text-decoration: underline; }
              .print-button-container {
                max-width: 850px;
                margin: 0 auto 20px auto;
                display: flex;
                justify-content: flex-end;
                gap: 12px;
              }
              .btn {
                background-color: #2563eb;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 8px;
                font-weight: bold;
                font-size: 13px;
                cursor: pointer;
                transition: background 0.1s;
                font-family: sans-serif;
              }
              .btn:hover { background-color: #1d4ed8; }
              .btn-secondary {
                background-color: #6b7280;
              }
              .btn-secondary:hover { background-color: #4b5563; }
            </style>
          </head>
          <body>
            <div class="print-button-container">
              <button class="btn btn-secondary" onclick="window.close()">Close Window</button>
              <button class="btn" onclick="window.print()">Print This Sheet</button>
            </div>
            <div class="container">
              <h1>${doc.name}</h1>
              <div style="margin-top: 15px; margin-bottom: 15px;">
                ${doc.priority !== 'none' ? `<div class="priority-badge">Priority: ${doc.priority}</div>` : ''}
                ${doc.dueDate ? `<div class="priority-badge" style="margin-left: 6px; color: #047857; border-color: #a7f3d0; background: #ecfdf5;">Due: ${doc.dueDate}</div>` : ''}
                ${doc.tags.map(t => `<div class="tag-badge">#${t}</div>`).join('')}
              </div>
              
              ${doc.notes ? `<div class="notes">${doc.notes}</div>` : ''}
              
              <div style="margin-top: 25px; display: flex; flex-direction: column; gap: 8px;">
                ${doc.items.map((item, index) => {
                  const space = item.indent * 24;
                  let symbol = '•';
                  if (item.listType === 'checklist') {
                    symbol = item.checked ? '☑' : '☐';
                  } else if (item.listType === 'numbered') {
                    symbol = `${index + 1}.`;
                  } else if (item.listType === 'roman') {
                    const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
                    symbol = roman[index % roman.length] || 'I.';
                  } else if (item.listType === 'alpha') {
                    const alpha = 'abcdefghijklmnopqrstuvwxyz';
                    symbol = `${alpha[index % 26]}.`;
                  }

                  // Compile styles
                  let styleStr = `margin-left: ${space}px;`;
                  if (item.style.bold) styleStr += 'font-weight: bold;';
                  if (item.style.italic) styleStr += 'font-style: italic;';
                  if (item.style.underline) styleStr += 'text-decoration: underline;';
                  if (item.style.color) styleStr += `color: ${item.style.color};`;
                  if (item.style.highlight) styleStr += `background-color: ${item.style.highlight};`;

                  const textClass = item.checked && item.listType === 'checklist' ? 'completed' : '';

                  // Widgets display on items
                  let widgetsHtml = '';
                  if (item.urgency && item.urgency !== 'none' || item.dueDate || item.link) {
                    widgetsHtml += '<div class="widget-row">';
                    if (item.urgency && item.urgency !== 'none') {
                      widgetsHtml += `<span class="widget-badge urgency-${item.urgency}">${item.urgency} Urgency</span>`;
                    }
                    if (item.dueDate) {
                      widgetsHtml += `<span class="widget-badge">Due: ${item.dueDate}${item.dueTime ? ` @ ${item.dueTime}` : ''}</span>`;
                    }
                    if (item.link) {
                      const cleanUrl = item.link.startsWith('http') ? item.link : `https://${item.link}`;
                      widgetsHtml += `<span class="widget-badge"><a href="${cleanUrl}" target="_blank" class="widget-link">Link: ${item.link.replace(/https?:\/\/(www\.)?/, '')} ↗</a></span>`;
                    }
                    widgetsHtml += '</div>';
                  }

                  return `
                    <div class="row-item" style="${styleStr}">
                      <span class="bullet-symbol" style="margin-top: 3px;">${symbol}</span>
                      <div style="display: flex; flex-direction: column; flex: 1;">
                        <span class="${textClass}">${item.text}</span>
                        ${widgetsHtml}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </body>
        </html>
      `);
      previewWindow.document.close();
      previewWindow.focus();
    }
  };

  const getListItemPrefix = (item: WorkspaceItem, index: number) => {
    if (item.listType === 'bullet') return '•';
    if (item.listType === 'checklist') return item.checked ? '☑' : '☐';
    
    let counting = 1;
    for (let i = index - 1; i >= 0; i--) {
      const prev = doc.items[i];
      if (prev.indent === item.indent && prev.listType === item.listType) {
        counting++;
      } else if (prev.indent < item.indent) {
        break;
      }
    }

    if (item.listType === 'numbered') return `${counting}.`;
    if (item.listType === 'roman') {
      const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
      return roman[counting % roman.length] || 'I.';
    }
    if (item.listType === 'alpha') {
      const alpha = 'abcdefghijklmnopqrstuvwxyz';
      return `${alpha[(counting - 1) % 26]}.`;
    }
    return '•';
  };

  return (
    <div 
      className="fixed inset-0 bg-neutral-900/85 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans select-none antialiased"
      id="preview-pane-modal"
    >
      <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-5xl h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-100 text-xs">
        
        {/* Header toolbar */}
        <div className="bg-white dark:bg-neutral-950 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center space-x-2">
            <ScrollText className="w-4.5 h-4.5 text-blue-600 dark:text-blue-500" />
            <h3 className="font-bold text-neutral-800 dark:text-neutral-100 text-sm">
              Print & Export Preview Sandbox
            </h3>
          </div>

          {/* Sizing, Refresh & download controls */}
          <div className="flex items-center space-x-2">
            
            {/* Zoom triggers */}
            <div className="flex items-center space-x-1.5 border-r border-neutral-200 dark:border-neutral-800 pr-2 pb-0.5">
              <button
                type="button"
                onClick={() => setZoom(Math.max(50, zoom - 10))}
                className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800"
                title="Zoom Out Preview Sheet"
              >
                <ZoomOut className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
              </button>
              <span className="font-mono font-bold text-neutral-500 w-10 text-center text-[10px]">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom(Math.min(150, zoom + 10))}
                className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800"
                title="Zoom In Preview Sheet"
              >
                <ZoomIn className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
              </button>
            </div>

            {/* Reload and print actions */}
            <button
              onClick={() => setReloadKey(prev => prev + 1)}
              type="button"
              className="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 hover:text-neutral-800 text-neutral-500 transition-colors flex items-center space-x-1"
              title="Manual Live Refresh layout"
            >
              <RotateCw className="w-4 h-4" />
              <span className="text-[10px] font-bold hidden sm:inline">Refresh</span>
            </button>

            <button
              onClick={handleStandaloneWindow}
              type="button"
              className="p-1.5 rounded bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 font-bold transition-all flex items-center space-x-1"
              title="Open sheet in standalone separate popup window for reading"
            >
              <Eye className="w-4 h-4 text-blue-500" />
              <span className="text-[10px] font-semibold text-neutral-700 dark:text-neutral-300">Separate Window</span>
            </button>

            {/* Page Size Ratio configuration Selector popup */}
            <div className="flex items-center space-x-1 border-l border-neutral-200 dark:border-neutral-800 pl-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 font-mono hidden md:inline">Print Size:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as 'A4' | '1x1' | '1x2' | 'normal')}
                className="text-[10px] font-extrabold uppercase tracking-wide bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 text-neutral-700 dark:text-neutral-250 border border-neutral-300 dark:border-neutral-800 rounded px-1.5 py-1.5 focus:outline-none cursor-pointer"
                title="Change printable paper size aspect ratios"
              >
                <option value="normal">Normal Size</option>
                <option value="A4">A4 Portrait</option>
                <option value="1x1">1:1 Square</option>
                <option value="1x2">1:2 Vertical</option>
              </select>
            </div>

            <button
              onClick={handlePrint}
              type="button"
              className="p-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all flex items-center space-x-1 shadow-sm"
              title="Trigger browser print dialogue (Ctrl+P)"
            >
              <Printer className="w-4 h-4" />
              <span className="text-[10px] font-semibold">Print Paper</span>
            </button>

            {/* Premium Export Options Dropdown Menu */}
            <div className="relative border-l border-neutral-200 dark:border-neutral-850 pl-2">
              <button
                type="button"
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="bg-indigo-650 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded text-[10px] uppercase font-extrabold tracking-wider flex items-center space-x-1.5 shadow-sm transition-all animate-in zoom-in-95"
                title="Export list document to supported options"
              >
                <Download className="w-4 h-4 text-white" />
                <span>Export List</span>
                <span className="text-[9px] opacity-70">▼</span>
              </button>

              {showExportMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowExportMenu(false)} 
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                    <div className="px-2 py-1.5 text-[9.5px] uppercase font-extrabold text-neutral-400 tracking-wider border-b border-neutral-100 dark:border-neutral-900 mb-1.5 flex justify-between items-center">
                      <span>Download Format</span>
                      <span className="text-[8.5px] px-1 bg-neutral-100 dark:bg-neutral-900 rounded font-mono lowercase">options ready</span>
                    </div>

                    <div className="space-y-0.5">
                      <button
                        onClick={() => {
                          onDownload('docx');
                          setShowExportMenu(false);
                        }}
                        className="w-full text-left p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg flex items-center space-x-2.5 transition-all"
                      >
                        <div className="w-7 h-7 bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 rounded-lg flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">Word Document (.docx)</span>
                            <span className="text-[8px] uppercase tracking-wide font-mono px-1 bg-green-150 dark:bg-green-950 text-green-700 dark:text-green-400 rounded font-extrabold">Full layout</span>
                          </div>
                          <p className="text-[9px] text-neutral-450 dark:text-neutral-500 truncate">Saves indented layers, bold text & colors</p>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          onDownload('pptx');
                          setShowExportMenu(false);
                        }}
                        className="w-full text-left p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg flex items-center space-x-2.5 transition-all"
                      >
                        <div className="w-7 h-7 bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 rounded-lg flex items-center justify-center shrink-0">
                          <RefreshCcw className="w-4 h-4 text-amber-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">PowerPoint Outline (.pptx)</span>
                            <span className="text-[8px] uppercase tracking-wide font-mono px-1 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 rounded font-extrabold">Slides</span>
                          </div>
                          <p className="text-[9px] text-neutral-450 dark:text-neutral-500 truncate">Formats items sequentially across slides</p>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          onDownload('txt');
                          setShowExportMenu(false);
                        }}
                        className="w-full text-left p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg flex items-center space-x-2.5 transition-all"
                      >
                        <div className="w-7 h-7 bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 rounded-lg flex items-center justify-center shrink-0">
                          <ScrollText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">Plain Text Outline (.txt)</span>
                            <span className="text-[8px] uppercase tracking-wide font-mono px-1 bg-neutral-100 dark:bg-neutral-850 text-neutral-500 rounded font-extrabold">Plain</span>
                          </div>
                          <p className="text-[9px] text-neutral-455 dark:text-neutral-500 truncate">Supports basic outline format markers</p>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          handleExportImage();
                          setShowExportMenu(false);
                        }}
                        disabled={isExporting}
                        className="w-full text-left p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg flex items-center space-x-2.5 transition-all disabled:opacity-50"
                      >
                        <div className="w-7 h-7 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 rounded-lg flex items-center justify-center shrink-0">
                          <Download className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-neutral-850 dark:text-neutral-200">List Image Photo (.png)</span>
                            <span className="text-[8px] uppercase tracking-wide font-mono px-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded font-extrabold">Screenshot</span>
                          </div>
                          <p className="text-[9px] text-neutral-455 dark:text-neutral-500 truncate">Generates high-res image of the list</p>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          handleExportPDF();
                          setShowExportMenu(false);
                        }}
                        disabled={isExporting}
                        className="w-full text-left p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg flex items-center space-x-2.5 transition-all disabled:opacity-50"
                      >
                        <div className="w-7 h-7 bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 rounded-lg flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-red-650" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-neutral-850 dark:text-neutral-200">PDF Document (.pdf)</span>
                            <span className="text-[8px] uppercase tracking-wide font-mono px-1 bg-red-105 dark:bg-red-950 text-red-700 dark:text-red-400 rounded font-extrabold">Print-ready</span>
                          </div>
                          <p className="text-[9px] text-neutral-455 dark:text-neutral-500 truncate">Saves list layout in document sheet PDF</p>
                        </div>
                      </button>

                      {/* Divider and other portable formats */}
                      <div className="border-t border-neutral-105 dark:border-neutral-900 my-1 pt-1 flex flex-wrap gap-1 px-1">
                        {['lyst', 'md', 'html'].map(fmt => (
                          <button
                            key={fmt}
                            onClick={() => {
                              onDownload(fmt);
                              setShowExportMenu(false);
                            }}
                            type="button"
                            className="flex-1 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-850 text-neutral-700 dark:text-neutral-300 text-[10px] font-extrabold uppercase py-1 px-1.5 rounded text-center transition-all"
                            title={`Export raw format ${fmt.toUpperCase()}`}
                          >
                            .{fmt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Close */}
            <button
              onClick={onClose}
              type="button"
              className="p-1 border border-neutral-200 dark:border-neutral-800 rounded-full hover:bg-neutral-150 text-neutral-500 ml-3 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Paper Content viewport sheet area */}
        <div className="flex-1 overflow-auto p-8 flex justify-center bg-neutral-200/50 dark:bg-neutral-900/20">
          <div 
            ref={printAreaRef}
            key={reloadKey}
            className={`bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 border border-neutral-350 dark:border-neutral-800 rounded shadow-2xl p-12 transition-all duration-300 transform origin-top ${
              pageSize === 'A4' ? 'w-[210mm] min-h-[297mm] h-fit' :
              pageSize === '1x1' ? 'w-[210mm] min-h-[210mm] h-fit' :
              pageSize === '1x2' ? 'w-[210mm] min-h-[420mm] h-fit' :
              'w-[100%] max-w-[800px] min-h-0 h-auto'
            }`}
            style={{ transform: `scale(${zoom / 100})` }}
          >
            
            {/* Title */}
            <h2 className="text-2xl font-bold tracking-tight text-neutral-800 dark:text-white border-b-2 border-neutral-100 dark:border-neutral-900 pb-3">
              {doc.name}
            </h2>

            {/* Attributes tags & due lines */}
            <div className="flex flex-wrap items-center gap-2 mt-4 text-[11px] font-semibold text-neutral-400">
              {doc.priority !== 'none' && (
                <span className="uppercase tracking-widest bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400 px-2 py-0.5 rounded font-bold">
                  {doc.priority} Priority
                </span>
              )}
              {doc.dueDate && (
                <span className="font-mono bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 px-2 py-0.5 rounded">
                  Scheduled: {doc.dueDate}
                </span>
              )}
              {doc.tags.map(t => (
                <span key={t} className="bg-blue-50 dark:bg-blue-950/20 border border-blue-105 dark:border-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded">
                  #{t}
                </span>
              ))}
            </div>

            {/* Description/Notes box */}
            {doc.notes && (
              <div className="mt-4 p-3 border-l-4 border-blue-500 bg-neutral-50 dark:bg-neutral-900 rounded font-serif italic text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                {doc.notes}
              </div>
            )}

            {/* Document Workspace elements compiled list */}
            <div className="mt-8 space-y-2.5">
              {doc.items.length === 0 ? (
                <span className="text-neutral-400 italic font-mono">No list items initialized.</span>
              ) : (
                doc.items.map((item, index) => {
                  const space = item.indent * 24;

                  const inlineStyles: React.CSSProperties = {
                    fontFamily: item.style.fontFamily || undefined,
                    fontSize: item.style.fontSize || undefined,
                    fontWeight: item.style.bold ? 'bold' : 'normal',
                    fontStyle: item.style.italic ? 'italic' : 'normal',
                    textDecoration: [
                      item.style.underline ? 'underline' : '',
                      item.style.strikethrough ? 'line-through' : ''
                    ].filter(Boolean).join(' ') || undefined,
                    color: item.style.color || undefined,
                    backgroundColor: item.style.highlight || undefined,
                    textAlign: item.style.align || undefined,
                  } as React.CSSProperties;

                  const doneStrike = item.checked && item.listType === 'checklist' ? 'line-through text-neutral-400 dark:text-neutral-500' : '';

                  return (
                    <div 
                      key={item.id}
                      className="flex flex-col"
                      style={{ marginLeft: `${space}px` }}
                    >
                      <div className="flex items-start">
                        <span className="mr-2 font-mono font-bold text-neutral-500 dark:text-neutral-400 shrink-0 w-5 text-center">
                          {getListItemPrefix(item, index)}
                        </span>
                        <span style={inlineStyles} className={`break-words flex-1 ${doneStrike}`}>
                          {item.text}
                        </span>
                      </div>

                      {/* Display row widgets dynamically inside the layout preview sheet */}
                      {(item.urgency && item.urgency !== 'none' || item.dueDate || item.link || item.notes) && (
                        <div className="flex flex-col ml-7 mt-0.5 mb-1.5 select-none text-left">
                          {(item.urgency && item.urgency !== 'none' || item.dueDate || item.link) && (
                            <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-semibold text-neutral-400">
                              {item.urgency && item.urgency !== 'none' && (
                                <span className={`px-1.5 py-0.5 rounded border ${
                                  item.urgency === 'high' ? 'bg-red-50/55 text-red-600 border-red-200/50' :
                                  item.urgency === 'medium' ? 'bg-amber-50/55 text-amber-600 border-amber-200/50' :
                                  'bg-blue-50/55 text-blue-600 border-blue-200/50'
                                }`}>
                                  {item.urgency} urgency
                                </span>
                              )}
                              {item.dueDate && (
                                <span className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-150 dark:border-neutral-800 px-1.5 py-0.5 rounded text-[9px]">
                                  due: {item.dueDate}{item.dueTime ? ` @ ${item.dueTime}` : ''}
                                </span>
                              )}
                              {item.link && (
                                <span className="text-purple-600 dark:text-purple-400 max-w-[170px] truncate border border-purple-150 dark:border-purple-900/40 bg-purple-50/30 px-1.5 py-0.5 rounded text-[8.5px]">
                                  link: {item.link}
                                </span>
                              )}
                            </div>
                          )}
                          {item.notes && (
                            <span className="text-neutral-500 dark:text-neutral-450 italic text-[11px] font-serif border-l-2 border-neutral-300 dark:border-neutral-700 pl-2 mt-1 block">
                              Note: {item.notes}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>

        {/* Info Line */}
        <div className="bg-neutral-100 dark:bg-neutral-950 p-2 border-t border-neutral-200 dark:border-neutral-850 px-4 text-[10px] text-neutral-400 text-center block font-semibold">
          Print layout view displays standard A4 sheets (210mm x 297mm). Formattings, colors, and indented layers are preserved on exports.
        </div>

      </div>
    </div>
  );
}
