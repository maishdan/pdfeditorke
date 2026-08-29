import { EditorApi } from "@/lib/pdf/useEditor";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { FONTS, STAMPS } from "@/lib/pdf/types";
import { Button } from "@/components/ui/button";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Maximize2,
  X,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

import { Switch } from "@/components/ui/switch";

interface Props {
  editor: EditorApi;
  onClose?: () => void;
}

export function PropertiesSidebar({ editor, onClose }: Props) {
  const selected = editor.selected;

  if (!selected) {
    return (
      <aside className="w-72 border-l bg-white shadow-sm flex flex-col relative animate-in slide-in-from-right duration-300">
        <div className="border-b p-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Document Settings
          </h2>
          {onClose && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-6">
            {/* Header Settings */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="font-bold">Header</Label>
                <Switch
                  checked={editor.doc?.header?.show}
                  onCheckedChange={(v) => editor.setHeader({ show: v })}
                />
              </div>

              {editor.doc?.header?.show && (
                <div className="space-y-3 pl-2 border-l-2 border-brand/20">
                  <div className="space-y-2">
                    <Label>Header Text</Label>
                    <Input
                      value={editor.doc.header.text}
                      onChange={(e) => editor.setHeader({ text: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Size</Label>
                      <Input
                        type="number"
                        value={editor.doc.header.fontSize}
                        onChange={(e) => editor.setHeader({ fontSize: Number(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Color</Label>
                      <Input
                        type="color"
                        className="h-9 p-1"
                        value={editor.doc.header.color}
                        onChange={(e) => editor.setHeader({ color: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            <Separator />

            {/* Footer Settings */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="font-bold">Footer</Label>
                <Switch
                  checked={editor.doc?.footer?.show}
                  onCheckedChange={(v) => editor.setFooter({ show: v })}
                />
              </div>

              {editor.doc?.footer?.show && (
                <div className="space-y-3 pl-2 border-l-2 border-brand/20">
                  <div className="space-y-2">
                    <Label>Footer Text</Label>
                    <Input
                      value={editor.doc.footer.text}
                      onChange={(e) => editor.setFooter({ text: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Size</Label>
                      <Input
                        type="number"
                        value={editor.doc.footer.fontSize}
                        onChange={(e) => editor.setFooter({ fontSize: Number(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Color</Label>
                      <Input
                        type="color"
                        className="h-9 p-1"
                        value={editor.doc.footer.color}
                        onChange={(e) => editor.setFooter({ color: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            <Separator />

            {/* Page Layout Settings */}
            <section className="space-y-4">
              <Label className="font-bold flex items-center gap-2">
                <Maximize2 className="h-4 w-4" />
                Page Layout
              </Label>

              <div className="space-y-2">
                <Label className="text-[10px]">Page Preset</Label>
                <Select
                  onValueChange={(v) => {
                    if (!editor.activePageId) return;
                    const [w, h] = v.split("x").map(Number);
                    if (w && h) editor.setPageSize(editor.activePageId, w, h);
                  }}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Choose Size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="595x841">A4 (Standard)</SelectItem>
                    <SelectItem value="612x792">Letter</SelectItem>
                    <SelectItem value="612x1008">Legal</SelectItem>
                    <SelectItem value="420x595">A5</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="space-y-2">
                  <Label className="text-[10px]">Width (pt)</Label>
                  <Input
                    type="number"
                    className="h-8 text-xs"
                    value={Math.round(editor.doc?.pages.find(p => p.id === editor.activePageId)?.pw || 0)}
                    onChange={(e) => {
                      const page = editor.doc?.pages.find(p => p.id === editor.activePageId);
                      if (editor.activePageId && page) {
                        editor.setPageSize(editor.activePageId, Number(e.target.value), page.ph);
                      }
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px]">Height (pt)</Label>
                  <Input
                    type="number"
                    className="h-8 text-xs"
                    value={Math.round(editor.doc?.pages.find(p => p.id === editor.activePageId)?.ph || 0)}
                    onChange={(e) => {
                      const page = editor.doc?.pages.find(p => p.id === editor.activePageId);
                      if (editor.activePageId && page) {
                        editor.setPageSize(editor.activePageId, page.pw, Number(e.target.value));
                      }
                    }}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm" className="text-xs" onClick={() => editor.setZoom(1)}>
                  Original Size
                </Button>
                <Button variant="outline" size="sm" className="text-xs" onClick={() => {
                  const winWidth = window.innerWidth - 400; // rough sidebar width
                  const pageWidth = editor.doc?.pages.find(p => p.id === editor.activePageId)?.pw || 595;
                  editor.setZoom(winWidth / pageWidth);
                }}>
                  Fit to Workspace
                </Button>
              </div>
            </section>

            <Separator />

            <div className="text-center p-4">
              <div className="rounded-full bg-muted p-4 mb-4 mx-auto w-fit">
                <ChevronUp className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-sm">Select an object</h3>
              <p className="text-xs text-muted-foreground mt-2">
                Click on any text, image or shape to edit its specific properties.
              </p>
            </div>
          </div>
        </ScrollArea>
      </aside>
    );
  }

  return (
    <aside className="w-72 border-l bg-white shadow-sm flex flex-col relative animate-in slide-in-from-right duration-300">
      <div className="border-b p-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Properties
        </h2>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => editor.duplicateObject(selected.id)}>
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => editor.deleteObject(selected.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" className="h-8 w-8 ml-1" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Common Properties */}
          <section className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>X Position</Label>
                <Input
                  type="number"
                  value={Math.round(selected.x)}
                  onChange={(e) => editor.updateObject(selected.id, { x: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Y Position</Label>
                <Input
                  type="number"
                  value={Math.round(selected.y)}
                  onChange={(e) => editor.updateObject(selected.id, { y: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Width</Label>
                <Input
                  type="number"
                  value={Math.round(selected.w)}
                  onChange={(e) => editor.updateObject(selected.id, { w: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Height</Label>
                <Input
                  type="number"
                  value={Math.round(selected.h)}
                  onChange={(e) => editor.updateObject(selected.id, { h: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Opacity</Label>
                <span className="text-xs font-mono">{Math.round(selected.opacity * 100)}%</span>
              </div>
              <Slider
                value={[selected.opacity * 100]}
                max={100}
                step={1}
                onValueChange={([v]) => editor.updateObject(selected.id, { opacity: v / 100 })}
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Rotation</Label>
                <span className="text-xs font-mono">{selected.rotation}°</span>
              </div>
              <Slider
                value={[selected.rotation]}
                min={0}
                max={360}
                step={1}
                onValueChange={([v]) => editor.updateObject(selected.id, { rotation: v })}
              />
            </div>
          </section>

          <Separator />

          {/* Type Specific Properties */}
          {selected.type === "text" && (
            <section className="space-y-4">
              <div className="space-y-2">
                <Label>Font Family</Label>
                <Select
                  value={selected.fontFamily}
                  onValueChange={(v) => editor.updateObject(selected.id, { fontFamily: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONTS.map(f => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Font Size</Label>
                <Input
                  type="number"
                  value={selected.fontSize}
                  onChange={(e) => editor.updateObject(selected.id, { fontSize: Number(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label>Text Color</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    className="w-12 p-1"
                    value={selected.color}
                    onChange={(e) => editor.updateObject(selected.id, { color: e.target.value })}
                  />
                  <Input
                    type="text"
                    value={selected.color}
                    onChange={(e) => editor.updateObject(selected.id, { color: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                <Button
                  variant={selected.bold ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => editor.updateObject(selected.id, { bold: !selected.bold })}
                >
                  <Bold className="h-4 w-4" />
                </Button>
                <Button
                  variant={selected.italic ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => editor.updateObject(selected.id, { italic: !selected.italic })}
                >
                  <Italic className="h-4 w-4" />
                </Button>
                <Button
                  variant={selected.underline ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => editor.updateObject(selected.id, { underline: !selected.underline })}
                >
                  <Underline className="h-4 w-4" />
                </Button>
                <Button
                  variant={selected.strike ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => editor.updateObject(selected.id, { strike: !selected.strike })}
                >
                  <Strikethrough className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex gap-1">
                <Button
                  variant={selected.align === "left" ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => editor.updateObject(selected.id, { align: "left" })}
                >
                  <AlignLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant={selected.align === "center" ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => editor.updateObject(selected.id, { align: "center" })}
                >
                  <AlignCenter className="h-4 w-4" />
                </Button>
                <Button
                  variant={selected.align === "right" ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => editor.updateObject(selected.id, { align: "right" })}
                >
                  <AlignRight className="h-4 w-4" />
                </Button>
              </div>
            </section>
          )}

          {selected.type === "stamp" && (
            <section className="space-y-4">
              <div className="space-y-2">
                <Label>Stamp Text</Label>
                <Select
                  value={selected.text}
                  onValueChange={(v) => editor.updateObject(selected.id, { text: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STAMPS.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Input
                  type="color"
                  value={selected.color}
                  onChange={(e) => editor.updateObject(selected.id, { color: e.target.value })}
                />
              </div>
            </section>
          )}

          {["rect", "ellipse", "line", "arrow", "draw"].includes(selected.type) && (
            <section className="space-y-4">
              {"stroke" in selected && (
                <div className="space-y-2">
                  <Label>Stroke Color</Label>
                  <Input
                    type="color"
                    value={selected.stroke}
                    onChange={(e) => editor.updateObject(selected.id, { stroke: e.target.value })}
                  />
                </div>
              )}
              {"strokeWidth" in selected && (
                <div className="space-y-2">
                  <Label>Stroke Width</Label>
                  <Input
                    type="number"
                    value={selected.strokeWidth}
                    onChange={(e) => editor.updateObject(selected.id, { strokeWidth: Number(e.target.value) })}
                  />
                </div>
              )}
              {"fill" in selected && (
                <div className="space-y-2">
                  <Label>Fill Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      className="w-12 p-1"
                      value={selected.fill || "#ffffff"}
                      onChange={(e) => editor.updateObject(selected.id, { fill: e.target.value })}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => editor.updateObject(selected.id, { fill: selected.fill ? null : "#ffffff" })}
                    >
                      {selected.fill ? "Remove Fill" : "Add Fill"}
                    </Button>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </ScrollArea>

      <div className="border-t p-4 flex flex-col gap-2">
        <Button variant="outline" size="sm" onClick={() => editor.reorderObject(selected.id, "front")}>
          <ChevronUp className="mr-2 h-4 w-4" />
          Bring to Front
        </Button>
        <Button variant="outline" size="sm" onClick={() => editor.reorderObject(selected.id, "back")}>
          <ChevronDown className="mr-2 h-4 w-4" />
          Send to Back
        </Button>
      </div>
    </aside>
  );
}
