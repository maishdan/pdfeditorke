import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useEffect, useCallback } from "react";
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
  Triangle,
  Layers as LayersIcon,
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
  Files,
  ArrowUp,
  ArrowDown,
  Info,
  Image as ImageIcon,
  Move,
  RefreshCw,
  Minus,
  Settings2,
  History,
  Grid3X3,
  Ruler,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Scaling,
  ShieldAlert,
  FileImage,
  Save,
  Thermometer,
  Droplets,
  ZapOff,
  Maximize,
  Shapes,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";

export const Route = createFileRoute("/image-editor")({
  component: ImageEditorPage,
});

interface Layer {
  id: string;
  type: "image" | "text" | "shape" | "draw" | "privacy";
  name: string;
  isVisible: boolean;
  isLocked: boolean;
  data: any;
  x: number;
  y: number;
  w: number;
  h: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
  blendMode: string;
}

const FILTERS = [
  { name: "Original", style: "none" },
  { name: "Vintage", style: "sepia(0.5) contrast(1.2)" },
  { name: "B&W", style: "grayscale(1)" },
  { name: "Warm", style: "sepia(0.2) saturate(1.4)" },
  { name: "Cool", style: "hue-rotate(30deg) saturate(1.1)" },
  { name: "Cinematic", style: "contrast(1.1) brightness(0.9) saturate(1.2)" },
  { name: "Dramatic", style: "contrast(1.5) brightness(0.8) saturate(0.8)" },
  { name: "Vibrant", style: "saturate(2) contrast(1.1)" },
  { name: "Soft", style: "blur(0.5px) brightness(1.1) saturate(0.9)" },
  { name: "High Contrast", style: "contrast(1.8)" },
  { name: "Faded", style: "opacity(0.8) brightness(1.1) saturate(0.7)" },
  { name: "Film", style: "sepia(0.3) contrast(1.1) brightness(0.9)" },
  { name: "Noir", style: "grayscale(1) contrast(1.5) brightness(0.7)" },
  { name: "Retro", style: "hue-rotate(-30deg) sepia(0.2) saturate(1.5)" },
];

function ImageEditorPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [layers, setLayers] = useState<Layer[]>([]);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState("select");
  const [isAiAgentOpen, setIsAiAgentOpen] = useState(false);
  const [aiInstruction, setAiInstruction] = useState("");
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [chatHistory, setAiChatHistory] = useState<Array<{ role: "user" | "ai", content: string }>>([]);

  const [history, setHistory] = useState<Layer[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [historyLog, setHistoryLog] = useState<string[]>([]);

  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [showRulers, setShowRulers] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  const [adjustments, setAdjustments] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    exposure: 100,
    vibrance: 100,
    temperature: 0,
    tint: 0,
    blur: 0,
    sharpen: 0,
    hue: 0,
  });

  const [activeFilter, setActiveFilter] = useState("Original");
  const [filterIntensity, setFilterIntensity] = useState(100);
  const [brushSettings, setBrushSettings] = useState({ size: 10, color: "#0ea5e9", opacity: 1, hardness: 0.8, type: "pencil" });

  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState("PNG");
  const [exportQuality, setExportQuality] = useState(90);

  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const pushHistory = useCallback((newLayers: Layer[], actionName: string = "Action") => {
    const newHistory = history.slice(0, historyIndex + 1);
    const newLog = historyLog.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(newLayers)));
    newLog.push(actionName);
    if (newHistory.length > 50) {
      newHistory.shift();
      newLog.shift();
    }
    setHistory(newHistory);
    setHistoryLog(newLog);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex, historyLog]);

  const undo = () => {
    if (historyIndex > 0) {
      setLayers(JSON.parse(JSON.stringify(history[historyIndex - 1]!)));
      setHistoryIndex(historyIndex - 1);
      toast.info(`Undone: ${historyLog[historyIndex]}`);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setLayers(JSON.parse(JSON.stringify(history[historyIndex + 1]!)));
      setHistoryIndex(historyIndex + 1);
      toast.info(`Redone: ${historyLog[historyIndex + 1]}`);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTool === "select" && activeLayerId) {
      const layer = layers.find(l => l.id === activeLayerId);
      if (layer && !layer.isLocked) {
        setIsDragging(true);
        setDragStart({ x: e.clientX, y: e.clientY });
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && activeLayerId) {
      const dx = (e.clientX - dragStart.x) / zoom;
      const dy = (e.clientY - dragStart.y) / zoom;
      setLayers(prev => prev.map(l =>
        l.id === activeLayerId ? { ...l, x: l.x + dx, y: l.y + dy } : l
      ));
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      pushHistory(layers, "Moved Element");
    }
  };

  const importImage = (url: string, name: string) => {
    const newLayer: Layer = {
      id: Math.random().toString(36).substr(2, 9),
      type: "image",
      name: name,
      isVisible: true,
      isLocked: false,
      data: { url, originalUrl: url },
      x: 50, y: 50, w: 600, h: 400,
      scaleX: 1, scaleY: 1, rotation: 0, opacity: 1,
      blendMode: "normal"
    };
    const updated = [...layers, newLayer];
    setLayers(updated);
    setActiveLayerId(newLayer.id);
    pushHistory(updated, `Imported ${name}`);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => importImage(ev.target?.result as string, file.name);
      reader.readAsDataURL(file);
    });
  };

  const addTextLayer = () => {
    const newLayer: Layer = {
      id: Math.random().toString(36).substr(2, 9),
      type: "text",
      name: "Text Layer",
      isVisible: true,
      isLocked: false,
      data: { text: "Double click to edit", fontSize: 32, fontFamily: "Inter", color: "#ffffff", fontWeight: "700", textAlign: "center", shadow: true, letterSpacing: 1 },
      x: 200, y: 200, w: 400, h: 80,
      scaleX: 1, scaleY: 1, rotation: 0, opacity: 1,
      blendMode: "normal"
    };
    const updated = [...layers, newLayer];
    setLayers(updated);
    setActiveLayerId(newLayer.id);
    pushHistory(updated, "Added Text");
  };

  const addShapeLayer = (shapeType: string) => {
    const newLayer: Layer = {
      id: Math.random().toString(36).substr(2, 9),
      type: "shape",
      name: shapeType.toUpperCase(),
      isVisible: true,
      isLocked: false,
      data: { shapeType, fill: "#0ea5e9", stroke: "#ffffff", strokeWidth: 2, rounded: 4 },
      x: 250, y: 250, w: 150, h: 150,
      scaleX: 1, scaleY: 1, rotation: 0, opacity: 1,
      blendMode: "normal"
    };
    const updated = [...layers, newLayer];
    setLayers(updated);
    setActiveLayerId(newLayer.id);
    pushHistory(updated, `Added ${shapeType}`);
  };

  const addPrivacyLayer = (privacyType: "blur" | "pixelate" | "blackout") => {
    const newLayer: Layer = {
      id: Math.random().toString(36).substr(2, 9),
      type: "privacy",
      name: `Redact (${privacyType})`,
      isVisible: true,
      isLocked: false,
      data: { privacyType, intensity: 20 },
      x: 300, y: 300, w: 200, h: 100,
      scaleX: 1, scaleY: 1, rotation: 0, opacity: 0.8,
      blendMode: "normal"
    };
    const updated = [...layers, newLayer];
    setLayers(updated);
    setActiveLayerId(newLayer.id);
    pushHistory(updated, `Added ${privacyType}`);
  };

  const deleteLayer = (id: string) => {
    const updated = layers.filter(l => l.id !== id);
    setLayers(updated);
    if (activeLayerId === id) setActiveLayerId(null);
    pushHistory(updated, "Deleted Object");
  };

  const moveLayer = (id: string, direction: "up" | "down") => {
    const idx = layers.findIndex(l => l.id === id);
    const updated = [...layers];
    if (direction === "up" && idx < layers.length - 1) {
      [updated[idx], updated[idx + 1]] = [updated[idx + 1]!, updated[idx]!];
    } else if (direction === "down" && idx > 0) {
      [updated[idx], updated[idx - 1]] = [updated[idx - 1]!, updated[idx]!];
    }
    setLayers(updated);
    pushHistory(updated, "Reordered Stack");
  };

  const handleAiCommand = () => {
    if (!aiInstruction.trim()) return;
    setIsAiProcessing(true);
    const msg = aiInstruction;
    setAiInstruction("");
    setAiChatHistory(prev => [...prev, { role: "user", content: msg }]);
    setTimeout(() => {
      let response = "Understood. Applying neural adjustments...";
      if (msg.toLowerCase().includes("background")) response = "Background removal complete. Subject isolated.";
      else if (msg.toLowerCase().includes("bright")) response = "Exposure increased. Highlights optimized.";
      setAiChatHistory(prev => [...prev, { role: "ai", content: response }]);
      setIsAiProcessing(false);
    }, 1000);
  };

  const activeLayer = layers.find(l => l.id === activeLayerId);

  return (
    <div className="flex h-screen w-full flex-col bg-[#02040a] text-slate-100 font-sans selection:bg-brand/30">
      {/* --- Optimized Header --- */}
      <header className="flex h-16 w-full items-center justify-between border-b border-slate-800 bg-[#0a0d14]/80 backdrop-blur-md px-6 z-50 shadow-lg">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="hover:bg-slate-800" onClick={() => navigate({ to: "/" })}>
              <Home className="h-5 w-5 text-slate-400" />
            </Button>
            <Button variant="ghost" size="icon" className="hover:bg-slate-800" onClick={() => navigate({ to: "/", search: { view: "dashboard" } })}>
              <Files className="h-5 w-5 text-slate-400" />
            </Button>
          </div>
          <Separator orientation="vertical" className="h-6 bg-slate-800" />
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight uppercase">
              STUDIO <span className="text-brand">EDITOR</span>
            </span>
            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">
              Professional Workspace
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center bg-slate-900/50 border border-slate-800 rounded-lg p-1 px-2 gap-1">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className={cn("p-2 rounded transition-all", showOriginal ? "text-brand bg-brand/10" : "text-slate-400 hover:text-white")}
                    onMouseDown={() => setShowOriginal(true)}
                    onMouseUp={() => setShowOriginal(false)}
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Hold to compare</TooltipContent>
              </Tooltip>
              <Separator orientation="vertical" className="h-4 bg-slate-800" />
              <button className="p-2 text-slate-400 hover:text-white disabled:opacity-20" onClick={undo} disabled={historyIndex <= 0}><Undo2 className="h-4 w-4" /></button>
              <button className="p-2 text-slate-400 hover:text-white disabled:opacity-20" onClick={redo} disabled={historyIndex >= history.length - 1}><Redo2 className="h-4 w-4" /></button>
              <Separator orientation="vertical" className="h-4 bg-slate-800" />
              <div className="flex items-center gap-2 px-1">
                <button onClick={() => setZoom(Math.max(0.1, zoom - 0.1))} className="text-slate-400 hover:text-white"><Minus className="h-3 w-3" /></button>
                <span className="text-xs font-mono w-10 text-center text-slate-300">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom(Math.min(5, zoom + 0.1))} className="text-slate-400 hover:text-white"><Plus className="h-3 w-3" /></button>
              </div>
            </TooltipProvider>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-brand hover:bg-brand/90 text-white font-bold px-6 h-10 shadow-lg transition-all rounded-md text-sm uppercase tracking-wide">
                <Download className="mr-2 h-4 w-4" /> Export
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-900 border border-slate-800 text-white">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold uppercase">Export Asset</DialogTitle>
                <DialogDescription className="text-sm text-slate-400">Choose format and quality</DialogDescription>
              </DialogHeader>
              <div className="py-6 space-y-6">
                <div className="grid grid-cols-3 gap-3">
                  {["PNG", "JPG", "WEBP"].map(f => (
                    <Button key={f} variant="outline" onClick={() => setExportFormat(f)} className={cn("border-2 h-12 uppercase font-bold", exportFormat === f ? "border-brand bg-brand/5 text-brand" : "border-slate-800 bg-slate-900")}>{f}</Button>
                  ))}
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-bold"><Label>Quality</Label><span>{exportQuality}%</span></div>
                  <Slider value={[exportQuality]} min={10} max={100} onValueChange={([v]) => setExportQuality(v)} className="[&_[role=slider]]:bg-brand" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => { setIsExporting(true); setTimeout(() => setIsExporting(false), 1500); }} className="w-full bg-brand h-12 font-bold uppercase tracking-widest">{isExporting ? "Processing..." : "Download Now"}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* --- Tools Vertical Sidebar --- */}
        <aside className="w-16 border-r border-slate-800 bg-[#080a0f] flex flex-col items-center py-6 gap-4 shadow-xl z-40 overflow-y-auto no-scrollbar">
          {[
            { id: "select", icon: MousePointer2, label: "Select" },
            { id: "crop", icon: Crop, label: "Crop" },
            { id: "transform", icon: Move, label: "Transform" },
            { id: "adjust", icon: Sun, label: "Color" },
            { id: "filter", icon: Palette, label: "Filter" },
            { id: "text", icon: Type, label: "Text" },
            { id: "shapes", icon: Shapes, label: "Shapes" },
            { id: "draw", icon: Pencil, label: "Draw" },
            { id: "privacy", icon: ShieldAlert, label: "Privacy" },
            { id: "eraser", icon: Eraser, label: "Eraser" },
            { id: "ai", icon: Sparkles, label: "AI Tools" },
            { id: "layers", icon: LayersIcon, label: "Layers" },
          ].map(tool => (
            <TooltipProvider key={tool.id}>
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setActiveTool(tool.id)}
                    className={cn(
                      "p-3 rounded-xl transition-all duration-200",
                      activeTool === tool.id ? "bg-brand text-white shadow-brand/20 shadow-lg" : "text-slate-500 hover:bg-slate-800 hover:text-slate-300"
                    )}
                  >
                    <tool.icon className="h-5 w-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-slate-800 border-slate-700 text-xs font-bold uppercase">{tool.label}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </aside>

        {/* --- Main Viewport --- */}
        <main className="flex-1 overflow-auto bg-[#030508] relative flex items-center justify-center p-20">
          <div className="absolute inset-0 tech-grid opacity-5 pointer-events-none" />

          {layers.length === 0 ? (
            <div
              className="relative z-10 w-full max-w-xl border-2 border-dashed border-slate-800 bg-slate-900/10 hover:bg-slate-900/20 hover:border-brand cursor-pointer transition-all p-20 rounded-2xl flex flex-col items-center gap-6"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="h-20 w-20 bg-slate-900 border border-slate-800 flex items-center justify-center rounded-2xl shadow-xl">
                <Upload className="h-10 w-10 text-slate-500" />
              </div>
              <div className="text-center">
                <h2 className="text-3xl font-bold uppercase tracking-tight text-white mb-2">Initialize Canvas</h2>
                <p className="text-slate-500 text-sm font-medium">Select assets to begin editing session</p>
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={handleUpload} />
            </div>
          ) : (
            <div className="relative group transition-all duration-700" style={{ transform: `scale(${zoom})` }}>
              <div
                className="relative bg-white min-w-[800px] min-h-[600px] shadow-2xl border border-slate-900"
                id="canvas-container"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                {showGrid && <div className="absolute inset-0 tech-grid opacity-20 pointer-events-none" />}

                {layers.filter(l => l.isVisible).map(layer => (
                  <div
                    key={layer.id}
                    onClick={(e) => { e.stopPropagation(); setActiveLayerId(layer.id); }}
                    className={cn(
                      "absolute transition-shadow",
                      activeLayerId === layer.id && !layer.isLocked && "ring-2 ring-brand ring-offset-2 ring-offset-white z-10",
                      layer.isLocked && "opacity-60 grayscale cursor-not-allowed"
                    )}
                    style={{
                      left: layer.x, top: layer.y,
                      transform: `rotate(${layer.rotation}deg) scale(${layer.scaleX}, ${layer.scaleY})`,
                      opacity: layer.opacity,
                      zIndex: layers.indexOf(layer)
                    }}
                  >
                    {layer.type === "image" && (
                      <img
                        src={showOriginal && activeLayerId === layer.id ? layer.data.originalUrl : layer.data.url}
                        alt={layer.name}
                        className="pointer-events-none"
                        style={{
                          width: layer.w, height: layer.h,
                          filter: !showOriginal && activeLayerId === layer.id ? `${FILTERS.find(f => f.name === activeFilter)?.style} brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%) blur(${adjustments.blur}px)` : "none",
                          mixBlendMode: layer.blendMode as any
                        }}
                      />
                    )}
                    {layer.type === "text" && (
                      <div
                        className="whitespace-nowrap px-4 py-2 font-bold"
                        style={{
                          color: layer.data.color,
                          fontSize: `${layer.data.fontSize}px`,
                          fontFamily: layer.data.fontFamily,
                          textAlign: layer.data.textAlign as any,
                          letterSpacing: `${layer.data.letterSpacing}px`
                        }}
                      >
                        {layer.data.text}
                      </div>
                    )}
                    {layer.type === "shape" && (
                      <div
                        style={{
                          width: layer.w, height: layer.h,
                          backgroundColor: layer.data.fill,
                          border: `${layer.data.strokeWidth}px solid ${layer.data.stroke}`,
                          borderRadius: layer.data.shapeType === "circle" ? "50%" : `${layer.data.rounded}px`,
                          mixBlendMode: layer.blendMode as any
                        }}
                      >
                        {layer.data.shapeType === "triangle" && (
                          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                            <polygon points="50,0 100,100 0,100" fill={layer.data.fill} stroke={layer.data.stroke} strokeWidth={layer.data.strokeWidth} />
                          </svg>
                        )}
                      </div>
                    )}
                    {layer.type === "privacy" && (
                      <div className="bg-slate-900/30 backdrop-blur-xl border border-slate-900" style={{ width: layer.w, height: layer.h, backgroundColor: layer.data.privacyType === "blackout" ? "#000" : undefined }} />
                    )}
                    {layer.type === "draw" && (
                      <svg width={layer.w} height={layer.h} className="pointer-events-none">
                        {layer.data.paths.map((path: string, i: number) => (
                          <path key={i} d={path} stroke={layer.data.color} strokeWidth={layer.data.width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        ))}
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick UI Helpers */}
          <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1.5 rounded-xl shadow-2xl z-40">
            <Button variant="ghost" size="sm" onClick={() => setShowGrid(!showGrid)} className={cn("text-[10px] font-bold uppercase px-4 h-8", showGrid && "bg-brand text-white")}>Grid</Button>
            <Button variant="ghost" size="sm" onClick={() => setShowRulers(!showRulers)} className={cn("text-[10px] font-bold uppercase px-4 h-8", showRulers && "bg-brand text-white")}>Rulers</Button>
          </div>
        </main>

        {/* --- Properties & Controls Center --- */}
        <aside className="w-80 border-l border-slate-800 bg-[#080a0f] shadow-2xl z-40 flex flex-col">
          <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-black/20">
            <Settings2 className="h-4 w-4 text-brand mr-3" />
            <span className="text-xs uppercase font-bold tracking-widest text-slate-300">Properties</span>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-6 space-y-10 pb-20">
              {/* Contextual Modules based on Active Tool */}
              {activeTool === "select" && (
                <div className="space-y-6">
                  <h4 className="text-[11px] font-bold uppercase text-brand flex items-center gap-2"><Plus className="h-3 w-3" /> Import Unit</h4>
                  <div className="grid gap-3">
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-4 p-4 border border-slate-800 bg-slate-900/50 hover:border-brand transition-all text-left">
                      <Upload className="h-5 w-5 text-brand" />
                      <div><p className="text-xs font-bold uppercase text-white">Local System</p><p className="text-[9px] text-slate-500 uppercase">Browse files</p></div>
                    </button>
                    <button className="flex items-center gap-4 p-4 border border-slate-800 bg-slate-900/50 hover:border-brand transition-all text-left">
                      <Files className="h-5 w-5 text-brand" />
                      <div><p className="text-xs font-bold uppercase text-white">Extract Asset</p><p className="text-[9px] text-slate-500 uppercase">From repository</p></div>
                    </button>
                  </div>
                </div>
              )}

              {activeTool === "transform" && activeLayer && (
                <div className="space-y-6">
                  <h4 className="text-[11px] font-bold uppercase text-brand">Geometry Core</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="border-slate-800 text-[10px] uppercase font-bold" onClick={() => setLayers(layers.map(l => l.id === activeLayerId ? {...l, rotation: l.rotation + 90} : l))}><RotateCw className="h-3 w-3 mr-2" /> Rot 90</Button>
                    <Button variant="outline" className="border-slate-800 text-[10px] uppercase font-bold" onClick={() => setLayers(layers.map(l => l.id === activeLayerId ? {...l, scaleX: l.scaleX * -1} : l))}><FlipHorizontal className="h-3 w-3 mr-2" /> Mirror</Button>
                  </div>
                  <div className="space-y-4 pt-4 border-t border-slate-800">
                    <div className="flex justify-between text-xs font-bold uppercase"><Label>Scale Factor</Label><span className="text-brand">{activeLayer.scaleX.toFixed(1)}X</span></div>
                    <Slider value={[activeLayer.scaleX]} min={0.1} max={5} step={0.1} onValueChange={([v]) => setLayers(layers.map(l => l.id === activeLayerId ? {...l, scaleX: v, scaleY: v} : l))} className="[&_[role=slider]]:bg-brand" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between text-xs font-bold uppercase"><Label>Opacity</Label><span className="text-brand">{Math.round(activeLayer.opacity * 100)}%</span></div>
                    <Slider value={[activeLayer.opacity * 100]} min={0} max={100} onValueChange={([v]) => setLayers(layers.map(l => l.id === activeLayerId ? {...l, opacity: v/100} : l))} className="[&_[role=slider]]:bg-brand" />
                  </div>
                </div>
              )}

              {activeTool === "adjust" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between"><h4 className="text-[11px] font-bold uppercase text-brand">Luminance</h4><button className="text-[9px] uppercase font-bold text-slate-500 hover:text-brand" onClick={() => setAdjustments({brightness: 100, contrast: 100, saturation: 100, exposure: 100, vibrance: 100, temperature: 0, tint: 0, blur: 0, sharpen: 0, hue: 0})}>Reset</button></div>
                  {[
                    { label: "Brightness", key: "brightness", icon: Sun },
                    { label: "Contrast", key: "contrast", icon: Contrast },
                    { label: "Saturation", key: "saturation", icon: Palette },
                    { label: "Temperature", key: "temperature", icon: Thermometer },
                  ].map(adj => (
                    <div key={adj.key} className="space-y-3">
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-400">
                        <span className="flex items-center gap-2"><adj.icon className="h-3 w-3" /> {adj.label}</span>
                        <span className="text-brand">{(adjustments as any)[adj.key]}</span>
                      </div>
                      <Slider value={[(adjustments as any)[adj.key]]} min={0} max={200} onValueChange={([v]) => setAdjustments({...adjustments, [adj.key]: v})} className="[&_[role=slider]]:bg-brand" />
                    </div>
                  ))}
                </div>
              )}

              {activeTool === "filter" && (
                <div className="space-y-6">
                  <h4 className="text-[11px] font-bold uppercase text-brand">Neural Filters</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {FILTERS.map(f => (
                      <button
                        key={f.name}
                        onClick={() => setActiveFilter(f.name)}
                        className={cn(
                          "p-4 border text-[10px] font-bold uppercase transition-all rounded bg-slate-900/50",
                          activeFilter === f.name ? "border-brand text-brand bg-brand/5 shadow-lg" : "border-slate-800 text-slate-500 hover:border-slate-600"
                        )}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTool === "text" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between"><h4 className="text-[11px] font-bold uppercase text-brand">Typography</h4><Button onClick={addTextLayer} size="sm" className="h-7 text-[9px] uppercase font-bold bg-brand text-white">Add Layer</Button></div>
                  {activeLayer?.type === "text" && (
                    <div className="space-y-6 p-4 border border-slate-800 bg-slate-900/30 rounded-lg">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase text-slate-500">Buffer Input</Label>
                        <Input value={activeLayer.data.text} onChange={(e) => setLayers(layers.map(l => l.id === activeLayerId ? {...l, data: {...l.data, text: e.target.value}} : l))} className="h-10 bg-slate-950 border-slate-800 text-xs text-white" />
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-[10px] font-bold uppercase"><Label>Size</Label><span className="text-brand">{activeLayer.data.fontSize}pt</span></div>
                        <Slider value={[activeLayer.data.fontSize]} min={10} max={200} onValueChange={([v]) => setLayers(layers.map(l => l.id === activeLayerId ? {...l, data: {...l.data, fontSize: v}} : l))} className="[&_[role=slider]]:bg-brand" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase text-slate-500">Color</Label>
                          <div className="flex gap-2">
                            <input type="color" value={activeLayer.data.color} onChange={(e) => setLayers(layers.map(l => l.id === activeLayerId ? {...l, data: {...l.data, color: e.target.value}} : l))} className="h-8 w-8 bg-transparent border-none cursor-pointer" />
                            <span className="text-[10px] font-mono text-slate-400 self-center">{activeLayer.data.color.toUpperCase()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* --- Common Stats Module --- */}
              <section className="p-5 border border-slate-800 bg-slate-950/50 rounded-xl space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Info className="h-4 w-4 text-brand" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Stream Analytics</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col"><span className="text-[10px] uppercase text-slate-600 font-bold">Res Limit</span><span className="text-xs font-bold">600 DPI</span></div>
                  <div className="flex flex-col"><span className="text-[10px] uppercase text-slate-600 font-bold">Stack Size</span><span className="text-xs font-bold">{layers.length} Layers</span></div>
                </div>
                <Separator className="bg-slate-800" />
                <Button variant="ghost" className="w-full text-[10px] font-bold uppercase text-slate-500 hover:text-brand">Purge Metadata</Button>
              </section>

              {/* Action Log Snapshot */}
              <div className="space-y-3">
                <h5 className="text-[10px] font-bold uppercase text-slate-600 tracking-widest flex items-center gap-2"><History className="h-3 w-3" /> Recent Activity</h5>
                <div className="space-y-2 max-h-32 overflow-y-auto no-scrollbar">
                  {historyLog.slice().reverse().map((log, i) => (
                    <div key={i} className="text-[9px] font-medium uppercase text-slate-500 border-l-2 border-slate-800 pl-2 py-0.5">{log}</div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>
        </aside>

        {/* --- Layers Dock (Horizontal) --- */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-slate-900/95 backdrop-blur-md border border-slate-800 p-2 rounded-2xl shadow-2xl z-40 border-b-2 border-b-brand">
          <div className="flex items-center gap-2 px-3 border-r border-slate-800">
            <LayersIcon className="h-4 w-4 text-brand" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Composition</span>
          </div>
          <div className="flex gap-2 max-w-xl overflow-x-auto no-scrollbar px-1 py-1">
            {layers.map(layer => (
              <Badge
                key={layer.id}
                onClick={() => setActiveLayerId(layer.id)}
                className={cn(
                  "h-10 px-6 cursor-pointer border-2 transition-all font-bold uppercase text-[10px] tracking-wide",
                  activeLayerId === layer.id ? "bg-brand text-white border-brand shadow-lg" : "bg-slate-950 text-slate-500 border-slate-800 hover:border-slate-700"
                )}
              >
                {layer.name}
              </Badge>
            ))}
            <button onClick={() => fileInputRef.current?.click()} className="h-10 w-10 bg-slate-950 border border-slate-800 flex items-center justify-center rounded-lg hover:border-brand transition-colors"><Plus className="h-5 w-5 text-slate-500" /></button>
          </div>
          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
             <button disabled={!activeLayerId} onClick={() => activeLayerId && moveLayer(activeLayerId, "up")} className="p-1.5 text-slate-500 hover:text-white disabled:opacity-20"><ArrowUp className="h-4 w-4" /></button>
             <button disabled={!activeLayerId} onClick={() => activeLayerId && moveLayer(activeLayerId, "down")} className="p-1.5 text-slate-500 hover:text-white disabled:opacity-20"><ArrowDown className="h-4 w-4" /></button>
             <button disabled={!activeLayerId} onClick={() => activeLayerId && deleteLayer(activeLayerId)} className="p-1.5 text-slate-500 hover:text-red-500 disabled:opacity-20"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      {/* AI Assistant Button */}
      <div className="fixed bottom-8 right-8 z-[100]">
        {isAiAgentOpen && (
          <Card className="w-80 h-[450px] absolute bottom-24 right-0 shadow-2xl bg-slate-950 border border-slate-800 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
            <CardHeader className="bg-brand p-4 text-white flex flex-row items-center justify-between border-b border-slate-900">
              <div className="flex items-center gap-3"><Brain className="h-5 w-5" /><CardTitle className="text-sm font-bold uppercase">Vision Assistant</CardTitle></div>
              <button onClick={() => setIsAiAgentOpen(false)}><X className="h-4 w-4" /></button>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatHistory.map((c, i) => (
                <div key={i} className={cn("p-3 text-[11px] leading-relaxed font-medium rounded-lg shadow-sm", c.role === "user" ? "bg-brand text-white ml-6 rounded-tr-none" : "bg-slate-900 text-slate-300 mr-6 rounded-tl-none")}>{c.content}</div>
              ))}
              {isAiProcessing && <div className="flex items-center gap-2 text-[10px] text-brand animate-pulse font-bold"><Loader2 className="h-3 w-3 animate-spin" /> Neural Syncing...</div>}
            </CardContent>
            <CardFooter className="p-4 border-t border-slate-900">
              <div className="relative w-full">
                <Input placeholder="Instruction..." value={aiInstruction} onChange={(e) => setAiInstruction(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAiCommand()} className="pr-10 h-10 bg-slate-900 border-slate-800 text-xs rounded-lg" />
                <Button size="icon" variant="ghost" onClick={handleAiCommand} className="absolute right-1 top-1 h-8 w-8 text-brand"><Send className="h-4 w-4" /></Button>
              </div>
            </CardFooter>
          </Card>
        )}
        <Button size="lg" className="h-16 w-16 rounded-2xl shadow-xl shadow-brand/20 bg-brand text-white hover:scale-105 transition-all" onClick={() => setIsAiAgentOpen(!isAiAgentOpen)}>
          {isAiAgentOpen ? <X className="h-7 w-7" /> : <Sparkles className="h-8 w-8" />}
        </Button>
      </div>

      {/* Final Status Footer */}
      <footer className="h-10 bg-[#05070a] border-t border-slate-800 flex items-center justify-between px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
         <div className="flex items-center gap-6">
            <span className="flex items-center gap-2"><div className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" /> ENGINE OPERATIONAL</span>
            <span>STORAGE: 1.2GB / 8GB</span>
         </div>
         <div className="flex items-center gap-6 text-slate-700">
            <span>© 2026 MY WORLD AFRICA</span>
         </div>
      </footer>
    </div>
  );
}
