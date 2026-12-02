import { EditorApi } from "@/lib/pdf/useEditor";
import { useEffect, useRef } from "react";
import { renderPageToCanvas } from "@/lib/pdf/pdfjs";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Copy, RotateCw, X, ChevronLeft } from "lucide-react";

interface Props {
  editor: EditorApi;
  onClose?: () => void;
}

export function ThumbnailSidebar({ editor, onClose }: Props) {
  return (
    <aside className="flex w-64 flex-col border-r bg-white shadow-sm relative h-full">
      <div className="border-b p-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Pages ({editor.doc?.pages.length})
        </h2>
        {onClose && (
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-6 p-4">
          {editor.doc?.pages.map((page, index) => (
            <Thumbnail
              key={page.id}
              editor={editor}
              pageId={page.id}
              index={index}
            />
          ))}
        </div>
      </ScrollArea>

      <div className="border-t p-4 flex flex-col gap-2">
        <Button
          variant="outline"
          className="w-full"
          size="sm"
          onClick={() => editor.addBlankPage()}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Page
        </Button>
        <Button
          variant="outline"
          className="w-full"
          size="sm"
          onClick={() => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = ".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword";
            input.onchange = (e: any) => {
              const file = e.target.files?.[0];
              if (file) editor.insertPdf(file);
            };
            input.click();
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Insert PDF / Word
        </Button>
      </div>
    </aside>
  );
}

function Thumbnail({
  editor,
  pageId,
  index
}: {
  editor: EditorApi;
  pageId: string;
  index: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const active = editor.activePageId === pageId;
  const page = editor.doc?.pages.find(p => p.id === pageId);

  useEffect(() => {
    if (!editor.pdf || !canvasRef.current || !page) return;

    let cancelled = false;
    let activeRenderTask: any = null;

    // Pages in pdfjs are 1-indexed, but src might be null for blank pages
    if (page.src === null) {
      const ctx = canvasRef.current.getContext("2d");
      if (ctx) {
        canvasRef.current.width = 120;
        canvasRef.current.height = 160;
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, 120, 160);
      }
      return;
    }

    const render = async () => {
      try {
        const task = await renderPageToCanvas(
          editor.pdf!,
          page.src! + 1,
          canvasRef.current!,
          0.2, // low scale for thumbnail
          page.rotation
        );

        if (cancelled) {
          task?.cancel();
          return;
        }

        activeRenderTask = task;
        await task?.promise;
      } catch (err: any) {
        if (err.name !== "RenderingCancelledException") {
          console.error("PDF render error:", err);
        }
      }
    };

    render();

    return () => {
      cancelled = true;
      if (activeRenderTask) {
        activeRenderTask.cancel();
      }
    };
  }, [editor.pdf, page, page?.rotation]);

  return (
    <div className="group flex flex-col gap-2">
      <div
        className={cn(
          "relative cursor-pointer rounded-md border-2 p-1 transition-all",
          active ? "border-brand shadow-md" : "border-transparent hover:border-brand/30"
        )}
        onClick={() => editor.setActivePageId(pageId)}
      >
        <canvas
          ref={canvasRef}
          className="h-auto w-full rounded shadow-sm bg-white"
        />
        <div className="absolute right-2 top-2 hidden flex-col gap-1 group-hover:flex">
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7 shadow-sm"
            onClick={(e) => {
              e.stopPropagation();
              editor.rotatePage(pageId, 90);
            }}
          >
            <RotateCw className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7 shadow-sm"
            onClick={(e) => {
              e.stopPropagation();
              editor.duplicatePage(pageId);
            }}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7 shadow-sm text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              editor.deletePage(pageId);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <span className={cn(
        "text-center text-xs font-medium",
        active ? "text-brand" : "text-muted-foreground"
      )}>
        Page {index + 1}
      </span>
    </div>
  );
}
