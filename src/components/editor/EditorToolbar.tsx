import { EditorApi } from "@/lib/pdf/useEditor";
import { Button } from "@/components/ui/button";
import {
  Undo2,
  Redo2,
  Plus,
  Minus,
  Download,
  Printer,
  Share2,
  MoreHorizontal,
  Loader2,
  MousePointer2,
  Type,
  Image as ImageIcon,
  Pencil,
  Highlighter,
  Square,
  Circle,
  Triangle as TriangleIcon,
  ArrowRight,
  Stamp,
  Signature as SignatureIcon,
  FileText,
  ShieldAlert,
  Droplets,
  MessageSquare,
  Pipette,
  Eraser,
  FileEdit,
  ChevronDown,
  QrCode,
  Sparkles,
  Maximize2,
  Home,
  Files,
  FileSpreadsheet,
  Presentation,
  Combine,
  RotateCcw,
  Upload,
  Copy,
  Check,
  Mail,
  MessageCircle,
} from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { STAMPS, ToolId, EditorObj } from "@/lib/pdf/types";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  executeExport,
  parsePageRange,
  type ExportFormat,
  type PageRangeOption,
} from "@/lib/pdf/exporters";

interface Props {
  editor: EditorApi;
}

const TOOLS: { id: ToolId; icon: any; label: string; shortcut?: string }[] = [
  { id: "select", icon: MousePointer2, label: "Select", shortcut: "V" },
  { id: "text", icon: Type, label: "Add Text", shortcut: "T" },
  { id: "fontPicker", icon: Pipette, label: "Match Style (AI)", shortcut: "M" },
  { id: "image", icon: ImageIcon, label: "Insert Image", shortcut: "I" },
  { id: "draw", icon: Pencil, label: "Draw", shortcut: "P" },
  { id: "highlight", icon: Highlighter, label: "Highlight", shortcut: "H" },
  { id: "rect", icon: Square, label: "Rectangle", shortcut: "R" },
  { id: "ellipse", icon: Circle, label: "Circle", shortcut: "O" },
  { id: "triangle", icon: TriangleIcon, label: "Triangle", shortcut: "L" },
  { id: "arrow", icon: ArrowRight, label: "Arrow", shortcut: "A" },
  { id: "signature", icon: SignatureIcon, label: "Signature", shortcut: "S" },
  { id: "stamp", icon: Stamp, label: "Stamp", shortcut: "K" },
  { id: "comment", icon: MessageSquare, label: "Comment", shortcut: "C" },
  { id: "whiteout", icon: Square, label: "Whiteout (Erase)", shortcut: "E" },
  { id: "redact", icon: ShieldAlert, label: "Redact", shortcut: "D" },
  { id: "eraser", icon: Eraser, label: "Object Eraser", shortcut: "X" },
  { id: "brushEraser", icon: Pencil, label: "Brush Eraser", shortcut: "B" },
  { id: "watermark", icon: Droplets, label: "Watermark", shortcut: "W" },
  { id: "qrCode", icon: QrCode, label: "QR Code", shortcut: "Q" },
  { id: "askAi", icon: Sparkles, label: "Ask AI", shortcut: "G" },
];

