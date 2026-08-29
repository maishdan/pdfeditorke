import { EditorApi } from "@/lib/pdf/useEditor";
import { Button } from "@/components/ui/button";
import {
  Undo2,
  Redo2,
  Plus,
  Minus,
  Download,
  Search,
  Printer,
  Share2,
  MoreHorizontal,
  ChevronLeft,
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
  Signature,
  FileText,
  ShieldAlert,
  Droplets,
  Trash2,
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
} from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { exportPdf, downloadBytes, editedName } from "@/lib/pdf/export";
import { useState } from "react";
import { toast } from "sonner";
import { ToolId } from "@/lib/pdf/types";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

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
  { id: "signature", icon: Signature, label: "Signature", shortcut: "S" },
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
  const isMobile = useIsMobile();
  const selectedTool = editor.selectedTool;
  const isEditing = editor.isEditMode;

  const handleEditClick = async () => {
    if (!editor.activePageId) return;
    if (isEditing) {
      editor.setIsEditMode(false);
      return;
    }
    await editor.makeEditable(editor.activePageId);
  };

  const handleDownload = async () => {
    if (!editor.doc) return;
    setExporting(true);
    try {
      const bytes = await exportPdf(editor.doc, editor.bytes);
      downloadBytes(bytes, editedName(editor.doc.filename));
      toast.success("PDF exported successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  };

  const activeTool = TOOLS.find(t => t.id === selectedTool) || TOOLS[0]!;

  return (
    <>
      <header className="flex h-14 w-full border-b bg-chrome text-chrome-foreground shadow-sm shrink-0 overflow-hidden">
      <div className="flex w-full h-14 items-center justify-between px-2 md:px-4">

          {/* LEFT SECTION: Logo & Back */}
          <div className="flex items-center gap-1 shrink-0 overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-chrome-muted hover:text-white shrink-0 h-9 w-9" onClick={() => navigate({ to: "/" })}>
                    <Home className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Home</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-chrome-muted hover:text-white shrink-0 h-9 w-9" onClick={() => navigate({ to: "/", search: { view: "dashboard" } })}>
                    <Files className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Dashboard</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="bg-brand p-1.5 rounded-lg shadow-lg shadow-brand/20 mx-1 hidden xs:block">
              <img src="/pdf editor.png" alt="Logo" className="h-5 w-auto shrink-0 brightness-0 invert" />
            </div>

            {!isMobile && (
              <div className="flex flex-col overflow-hidden max-w-[120px] lg:max-w-none">
                <h1 className="truncate font-bold leading-none text-sm whitespace-nowrap">
                  PDF Editor <span className="text-brand">Kenya</span>
                </h1>
                <span className="text-[10px] text-chrome-muted truncate">{editor.doc?.filename}</span>
              </div>
            )}
          </div>

          {/* MIDDLE SECTION: Tools & Edit Toggle */}
          <div className="flex flex-1 items-center justify-center gap-1 md:gap-2 min-w-0 px-2 overflow-hidden">
            <Button
              variant={isEditing ? "default" : "ghost"}
              size="sm"
              className={cn(
                "gap-2 transition-all duration-300 h-9 px-2 md:px-3 shrink-0",
                isEditing
                  ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-md"
                  : "text-brand hover:bg-brand/10"
              )}
              onClick={handleEditClick}
            >
              <FileEdit className={cn("h-4 w-4", isEditing && "animate-pulse")} />
              <span className={cn("text-[10px] md:text-xs font-bold whitespace-nowrap hidden sm:inline")}>
                {isEditing ? "Edit Mode" : "Edit PDF"}
              </span>
            </Button>

            <Separator orientation="vertical" className="h-6 bg-chrome-border shrink-0" />

            {/* Responsive Tool Layout */}
            <div className="flex items-center min-w-0">
              {isMobile ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-9 gap-2 text-brand bg-chrome-hover/30 px-3">
                      <activeTool.icon className="h-4 w-4" />
                      <ChevronDown className="h-3 w-3 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="center" className="w-56 max-h-[70vh] overflow-y-auto no-scrollbar">
                    <DropdownMenuLabel className="text-[10px] uppercase text-muted-foreground tracking-widest">Editing Tools</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {TOOLS.map((tool) => (
                      <DropdownMenuItem
                        key={tool.id}
                        onClick={() => editor.setSelectedTool(tool.id)}
                        className={cn("text-xs py-2.5", selectedTool === tool.id && "bg-brand/10 text-brand font-bold")}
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
                            selectedTool === tool.id && "bg-brand text-white hover:bg-brand"
                          )}
                          onClick={() => editor.setSelectedTool(tool.id)}
                        >
                          <tool.icon className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent className="text-xs">
                        {tool.label}
                      </TooltipContent>
                    </Tooltip>
                  ))}

                  {/* More Tools Dropdown for Desktop if screen not wide enough */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-chrome-muted hover:text-white shrink-0">
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center" className="w-56 overflow-y-auto no-scrollbar">
                      {TOOLS.slice(10).map((tool) => (
                        <DropdownMenuItem
                          key={tool.id}
                          onClick={() => editor.setSelectedTool(tool.id)}
                          className={cn("text-xs py-2", selectedTool === tool.id && "bg-brand/10 text-brand")}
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

          {/* RIGHT SECTION: Actions */}
          <div className="flex items-center gap-1 shrink-0 ml-1">
            {/* Download/Export Button */}
            <Button
              className={cn(
                "bg-brand text-white hover:bg-brand/90 font-bold transition-all shadow-lg shadow-brand/20",
                isMobile ? "h-9 w-9 px-0 rounded-full" : "h-9 px-4 rounded-md"
              )}
              onClick={handleDownload}
              disabled={exporting}
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className={cn("h-4 w-4", !isMobile && "mr-2")} />
              )}
              {!isMobile && "EXPORT"}
            </Button>

            {/* Zoom & More Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 text-chrome-muted hover:text-white shrink-0">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="text-[10px] uppercase text-muted-foreground tracking-widest">Workspace Settings</DropdownMenuLabel>
                <div className="p-2 space-y-3">
                   <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-medium">Zoom</span>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => editor.setZoom(Math.max(0.1, editor.zoom - 0.1))}><Minus className="h-3 w-3"/></Button>
                        <span className="text-[11px] w-10 text-center font-mono">{Math.round(editor.zoom * 100)}%</span>
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => editor.setZoom(Math.min(5, editor.zoom + 0.1))}><Plus className="h-3 w-3"/></Button>
                      </div>
                   </div>
                   <Button
                    variant="secondary"
                    size="sm"
                    className="w-full text-xs h-8 gap-2"
                    onClick={() => {
                      const padding = isMobile ? 40 : 400;
                      const winWidth = window.innerWidth - padding;
                      const pageWidth = editor.doc?.pages.find(p => p.id === editor.activePageId)?.pw || 595;
                      editor.setZoom(winWidth / pageWidth);
                    }}
                   >
                    <Maximize2 className="h-3.5 w-3.5" /> Fit to Screen
                   </Button>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={editor.undo} disabled={!editor.canUndo} className="text-xs py-2">
                  <Undo2 className="mr-3 h-4 w-4" /> Undo (Ctrl+Z)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={editor.redo} disabled={!editor.canRedo} className="text-xs py-2">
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
                  <Button variant="ghost" className="w-full justify-start text-xs h-8 text-brand hover:text-brand hover:bg-brand/10 px-2">
                    <Share2 className="mr-3 h-4 w-4" /> Share Workspace
                  </Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Meta Properties Dialog (Unchanged logic, just ensure size is okay) */}
      <Dialog open={showMeta} onOpenChange={setShowMeta}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Document Properties</DialogTitle>
            <DialogDescription>
              Edit PDF metadata and document settings.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4 text-xs">
              <Label htmlFor="title" className="text-right whitespace-nowrap">Title</Label>
              <Input id="title" className="col-span-3 h-8 text-xs" value={editor.doc?.meta.title} onChange={(e) => editor.setMeta({ title: e.target.value })} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4 text-xs">
              <Label htmlFor="author" className="text-right whitespace-nowrap">Author</Label>
              <Input id="author" className="col-span-3 h-8 text-xs" value={editor.doc?.meta.author} onChange={(e) => editor.setMeta({ author: e.target.value })} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4 text-xs">
              <Label htmlFor="subject" className="text-right whitespace-nowrap">Subject</Label>
              <Input id="subject" className="col-span-3 h-8 text-xs" value={editor.doc?.meta.subject} onChange={(e) => editor.setMeta({ subject: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowMeta(false)} size="sm">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
