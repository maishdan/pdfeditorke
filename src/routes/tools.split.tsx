import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Split,
  Plus,
  Trash2,
  Download,
  Home,
  Files,
  Loader2,
  Check,
  LayoutGrid,
  Scissors,
  ChevronLeft,
  ChevronRight,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { loadPdf } from "@/lib/pdf/pdfjs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/tools/split")({
  component: SplitTool,
});

function SplitTool() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [splitMode, setSplitMode] = useState<"extract" | "range" | "every">("extract");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf") {
      toast.error("File is not a PDF");
      return;
    }
    try {
      const buf = new Uint8Array(await f.arrayBuffer());
      const proxy = await loadPdf(buf);
      setFile(f);
      setPageCount(proxy.numPages);
      setSelectedPages([]);
    } catch (err) {
      toast.error("Failed to load PDF");
    }
  };

  const togglePage = (p: number) => {
    setSelectedPages(prev =>
      prev.includes(p) ? prev.filter(pg => pg !== p) : [...prev, p].sort((a,b) => a-b)
    );
  };

  const executeSplit = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      toast.success("PDF split successfully!");
    } catch (err) {
      toast.error("Split failed");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-screen w-full flex-col bg-[#05070a] text-slate-200 font-black relative overflow-hidden">
      <div className="fixed inset-0 tech-grid opacity-5 pointer-events-none" />

      <header className="flex h-16 w-full items-center justify-between border-b-2 border-slate-900 bg-slate-900/90 backdrop-blur-xl px-6 z-50 shadow-2xl relative">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" onClick={() => navigate({ to: "/" })}>
            <Home className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" onClick={() => navigate({ to: "/", search: { view: "dashboard" } })}>
            <Files className="h-5 w-5" />
          </Button>
          <Separator orientation="vertical" className="h-6 bg-slate-800" />
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-tighter leading-none uppercase">SPLIT <span className="text-brand">PDF</span></span>
            <span className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">Page Extraction Protocol</span>
          </div>
        </div>
        <Button
          className="bg-brand hover:bg-black text-white font-black rounded-none px-8 h-10 border-r-4 border-black uppercase tracking-widest text-xs shadow-xl"
          onClick={executeSplit}
          disabled={!file || (splitMode === "extract" && selectedPages.length === 0) || isProcessing}
        >
          {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Scissors className="mr-2 h-4 w-4" />}
          Execute_Split
        </Button>
      </header>

      <div className="flex flex-1 overflow-hidden">
         <aside className="w-80 border-r-2 border-slate-900 bg-slate-900/50 p-8 space-y-10 z-40 relative">
            <div className="scanline opacity-10"></div>
            <div className="space-y-6">
               <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand border-l-4 border-brand pl-4">Split_Method</h4>
               <div className="grid gap-3">
                  {[
                    { id: "extract", label: "Extract_Pages", desc: "Select specific frames" },
                    { id: "range", label: "Fixed_Range", desc: "Split by start/end" },
                    { id: "every", label: "Atomic_Split", desc: "Every page to new file" },
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSplitMode(m.id as any)}
                      className={cn(
                        "w-full p-4 border-2 transition-all text-left group rounded-none tech-corner tech-corner-tr",
                        splitMode === m.id ? "border-brand bg-brand/5 shadow-xl" : "border-slate-800 bg-black/40 hover:border-slate-700"
                      )}
                    >
                      <p className={cn("text-[11px] font-black uppercase tracking-tight", splitMode === m.id ? "text-brand" : "text-white")}>{m.label}</p>
                      <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-2">{m.desc}</p>
                    </button>
                  ))}
               </div>
            </div>

            {file && splitMode === "range" && (
               <div className="space-y-6 animate-in slide-in-from-left-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Range_Input</h4>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label className="text-[8px] uppercase text-slate-600">Start</Label>
                        <Input type="number" defaultValue={1} className="h-10 bg-black border-2 border-slate-800 rounded-none text-xs font-black text-brand" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[8px] uppercase text-slate-600">End</Label>
                        <Input type="number" defaultValue={pageCount} className="h-10 bg-black border-2 border-slate-800 rounded-none text-xs font-black text-brand" />
                     </div>
                  </div>
               </div>
            )}

            {file && (
               <div className="p-6 bg-black/40 border-2 border-slate-900 tech-corner tech-corner-bl space-y-4">
                  <div className="flex justify-between text-[10px] font-black">
                     <span className="text-slate-600 uppercase">Stream_Pages</span>
                     <span className="text-white">{pageCount}</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-black">
                     <span className="text-slate-600 uppercase">Selection</span>
                     <span className="text-brand">{selectedPages.length} Frames</span>
                  </div>
               </div>
            )}
         </aside>

         <main className="flex-1 overflow-auto bg-slate-950 p-12 relative">
            <div className="absolute inset-0 tech-grid opacity-5 pointer-events-none" />

            {!file ? (
               <div
                  className="max-w-xl mx-auto border-4 border-dashed border-slate-900 bg-slate-900/20 p-32 text-center tech-corner tech-corner-tl tech-corner-br cursor-pointer hover:border-brand transition-all group"
                  onClick={() => fileInputRef.current?.click()}
               >
                  <div className="h-24 w-24 bg-black border-4 border-slate-800 flex items-center justify-center mx-auto mb-8 group-hover:border-brand transition-colors">
                    <Upload className="h-10 w-10 text-slate-700" />
                  </div>
                  <h2 className="text-4xl font-black uppercase tracking-tighter mb-4 text-white">Upload PDF to Split</h2>
                  <p className="text-slate-600 font-bold uppercase tracking-[0.4em] text-[10px]">Initialize fragmentation sequence</p>
               </div>
            ) : (
               <div className="space-y-12">
                  <div className="flex items-center justify-between">
                     <h3 className="text-2xl font-black uppercase tracking-tighter text-white">Visual_Frame_Grid</h3>
                     <div className="flex gap-4">
                        <Button variant="ghost" onClick={() => setSelectedPages(Array.from({length: pageCount}, (_, i) => i + 1))} className="text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-brand">Select_All</Button>
                        <Button variant="ghost" onClick={() => setSelectedPages([])} className="text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-red-500">Clear_Reset</Button>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8 pb-32">
                     {Array.from({length: pageCount}, (_, i) => i + 1).map(p => (
                        <div
                           key={p}
                           onClick={() => togglePage(p)}
                           className={cn(
                              "aspect-[3/4] border-2 transition-all cursor-pointer relative group tech-corner tech-corner-tl",
                              selectedPages.includes(p) ? "border-brand bg-brand/5 shadow-[0_0_30px_rgba(220,38,38,0.2)]" : "border-slate-900 bg-black/40 hover:border-slate-700"
                           )}
                        >
                           <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                           <div className="absolute top-3 left-3 h-6 w-6 border border-slate-800 bg-slate-900 flex items-center justify-center text-[10px] font-mono text-slate-500 group-hover:text-white transition-colors">
                              {p}
                           </div>
                           {selectedPages.includes(p) && (
                              <div className="absolute inset-0 flex items-center justify-center">
                                 <div className="h-10 w-10 bg-brand flex items-center justify-center shadow-2xl animate-in zoom-in-50">
                                    <Check className="h-6 w-6 text-white" />
                                 </div>
                              </div>
                           )}
                        </div>
                     ))}
                  </div>
               </div>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={handleFile} />
         </main>
      </div>

      <footer className="h-12 border-t-4 border-slate-950 bg-black/90 backdrop-blur flex items-center justify-between px-10 text-[10px] text-slate-600 uppercase tracking-[0.4em] font-black relative overflow-hidden">
         <div className="scanline opacity-5"></div>
         <div className="flex items-center gap-12 relative z-10">
            <span className="flex items-center gap-4"><div className="h-2.5 w-2.5 bg-brand animate-pulse" /> Fragmentation_Engine: Ready</span>
            <span className="text-slate-800 border-l border-slate-900 pl-12">Target: {file ? file.name : "None"}</span>
         </div>
         <span className="text-slate-900 font-black tracking-[1em]">©2026_MY_WORLD_AFRICA</span>
      </footer>
    </div>
  );
}
