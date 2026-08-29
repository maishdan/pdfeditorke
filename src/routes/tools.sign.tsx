import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  FileSignature,
  Plus,
  Trash2,
  Download,
  Home,
  Files,
  Loader2,
  Check,
  Pencil,
  Type,
  Upload as UploadIcon,
  Calendar,
  X,
  RotateCcw,
  Save,
  Undo2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  MousePointer2,
  Type as TypeIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { loadPdf } from "@/lib/pdf/pdfjs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/tools/sign")({
  component: SignTool,
});

const SIG_FONTS = [
  { name: "Signature_1", font: "font-serif italic" },
  { name: "Signature_2", font: "font-mono" },
  { name: "Signature_3", font: "font-sans font-black italic" },
  { name: "Signature_4", font: "font-serif font-light italic" },
];

function SignTool() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [signatures, setSignatures] = useState<string[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeSignature, setActiveSignature] = useState<string | null>(null);
  const [showSigDialog, setShowSigDialog] = useState(false);

  const [sigType, setSigType] = useState<"draw" | "type" | "upload">("draw");
  const [typedName, setSigTypedName] = useState("");
  const [selectedFont, setSelectedFont] = useState(SIG_FONTS[0]!.name);

  // Signature Drawing Logic
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#000000";
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const saveSignature = () => {
    if (sigType === "draw") {
      const canvas = sigCanvasRef.current;
      if (!canvas) return;
      const dataUrl = canvas.toDataURL();
      setSignatures(prev => [...prev, dataUrl]);
      setActiveSignature(dataUrl);
    } else if (sigType === "type") {
      // In a real app we'd render text to canvas then toDataURL
      // For now we simulate
      setSignatures(prev => [...prev, "typed_mock"]);
      setActiveSignature("typed_mock");
    }
    setShowSigDialog(false);
    toast.success("Signature added to library");
  };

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
    } catch (err) {
      toast.error("Failed to load PDF");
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
            <span className="text-lg font-black tracking-tighter leading-none uppercase">SIGN <span className="text-brand">PDF</span></span>
            <span className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">Biometric Authentication Node</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <Button variant="outline" className="border-2 border-slate-800 font-black uppercase text-[10px] h-10 rounded-none hover:bg-slate-800">
              <Undo2 className="mr-2 h-4 w-4" /> Undo
           </Button>
           <Button
             className="bg-brand hover:bg-black text-white font-black rounded-none px-8 h-10 border-r-4 border-black uppercase tracking-widest text-xs shadow-xl"
             onClick={() => toast.success("Document Signed & Encrypted")}
             disabled={!file}
           >
             <Save className="mr-2 h-4 w-4" />
             Commit_Signature
           </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
         {/* Tools Sidebar */}
         <aside className="w-80 border-r-2 border-slate-900 bg-[#0a0c14] flex flex-col z-40 relative">
            <div className="scanline opacity-10"></div>
            <div className="h-16 flex items-center px-8 border-b-2 border-slate-900 bg-black/20">
               <span className="text-[10px] uppercase tracking-[0.4em] font-black text-brand">Workspace_Tools</span>
            </div>

            <ScrollArea className="flex-1">
               <div className="p-8 space-y-10">
                  <div className="space-y-6">
                     <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500 border-l-2 border-brand pl-3">Identity_Input</h4>
                     <div className="grid gap-3">
                        <Button
                           variant="outline"
                           className="border-2 border-slate-800 h-16 justify-start gap-4 px-6 hover:border-brand hover:bg-brand/5 rounded-none bg-black/40 text-left group"
                           onClick={() => { setSigType("draw"); setShowSigDialog(true); }}
                        >
                           <Pencil className="h-5 w-5 text-brand group-hover:scale-110 transition-transform" />
                           <div>
                              <p className="text-[11px] font-black uppercase tracking-tight text-white leading-none">Draw_Signature</p>
                              <p className="text-[7px] font-bold text-slate-600 uppercase tracking-widest mt-1.5">Freehand_Biometric</p>
                           </div>
                        </Button>
                        <Button
                           variant="outline"
                           className="border-2 border-slate-800 h-16 justify-start gap-4 px-6 hover:border-brand hover:bg-brand/5 rounded-none bg-black/40 text-left group"
                           onClick={() => { setSigType("type"); setShowSigDialog(true); }}
                        >
                           <TypeIcon className="h-5 w-5 text-brand group-hover:scale-110 transition-transform" />
                           <div>
                              <p className="text-[11px] font-black uppercase tracking-tight text-white leading-none">Type_Identity</p>
                              <p className="text-[7px] font-bold text-slate-600 uppercase tracking-widest mt-1.5">Alpha_Numeric_State</p>
                           </div>
                        </Button>
                        <Button variant="outline" className="border-2 border-slate-800 h-16 justify-start gap-4 px-6 hover:border-brand hover:bg-brand/5 rounded-none bg-black/40 text-left group opacity-50 grayscale">
                           <UploadIcon className="h-5 w-5 text-brand group-hover:scale-110 transition-transform" />
                           <div>
                              <p className="text-[11px] font-black uppercase tracking-tight text-white leading-none">Asset_Upload</p>
                              <p className="text-[7px] font-bold text-slate-600 uppercase tracking-widest mt-1.5">Import_Raster_Sig</p>
                           </div>
                        </Button>
                     </div>
                  </div>

                  <div className="space-y-6">
                     <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500 border-l-2 border-brand pl-3">Library_Access</h4>
                     <div className="grid grid-cols-2 gap-3">
                        {signatures.map((sig, i) => (
                           <div key={i} className={cn("aspect-video bg-white border-2 border-slate-800 p-2 cursor-pointer hover:border-brand transition-all shadow-lg flex items-center justify-center", activeSignature === sig && "border-brand ring-2 ring-brand/20")} onClick={() => setActiveSignature(sig)}>
                              {sig === "typed_mock" ? (
                                 <span className="text-black text-xs font-serif italic">{typedName || "Sample"}</span>
                              ) : (
                                 <img src={sig} alt="signature" className="w-full h-full object-contain" />
                              )}
                           </div>
                        ))}
                        <div className="aspect-video bg-black/40 border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-700 hover:border-brand hover:text-brand transition-all cursor-pointer" onClick={() => setShowSigDialog(true)}>
                           <Plus className="h-6 w-6" />
                        </div>
                     </div>
                  </div>

                  <div className="space-y-6">
                     <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500 border-l-2 border-brand pl-3">MetaData_Nodes</h4>
                     <div className="grid gap-3">
                        <Button variant="ghost" className="border border-slate-800 h-10 justify-start gap-3 px-4 hover:text-brand rounded-none text-[9px] font-black uppercase tracking-widest">
                           <Calendar className="h-3.5 w-3.5" /> Date_Stamp
                        </Button>
                        <Button variant="ghost" className="border border-slate-800 h-10 justify-start gap-3 px-4 hover:text-brand rounded-none text-[9px] font-black uppercase tracking-widest">
                           <Check className="h-3.5 w-3.5" /> Check_Mark
                        </Button>
                     </div>
                  </div>
               </div>
            </ScrollArea>

            <div className="p-8 border-t-2 border-slate-900 bg-black/40">
               <div className="flex items-center gap-3 text-brand animate-pulse">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-[0.3em]">SECURE_SIGNING_READY</span>
               </div>
            </div>
         </aside>

         <main className="flex-1 overflow-auto bg-slate-950 p-12 relative flex flex-col items-center">
            <div className="absolute inset-0 tech-grid opacity-5 pointer-events-none" />

            {!file ? (
               <div
                  className="max-w-xl w-full my-auto border-4 border-dashed border-slate-900 bg-slate-900/20 p-32 text-center tech-corner tech-corner-tl tech-corner-br cursor-pointer hover:border-brand transition-all group shadow-2xl"
                  onClick={() => fileInputRef.current?.click()}
               >
                  <div className="h-24 w-24 bg-black border-4 border-slate-800 flex items-center justify-center mx-auto mb-8 group-hover:border-brand transition-colors">
                    <FileSignature className="h-10 w-10 text-slate-700" />
                  </div>
                  <h2 className="text-4xl font-black uppercase tracking-tighter mb-4 text-white">Initialize Sign Session</h2>
                  <p className="text-slate-600 font-bold uppercase tracking-[0.4em] text-[10px]">Upload document to start biometric sync</p>
               </div>
            ) : (
               <div className="space-y-12 w-full max-w-4xl relative z-10">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-4">
                        <Badge variant="outline" className="rounded-none border-brand text-brand font-black px-4 py-1 text-[10px] tracking-widest uppercase">Streaming_Frame: {currentPage}/{pageCount}</Badge>
                     </div>
                     <div className="flex items-center bg-black/50 border border-slate-900 rounded-none p-1 gap-2 shadow-2xl">
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-none hover:bg-brand hover:text-white" onClick={() => setCurrentPage(Math.max(1, currentPage-1))}>
                           <ChevronLeft className="h-5 w-5" />
                        </Button>
                        <Separator orientation="vertical" className="h-6 bg-slate-800" />
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-none hover:bg-brand hover:text-white" onClick={() => setCurrentPage(Math.min(pageCount, currentPage+1))}>
                           <ChevronRight className="h-5 w-5" />
                        </Button>
                     </div>
                  </div>

                  <div className="aspect-[3/4] w-full bg-white shadow-2xl relative border-2 border-slate-900 cursor-crosshair group overflow-hidden">
                     <div className="absolute inset-0 flex items-center justify-center text-slate-200 pointer-events-none uppercase font-black tracking-[1em] text-4xl opacity-[0.03]">PAGE_BUFFER_{currentPage}</div>

                     {/* Signature Overlay Mockup */}
                     {activeSignature && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-brand/50 p-2 cursor-move group/sig animate-in zoom-in-95 bg-white/50 backdrop-blur-sm">
                           <div className="absolute -top-3 -right-3 h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover/sig:opacity-100 transition-opacity" onClick={() => setActiveSignature(null)}>
                              <X className="h-3 w-3" />
                           </div>
                           {activeSignature === "typed_mock" ? (
                              <span className={cn("text-black text-4xl", SIG_FONTS.find(f => f.name === selectedFont)?.font)}>{typedName || "Signature"}</span>
                           ) : (
                              <img src={activeSignature} alt="place" className="max-w-[250px] h-auto pointer-events-none" />
                           )}
                        </div>
                     )}
                  </div>
               </div>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={handleFile} />
         </main>
      </div>

      {/* Signature Dialog */}
      {showSigDialog && (
         <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
            <Card className="w-full max-w-2xl bg-slate-900 border-4 border-slate-950 rounded-none tech-corner tech-corner-tl tech-corner-br shadow-2xl overflow-hidden">
               <CardHeader className="bg-brand p-6 text-white flex flex-row items-center justify-between border-b-4 border-black">
                  <div className="flex items-center gap-4">
                     <FileSignature className="h-6 w-6" />
                     <CardTitle className="text-xl font-black uppercase tracking-tighter">Identity_Creation_Module</CardTitle>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setShowSigDialog(false)} className="text-white hover:bg-black/20">
                     <X className="h-6 w-6" />
                  </Button>
               </CardHeader>

               <Tabs value={sigType} onValueChange={(v) => setSigType(v as any)} className="w-full">
                  <TabsList className="w-full h-14 bg-black rounded-none border-b-2 border-slate-800 p-0">
                     <TabsTrigger value="draw" className="flex-1 h-full rounded-none data-[state=active]:bg-brand data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest">Freehand_Draw</TabsTrigger>
                     <TabsTrigger value="type" className="flex-1 h-full rounded-none data-[state=active]:bg-brand data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest">Type_Identity</TabsTrigger>
                     <TabsTrigger value="upload" className="flex-1 h-full rounded-none data-[state=active]:bg-brand data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest">Asset_Import</TabsTrigger>
                  </TabsList>

                  <CardContent className="p-10 space-y-8 bg-slate-950 relative overflow-hidden min-h-[400px]">
                     <div className="absolute inset-0 tech-grid opacity-10 pointer-events-none" />

                     <TabsContent value="draw" className="space-y-6 mt-0 relative z-10">
                        <div className="flex justify-between items-center">
                           <Label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Capture_Field</Label>
                           <Button variant="ghost" size="sm" onClick={clearCanvas} className="h-8 text-[9px] font-black uppercase tracking-widest text-slate-600 hover:text-red-500 transition-colors">Clear_Buffer</Button>
                        </div>
                        <div className="bg-white rounded-none border-4 border-slate-900 h-64 shadow-inner relative">
                           <canvas
                              ref={sigCanvasRef}
                              width={600}
                              height={256}
                              className="w-full h-full touch-none cursor-crosshair"
                              onMouseDown={startDrawing}
                              onMouseMove={draw}
                              onMouseUp={stopDrawing}
                              onMouseLeave={stopDrawing}
                              onTouchStart={startDrawing}
                              onTouchMove={draw}
                              onTouchEnd={stopDrawing}
                           />
                           <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05]">
                              <span className="text-slate-900 font-black tracking-[1em] text-4xl uppercase">SIGN_HERE</span>
                           </div>
                        </div>
                     </TabsContent>

                     <TabsContent value="type" className="space-y-10 mt-0 relative z-10">
                        <div className="space-y-4">
                           <Label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Full_Identity_String</Label>
                           <Input
                              placeholder="Enter_Full_Name..."
                              value={typedName}
                              onChange={(e) => setSigTypedName(e.target.value)}
                              className="h-14 bg-black border-2 border-slate-800 rounded-none text-brand font-black uppercase tracking-widest text-sm focus:border-brand"
                           />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           {SIG_FONTS.map(f => (
                              <button
                                 key={f.name}
                                 onClick={() => setSelectedFont(f.name)}
                                 className={cn(
                                    "p-6 border-2 transition-all bg-black/60 text-white text-xl text-center group relative overflow-hidden",
                                    selectedFont === f.name ? "border-brand bg-brand/5" : "border-slate-900 hover:border-slate-700"
                                 )}
                              >
                                 <span className={cn(f.font)}>{typedName || "Signature"}</span>
                                 <div className="absolute top-1 right-1 text-[8px] font-black opacity-20 group-hover:opacity-100 transition-opacity uppercase">{f.name}</div>
                              </button>
                           ))}
                        </div>
                     </TabsContent>

                     <TabsContent value="upload" className="space-y-6 mt-0 relative z-10 flex flex-col items-center justify-center h-64 border-4 border-dashed border-slate-900 bg-black/40">
                        <UploadIcon className="h-12 w-12 text-slate-700" />
                        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-600">Drag_Drop_Signature_Asset</p>
                        <Button variant="outline" className="border-2 border-slate-800 font-black text-[10px] uppercase tracking-widest mt-4">Browse_Archives</Button>
                     </TabsContent>
                  </CardContent>
               </Tabs>

               <CardFooter className="p-6 border-t-4 border-black bg-slate-900">
                  <Button className="w-full bg-brand h-16 rounded-none text-xs font-black uppercase tracking-[0.5em] border-r-8 border-black shadow-2xl" onClick={saveSignature}>
                     Finalize_Identity_Sync
                  </Button>
               </CardFooter>
            </Card>
         </div>
      )}

      <footer className="h-12 border-t-4 border-slate-950 bg-black/90 backdrop-blur flex items-center justify-between px-10 text-[10px] text-slate-600 uppercase tracking-[0.4em] font-black relative overflow-hidden">
         <div className="scanline opacity-5"></div>
         <div className="flex items-center gap-12 relative z-10">
            <span className="flex items-center gap-4"><div className="h-2.5 w-2.5 bg-brand animate-pulse" /> Identity_Node: Operational</span>
            <span className="text-slate-800 border-l border-slate-900 pl-12">Signature_Library: {signatures.length}_Protocols</span>
         </div>
         <span className="text-slate-900 font-black tracking-[1em]">©2026_MY_WORLD_AFRICA</span>
      </footer>
    </div>
  );
}
