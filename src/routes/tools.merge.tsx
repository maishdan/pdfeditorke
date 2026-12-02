import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Plus,
  Trash2,
  Merge,
  Home,
  Files,
  Loader2,
  ChevronUp,
  ChevronDown,
  FileEdit,
  ShieldCheck,
  FileType,
} from "lucide-react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { PDFDocument } from "pdf-lib";
import { loadPdf, getPageSizes } from "@/lib/pdf/pdfjs";
import { downloadBytes, pageStateFromSizes } from "@/lib/pdf/export";
import { saveFileBytes, saveDocState } from "@/lib/pdf/storage";
import { uid, type DocState } from "@/lib/pdf/types";
import { convertDocxToPdfBytes } from "@/lib/pdf/docxToPdf";

export const Route = createFileRoute("/tools/merge")({
  component: MergeTool,
});

interface MergeItem {
  id: string;
  file: File;
  pageCount: number;
  isDocx?: boolean;
}

function MergeTool() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MergeItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingAction, setProcessingAction] = useState<"download" | "edit" | null>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newItems: MergeItem[] = [];
    for (const file of files) {
      const isPdf = /pdf$/i.test(file.type) || /\.pdf$/i.test(file.name);
      const isDocx = /word|docx|doc$/i.test(file.type) || /\.(docx|doc)$/i.test(file.name);

      if (!isPdf && !isDocx) {
        toast.error(`${file.name} is not a supported document (.pdf, .docx, .doc)`);
        continue;
      }

      try {
        let pdfBytes: Uint8Array;
        if (isDocx) {
          toast.info(`Converting Word document "${file.name}" to PDF pages...`);
          pdfBytes = await convertDocxToPdfBytes(file);
        } else {
          pdfBytes = new Uint8Array(await file.arrayBuffer());
        }

        const proxy = await loadPdf(pdfBytes);
        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          pageCount: proxy.numPages,
          isDocx,
        });
      } catch (err) {
        console.error("Error loading document:", err);
        toast.error(`Failed to load ${file.name}. Please check the file.`);
      }
    }
    setItems((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const moveItem = (idx: number, dir: number) => {
    const newItems = [...items];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    [newItems[idx], newItems[targetIdx]] = [newItems[targetIdx]!, newItems[idx]!];
    setItems(newItems);
  };

  /**
   * Helper to merge selected PDF & Word files in current queue order
   */
  const buildMergedPdfBytes = async (): Promise<Uint8Array> => {
    const combinedPdfDoc = await PDFDocument.create();

    for (const item of items) {
      let fileBytes: Uint8Array;
      const isDocx =
        /word|docx|doc$/i.test(item.file.type) || /\.(docx|doc)$/i.test(item.file.name);

      if (isDocx) {
        fileBytes = await convertDocxToPdfBytes(item.file);
      } else {
        fileBytes = new Uint8Array(await item.file.arrayBuffer());
      }

      const srcPdfDoc = await PDFDocument.load(fileBytes, { ignoreEncryption: true });
      const copiedPages = await combinedPdfDoc.copyPages(
        srcPdfDoc,
        srcPdfDoc.getPageIndices(),
      );
      copiedPages.forEach((page) => combinedPdfDoc.addPage(page));
    }

    return combinedPdfDoc.save();
  };

  /**
   * Merge and download directly
   */
  const handleMergeAndDownload = async () => {
    if (items.length < 2) {
      toast.error("Please select at least 2 files (PDF or Word) to merge");
      return;
    }

    setIsProcessing(true);
    setProcessingAction("download");
    try {
      const mergedBytes = await buildMergedPdfBytes();
      const firstBase = items[0]?.file.name.replace(/\.(pdf|docx|doc)$/i, "");
      const outputFilename = `${firstBase}-merged.pdf`;
      downloadBytes(mergedBytes, outputFilename);
      toast.success(`Successfully merged ${items.length} documents into ${outputFilename}!`);
    } catch (err) {
      console.error("Merge error:", err);
      toast.error("Failed to merge files. Please try again.");
    } finally {
      setIsProcessing(false);
      setProcessingAction(null);
    }
  };

  /**
   * Merge and open in the interactive PDF Editor
   */
  const handleMergeAndEdit = async () => {
    if (items.length < 1) {
      toast.error("Please select at least 1 file to open in the editor");
      return;
    }

    setIsProcessing(true);
    setProcessingAction("edit");
    try {
      const mergedBytes = await buildMergedPdfBytes();
      const proxy = await loadPdf(mergedBytes);
      const sizes = await getPageSizes(proxy);

      const docId = uid();
      const firstBase = items[0]?.file.name.replace(/\.(pdf|docx|doc)$/i, "");
      const outputFilename = `${firstBase}-merged.pdf`;

      const docState: DocState = {
        id: docId,
        filename: outputFilename,
        pages: pageStateFromSizes(sizes, uid),
        objects: [],
        meta: {
          title: outputFilename.replace(/\.pdf$/i, ""),
          author: "My World Africa",
          subject: "Merged Document",
          keywords: "merge, pdf, word",
        },
        header: { text: "PDF Editor Kenya", show: false, fontSize: 10, color: "#94a3b8" },
        footer: { text: "© 2026 My World Africa", show: false, fontSize: 10, color: "#94a3b8" },
        watermark: { text: "MERGED DOCUMENT", show: false, opacity: 0.05, color: "#000000" },
        updatedAt: Date.now(),
      };

      await saveFileBytes(docId, mergedBytes);
      saveDocState(docState);

      toast.success("Documents merged! Opening in editor...");
      navigate({ to: `/editor/${docId}` });
    } catch (err) {
      console.error("Merge & Edit error:", err);
      toast.error("Failed to prepare merged document for editing.");
    } finally {
      setIsProcessing(false);
      setProcessingAction(null);
    }
  };

  const totalPages = items.reduce((acc, i) => acc + i.pageCount, 0);
  const totalSizeMB = (
    items.reduce((acc, i) => acc + i.file.size, 0) /
    1024 /
    1024
  ).toFixed(2);

  return (
    <div className="flex h-screen w-full flex-col bg-[#05070a] text-slate-200 font-black relative overflow-hidden">
      <div className="fixed inset-0 tech-grid opacity-5 pointer-events-none" />

      {/* Header */}
      <header className="flex h-16 w-full items-center justify-between border-b-2 border-slate-900 bg-slate-900/90 backdrop-blur-xl px-6 z-50 shadow-2xl relative">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-400 hover:text-white"
            onClick={() => navigate({ to: "/" })}
          >
            <Home className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-400 hover:text-white"
            onClick={() => navigate({ to: "/", search: { view: "dashboard" } })}
          >
            <Files className="h-5 w-5" />
          </Button>
          <Separator orientation="vertical" className="h-6 bg-slate-800" />
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-tighter leading-none uppercase">
              MERGE <span className="text-brand">PDF & WORD</span>
            </span>
            <span className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">
              Combine PDF & Word (.docx) Files
            </span>
          </div>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="border-brand/40 text-brand hover:bg-brand hover:text-white font-black rounded-none px-5 h-10 uppercase tracking-widest text-xs"
              onClick={handleMergeAndEdit}
              disabled={isProcessing}
            >
              {isProcessing && processingAction === "edit" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileEdit className="mr-2 h-4 w-4" />
              )}
              Merge & Edit
            </Button>

            <Button
              className="bg-brand hover:bg-brand/90 text-white font-black rounded-none px-6 h-10 border-r-4 border-black uppercase tracking-widest text-xs shadow-xl"
              onClick={handleMergeAndDownload}
              disabled={items.length < 2 || isProcessing}
            >
              {isProcessing && processingAction === "download" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Merge className="mr-2 h-4 w-4" />
              )}
              Merge & Download
            </Button>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-1 overflow-auto p-6 sm:p-12 relative z-10">
        <div className="max-w-4xl mx-auto space-y-8">
          {items.length === 0 ? (
            <div
              className="border-4 border-dashed border-slate-800 bg-slate-900/30 p-16 sm:p-28 text-center tech-corner tech-corner-tl tech-corner-br cursor-pointer hover:border-brand transition-all group"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="scanline opacity-10" />
              <div className="h-20 w-20 sm:h-24 sm:w-24 bg-black border-4 border-slate-800 flex items-center justify-center mx-auto mb-6 group-hover:border-brand transition-colors shadow-2xl">
                <Plus className="h-8 w-8 sm:h-10 sm:w-10 text-slate-600 group-hover:text-brand" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-3 text-white">
                Select PDF or Word Files to Merge
              </h2>
              <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[11px] mb-6 max-w-md mx-auto">
                Select PDF (.pdf) or Word (.docx / .doc) documents. Combine them in any order and edit them in the workspace.
              </p>
              <Button className="bg-brand hover:bg-brand/90 text-white font-black rounded-none px-8 h-12 uppercase tracking-widest text-xs shadow-2xl">
                <Plus className="mr-2 h-4 w-4" /> Select PDF or Word Files
              </Button>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Active Queue Banner */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 p-6 border-2 border-slate-900 border-r-brand border-r-8 shadow-2xl">
                <div className="flex items-center gap-5">
                  <div className="h-12 w-12 bg-black border-2 border-slate-800 flex items-center justify-center shrink-0">
                    <Files className="h-6 w-6 text-brand" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tighter text-white">
                      Merge Queue Active ({items.length} Files)
                    </h3>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">
                      {totalPages} Total Pages // {totalSizeMB} MB Total Size
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <Button
                    variant="outline"
                    className="border-2 border-slate-700 font-black uppercase text-[10px] h-10 rounded-none hover:bg-slate-800 text-white"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Plus className="mr-2 h-4 w-4 text-brand" /> Add PDF / Word Files
                  </Button>
                </div>
              </div>

              {/* Document Items List */}
              <div className="grid gap-3">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 sm:gap-6 bg-black/60 border-2 border-slate-900 p-4 sm:p-5 group hover:border-brand/50 transition-all shadow-xl relative overflow-hidden"
                  >
                    <div className="scanline opacity-5" />

                    {/* Reorder Buttons */}
                    <div className="flex flex-col gap-1 text-slate-500">
                      <button
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 hover:text-brand disabled:opacity-20 transition-colors"
                        title="Move Up"
                      >
                        <ChevronUp className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === items.length - 1}
                        className="p-1 hover:text-brand disabled:opacity-20 transition-colors"
                        title="Move Down"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Index Badge */}
                    <div className="h-10 w-10 bg-slate-900 flex items-center justify-center font-mono text-brand border border-slate-800 text-sm font-bold shrink-0">
                      {idx + 1}
                    </div>

                    {/* File Information */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-black uppercase tracking-tight text-white truncate">
                          {item.file.name}
                        </p>
                        {item.isDocx && (
                          <span className="bg-blue-900/60 text-blue-300 text-[9px] font-bold px-2 py-0.5 rounded border border-blue-700/50">
                            WORD
                          </span>
                        )}
                      </div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                        {item.pageCount} {item.pageCount === 1 ? "Page" : "Pages"} //{" "}
                        {(item.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>

                    {/* Remove Item Button */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="h-9 w-9 flex items-center justify-center text-slate-500 hover:text-red-500 transition-colors shrink-0"
                      title="Remove from queue"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Action Buttons Footer Panel */}
              <div className="p-6 bg-slate-900/40 border-2 border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                  <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
                  <span>Supports PDF and Word (.docx / .doc) documents</span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    className="border-brand/40 text-brand hover:bg-brand hover:text-white font-black rounded-none px-6 h-12 uppercase tracking-widest text-xs flex-1 sm:flex-none"
                    onClick={handleMergeAndEdit}
                    disabled={isProcessing}
                  >
                    {isProcessing && processingAction === "edit" ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <FileEdit className="mr-2 h-4 w-4" />
                    )}
                    Merge & Edit in Workspace
                  </Button>

                  <Button
                    className="bg-brand hover:bg-brand/90 text-white font-black rounded-none px-8 h-12 border-r-4 border-black uppercase tracking-widest text-xs shadow-2xl flex-1 sm:flex-none"
                    onClick={handleMergeAndDownload}
                    disabled={items.length < 2 || isProcessing}
                  >
                    {isProcessing && processingAction === "download" ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Merge className="mr-2 h-4 w-4" />
                    )}
                    Merge & Download
                  </Button>
                </div>
              </div>
            </div>
          )}

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
            multiple
            onChange={handleFiles}
          />
        </div>
      </main>

      {/* Status Bar */}
      <footer className="h-12 border-t-2 border-slate-900 bg-slate-950 flex items-center justify-between px-6 text-[10px] text-slate-500 uppercase tracking-[0.3em] font-black relative overflow-hidden">
        <div className="flex items-center gap-8 relative z-10">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand animate-pulse" />
            PDF Editor Kenya // PDF & Word Synthesis
          </span>
          <span className="hidden sm:inline text-slate-700">Client-Side Engine Active</span>
        </div>
        <span className="text-slate-400 font-black">MY WORLD AFRICA</span>
      </footer>
    </div>
  );
}
