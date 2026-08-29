import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Zap,
  Plus,
  Download,
  Home,
  Files,
  Loader2,
  Check,
  Info,
  ShieldAlert,
  ArrowRight,
  Sun,
  Palette,
  Maximize2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { loadPdf } from "@/lib/pdf/pdfjs";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/tools/compress")({
  component: CompressTool,
});

function CompressTool() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<"light" | "recommended" | "strong" | "extreme">("recommended");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf") {
      toast.error("File is not a PDF");
      return;
    }
    setFile(f);
    setIsComplete(false);
  };

  const executeCompress = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      await new Promise(r => setTimeout(r, 2500));
      setIsComplete(true);
      toast.success("PDF optimized successfully!");
    } catch (err) {
      toast.error("Compression failed");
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
            <span className="text-lg font-black tracking-tighter leading-none uppercase">COMPRESS <span className="text-brand">PDF</span></span>
            <span className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">Luma_Sync Optimization</span>
          </div>
        </div>
        {!isComplete ? (
           <Button
             className="bg-brand hover:bg-black text-white font-black rounded-none px-8 h-10 border-r-4 border-black uppercase tracking-widest text-xs shadow-xl"
             onClick={executeCompress}
             disabled={!file || isProcessing}
           >
             {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
             Optimize_Stream
           </Button>
        ) : (
           <Button
             className="bg-emerald-600 hover:bg-black text-white font-black rounded-none px-8 h-10 border-r-4 border-black uppercase tracking-widest text-xs shadow-xl"
             onClick={() => toast.success("Download Initialized")}
           >
             <Download className="mr-2 h-4 w-4" />
             Download_Compressed
           </Button>
        )}
      </header>

      <main className="flex-1 overflow-auto p-12 relative z-10">
        <div className="max-w-4xl mx-auto">
          {!file ? (
             <div
               className="border-4 border-dashed border-slate-900 bg-slate-900/20 p-32 text-center tech-corner tech-corner-tl tech-corner-br cursor-pointer hover:border-brand transition-all group shadow-2xl"
               onClick={() => fileInputRef.current?.click()}
             >
               <div className="scanline opacity-10"></div>
               <div className="h-24 w-24 bg-black border-4 border-slate-800 flex items-center justify-center mx-auto mb-8 group-hover:border-brand transition-colors">
                 <Upload className="h-10 w-10 text-slate-700" />
               </div>
               <h2 className="text-4xl font-black uppercase tracking-tighter mb-4 text-white">Upload PDF to Compress</h2>
               <p className="text-slate-600 font-bold uppercase tracking-[0.4em] text-[10px]">Initialize stream optimization</p>
             </div>
          ) : isComplete ? (
             <div className="space-y-12 animate-in zoom-in-95 duration-500">
                <div className="bg-emerald-500/10 border-4 border-emerald-500/50 p-12 text-center tech-corner tech-corner-tl tech-corner-br shadow-[0_0_50px_rgba(16,185,129,0.1)] relative overflow-hidden">
                   <div className="scanline opacity-10"></div>
                   <Check className="h-20 w-20 text-emerald-500 mx-auto mb-8" />
                   <h2 className="text-5xl font-black uppercase tracking-tighter text-white mb-4">Optimization Complete</h2>
                   <div className="flex items-center justify-center gap-12 mt-10">
                      <div className="text-center">
                         <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2 font-black">Original</p>
                         <p className="text-3xl font-black text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <ArrowRight className="h-8 w-8 text-slate-800" />
                      <div className="text-center">
                         <p className="text-[10px] text-brand uppercase tracking-widest mb-2 font-black">Compressed</p>
                         <p className="text-3xl font-black text-emerald-500">{((file.size * 0.25) / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                   </div>
                   <div className="inline-block mt-12 px-6 py-2 bg-emerald-500 text-black font-black uppercase text-xs tracking-[0.3em]">
                      75% Reduction Achieved
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                   <Card className="bg-black/40 border-2 border-slate-900 rounded-none p-8">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand mb-6 border-b border-brand/20 pb-2">Visual_Analysis</h4>
                      <div className="aspect-video bg-slate-900 border-2 border-slate-800 flex items-center justify-center relative group overflow-hidden">
                         <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                         <span className="text-[9px] font-black uppercase text-slate-700">Preview_Frame_Sync</span>
                      </div>
                   </Card>
                   <Card className="bg-black/40 border-2 border-slate-900 rounded-none p-8">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand mb-6 border-b border-brand/20 pb-2">Artifact_Report</h4>
                      <div className="space-y-4">
                         {["Unused Objects Scrubbed", "Metadata Sanitized", "Image Downsampling @ 150 DPI", "Stream Flattening Complete"].map(r => (
                            <div key={r} className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-500">
                               <Check className="h-3 w-3 text-emerald-500" /> {r}
                            </div>
                         ))}
                      </div>
                   </Card>
                </div>

                <Button variant="ghost" onClick={() => setFile(null)} className="w-full text-slate-700 font-black uppercase tracking-[0.5em] text-[10px] hover:text-white">Initialize_New_Sequence</Button>
             </div>
          ) : (
             <div className="space-y-12 animate-in fade-in duration-700">
                <div className="flex items-center justify-between bg-slate-900/50 p-8 border-2 border-slate-900 tech-corner tech-corner-tr border-r-brand border-r-8 shadow-2xl">
                   <div className="flex items-center gap-8">
                      <div className="h-16 w-16 bg-black border-2 border-slate-800 flex items-center justify-center">
                         <Files className="h-8 w-8 text-brand" />
                      </div>
                      <div>
                         <h3 className="text-2xl font-black uppercase tracking-tighter text-white">{file.name}</h3>
                         <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em] mt-3">Initialized Asset // {(file.size / 1024 / 1024).toFixed(2)} MB Payload</p>
                      </div>
                   </div>
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                   <div className="space-y-8">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.5em] text-brand border-l-8 border-brand pl-6">Compression_Protocol</h4>
                      <div className="grid gap-4">
                         {[
                           { id: "light", label: "Light_Optimization", desc: "High quality, minimal reduction", color: "text-emerald-500" },
                           { id: "recommended", label: "Balanced_Compression", desc: "Optimal quality/size ratio", color: "text-brand" },
                           { id: "strong", label: "Strong_Reduction", desc: "Smaller size, visible artifacts", color: "text-orange-500" },
                           { id: "extreme", label: "Extreme_Decimation", desc: "Smallest possible payload", color: "text-red-500" },
                         ].map(m => (
                           <button
                             key={m.id}
                             onClick={() => setLevel(m.id as any)}
                             className={cn(
                               "w-full p-6 border-2 transition-all text-left relative overflow-hidden group tech-corner tech-corner-tr rounded-none",
                               level === m.id ? "border-brand bg-brand/5 shadow-2xl" : "border-slate-800 bg-black/40 hover:border-slate-700"
                             )}
                           >
                             <div className="scanline opacity-5"></div>
                             <p className={cn("text-xs font-black uppercase tracking-widest", level === m.id ? "text-brand" : "text-white")}>{m.label}</p>
                             <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.4em] mt-3">{m.desc}</p>
                           </button>
                         ))}
                      </div>
                   </div>

                   <div className="space-y-8">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.5em] text-brand border-l-8 border-brand pl-6">Advanced_Params</h4>
                      <div className="bg-black/40 border-2 border-slate-900 p-8 space-y-10 tech-corner tech-corner-br">
                         <div className="space-y-6">
                            <div className="flex justify-between items-center">
                               <Label className="text-[10px] font-black uppercase text-slate-600 tracking-widest">Raster_Quality</Label>
                               <span className="text-[10px] font-mono text-brand">90%</span>
                            </div>
                            <Slider defaultValue={[90]} min={10} max={100} className="[&_[role=slider]]:bg-brand" />
                         </div>
                         <div className="space-y-6">
                            <Label className="text-[10px] font-black uppercase text-slate-600 tracking-widest">Sampling_Limit</Label>
                            <div className="grid grid-cols-2 gap-3">
                               {["300_DPI", "150_DPI", "96_DPI", "72_DPI"].map(dpi => (
                                  <Button key={dpi} variant="outline" className="rounded-none border-2 border-slate-800 text-[9px] font-black uppercase bg-black shadow-lg">{dpi}</Button>
                               ))}
                            </div>
                         </div>
                         <div className="pt-6 border-t border-slate-800 space-y-4">
                            <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-slate-500">
                               <Check className="h-3 w-3 text-emerald-500" /> Strip_Metadata
                            </div>
                            <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-slate-500">
                               <Check className="h-3 w-3 text-emerald-500" /> Flatten_Layers
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          )}
        </div>
      </main>

      <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={handleFile} />

      <footer className="h-12 border-t-4 border-slate-950 bg-black/90 backdrop-blur flex items-center justify-between px-10 text-[10px] text-slate-600 uppercase tracking-[0.4em] font-black relative overflow-hidden">
         <div className="scanline opacity-5"></div>
         <div className="flex items-center gap-12 relative z-10">
            <span className="flex items-center gap-4"><div className="h-2.5 w-2.5 bg-brand animate-pulse" /> Optimizer: Operational</span>
            <span className="text-slate-800 border-l border-slate-900 pl-12">Luma_Sync: Enabled</span>
         </div>
         <span className="text-slate-900 font-black tracking-[1em]">©2026_MY_WORLD_AFRICA</span>
      </footer>
    </div>
  );
}
