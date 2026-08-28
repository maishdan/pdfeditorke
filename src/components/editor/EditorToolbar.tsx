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
  CheckCircle2,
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
} from "lucide-react";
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

  return (
    <TooltipProvider>
      <header className="flex h-14 w-full flex-col border-b bg-chrome text-chrome-foreground shadow-sm">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-chrome-muted hover:text-white" asChild>
              <a href="/">
                <ChevronLeft className="h-5 w-5" />
              </a>
            </Button>

            <div className="flex items-center gap-3">
              <img src="/pdf editor.png" alt="Logo" className="h-8 w-auto" />
              <div className="flex flex-col">
                <h1 className="max-w-[150px] truncate font-bold leading-none">
                  PDF Editor <span className="text-brand">Kenya</span>
                </h1>
                <div className="mt-1 flex items-center gap-1.5 text-[10px] text-chrome-muted font-medium truncate max-w-[150px]">
                  {editor.doc?.filename} • <span className="text-green-500">Online</span>
                </div>
              </div>
            </div>

            <Separator orientation="vertical" className="mx-2 h-6 bg-chrome-border" />

            <div className="flex items-center gap-1">
              <Button
                variant={isEditing ? "default" : "ghost"}
                size="sm"
                className={cn(
                  "gap-2 transition-all duration-300",
                  isEditing
                    ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 px-4"
                    : "text-brand hover:bg-brand/10"
                )}
                onClick={handleEditClick}
              >
                <FileEdit className={cn("h-4 w-4", isEditing && "animate-pulse")} />
                {isEditing ? "Edit Mode ON" : "Edit PDF"}
              </Button>
            </div>

            <Separator orientation="vertical" className="mx-2 h-6 bg-chrome-border shrink-0" />

            {isMobile ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2 text-brand">
                    <tool.icon className="h-4 w-4" />
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuLabel>Tools</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {TOOLS.map((tool) => (
                    <DropdownMenuItem
                      key={tool.id}
                      onClick={() => editor.setSelectedTool(tool.id)}
                      className={cn(selectedTool === tool.id && "bg-brand/10 text-brand")}
                    >
                      <tool.icon className="mr-2 h-4 w-4" />
                      {tool.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-0.5">
                {TOOLS.map((tool) => (
                  <Tooltip key={tool.id}>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                          "h-9 w-9 text-chrome-foreground hover:bg-chrome-hover",
                          selectedTool === tool.id && "bg-brand text-white hover:bg-brand"
                        )}
                        onClick={() => editor.setSelectedTool(tool.id)}
                      >
                        <tool.icon className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {tool.label} {tool.shortcut && `(${tool.shortcut})`}
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {!isMobile && (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={!editor.canUndo}
                      onClick={editor.undo}
                      className="text-chrome-foreground hover:bg-chrome-hover"
                    >
                      <Undo2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Undo (Ctrl+Z)</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={!editor.canRedo}
                      onClick={editor.redo}
                      className="text-chrome-foreground hover:bg-chrome-hover"
                    >
                      <Redo2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Redo (Ctrl+Y)</TooltipContent>
                </Tooltip>

                <Separator orientation="vertical" className="mx-2 h-6 bg-chrome-border" />
              <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="text-chrome-foreground hover:bg-chrome-hover h-8 w-8"
                onClick={() => editor.setZoom(Math.max(0.1, editor.zoom - 0.1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-10 text-center text-xs font-medium shrink-0">
                {Math.round(editor.zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="text-chrome-foreground hover:bg-chrome-hover h-8 w-8"
                onClick={() => editor.setZoom(Math.min(5, editor.zoom + 0.1))}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-chrome-foreground hover:bg-chrome-hover h-8 w-8"
                onClick={() => {
                  const winWidth = window.innerWidth - (isMobile ? 80 : 500);
                  const pageWidth = editor.doc?.pages.find(p => p.id === editor.activePageId)?.pw || 595;
                  editor.setZoom(winWidth / pageWidth);
                }}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </div>

            {!isMobile && (
              <>
                <Separator orientation="vertical" className="mx-2 h-6 bg-chrome-border" />

                <div className="flex items-center gap-2">
                  <div className="relative group">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-chrome-muted group-focus-within:text-brand transition-colors" />
                    <Input
                      placeholder="Search in PDF..."
                      className="h-8 w-40 pl-8 bg-chrome-hover border-chrome-border text-xs focus-visible:ring-brand"
                      onKeyDown={async (e) => {
                        if (e.key === "Enter") {
                          const q = (e.target as HTMLInputElement).value;
                          if (!q || !editor.pdf) return;
                          toast.promise(
                            (async () => {
                              for (let i = 1; i <= editor.pdf!.numPages; i++) {
                                const page = await editor.pdf!.getPage(i);
                                const content = await page.getTextContent();
                                const text = content.items.map((it: any) => it.str).join(" ");
                                if (text.toLowerCase().includes(q.toLowerCase())) {
                                  const pageState = editor.doc?.pages.find(p => p.src === i - 1);
                                  if (pageState) {
                                    editor.setActivePageId(pageState.id);
                                    return `Found on page ${i}`;
                                  }
                                }
                              }
                              throw new Error("No matches found");
                            })(),
                            {
                              loading: "Searching document...",
                              success: (msg) => msg,
                              error: (err) => err.message,
                            }
                          );
                        }
                      }}
                    />
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-chrome-foreground hover:bg-chrome-hover"
                  onClick={() => window.print()}
                >
                  <Printer className="h-4 w-4" />
                </Button>

                <Button variant="ghost" size="icon" className="text-chrome-foreground hover:bg-chrome-hover">
                  <Share2 className="h-4 w-4" />
                </Button>
              </>
            )}

            <Button
              className={cn(
                "ml-2 bg-brand text-white hover:bg-brand/90",
                isMobile ? "h-8 px-3 text-xs" : ""
              )}
              onClick={handleDownload}
              disabled={exporting}
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className={cn("h-4 w-4", !isMobile && "mr-2")} />
              )}
              {!isMobile && "DOWNLOAD PDF"}
            </Button>

            {isMobile && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-chrome-foreground">
                    <MoreHorizontal className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={editor.undo} disabled={!editor.canUndo}>
                    <Undo2 className="mr-2 h-4 w-4" /> Undo
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={editor.redo} disabled={!editor.canRedo}>
                    <Redo2 className="mr-2 h-4 w-4" /> Redo
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => window.print()}>
                    <Printer className="mr-2 h-4 w-4" /> Print
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowMeta(true)}>
                    <FileText className="mr-2 h-4 w-4" /> Properties
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {isMobile && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-chrome-foreground">
                    <Plus className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 text-xs">
                  <DropdownMenuLabel>Page Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => editor.addBlankPage()}>
                    <FileText className="mr-2 h-4 w-4" /> Add Blank Page
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {
                    const input = document.createElement("input");
                    input.type = "file";
                    input.accept = ".pdf";
                    input.onchange = (e: any) => {
                      const file = e.target.files?.[0];
                      if (file) editor.openFile(file);
                    };
                    input.click();
                  }}>
                    <Plus className="mr-2 h-4 w-4" /> Insert PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {!isMobile && (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-chrome-foreground hover:bg-chrome-hover"
                      onClick={() => {
                        const input = document.createElement("input");
                        input.type = "file";
                        input.accept = ".pdf";
                        input.onchange = async (e: any) => {
                          const file = e.target.files?.[0];
                          if (file) editor.openFile(file); // For now it opens, but adding merge logic is better
                        };
                        input.click();
                      }}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Merge PDF (Insert pages)</TooltipContent>
                </Tooltip>

                <Separator orientation="vertical" className="mx-2 h-6 bg-chrome-border" />

                <Dialog open={showMeta} onOpenChange={setShowMeta}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-chrome-foreground hover:bg-chrome-hover">
                      <FileText className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Document Properties</DialogTitle>
                      <DialogDescription>
                        Edit the PDF metadata and information.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="title" className="text-right">Title</Label>
                        <Input
                          id="title"
                          className="col-span-3"
                          value={editor.doc?.meta.title}
                          onChange={(e) => editor.setMeta({ title: e.target.value })}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="author" className="text-right">Author</Label>
                        <Input
                          id="author"
                          className="col-span-3"
                          value={editor.doc?.meta.author}
                          onChange={(e) => editor.setMeta({ author: e.target.value })}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="subject" className="text-right">Subject</Label>
                        <Input
                          id="subject"
                          className="col-span-3"
                          value={editor.doc?.meta.subject}
                          onChange={(e) => editor.setMeta({ subject: e.target.value })}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={() => setShowMeta(false)}>Close</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Button variant="ghost" size="icon" className="text-chrome-foreground hover:bg-chrome-hover">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
    </TooltipProvider>
  );
}
