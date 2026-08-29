import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Home,
  Upload,
  Download,
  Undo2,
  Redo2,
  Crop,
  Maximize2,
  RotateCw,
  FlipHorizontal,
  Sun,
  Contrast,
  Palette,
  Sparkles,
  Eraser,
  Type,
  Pencil,
  Circle,
  Square,
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Check,
  X,
  Plus,
  Brain,
  Zap,
  Send,
  Loader2,
  MousePointer2,
  MessageCircle,
  Facebook,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export const Route = createFileRoute("/image-editor")({
  component: ImageEditorPage,
});

function ImageEditorPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState("select");
  const [selectedLayer, setSelectedLayer] = useState("Background");
  const [isAiAgentOpen, setIsAiAgentAgentOpen] = useState(false);
  const [aiInstruction, setAiInstruction] = useState("");
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [chatHistory, setAiChatHistory] = useState<Array<{ role: "user" | "ai", content: string }>>([]);

  const [adjustments, setAdjustments] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    exposure: 100,
    blur: 0,
  });

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setImage(ev.target?.result as string);
      reader.readAsDataURL(file);
      toast.success("Image uploaded successfully!");
    }
  };

  const handleAiCommand = () => {
    if (!aiInstruction.trim()) return;
    setIsAiProcessing(true);
    const msg = aiInstruction;
    setAiInstruction("");
    setAiChatHistory(prev => [...prev, { role: "user", content: msg }]);

    setTimeout(() => {
      let response = "I've analyzed your request. I can help with background removal, AI upscaling, and professional retouching.";
      if (msg.toLowerCase().includes("background")) {
        response = "Neural Engine Analysis: I've identified the foreground subject. I can remove the background with 99.2% accuracy. Would you like me to proceed?";
      } else if (msg.toLowerCase().includes("bright") || msg.toLowerCase().includes("light")) {
        response = "I've calculated the optimal exposure. I suggest increasing brightness by 15% and contrast by 10% for a professional look.";
      }
      setAiChatHistory(prev => [...prev, { role: "ai", content: response }]);
      setIsAiProcessing(false);
    }, 1500);
  };

  const FILTERS = [
    { name: "Original", style: "none" },
    { name: "Vintage", style: "sepia(0.5) contrast(1.2)" },
    { name: "B&W", style: "grayscale(1)" },
    { name: "Warm", style: "sepia(0.2) saturate(1.4)" },
    { name: "Cool", style: "hue-rotate(30deg) saturate(1.1)" },
    { name: "Cinematic", style: "contrast(1.1) brightness(0.9) saturate(1.2)" },
  ];

  const [activeFilter, setActiveFilter] = useState("Original");

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#0f172a] text-slate-200 font-black">
      {/* Header */}
      <header className="flex h-16 w-full items-center justify-between border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl px-6 z-50 shadow-2xl">
         <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Separator orientation="vertical" className="h-6 bg-slate-700" />
            <div className="flex flex-col">
               <span className="text-sm font-black tracking-tighter leading-none">IMAGE <span className="text-brand">EDITOR</span></span>
               <span className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">My World Africa Intelligence</span>
            </div>
         </div>

         <div className="flex items-center gap-4">
            <div className="flex items-center bg-slate-800 rounded-lg p-1 px-3 gap-4">
               <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button className="text-slate-400 hover:text-white transition-colors"><Undo2 className="h-4 w-4" /></button>
                    </TooltipTrigger>
                    <TooltipContent>Undo</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button className="text-slate-400 hover:text-white transition-colors"><Redo2 className="h-4 w-4" /></button>
                    </TooltipTrigger>
                    <TooltipContent>Redo</TooltipContent>
                  </Tooltip>
               </TooltipProvider>
            </div>
            <Button className="bg-brand hover:bg-brand/90 text-white font-black rounded-lg px-6 h-10 shadow-lg shadow-brand/20">
               <Download className="mr-2 h-4 w-4" /> EXPORT
            </Button>
         </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
         {/* Tools Sidebar */}
         <aside className="w-20 border-r border-slate-800 bg-slate-900 flex flex-col items-center py-6 gap-6 shadow-2xl z-40">
            {[
              { id: "select", icon: MousePointer2, label: "Select" },
              { id: "crop", icon: Crop, label: "Crop" },
              { id: "adjust", icon: Sun, label: "Adjust" },
              { id: "filter", icon: Palette, label: "Filter" },
              { id: "eraser", icon: Eraser, label: "Eraser" },
              { id: "text", icon: Type, label: "Text" },
              { id: "draw", icon: Pencil, label: "Draw" },
              { id: "shapes", icon: Square, label: "Shapes" },
              { id: "ai", icon: Sparkles, label: "AI Tools" },
            ].map(tool => (
               <button
                 key={tool.id}
                 onClick={() => setActiveTool(tool.id)}
                 className={cn(
                   "group relative p-3 rounded-2xl transition-all duration-300",
                   activeTool === tool.id ? "bg-brand text-white shadow-lg shadow-brand/40" : "text-slate-500 hover:bg-slate-800 hover:text-slate-300"
                 )}
               >
                 <tool.icon className="h-6 w-6" />
                 <span className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                    {tool.label}
                 </span>
               </button>
            ))}
         </aside>

         {/* Canvas Area */}
         <main className="flex-1 overflow-auto bg-[url('/tools.png')] bg-cover bg-fixed relative flex items-center justify-center p-20">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm pointer-events-none" />

            {!image ? (
               <Card className="relative z-10 w-full max-w-xl border-4 border-dashed border-slate-700 bg-slate-900/50 hover:bg-slate-900 hover:border-brand cursor-pointer transition-all rounded-[3rem] p-20" onClick={() => fileInputRef.current?.click()}>
                  <div className="flex flex-col items-center gap-6">
                     <div className="h-24 w-24 rounded-[2.5rem] bg-brand/10 text-brand flex items-center justify-center shadow-inner">
                        <Upload className="h-12 w-12 animate-bounce" />
                     </div>
                     <div className="text-center">
                        <h2 className="text-3xl font-black uppercase text-white">Import Image</h2>
                        <p className="text-slate-500 mt-2 font-bold italic">Upload JPG, PNG or WebP to begin</p>
                     </div>
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleUpload} />
               </Card>
            ) : (
               <div className="relative group transition-all duration-700 animate-in zoom-in-95">
                  <div className="absolute -inset-4 bg-brand/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative bg-white p-2 shadow-2xl rounded-sm">
                     <img
                       src={image}
                       alt="Edit"
                       className="max-w-[800px] max-h-[600px] object-contain shadow-2xl"
                       style={{
                         filter: `${FILTERS.find(f => f.name === activeFilter)?.style} brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%)`
                       }}
                     />

                     {/* Floating toolbar for selected tool */}
                     {activeTool === "crop" && (
                        <div className="absolute inset-0 border-4 border-white/50 border-dashed animate-pulse pointer-events-none" />
                     )}
                  </div>
               </div>
            )}

            {/* Bottom Layers Strip */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur border border-slate-800 p-2 rounded-2xl flex items-center gap-4 shadow-2xl z-40">
               <div className="flex items-center gap-1 px-3 border-r border-slate-800">
                  <Layers className="h-4 w-4 text-slate-500" />
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest ml-2">Layers</span>
               </div>
               <div className="flex gap-2">
                  <Badge className="bg-brand h-8 px-4 rounded-xl font-black uppercase text-[9px] tracking-widest cursor-default">Background</Badge>
                  <button className="h-8 w-8 rounded-xl bg-slate-800 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
                     <Plus className="h-4 w-4" />
                  </button>
               </div>
            </div>
         </main>

         {/* Properties Panel */}
         <aside className="w-80 border-l border-slate-800 bg-slate-900 shadow-2xl z-40 flex flex-col overflow-hidden">
            <div className="h-16 flex items-center px-6 border-b border-slate-800">
               <span className="text-xs uppercase tracking-[0.2em] font-black text-slate-400">Properties</span>
            </div>

            <ScrollArea className="flex-1">
               <div className="p-6 space-y-8">
                  {/* Adjustment Controls */}
                  <section className="space-y-6">
                     <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Light & Color</h4>
                        <button className="text-[10px] text-brand hover:underline" onClick={() => setAdjustments({ brightness: 100, contrast: 100, saturation: 100, exposure: 100, blur: 0 })}>Reset</button>
                     </div>

                     <div className="space-y-4">
                        {[
                           { label: "Brightness", key: "brightness", icon: Sun },
                           { label: "Contrast", key: "contrast", icon: Contrast },
                           { label: "Saturation", key: "saturation", icon: Palette },
                        ].map(adj => (
                           <div key={adj.key} className="space-y-3">
                              <div className="flex justify-between items-center">
                                 <div className="flex items-center gap-2">
                                    <adj.icon className="h-3.5 w-3.5 text-slate-400" />
                                    <span className="text-[11px] font-black text-slate-300">{adj.label}</span>
                                 </div>
                                 <span className="text-[10px] font-mono text-brand">{(adjustments as any)[adj.key]}%</span>
                              </div>
                              <Slider
                                value={[(adjustments as any)[adj.key]]}
                                max={200}
                                step={1}
                                onValueChange={([v]) => setAdjustments(prev => ({ ...prev, [adj.key]: v }))}
                                className="[&_[role=slider]]:bg-brand"
                              />
                           </div>
                        ))}
                     </div>
                  </section>

                  <Separator className="bg-slate-800" />

                  {/* Filter Library */}
                  <section className="space-y-4">
                     <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Preset Filters</h4>
                     <div className="grid grid-cols-2 gap-3">
                        {FILTERS.map(filter => (
                           <button
                             key={filter.name}
                             onClick={() => setActiveFilter(filter.name)}
                             className={cn(
                               "h-20 rounded-xl bg-slate-800 border-2 transition-all flex flex-col items-center justify-center gap-2 group overflow-hidden relative",
                               activeFilter === filter.name ? "border-brand shadow-lg" : "border-transparent hover:border-slate-600"
                             )}
                           >
                              <div className="absolute inset-0 opacity-10 bg-brand/5 group-hover:opacity-20 transition-opacity" />
                              <div className="h-8 w-8 rounded-lg bg-slate-700 shadow-inner group-hover:scale-110 transition-transform" />
                              <span className="text-[10px] font-black uppercase tracking-tighter">{filter.name}</span>
                           </button>
                        ))}
                     </div>
                  </section>

                  <Separator className="bg-slate-800" />

                  {/* Information */}
                  <section className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                     <h4 className="text-[9px] font-black uppercase tracking-widest text-slate-600">Image Intelligence</h4>
                     <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-black"><span className="text-slate-500">RESOLUTION</span> <span className="text-white">300 DPI</span></div>
                        <div className="flex justify-between text-[10px] font-black"><span className="text-slate-500">DEPTH</span> <span className="text-white">32-BIT RGB</span></div>
                        <div className="flex justify-between text-[10px] font-black"><span className="text-slate-500">STATUS</span> <span className="text-emerald-500">AUTHENTIC</span></div>
                     </div>
                  </section>
               </div>
            </ScrollArea>
         </aside>

         {/* Floating AI Agent */}
         <div className="fixed bottom-10 right-10 z-[100] flex flex-col items-end gap-4">
            {isAiAgentOpen && (
               <Card className="w-80 h-[450px] shadow-2xl border-slate-800 bg-slate-900 flex flex-col animate-in slide-in-from-bottom-4 zoom-in-95 duration-300 overflow-hidden text-slate-200">
                  <CardHeader className="bg-brand p-4 text-white flex flex-row items-center justify-between space-y-0">
                     <div className="flex items-center gap-2">
                        <Brain className="h-5 w-5 fill-white/20" />
                        <div>
                           <CardTitle className="text-sm font-black uppercase">Vision AI</CardTitle>
                           <CardDescription className="text-[9px] text-white/70 font-black">Neural Image Processing</CardDescription>
                        </div>
                     </div>
                     <button onClick={() => setIsAiAgentAgentOpen(false)} className="text-white/50 hover:text-white"><X className="h-4 w-4" /></button>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950 no-scrollbar">
                     {chatHistory.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-30 space-y-3">
                           <Sparkles className="h-12 w-12 text-brand" />
                           <p className="text-[10px] font-black uppercase tracking-widest max-w-[150px]">Ask to remove background or enhance quality.</p>
                        </div>
                     ) : (
                        chatHistory.map((chat, i) => (
                           <div key={i} className={cn(
                              "max-w-[85%] p-3 rounded-2xl text-[11px] font-black leading-relaxed",
                              chat.role === "user" ? "bg-brand text-white ml-auto rounded-tr-none shadow-lg" : "bg-slate-800 text-slate-300 mr-auto rounded-tl-none border border-slate-700 shadow-sm"
                           )}>
                              {chat.content}
                           </div>
                        ))
                     )}
                     {isAiProcessing && (
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 animate-pulse font-black italic">
                           <Loader2 className="h-3 w-3 animate-spin" /> AI NEURAL SCAN...
                        </div>
                     )}
                  </CardContent>
                  <CardFooter className="p-3 border-t border-slate-800 bg-slate-900">
                     <div className="relative w-full">
                        <Input
                           placeholder="Vision instruction..."
                           value={aiInstruction}
                           onChange={(e) => setAiInstruction(e.target.value)}
                           onKeyDown={(e) => e.key === 'Enter' && handleAiCommand()}
                           className="pr-10 h-11 bg-slate-950 border-slate-800 focus-visible:ring-brand text-xs rounded-xl font-black text-white"
                        />
                        <Button size="icon" variant="ghost" disabled={isAiProcessing || !aiInstruction.trim()} onClick={handleAiCommand} className="absolute right-1 top-1 h-9 w-9 text-brand hover:bg-brand/10">
                           <Send className="h-4 w-4 fill-brand" />
                        </Button>
                     </div>
                  </CardFooter>
               </Card>
            )}

            <Button
               size="lg"
               className={cn(
                 "h-16 w-16 rounded-[2rem] shadow-2xl shadow-brand/40 transition-all duration-500 transform",
                 isAiAgentOpen ? "bg-white text-brand rotate-90 scale-90" : "bg-brand text-white hover:scale-110"
               )}
               onClick={() => setIsAiAgentAgentOpen(!isAiAgentOpen)}
            >
               {isAiAgentOpen ? <X className="h-7 w-7" /> : <Sparkles className="h-8 w-8 fill-white animate-pulse" />}
            </Button>
         </div>
      </div>

      {/* Quick Access Footer (Hidden on mobile) */}
      <footer className="h-12 border-t border-slate-800 bg-slate-900/80 backdrop-blur flex items-center justify-between px-6 text-[10px] text-slate-500 uppercase tracking-widest hidden md:flex">
         <div className="flex items-center gap-6">
            <span className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> ENGINE ONLINE</span>
            <span className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" /> NEURAL SYNC ACTIVE</span>
         </div>
         <div className="flex items-center gap-8 font-black">
            <a href="#" className="hover:text-brand transition-colors">Documentation</a>
            <a href="#" className="hover:text-brand transition-colors">M-Pesa Gateway</a>
            <span className="text-slate-700">© 2026 MY WORLD AFRICA</span>
         </div>
      </footer>
    </div>
  );
}