export function EditorToolbar({ editor }: Props) {
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const [showMeta, setShowMeta] = useState(false);

  // Dialog States
  const [showExportModal, setShowExportModal] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [showStampModal, setShowStampModal] = useState(false);
  const [showWatermarkModal, setShowWatermarkModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Export State
  const [exportFormat, setExportFormat] = useState<ExportFormat>("pdf");
  const [pageRangeOption, setPageRangeOption] = useState<PageRangeOption>("all");
  const [customRangeStr, setCustomRangeStr] = useState("");
  const [exportWithWatermark, setExportWithWatermark] = useState(false);

  // Signature Dialog State
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isSigDrawing, setIsSigDrawing] = useState(false);
  const [typedSigText, setTypedSigText] = useState("");
  const [sigFont, setSigFont] = useState("'Brush Script MT', cursive, sans-serif");
  const [sigColor, setSigColor] = useState("#000000");

  // Watermark Dialog State
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [watermarkColor, setWatermarkColor] = useState("#ef4444");
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.15);
  const [watermarkRotation, setWatermarkRotation] = useState(-45);
  const [watermarkTarget, setWatermarkTarget] = useState<"active" | "all">("all");

  const isMobile = useIsMobile();
  const selectedTool = editor.selectedTool;
  const isEditing = editor.isEditMode;

  // Initialize Signature Drawing Canvas
  useEffect(() => {
    if (showSignatureModal && sigCanvasRef.current) {
      const canvas = sigCanvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.strokeStyle = sigColor;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    }
  }, [showSignatureModal, sigColor]);

  const clearSigCanvas = () => {
    if (sigCanvasRef.current) {
      const ctx = sigCanvasRef.current.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, sigCanvasRef.current.width, sigCanvasRef.current.height);
      }
    }
  };

  const startSigDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsSigDrawing(true);
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    }
  };

  const moveSigDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isSigDrawing || !sigCanvasRef.current) return;
    const canvas = sigCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx.stroke();
    }
  };

  const stopSigDraw = () => {
    setIsSigDrawing(false);
  };

  const insertSignatureFromDataUrl = (dataUrl: string) => {
    if (!editor.activePageId) return;
    const img = new Image();
    img.onload = () => {
      const displayW = Math.min(200, img.width / 2 || 150);
      const displayH = (img.height / (img.width || 1)) * displayW || 60;

      editor.addObject({
        id: Math.random().toString(36).slice(2, 10),
        pageId: editor.activePageId!,
        type: "image",
        dataUrl,
        kind: "signature",
        x: 100,
        y: 150,
        w: Math.max(40, displayW),
        h: Math.max(20, displayH),
        rotation: 0,
        opacity: 1,
      });
      editor.setSelectedTool("select");
      setShowSignatureModal(false);
      toast.success("Signature added to page!");
    };
    img.src = dataUrl;
  };

  const handleInsertDrawnSig = () => {
    if (!sigCanvasRef.current) return;
    const dataUrl = sigCanvasRef.current.toDataURL("image/png");
    insertSignatureFromDataUrl(dataUrl);
  };

  const handleInsertTypedSig = () => {
    if (!typedSigText.trim()) {
      toast.error("Please type your name for the signature");
      return;
    }
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = 400;
    tempCanvas.height = 120;
    const ctx = tempCanvas.getContext("2d");
    if (ctx) {
      ctx.font = `48px ${sigFont}`;
      ctx.fillStyle = sigColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(typedSigText, 200, 60);
    }
    const dataUrl = tempCanvas.toDataURL("image/png");
    insertSignatureFromDataUrl(dataUrl);
  };

  const handleInsertStamp = (stampText: string, color: string) => {
    if (!editor.activePageId) return;
    editor.addObject({
      id: Math.random().toString(36).slice(2, 10),
      pageId: editor.activePageId,
      type: "stamp",
      text: stampText,
      color,
      x: 120,
      y: 150,
      w: 140,
      h: 45,
      rotation: 0,
      opacity: 1,
    });
    editor.setSelectedTool("select");
    setShowStampModal(false);
    toast.success(`Stamp "${stampText}" added!`);
  };

  const handleApplyWatermark = () => {
    if (!editor.doc) return;
    const pagesToWatermark =
      watermarkTarget === "all"
        ? editor.doc.pages
        : editor.doc.pages.filter((p) => p.id === editor.activePageId);

    pagesToWatermark.forEach((page) => {
      const newWatermark: EditorObj = {
        id: Math.random().toString(36).slice(2, 10),
        pageId: page.id,
        type: "text",
        text: watermarkText,
        x: Math.max(20, page.pw / 2 - 200),
        y: Math.max(20, page.ph / 2 - 50),
        w: 400,
        h: 100,
        rotation: watermarkRotation,
        opacity: watermarkOpacity,
        fontFamily: "Helvetica",
        fontSize: 54,
        color: watermarkColor,
        bold: true,
        italic: false,
        underline: false,
        strike: false,
        align: "center",
        lineHeight: 1,
        letterSpacing: 2,
        background: null,
      };
      editor.addObject(newWatermark);
    });

    editor.setSelectedTool("select");
    setShowWatermarkModal(false);
    toast.success(`Watermark "${watermarkText}" applied!`);
  };

  const handleEditClick = async () => {
    if (!editor.activePageId) return;
    if (isEditing) {
      editor.setIsEditMode(false);
      return;
    }
    await editor.makeEditable(editor.activePageId);
  };

  const handleToolClick = (toolId: ToolId) => {
    if (toolId === "image") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = (e: any) => {
        const file = e.target.files?.[0];
        if (!file || !editor.activePageId) return;

        const reader = new FileReader();
        reader.onload = (ev) => {
          const rawDataUrl = ev.target?.result as string;
          const img = new Image();
          img.onload = () => {
            const tempCanvas = document.createElement("canvas");
            tempCanvas.width = img.naturalWidth || img.width || 200;
            tempCanvas.height = img.naturalHeight || img.height || 200;
            const ctx = tempCanvas.getContext("2d");

            let pngDataUrl = rawDataUrl;
            if (ctx) {
              ctx.drawImage(img, 0, 0);
              try {
                pngDataUrl = tempCanvas.toDataURL("image/png");
              } catch {
                pngDataUrl = rawDataUrl;
              }
            }

            const aspect = (tempCanvas.height || 1) / (tempCanvas.width || 1);
            const displayW = Math.min(300, (tempCanvas.width || 200) / 2);
            const displayH = displayW * aspect;

            editor.addObject({
              id: Math.random().toString(36).slice(2, 10),
              pageId: editor.activePageId!,
              type: "image",
              dataUrl: pngDataUrl,
              kind: "image",
              x: 100,
              y: 100,
              w: Math.max(30, displayW),
              h: Math.max(30, displayH),
              rotation: 0,
              opacity: 1,
            });
            editor.setSelectedTool("select");
            toast.success("Picture added to active page!");
          };
          img.src = rawDataUrl;
        };
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }

    if (toolId === "signature") {
      setShowSignatureModal(true);
      return;
    }

    if (toolId === "stamp") {
      setShowStampModal(true);
      return;
    }

    if (toolId === "watermark") {
      setShowWatermarkModal(true);
      return;
    }

    editor.setSelectedTool(toolId);
  };

  const handleMergePdfClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept =
      ".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) editor.insertPdf(file, editor.activePageId ?? undefined);
    };
    input.click();
  };

  const handleConfirmExport = async () => {
    if (!editor.doc) return;
    setExporting(true);
    try {
      const activePageIndex = editor.doc.pages.findIndex(
        (p) => p.id === editor.activePageId,
      );
      const pageIndices = parsePageRange(
        pageRangeOption,
        customRangeStr,
        activePageIndex >= 0 ? activePageIndex : 0,
        editor.doc.pages.length,
      );

      await executeExport(editor, exportFormat, pageIndices, exportWithWatermark);
      toast.success(
        `Exported document as ${exportFormat.toUpperCase()}${exportWithWatermark ? " with MY WORLD AFRICA watermark" : ""}`,
      );
      setShowExportModal(false);
    } catch (err: any) {
      console.error("Export Error:", err);
      toast.error(err.message || "Failed to export document");
    } finally {
      setExporting(false);
    }
  };

  const activeTool = TOOLS.find((t) => t.id === selectedTool) || TOOLS[0]!;
  const activePageIndex = editor.doc
    ? editor.doc.pages.findIndex((p) => p.id === editor.activePageId)
    : 0;

  return (
    <>
      <header className="flex h-14 w-full border-b bg-chrome text-chrome-foreground shadow-sm shrink-0 overflow-hidden">
        <div className="flex w-full h-14 items-center justify-between px-2 md:px-4">
          {/* LEFT SECTION: Logo & Navigation */}
          <div className="flex items-center gap-1 shrink-0 overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-chrome-muted hover:text-white shrink-0 h-9 w-9"
                    onClick={() => navigate({ to: "/" })}
                  >
                    <Home className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Home</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-chrome-muted hover:text-white shrink-0 h-9 w-9"
                    onClick={() => navigate({ to: "/", search: { view: "dashboard" } })}
                  >
                    <Files className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Dashboard</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="bg-brand p-1.5 rounded-lg shadow-lg shadow-brand/20 mx-1 hidden xs:block">
              <img
                src="/pdf editor.png"
                alt="Logo"
                className="h-5 w-auto shrink-0 brightness-0 invert"
              />
            </div>

            {!isMobile && (
              <div className="flex flex-col overflow-hidden max-w-[160px] lg:max-w-none">
                <h1 className="truncate font-bold leading-none text-sm whitespace-nowrap">
                  PDF Editor <span className="text-brand">Kenya</span>
                </h1>
                <div className="flex items-center gap-1 mt-0.5 group">
                  <input
                    type="text"
                    value={editor.doc?.filename || ""}
                    onChange={(e) => editor.rename(e.target.value)}
                    className="bg-transparent hover:bg-white/10 focus:bg-slate-900 border border-transparent focus:border-brand/50 rounded px-1 text-[11px] text-chrome-muted hover:text-white focus:text-white font-medium focus:outline-none w-full max-w-[180px] truncate transition-colors"
                    title="Click to edit file name"
                    placeholder="Document_Name.pdf"
                  />
                  <Pencil className="h-3 w-3 text-chrome-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </div>
              </div>
            )}
          </div>

          {/* MIDDLE SECTION: Tools & Action Buttons */}
          <div className="flex flex-1 items-center justify-center gap-1 md:gap-2 min-w-0 px-2 overflow-hidden">
            <Button
              variant={isEditing ? "default" : "ghost"}
              size="sm"
              className={cn(
                "gap-2 transition-all duration-300 h-9 px-2 md:px-3 shrink-0",
                isEditing
                  ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-md"
                  : "text-brand hover:bg-brand/10",
              )}
              onClick={handleEditClick}
            >
              <FileEdit className={cn("h-4 w-4", isEditing && "animate-pulse")} />
              <span className="text-[10px] md:text-xs font-bold whitespace-nowrap hidden sm:inline">
                {isEditing ? "Edit Mode" : "Edit PDF"}
              </span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs text-brand hover:bg-brand/10 h-9 px-2.5 shrink-0 hidden md:flex"
              onClick={handleMergePdfClick}
            >
              <Combine className="h-4 w-4" />
              <span>Insert/Merge PDF</span>
            </Button>

            <Separator orientation="vertical" className="h-6 bg-chrome-border shrink-0" />

            {/* Responsive Tool Buttons */}
            <div className="flex items-center min-w-0">
              {isMobile ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 gap-2 text-brand bg-chrome-hover/30 px-3"
                    >
                      <activeTool.icon className="h-4 w-4" />
                      <ChevronDown className="h-3 w-3 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="center"
                    className="w-56 max-h-[70vh] overflow-y-auto no-scrollbar"
                  >
                    <DropdownMenuLabel className="text-[10px] uppercase text-muted-foreground tracking-widest">
                      Editing Tools
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {TOOLS.map((tool) => (
                      <DropdownMenuItem
                        key={tool.id}
                        onClick={() => handleToolClick(tool.id)}
                        className={cn(
                          "text-xs py-2.5",
                          selectedTool === tool.id && "bg-brand/10 text-brand font-bold",
                        )}
                      >
                        <tool.icon className="mr-3 h-4 w-4" />
                        {tool.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar max-w-full">
                  {TOOLS.slice(0, 10).map((tool) => (
                    <Tooltip key={tool.id}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-9 w-9 shrink-0 text-chrome-foreground hover:bg-chrome-hover",
                            selectedTool === tool.id && "bg-brand text-white hover:bg-brand",
                          )}
                          onClick={() => handleToolClick(tool.id)}
                        >
                          <tool.icon className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent className="text-xs">{tool.label}</TooltipContent>
                    </Tooltip>
                  ))}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-chrome-muted hover:text-white shrink-0"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center" className="w-56 overflow-y-auto no-scrollbar">
                      {TOOLS.slice(10).map((tool) => (
                        <DropdownMenuItem
                          key={tool.id}
                          onClick={() => handleToolClick(tool.id)}
                          className={cn(
                            "text-xs py-2",
                            selectedTool === tool.id && "bg-brand/10 text-brand",
                          )}
                        >
                          <tool.icon className="mr-3 h-4 w-4" />
                          {tool.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SECTION: Export & Settings */}
          <div className="flex items-center gap-1 shrink-0 ml-1">
            <div className="flex items-center gap-0">
              <Button
                className={cn(
                  "bg-brand text-white hover:bg-brand/90 font-bold transition-all shadow-lg shadow-brand/20",
                  isMobile ? "h-9 w-9 px-0 rounded-full" : "h-9 px-4 rounded-l-md rounded-r-none",
                )}
                onClick={() => setShowExportModal(true)}
                disabled={exporting}
              >
                {exporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className={cn("h-4 w-4", !isMobile && "mr-2")} />
                )}
                {!isMobile && "EXPORT"}
              </Button>

              {!isMobile && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      className="bg-brand text-white hover:bg-brand/90 border-l border-white/20 h-9 px-1.5 rounded-r-md rounded-l-none"
                      disabled={exporting}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="text-[10px] uppercase text-muted-foreground tracking-widest">
                      Quick Export Format
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        setExportFormat("pdf");
                        setShowExportModal(true);
                      }}
                      className="text-xs py-2"
                    >
                      <FileText className="mr-2.5 h-4 w-4 text-red-500" /> PDF Document (.pdf)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setExportFormat("docx");
                        setShowExportModal(true);
                      }}
                      className="text-xs py-2"
                    >
                      <FileText className="mr-2.5 h-4 w-4 text-blue-500" /> Word Document (.docx)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setExportFormat("xlsx");
                        setShowExportModal(true);
                      }}
                      className="text-xs py-2"
                    >
                      <FileSpreadsheet className="mr-2.5 h-4 w-4 text-emerald-500" /> Excel Sheet (.xlsx)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setExportFormat("pptx");
                        setShowExportModal(true);
                      }}
                      className="text-xs py-2"
                    >
                      <Presentation className="mr-2.5 h-4 w-4 text-amber-500" /> PowerPoint (.pptx)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setExportFormat("jpg");
                        setShowExportModal(true);
                      }}
                      className="text-xs py-2"
                    >
                      <ImageIcon className="mr-2.5 h-4 w-4 text-purple-500" /> JPEG Images (.jpg)
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => setShowShareModal(true)}
                      className="text-xs py-2 font-bold text-brand"
                    >
                      <Share2 className="mr-2.5 h-4 w-4" /> Share Document Link
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-chrome-muted hover:text-white shrink-0"
                >
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="text-[10px] uppercase text-muted-foreground tracking-widest">
                  Workspace Settings
                </DropdownMenuLabel>
                <div className="p-2 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium">Zoom</span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => editor.setZoom(Math.max(0.1, editor.zoom - 0.1))}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-[11px] w-10 text-center font-mono">
                        {Math.round(editor.zoom * 100)}%
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => editor.setZoom(Math.min(5, editor.zoom + 0.1))}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full text-xs h-8 gap-2"
                    onClick={() => {
                      const padding = isMobile ? 40 : 400;
                      const winWidth = window.innerWidth - padding;
                      const pageWidth =
                        editor.doc?.pages.find((p) => p.id === editor.activePageId)?.pw || 595;
                      editor.setZoom(winWidth / pageWidth);
                    }}
                  >
                    <Maximize2 className="h-3.5 w-3.5" /> Fit to Screen
                  </Button>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={handleMergePdfClick} className="text-xs py-2">
                  <Combine className="mr-3 h-4 w-4 text-brand" /> Insert / Merge PDF
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={editor.undo}
                  disabled={!editor.canUndo}
                  className="text-xs py-2"
                >
                  <Undo2 className="mr-3 h-4 w-4" /> Undo (Ctrl+Z)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={editor.redo}
                  disabled={!editor.canRedo}
                  className="text-xs py-2"
                >
                  <Redo2 className="mr-3 h-4 w-4" /> Redo (Ctrl+Y)
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={() => editor.addBlankPage()} className="text-xs py-2">
                  <Plus className="mr-3 h-4 w-4" /> Add New Page
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.print()} className="text-xs py-2">
                  <Printer className="mr-3 h-4 w-4" /> Print Document
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowMeta(true)} className="text-xs py-2">
                  <FileText className="mr-3 h-4 w-4" /> Document Info & Meta
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <div className="p-2">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-xs h-8 text-brand hover:text-brand hover:bg-brand/10 px-2"
                    onClick={() => setShowShareModal(true)}
                  >
                    <Share2 className="mr-3 h-4 w-4" /> Share Document Link
                  </Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* SHARE DIALOG */}
      <Dialog open={showShareModal} onOpenChange={setShowShareModal}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Share2 className="h-5 w-5 text-brand" />
              Share Document
            </DialogTitle>
            <DialogDescription>
              Copy link to share this document with anyone to view or edit.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Document Share Link</Label>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={
                    typeof window !== "undefined"
                      ? `${window.location.origin}/editor/${editor.doc?.id}`
                      : ""
                  }
                  className="h-9 text-xs bg-slate-50 font-mono"
                />
                <Button
                  size="sm"
                  className="bg-brand text-white font-bold h-9 px-4 shrink-0 gap-1.5"
                  onClick={() => {
                    const url = `${window.location.origin}/editor/${editor.doc?.id}`;
                    navigator.clipboard.writeText(url);
                    setCopiedLink(true);
                    toast.success("Share link copied to clipboard!");
                    setTimeout(() => setCopiedLink(false), 2500);
                  }}
                >
                  {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedLink ? "Copied" : "Copy Link"}
                </Button>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-xs font-bold">Direct Sharing Options</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs gap-2 border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                  onClick={() => {
                    const url = `${window.location.origin}/editor/${editor.doc?.id}`;
                    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this PDF document: ${url}`)}`;
                    window.open(waUrl, "_blank");
                  }}
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" /> Share via WhatsApp
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs gap-2 border-blue-300 text-blue-700 hover:bg-blue-50"
                  onClick={() => {
                    const url = `${window.location.origin}/editor/${editor.doc?.id}`;
                    const mailUrl = `mailto:?subject=${encodeURIComponent(editor.doc?.filename || "Shared PDF Document")}&body=${encodeURIComponent(`Here is the link to view and edit the document: ${url}`)}`;
                    window.open(mailUrl, "_blank");
                  }}
                >
                  <Mail className="h-4 w-4 text-blue-600" /> Share via Email
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setShowShareModal(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SIGNATURE DIALOG */}
      <Dialog open={showSignatureModal} onOpenChange={setShowSignatureModal}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <SignatureIcon className="h-5 w-5 text-brand" />
              Add Signature
            </DialogTitle>
            <DialogDescription>
              Draw, type, or upload your signature to place on the document.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="draw" className="w-full">
            <TabsList className="grid grid-cols-3 w-full mb-4">
              <TabsTrigger value="draw" className="text-xs font-bold gap-1.5">
                <Pencil className="h-3.5 w-3.5" /> Draw
              </TabsTrigger>
              <TabsTrigger value="type" className="text-xs font-bold gap-1.5">
                <Type className="h-3.5 w-3.5" /> Type
              </TabsTrigger>
              <TabsTrigger value="upload" className="text-xs font-bold gap-1.5">
                <Upload className="h-3.5 w-3.5" /> Upload
              </TabsTrigger>
            </TabsList>

            {/* DRAW TAB */}
            <TabsContent value="draw" className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-1 bg-white relative">
                <canvas
                  ref={sigCanvasRef}
                  width={420}
                  height={150}
                  onPointerDown={startSigDraw}
                  onPointerMove={moveSigDraw}
                  onPointerUp={stopSigDraw}
                  onPointerLeave={stopSigDraw}
                  className="w-full h-[150px] cursor-crosshair touch-none bg-white rounded"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-2 h-7 text-[10px] gap-1 bg-slate-100 hover:bg-slate-200"
                  onClick={clearSigCanvas}
                >
                  <RotateCcw className="h-3 w-3" /> Clear
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Label className="text-xs">Color:</Label>
                  <input
                    type="color"
                    value={sigColor}
                    onChange={(e) => setSigColor(e.target.value)}
                    className="h-7 w-9 p-0.5 rounded cursor-pointer border"
                  />
                </div>
                <Button
                  className="bg-brand text-white font-bold text-xs h-9 px-5"
                  onClick={handleInsertDrawnSig}
                >
                  Insert Drawn Signature
                </Button>
              </div>
            </TabsContent>

            {/* TYPE TAB */}
            <TabsContent value="type" className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs">Your Name</Label>
                <Input
                  placeholder="e.g. John Doe"
                  value={typedSigText}
                  onChange={(e) => setTypedSigText(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Font Style</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: "Cursive", font: "'Brush Script MT', cursive, sans-serif" },
                    { name: "Handwriting", font: "'Comic Sans MS', cursive, sans-serif" },
                    { name: "Serif Formal", font: "'Times New Roman', serif" },
                    { name: "Sans Modern", font: "Helvetica, Arial, sans-serif" },
                  ].map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => setSigFont(f.font)}
                      className={cn(
                        "p-2 border rounded-md text-center text-sm transition-all",
                        sigFont === f.font
                          ? "border-brand bg-brand/5 text-brand font-bold"
                          : "border-slate-200 hover:border-slate-300",
                      )}
                      style={{ fontFamily: f.font }}
                    >
                      {typedSigText || "John Doe"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <Label className="text-xs">Color:</Label>
                  <input
                    type="color"
                    value={sigColor}
                    onChange={(e) => setSigColor(e.target.value)}
                    className="h-7 w-9 p-0.5 rounded cursor-pointer border"
                  />
                </div>
                <Button
                  className="bg-brand text-white font-bold text-xs h-9 px-5"
                  onClick={handleInsertTypedSig}
                >
                  Insert Typed Signature
                </Button>
              </div>
            </TabsContent>

            {/* UPLOAD TAB */}
            <TabsContent value="upload" className="space-y-4">
              <div
                className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center cursor-pointer hover:border-brand transition-colors"
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = "image/*";
                  input.onchange = (e: any) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      insertSignatureFromDataUrl(ev.target?.result as string);
                    };
                    reader.readAsDataURL(file);
                  };
                  input.click();
                }}
              >
                <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <span className="text-xs font-bold text-slate-700 block">
                  Click to upload signature image
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Supports PNG, JPG, WebP (transparency recommended)
                </span>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* STAMP DIALOG */}
      <Dialog open={showStampModal} onOpenChange={setShowStampModal}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Stamp className="h-5 w-5 text-brand" />
              Select Document Stamp
            </DialogTitle>
            <DialogDescription>
              Click a stamp below to place it onto the active page.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-3 py-2">
            {[
              { text: "APPROVED", color: "#16a34a" },
              { text: "REJECTED", color: "#dc2626" },
              { text: "CONFIDENTIAL", color: "#9333ea" },
              { text: "DRAFT", color: "#d97706" },
              { text: "PAID", color: "#059669" },
              { text: "REVIEWED", color: "#0284c7" },
              { text: "FINAL", color: "#4f46e5" },
              { text: "COPY", color: "#475569" },
              { text: "URGENT", color: "#e11d48" },
            ].map((st) => (
              <button
                key={st.text}
                type="button"
                onClick={() => handleInsertStamp(st.text, st.color)}
                className="flex items-center justify-center p-3 rounded-md border-2 border-dashed transition-all hover:scale-105 active:scale-95 bg-white shadow-sm"
                style={{ borderColor: st.color, color: st.color }}
              >
                <span className="font-bold tracking-widest text-xs uppercase">{st.text}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* WATERMARK DIALOG */}
      <Dialog open={showWatermarkModal} onOpenChange={setShowWatermarkModal}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Droplets className="h-5 w-5 text-brand" />
              Document Watermark
            </DialogTitle>
            <DialogDescription>
              Configure and apply a translucent watermark to your document.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Watermark Text</Label>
              <Input
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="e.g. CONFIDENTIAL"
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Color</Label>
                <input
                  type="color"
                  value={watermarkColor}
                  onChange={(e) => setWatermarkColor(e.target.value)}
                  className="h-8 w-full p-0.5 rounded border cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Rotation ({watermarkRotation}°)</Label>
                <Slider
                  value={[watermarkRotation]}
                  min={-90}
                  max={90}
                  step={5}
                  onValueChange={([v]) => setWatermarkRotation(v)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label className="text-xs font-bold">Opacity</Label>
                <span className="font-mono text-muted-foreground">
                  {Math.round(watermarkOpacity * 100)}%
                </span>
              </div>
              <Slider
                value={[watermarkOpacity * 100]}
                min={5}
                max={50}
                step={1}
                onValueChange={([v]) => setWatermarkOpacity(v / 100)}
              />
            </div>

            <div className="space-y-1.5 pt-1">
              <Label className="text-xs font-bold">Apply To</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="wmTarget"
                    checked={watermarkTarget === "all"}
                    onChange={() => setWatermarkTarget("all")}
                    className="accent-brand"
                  />
                  <span>All Pages</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="wmTarget"
                    checked={watermarkTarget === "active"}
                    onChange={() => setWatermarkTarget("active")}
                    className="accent-brand"
                  />
                  <span>Active Page Only</span>
                </label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowWatermarkModal(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="bg-brand text-white font-bold"
              onClick={handleApplyWatermark}
            >
              Apply Watermark
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EXPORT DIALOG */}
      <Dialog open={showExportModal} onOpenChange={setShowExportModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Download className="h-5 w-5 text-brand" />
              Export Document
            </DialogTitle>
            <DialogDescription>
              Select your desired export format, page range, and watermark option.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                1. Select Export Format
              </Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  {
                    id: "pdf",
                    label: "PDF Document",
                    ext: ".pdf",
                    icon: FileText,
                    color: "text-red-500",
                  },
                  {
                    id: "docx",
                    label: "Word Document",
                    ext: ".docx",
                    icon: FileText,
                    color: "text-blue-500",
                  },
                  {
                    id: "xlsx",
                    label: "Excel Sheet",
                    ext: ".xlsx",
                    icon: FileSpreadsheet,
                    color: "text-emerald-500",
                  },
                  {
                    id: "pptx",
                    label: "PowerPoint",
                    ext: ".pptx",
                    icon: Presentation,
                    color: "text-amber-500",
                  },
                  {
                    id: "jpg",
                    label: "JPEG Images",
                    ext: ".jpg",
                    icon: ImageIcon,
                    color: "text-purple-500",
                  },
                ].map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setExportFormat(fmt.id as ExportFormat)}
                    className={cn(
                      "flex flex-col items-start p-3 rounded-lg border-2 text-left transition-all relative",
                      exportFormat === fmt.id
                        ? "border-brand bg-brand/5 shadow-sm"
                        : "border-border hover:border-brand/40 bg-card",
                    )}
                  >
                    <fmt.icon className={cn("h-5 w-5 mb-1.5", fmt.color)} />
                    <span className="text-xs font-bold leading-tight">{fmt.label}</span>
                    <span className="text-[10px] text-muted-foreground">{fmt.ext}</span>
                    {exportFormat === fmt.id && (
                      <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                2. Select Page Range
              </Label>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-3 text-xs cursor-pointer p-2 rounded-md hover:bg-muted/50">
                  <input
                    type="radio"
                    name="pageRange"
                    checked={pageRangeOption === "all"}
                    onChange={() => setPageRangeOption("all")}
                    className="accent-brand"
                  />
                  <div>
                    <span className="font-bold">All Pages</span>
                    <span className="text-muted-foreground ml-2">
                      (1 to {editor.doc?.pages.length || 1})
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 text-xs cursor-pointer p-2 rounded-md hover:bg-muted/50">
                  <input
                    type="radio"
                    name="pageRange"
                    checked={pageRangeOption === "current"}
                    onChange={() => setPageRangeOption("current")}
                    className="accent-brand"
                  />
                  <div>
                    <span className="font-bold">Current Page Only</span>
                    <span className="text-muted-foreground ml-2">
                      (Page {activePageIndex >= 0 ? activePageIndex + 1 : 1})
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 text-xs cursor-pointer p-2 rounded-md hover:bg-muted/50">
                  <input
                    type="radio"
                    name="pageRange"
                    checked={pageRangeOption === "custom"}
                    onChange={() => setPageRangeOption("custom")}
                    className="accent-brand"
                  />
                  <div className="flex-1">
                    <span className="font-bold">Custom Page Range</span>
                  </div>
                </label>

                {pageRangeOption === "custom" && (
                  <div className="pl-7 pt-1">
                    <Input
                      placeholder="e.g. 1, 3-5, 7"
                      value={customRangeStr}
                      onChange={(e) => setCustomRangeStr(e.target.value)}
                      className="h-8 text-xs max-w-xs"
                    />
                    <span className="text-[10px] text-muted-foreground mt-1 block">
                      Enter page numbers or ranges separated by commas.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Watermark Selection */}
            <div className="space-y-3 pt-2 border-t">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                3. Include "MY WORLD AFRICA" Watermark?
              </Label>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-3 text-xs cursor-pointer p-2 rounded-md hover:bg-muted/50 border border-transparent">
                  <input
                    type="radio"
                    name="exportWatermarkOption"
                    checked={!exportWithWatermark}
                    onChange={() => setExportWithWatermark(false)}
                    className="accent-brand"
                  />
                  <div>
                    <span className="font-bold">NO (Clean Export)</span>
                    <span className="text-muted-foreground ml-2">
                      Export document cleanly without watermark
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 text-xs cursor-pointer p-2 rounded-md hover:bg-red-50/50 border border-red-200 bg-red-50/30">
                  <input
                    type="radio"
                    name="exportWatermarkOption"
                    checked={exportWithWatermark}
                    onChange={() => setExportWithWatermark(true)}
                    className="accent-red-600"
                  />
                  <div>
                    <span className="font-bold text-red-600">YES (Add Watermark)</span>
                    <span className="text-red-700/80 ml-2 font-medium">
                      Exports with "MY WORLD AFRICA" in red bold centered on all pages
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 justify-between flex-row">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs text-brand border-brand/30 hover:bg-brand/10"
              onClick={() => {
                setShowExportModal(false);
                setShowShareModal(true);
              }}
            >
              <Share2 className="h-4 w-4" /> Share Link
            </Button>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowExportModal(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-brand text-white hover:bg-brand/90 font-bold gap-2"
                disabled={exporting}
                onClick={handleConfirmExport}
              >
                {exporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    EXPORT {exportFormat.toUpperCase()}
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Meta Properties Dialog */}
      <Dialog open={showMeta} onOpenChange={setShowMeta}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Document Properties</DialogTitle>
            <DialogDescription>Edit PDF metadata and document settings.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4 text-xs">
              <Label htmlFor="title" className="text-right whitespace-nowrap">
                Title
              </Label>
              <Input
                id="title"
                className="col-span-3 h-8 text-xs"
                value={editor.doc?.meta.title}
                onChange={(e) => editor.setMeta({ title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4 text-xs">
              <Label htmlFor="author" className="text-right whitespace-nowrap">
                Author
              </Label>
              <Input
                id="author"
                className="col-span-3 h-8 text-xs"
                value={editor.doc?.meta.author}
                onChange={(e) => editor.setMeta({ author: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4 text-xs">
              <Label htmlFor="subject" className="text-right whitespace-nowrap">
                Subject
              </Label>
              <Input
                id="subject"
                className="col-span-3 h-8 text-xs"
                value={editor.doc?.meta.subject}
                onChange={(e) => editor.setMeta({ subject: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowMeta(false)} size="sm">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
