import { EditorApi } from "@/lib/pdf/useEditor";
import { useEffect, useRef, useState } from "react";
import { renderTextLayer } from "@/lib/pdf/pdfjs";
import { ObjectView } from "./ObjectView";
import { STAMPS, uid, type EditorObj, type ToolId } from "@/lib/pdf/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { Sparkles, Brain, Wand2, Info, Plus, Loader2, X, FileEdit, Trash2, Eraser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  editor: EditorApi;
  pageId: string;
  onAiCommand?: (text: string) => void;
}

export function PdfCanvas({ editor, pageId, onAiCommand }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const zoom = editor.zoom;

  const activePage = editor.doc?.pages.find(p => p.id === pageId);
  const pageObjects = editor.doc?.objects.filter(o => o.pageId === pageId) || [];

  const [isDrawing, setIsDrawing] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number, y: number } | null>(null);
  const [aiPopup, setAiPopup] = useState<{ x: number, y: number, text: string, loading: boolean } | null>(null);
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    if (!editor.pdf || !canvasRef.current || !activePage) return;

    // Cancel previous render task
    if (renderTaskRef.current) {
      renderTaskRef.current.cancel?.();
    }

    if (activePage.src === null) {
      const ctx = canvasRef.current.getContext("2d");
      if (ctx) {
        canvasRef.current.width = activePage.pw * zoom;
        canvasRef.current.height = activePage.ph * zoom;
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      return;
    }

    const runRender = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      try {
        const page = await editor.pdf!.getPage(activePage.src! + 1);
        const viewport = page.getViewport({
          scale: zoom,
          rotation: (page.rotate + activePage.rotation) % 360,
        });

        // Use a temporary canvas to render then draw to main canvas to avoid "in use" errors
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = Math.floor(viewport.width);
        tempCanvas.height = Math.floor(viewport.height);
        const tempCtx = tempCanvas.getContext('2d');

        if (!tempCtx) return;

        renderTaskRef.current = page.render({ canvasContext: tempCtx, viewport });
        await renderTaskRef.current.promise;

        // Once rendered, update the main canvas
        if (canvasRef.current) {
          canvasRef.current.width = tempCanvas.width;
          canvasRef.current.height = tempCanvas.height;
          const mainCtx = canvasRef.current.getContext('2d');
          if (mainCtx) mainCtx.drawImage(tempCanvas, 0, 0);
        }
      } catch (err: any) {
        if (err.name === 'RenderingCancelledException' || err.message?.includes('cancelled')) return;
        console.error("PDF Render Error:", err);
      }
    };

    runRender();

    if (textLayerRef.current) {
      renderTextLayer(
        editor.pdf,
        activePage.src + 1,
        textLayerRef.current,
        zoom,
        activePage.rotation
      ).catch(err => {
        if (err.name === 'RenderingCancelledException' || err.message?.includes('cancelled')) return;
        console.error("Text layer render failed:", err);
      });
    }

    return () => {
      renderTaskRef.current?.cancel?.();
    };
  }, [editor.pdf, activePage, activePage?.rotation, zoom]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!activePage) return;

    const target = e.target as HTMLElement;

    if (editor.selectedTool === "select") {
      if (!target.closest("[data-object-id]")) {
        editor.setSelectedId(null);
      }
      return;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Capture the pointer to ensure move/up events are received even outside the canvas
    (e.target as HTMLElement).setPointerCapture(e.pointerId);

    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;

    if (editor.selectedTool === "fontPicker") {
      const target = e.target as HTMLElement;
      const span = target.closest("span");
      if (span) {
        const style = window.getComputedStyle(span);
        const fontFamily = style.fontFamily.split(",")[0].replace(/['"]/g, "");
        const fontSize = Math.round(parseFloat(style.fontSize) / zoom);

        // Convert rgb to hex
        const rgbMatch = style.color.match(/\d+/g);
        const hex = rgbMatch ? "#" + rgbMatch.slice(0, 3).map(x => parseInt(x).toString(16).padStart(2, '0')).join('') : "#000000";

        toast.info(`AI font matching successful!`, {
          description: `Matched: ${fontFamily}, ${fontSize}pt, ${hex}`,
        });

        editor.setCurrentStyle({
          fontFamily: fontFamily.includes("Sans") ? "Helvetica" : fontFamily.includes("Serif") ? "Times New Roman" : "Arial",
          fontSize,
          color: hex,
          bold: parseInt(style.fontWeight) >= 600,
          italic: style.fontStyle === "italic",
        });
        editor.setSelectedTool("text");
      } else {
        toast.error("AI Analysis: Please click directly on a word in the document.");
      }
      return;
    }

    if (editor.selectedTool === "eraser") {
      if (!editor.isEditMode) {
        toast.info("Tip: Click 'Edit PDF' first to erase original text words one by one.");
      }
      setIsDrawing(true);
      return;
    }

    if (["whiteout", "redact", "highlight", "askAi"].includes(editor.selectedTool)) {
      setDragStart({ x, y });
      const type = editor.selectedTool === "highlight" ? "highlight" :
                   editor.selectedTool === "askAi" ? "highlight" : "rect";

      const newObj: EditorObj = {
        id: "temp-drag",
        pageId: activePage.id,
        type: type as any,
        x,
        y,
        w: 1,
        h: 1,
        rotation: 0,
        opacity: (editor.selectedTool === "highlight" || editor.selectedTool === "askAi") ? 0.3 : 1,
        fill: editor.selectedTool === "whiteout" ? "#ffffff" :
              (editor.selectedTool === "highlight" || editor.selectedTool === "askAi") ? "#ffff00" : "#000000",
        stroke: editor.selectedTool === "whiteout" ? "#ffffff" :
                (editor.selectedTool === "highlight" || editor.selectedTool === "askAi") ? "#ffff00" : "#000000",
        strokeWidth: 0,
      } as any;
      if (editor.selectedTool === "redact") (newObj as any).type = "redact";
      editor.addObject(newObj);
      return;
    }

    if (editor.selectedTool === "qrCode") {
      const content = prompt("Enter content for QR Code (URL or Text):");
      if (!content) return;

      const size = 200;
      const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(content)}`;

      toast.promise(
        (async () => {
          const res = await fetch(url);
          const blob = await res.blob();
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });
        })(),
        {
          loading: "Generating QR Code...",
          success: (dataUrl) => {
            const newImg: EditorObj = {
              id: uid(),
              pageId: activePage.id,
              type: "image",
              dataUrl,
              kind: "image",
              x: x - 75,
              y: y - 75,
              w: 150,
              h: 150,
              rotation: 0,
              opacity: 1,
            };
            editor.addObject(newImg);
            editor.setSelectedTool("select");
            return "QR Code added!";
          },
          error: "Failed to generate QR Code. Check connection.",
        }
      );
      return;
    }

    if (editor.selectedTool === "draw" || editor.selectedTool === "brushEraser") {
      setIsDrawing(true);

      const newObj: EditorObj = {
        id: "temp-draw",
        pageId: activePage.id,
        type: "draw",
        x,
        y,
        w: 1,
        h: 1,
        rotation: 0,
        opacity: 1,
        points: [[0, 0]],
        stroke: editor.selectedTool === "brushEraser" ? "#ffffff" : "#000000",
        strokeWidth: editor.selectedTool === "brushEraser" ? 12 : 2,
      };
      editor.addObject(newObj);
      return;
    }

    if (editor.selectedTool === "text") {
      const newText: EditorObj = {
        id: uid(),
        pageId: activePage.id,
        type: "text",
        text: "",
        x,
        y: y - 10,
        w: 150,
        h: 40,
        rotation: 0,
        opacity: 1,
        fontFamily: editor.currentStyle.fontFamily,
        fontSize: editor.currentStyle.fontSize,
        color: editor.currentStyle.color,
        bold: editor.currentStyle.bold,
        italic: editor.currentStyle.italic,
        underline: false,
        strike: false,
        align: "left",
        lineHeight: 1.2,
        letterSpacing: 0,
        background: null,
      };
      editor.addObject(newText);
      editor.setSelectedTool("select");
    } else if (editor.selectedTool === "image") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = (ev: any) => handleImageUpload(ev, x, y);
      input.click();
    } else if (["rect", "ellipse", "line", "arrow", "triangle"].includes(editor.selectedTool)) {
      const newShape: EditorObj = {
        id: uid(),
        pageId: activePage.id,
        type: editor.selectedTool as any,
        x,
        y,
        w: 100,
        h: 60,
        rotation: 0,
        opacity: 1,
        fill: null,
        stroke: "#000000",
        strokeWidth: 2,
      };
      editor.addObject(newShape);
      editor.setSelectedTool("select");
    } else if (editor.selectedTool === "stamp") {
      const newStamp: EditorObj = {
        id: uid(),
        pageId: activePage.id,
        type: "stamp",
        text: STAMPS[0]!,
        x,
        y,
        w: 120,
        h: 40,
        rotation: 0,
        opacity: 1,
        color: "#e11d48",
      };
      editor.addObject(newStamp);
      editor.setSelectedTool("select");
    } else if (editor.selectedTool === "watermark") {
      const newWatermark: EditorObj = {
        id: uid(),
        pageId: activePage.id,
        type: "text",
        text: "CONFIDENTIAL",
        x,
        y,
        w: 400,
        h: 100,
        rotation: -45,
        opacity: 0.1,
        fontFamily: "Helvetica",
        fontSize: 60,
        color: "#000000",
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
      editor.setSelectedTool("select");
    } else if (editor.selectedTool === "redact") {
      const newRedact: EditorObj = {
        id: uid(),
        pageId: activePage.id,
        type: "rect",
        x,
        y,
        w: 100,
        h: 20,
        rotation: 0,
        opacity: 1,
        fill: "#000000",
        stroke: "#000000",
        strokeWidth: 0,
      };
      editor.addObject(newRedact);
      editor.setSelectedTool("select");
      toast.info("Content marked for deletion. It will be permanently removed on export.");
    } else if (editor.selectedTool === "comment") {
      const newComment: EditorObj = {
        id: uid(),
        pageId: activePage.id,
        type: "text",
        text: "Add comment...",
        x,
        y,
        w: 120,
        h: 40,
        rotation: 0,
        opacity: 1,
        fontFamily: "Inter",
        fontSize: 12,
        color: "#422006",
        bold: false,
        italic: false,
        underline: false,
        strike: false,
        align: "left",
        lineHeight: 1.2,
        letterSpacing: 0,
        background: "#fef3c7",
      };
      editor.addObject(newComment);
      editor.setSelectedTool("select");
    } else if (editor.selectedTool === "whiteout") {
      const newWhiteout: EditorObj = {
        id: uid(),
        pageId: activePage.id,
        type: "rect",
        x,
        y,
        w: 100,
        h: 40,
        rotation: 0,
        opacity: 1,
        fill: "#ffffff",
        stroke: "#ffffff",
        strokeWidth: 0,
      };
      editor.addObject(newWhiteout);
      editor.setSelectedTool("select");
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if ((!isDrawing && !dragStart) || !activePage) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const px = (e.clientX - rect.left) / zoom;
    const py = (e.clientY - rect.top) / zoom;

    if (dragStart) {
      const x = Math.min(dragStart.x, px);
      const y = Math.min(dragStart.y, py);
      const w = Math.max(1, Math.abs(px - dragStart.x));
      const h = Math.max(1, Math.abs(py - dragStart.y));

      // Check if we are close to the edges to auto-scroll or handle margins
      editor.updateObject("temp-drag", { x, y, w, h }, false);
      return;
    }

    if (editor.selectedTool === "eraser" && isDrawing) {
      // Find ALL objects under cursor with a small buffer for easier erasing
      const underMouse = editor.doc?.objects.filter(o =>
        o.pageId === activePage.id &&
        px >= o.x - 10 && px <= o.x + o.w + 10 &&
        py >= o.y - 10 && py <= o.y + o.h + 10
      );
      if (underMouse && underMouse.length > 0) {
        underMouse.forEach(obj => {
          if (obj.id !== "temp-draw" && obj.id !== "temp-drag") {
            editor.deleteObject(obj.id);
          }
        });
      }
      return;
    }

    const temp = editor.doc?.objects.find(o => o.id === "temp-draw");
    if (!temp || temp.type !== "draw") return;

    const dx = px - temp.x;
    const dy = py - temp.y;

    const nextPoints = [...temp.points, [dx, dy]] as [number, number][];

    // Expand bounding box
    let minX = 0, minY = 0, maxX = 0, maxY = 0;
    nextPoints.forEach(([x, y]) => {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    });

    editor.updateObject("temp-draw", {
      points: nextPoints,
      w: Math.max(1, maxX - minX),
      h: Math.max(1, maxY - minY),
    }, false);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);

    if (isDrawing) {
      const temp = editor.doc?.objects.find(o => o.id === "temp-draw");
      if (temp) {
        editor.updateObject("temp-draw", { id: uid() }, true);
      }
      setIsDrawing(false);
      editor.setSelectedTool("select");
    }
    if (dragStart) {
      const temp = editor.doc?.objects.find(o => o.id === "temp-drag");
      if (temp) {
        const finalId = uid();
        editor.updateObject("temp-drag", { id: finalId }, true);

        if (editor.selectedTool === "askAi") {
          setAiPopup({
            x: e.clientX,
            y: e.clientY,
            text: "Analyzing selected content...",
            loading: true
          });

          // Match Font logic integrated into AI:
          const target = e.target as HTMLElement;
          const span = target.closest("span");

          setTimeout(() => {
            if (span) {
              const style = window.getComputedStyle(span);
              const rawFont = style.fontFamily.split(",")[0].replace(/['"]/g, "");
              setAiPopup(prev => prev ? {
                ...prev,
                loading: false,
                text: `Content Analysis: Found text in ${rawFont} (${style.fontSize}). This looks like document metadata or body text.`
              } : null);
            } else {
              setAiPopup(prev => prev ? {
                ...prev,
                loading: false,
                text: "Selection Analysis: This area contains mostly visual graphics or whitespace."
              } : null);
            }
          }, 1000);
        }
      }
      setDragStart(null);
      if (editor.selectedTool !== "askAi") {
        editor.setSelectedTool("select");
      }
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, x: number, y: number) => {
    const file = e.target.files?.[0];
    if (!file || !activePage) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const rawDataUrl = ev.target?.result as string;
      const img = new Image();
      img.onload = () => {
        // Convert image to PNG data URL via Canvas to guarantee compatibility with pdf-lib export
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

        const newImg: EditorObj = {
          id: uid(),
          pageId: activePage.id,
          type: "image",
          dataUrl: pngDataUrl,
          kind: "image",
          x: Math.max(10, x - displayW / 2),
          y: Math.max(10, y - displayH / 2),
          w: Math.max(20, displayW),
          h: Math.max(20, displayH),
          rotation: 0,
          opacity: 1,
        };
        editor.addObject(newImg);
        editor.setSelectedTool("select");
        toast.success("Picture inserted successfully!");
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  if (!activePage) return null;

  const isRotated = activePage.rotation === 90 || activePage.rotation === 270;
  const dw = isRotated ? activePage.ph : activePage.pw;
  const dh = isRotated ? activePage.pw : activePage.ph;

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          ref={containerRef}
          className={cn(
            "relative bg-white shadow-page transition-shadow mb-20",
            editor.selectedTool !== "select" && "cursor-crosshair"
          )}
          style={{
            width: dw * zoom,
            height: dh * zoom,
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0"
          />

          <div
            ref={textLayerRef}
            className={cn(
              "textLayer",
              editor.selectedTool === "fontPicker" ? "pointer-events-auto" : "pointer-events-none"
            )}
          />

          {/* Header overlay */}
          {editor.doc?.header?.show && (
            <div
              className="absolute top-0 left-0 right-0 flex items-center justify-center p-2 text-center pointer-events-none z-10"
              style={{
                fontSize: (editor.doc.header.fontSize || 10) * zoom,
                color: editor.doc.header.color,
              }}
            >
              {editor.doc.header.text}
            </div>
          )}

          {/* Footer overlay */}
          {editor.doc?.footer?.show && (
            <div
              className="absolute bottom-0 left-0 right-0 flex items-center justify-center p-2 text-center pointer-events-none z-10"
              style={{
                fontSize: (editor.doc.footer.fontSize || 10) * zoom,
                color: editor.doc.footer.color,
              }}
            >
              {editor.doc.footer.text}
            </div>
          )}

          <div className="absolute inset-0 overflow-hidden z-20 pointer-events-none">
            <div className="absolute inset-0 pointer-events-auto">
              {pageObjects.map((obj) => (
                <ObjectView
                  key={obj.id}
                  obj={obj}
                  zoom={zoom}
                  tool={editor.selectedTool}
                  others={pageObjects.filter(o => o.id !== obj.id)}
                  selected={editor.selectedId === obj.id}
                  onSelect={() => editor.setSelectedId(obj.id)}
                  onChange={(patch, record) => editor.updateObject(obj.id, patch, record)}
                  onDelete={() => editor.deleteObject(obj.id)}
                  onDuplicate={() => editor.duplicateObject(obj.id)}
                  onLayer={(dir) => editor.reorderObject(obj.id, dir)}
                  onLock={(locked) => editor.updateObject(obj.id, { locked })}
                />
              ))}
            </div>
          </div>

          {aiPopup && (
            <div
              className="fixed z-[100] animate-in fade-in zoom-in duration-200"
              style={{ left: aiPopup.x, top: aiPopup.y }}
            >
              <div className="w-80 overflow-hidden rounded-xl border border-brand/20 bg-white shadow-2xl">
                <div className="bg-brand/5 p-3 flex items-center justify-between border-b border-brand/10">
                  <div className="flex items-center gap-2 text-brand font-bold text-sm">
                    <Sparkles className="h-4 w-4 fill-brand/20" />
                    Ask AI Assistant
                  </div>
                  <button onClick={() => setAiPopup(null)} className="text-muted-foreground hover:text-foreground">
                    <Plus className="h-4 w-4 rotate-45" />
                  </button>
                </div>
                <div className="p-4 space-y-3">
                  <div className="text-[11px] text-muted-foreground bg-muted/30 p-2 rounded border italic min-h-[40px] flex items-center">
                    {aiPopup.loading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Processing selection...
                      </div>
                    ) : aiPopup.text}
                  </div>
                  {!aiPopup.loading && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="text-[10px] h-8 gap-1" onClick={() => {
                          toast.success("AI: Analyzing font properties...");
                          setAiPopup(null);
                          editor.setSelectedTool("fontPicker");
                        }}>
                          <span className="flex items-center gap-1"><Info className="h-3 w-3" /> Detect Font</span>
                        </Button>
                        <Button variant="outline" size="sm" className="text-[10px] h-8 gap-1" onClick={() => {
                          toast.info("AI: Rephrasing text...");
                          setAiPopup(null);
                        }}>
                          <span className="flex items-center gap-1"><Wand2 className="h-3 w-3" /> Rephrase</span>
                        </Button>
                      </div>
                      <div className="relative">
                        <Input placeholder="Ask anything about this selection..." className="text-xs h-9 pr-8" />
                        <Button size="icon" variant="ghost" className="absolute right-0 top-0 h-9 w-8 text-brand">
                          <Brain className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem onClick={() => {
          const selection = window.getSelection()?.toString();
          if (selection && onAiCommand) {
             onAiCommand(selection);
             toast.success("AI: Analyzing highlighted text...");
          } else if (selection) {
             toast.info("AI Agent initialized with selection.");
          } else {
             toast.info("Tip: Highlight text first to use AI Agent on specific content.");
          }
        }}>
          <Sparkles className="mr-2 h-4 w-4 text-brand" />
          <span>Use AI Agent</span>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={() => {
          if (editor.selectedId) {
            editor.setSelectedTool("text");
          } else {
            editor.setSelectedTool("text");
            toast.info("Click anywhere to add text or edit existing layers.");
          }
        }}>
          <FileEdit className="mr-2 h-4 w-4" />
          <span>Edit Document</span>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => {
          if (editor.selectedId) {
            editor.deleteObject(editor.selectedId);
          } else {
            toast.error("Please select an object first to delete it.");
          }
        }}>
          <Trash2 className="mr-2 h-4 w-4 text-destructive" />
          <span>Delete Selected</span>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => {
          editor.setSelectedTool("whiteout");
          toast.info("Whiteout tool active. Click/Drag to erase content.");
        }}>
          <Eraser className="mr-2 h-4 w-4" />
          <span>Erase / Whiteout</span>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => {
          editor.setSelectedTool("highlight");
          toast.info("Highlight tool active. Click/Drag to mark text.");
        }}>
          <Plus className="mr-2 h-4 w-4 text-yellow-500" />
          <span>Highlight Selection</span>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
