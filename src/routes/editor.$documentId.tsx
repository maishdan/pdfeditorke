import { createFileRoute } from "@tanstack/react-router";
import { useEditor } from "@/lib/pdf/useEditor";
import { useEffect } from "react";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { ThumbnailSidebar } from "@/components/editor/ThumbnailSidebar";
import { PropertiesSidebar } from "@/components/editor/PropertiesSidebar";
import { PdfCanvas } from "@/components/editor/PdfCanvas";
import { Loader2, Menu, Settings2, BookOpen } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/editor/$documentId")({
  component: EditorPage,
});

function EditorPage() {
  const editor = useEditor();
  const isMobile = useIsMobile();
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);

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
    <div className="flex h-screen w-full flex-col overflow-hidden bg-canvas">
      <EditorToolbar editor={editor} />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Sidebar Triggers */}
        {isMobile && (
          <div className="absolute top-4 left-4 z-50 flex gap-2">
            <Sheet open={leftOpen} onOpenChange={setLeftOpen}>
              <SheetTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full shadow-md">
                  <BookOpen className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <ThumbnailSidebar editor={editor} onSelect={() => setLeftOpen(false)} />
              </SheetContent>
            </Sheet>

            <Sheet open={rightOpen} onOpenChange={setRightOpen}>
              <SheetTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full shadow-md">
                  <Settings2 className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-72">
                <PropertiesSidebar editor={editor} />
              </SheetContent>
            </Sheet>
          </div>
        )}

        {!isMobile && <ThumbnailSidebar editor={editor} />}

        <div className="flex flex-1 flex-col overflow-hidden">
          <main className="relative flex-1 overflow-auto p-4 md:p-8 flex justify-center items-start md:items-center">
            <div className={cn(
              "transition-all duration-300 transform origin-top",
              isMobile ? "scale-90" : "scale-100"
            )}>
              {editor.activePageId && <PdfCanvas key={editor.activePageId} editor={editor} />}
            </div>
          </main>

          {/* Footer */}
          <footer className="h-10 border-t bg-chrome flex items-center justify-between px-6 text-[11px] text-chrome-muted shrink-0">
            <div className="flex items-center gap-4">
              <img src="/pdf editor.png" alt="Logo" className="h-4 w-auto grayscale brightness-200 opacity-60" />
              <span>© 2026 PDF Editor Kenya</span>
              <Separator orientation="vertical" className="h-3 bg-chrome-border" />
              <span>Powered by <span className="font-semibold text-chrome-foreground">Online World Kenya</span></span>
            </div>
            <div className="flex items-center gap-6">
              <span>Contact: 0701460110</span>
              {editor.selected && (
                <span className="font-mono bg-chrome-hover px-2 py-0.5 rounded text-chrome-foreground">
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

        {!isMobile && <PropertiesSidebar editor={editor} />}
      </div>
    </div>
  );
}
