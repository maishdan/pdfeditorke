import { createFileRoute } from "@tanstack/react-router";
import { useEditor } from "@/lib/pdf/useEditor";
import { useEffect, useState } from "react";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { ThumbnailSidebar } from "@/components/editor/ThumbnailSidebar";
import { PropertiesSidebar } from "@/components/editor/PropertiesSidebar";
import { PdfCanvas } from "@/components/editor/PdfCanvas";
import { Loader2, Settings2, BookOpen, ChevronLeft, ChevronUp, ChevronDown, MessageCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { ToolId } from "@/lib/pdf/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const Route = createFileRoute("/editor/$documentId")({
  validateSearch: (search: Record<string, unknown>): { tool?: ToolId; mode?: "edit" } => {
    return {
      tool: (search.tool as ToolId) || undefined,
      mode: (search.mode as "edit") || undefined,
    };
  },
  component: EditorPage,
});

function EditorPage() {
  const { tool, mode } = Route.useSearch();
  const editor = useEditor();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (tool) {
      editor.setSelectedTool(tool);
    }
    if (mode === "edit" && editor.activePageId && !editor.isEditMode) {
      editor.makeEditable(editor.activePageId);
    }
  }, [tool, mode, editor.activePageId]);
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [desktopThumbnailsOpen, setDesktopThumbnailsOpen] = useState(true);
  const [desktopSettingsOpen, setDesktopSettingsOpen] = useState(true);

  // Scroll to active page when changed from sidebar
  useEffect(() => {
    if (editor.activePageId) {
      const el = document.getElementById(`page-${editor.activePageId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [editor.activePageId]);

  // Observer to update active page while scrolling
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageId = entry.target.id.replace('page-', '');
            if (pageId !== editor.activePageId) {
              editor.setActivePageId(pageId);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    const pages = document.querySelectorAll('[id^="page-"]');
    pages.forEach(p => observer.observe(p));

    return () => observer.disconnect();
  }, [editor.doc?.pages.length]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;

      if (isCtrl && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) editor.redo();
        else editor.undo();
      }
      if (isCtrl && e.key.toLowerCase() === "y") {
        e.preventDefault();
        editor.redo();
      }
      if (isCtrl && e.key.toLowerCase() === "c") {
        editor.copy();
      }
      if (isCtrl && e.key.toLowerCase() === "v") {
        editor.paste();
      }
      if (isCtrl && e.key.toLowerCase() === "x") {
        editor.cut();
      }
      if (isCtrl && e.key.toLowerCase() === "d") {
        e.preventDefault();
        if (editor.selectedId) editor.duplicateObject(editor.selectedId);
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        // Only delete if not in an input/textarea
        if (
          document.activeElement?.tagName !== "INPUT" &&
          document.activeElement?.tagName !== "TEXTAREA"
        ) {
          if (editor.selectedId) editor.deleteObject(editor.selectedId);
        }
      }
      if (e.key === "Escape") {
        editor.setSelectedTool("select");
        editor.setSelectedId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    editor.undo,
    editor.redo,
    editor.copy,
    editor.paste,
    editor.cut,
    editor.duplicateObject,
    editor.deleteObject,
    editor.setSelectedTool,
    editor.setSelectedId,
    editor.selectedId,
  ]);

  if (editor.restoring || editor.loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-canvas">
        <Loader2 className="h-12 w-12 animate-spin text-brand" />
        <p className="text-lg font-medium text-chrome-muted">
          {editor.loading || "Restoring session..."}
        </p>
      </div>
    );
  }

  if (!editor.doc) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-canvas">
        <h2 className="text-2xl font-bold">No document loaded</h2>
        <p className="text-muted-foreground">Please go back to the dashboard and upload a PDF.</p>
        <a href="/" className="text-brand hover:underline">Go to Dashboard</a>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-canvas text-foreground">
      <EditorToolbar editor={editor} />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar Toggle for Desktop (Left) */}
        {!isMobile && !desktopThumbnailsOpen && (
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-4 left-4 z-50 rounded-full shadow-lg border border-brand/20 bg-white"
            onClick={() => setDesktopThumbnailsOpen(true)}
          >
            <BookOpen className="h-5 w-5 text-brand" />
          </Button>
        )}

        {/* Sidebar Toggle for Desktop (Right) */}
        {!isMobile && !desktopSettingsOpen && (
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-4 right-4 z-50 rounded-full shadow-lg border border-brand/20 bg-white"
            onClick={() => setDesktopSettingsOpen(true)}
          >
            <Settings2 className="h-5 w-5 text-brand" />
          </Button>
        )}

        {/* Mobile Sidebar Triggers */}
        {isMobile && (
          <div className="absolute top-4 left-4 z-50 flex gap-2">
            <Sheet open={leftOpen} onOpenChange={setLeftOpen}>
              <SheetTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full shadow-md bg-white border border-brand/10">
                  <BookOpen className="h-5 w-5 text-brand" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <ThumbnailSidebar editor={editor} onClose={() => setLeftOpen(false)} />
              </SheetContent>
            </Sheet>

            <Sheet open={rightOpen} onOpenChange={setRightOpen}>
              <SheetTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full shadow-md bg-white border border-brand/10">
                  <Settings2 className="h-5 w-5 text-brand" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-72">
                <PropertiesSidebar editor={editor} onClose={() => setRightOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
        )}

        {!isMobile && desktopThumbnailsOpen && (
          <div className="relative h-full animate-in slide-in-from-left duration-300">
             <ThumbnailSidebar editor={editor} onClose={() => setDesktopThumbnailsOpen(false)} />
          </div>
        )}

        <div className="flex flex-1 flex-col overflow-hidden">
          <main className="relative flex-1 overflow-auto p-4 md:p-12 scroll-smooth bg-canvas/50">
            <div className="flex flex-col items-center gap-16 pb-32 min-w-fit mx-auto w-full">
              {editor.doc?.pages.map((page) => (
                <div
                  key={page.id}
                  id={`page-${page.id}`}
                  className={cn(
                    "transition-all duration-500 transform origin-top shadow-2xl relative",
                    isMobile ? "scale-95" : "scale-100",
                    editor.activePageId === page.id ? "ring-[6px] ring-brand/20 rounded-sm" : ""
                  )}
                >
                  <PdfCanvas editor={editor} pageId={page.id} />
                </div>
              ))}
            </div>
          </main>

          {/* Floating Page Navigator */}
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-40 bg-white/90 backdrop-blur border border-brand/20 shadow-2xl rounded-full px-4 py-1.5 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Button
               variant="ghost"
               size="icon"
               className="h-8 w-8 rounded-full"
               disabled={!editor.doc || editor.doc.pages.indexOf(editor.doc.pages.find(p => p.id === editor.activePageId)!) === 0}
               onClick={() => {
                 const idx = editor.doc!.pages.findIndex(p => p.id === editor.activePageId);
                 if (idx > 0) editor.setActivePageId(editor.doc!.pages[idx-1]!.id);
               }}
            >
              <ChevronUp className="h-4 w-4" />
            </Button>
            <div className="text-[11px] font-bold text-brand min-w-[60px] text-center uppercase tracking-tighter">
              Page {editor.doc?.pages.findIndex(p => p.id === editor.activePageId)! + 1} of {editor.doc?.pages.length}
            </div>
            <Button
               variant="ghost"
               size="icon"
               className="h-8 w-8 rounded-full"
               disabled={!editor.doc || editor.doc.pages.indexOf(editor.doc.pages.find(p => p.id === editor.activePageId)!) === editor.doc.pages.length - 1}
               onClick={() => {
                 const idx = editor.doc!.pages.findIndex(p => p.id === editor.activePageId);
                 if (idx < editor.doc!.pages.length - 1) editor.setActivePageId(editor.doc!.pages[idx+1]!.id);
               }}
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>

          {/* Footer */}
          <footer className="h-10 border-t bg-chrome flex items-center justify-between px-6 text-[10px] text-chrome-muted shrink-0">
            <div className="flex items-center gap-4">
              <div className="bg-white/10 p-1 rounded-sm">
                <img src="/pdf editor.png" alt="Logo" className="h-3 w-auto brightness-0 invert opacity-50" />
              </div>
              <span>© 2026 PDF Editor Kenya</span>
              <Separator orientation="vertical" className="h-3 bg-chrome-border" />
              <span>powered by <i className="font-semibold text-chrome-foreground">my world africa</i></span>
            </div>
            <div className="flex items-center gap-6 font-bold">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a href="https://wa.me/254701460110" target="_blank" rel="noreferrer" className="flex items-center justify-center hover:scale-110 transition-transform">
                      <img src="/whatsapp.jfif" alt="WhatsApp" className="h-5 w-5 rounded-full" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>WhatsApp Support</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              {editor.selected && (
                <span className="font-mono bg-chrome-hover px-2 py-0.5 rounded text-chrome-foreground hidden md:inline">
                  OBJ: {editor.selected.type.toUpperCase()} | X: {Math.round(editor.selected.x)} Y: {Math.round(editor.selected.y)}
                </span>
              )}
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                <span className="uppercase tracking-widest font-bold text-[9px]">Live Workspace</span>
              </div>
            </div>
          </footer>
        </div>

        {!isMobile && desktopSettingsOpen && (
          <PropertiesSidebar
            editor={editor}
            onClose={() => setDesktopSettingsOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
