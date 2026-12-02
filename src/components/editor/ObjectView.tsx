import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";
import type { EditorObj } from "@/lib/pdf/types";

interface Props {
  obj: EditorObj;
  zoom: number;
  selected: boolean;
  tool: string;
  others: EditorObj[];
  onSelect: () => void;
  onChange: (patch: Partial<EditorObj>, record?: boolean) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayer: (dir: "front" | "back") => void;
  onLock: (locked: boolean) => void;
}

const HANDLES = [
  ["nw", "-top-1.5 -left-1.5 cursor-nwse-resize"],
  ["n", "-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize"],
  ["ne", "-top-1.5 -right-1.5 cursor-nesw-resize"],
  ["e", "top-1/2 -translate-y-1/2 -right-1.5 cursor-ew-resize"],
  ["se", "-bottom-1.5 -right-1.5 cursor-nwse-resize"],
  ["s", "-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize"],
  ["sw", "-bottom-1.5 -left-1.5 cursor-nesw-resize"],
  ["w", "top-1/2 -translate-y-1/2 -left-1.5 cursor-ew-resize"],
] as const;

export function ObjectView({
  obj,
  zoom,
  selected,
  tool,
  others,
  onSelect,
  onChange,
  onDelete,
  onDuplicate,
  onLayer,
  onLock,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [alignment, setAlignment] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) textRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [menu]);

  const startDrag = (e: React.PointerEvent) => {
    if (editing || obj.locked) return;
    e.stopPropagation();

    if (tool === "eraser") {
      onDelete();
      return;
    }

    onSelect();
    if (e.button !== 0) return;

    const target = e.currentTarget as HTMLElement;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {
      /* fallback */
    }

    const sx = e.clientX;
    const sy = e.clientY;
    const ox = obj.x;
    const oy = obj.y;
    let moved = false;

    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / zoom;
      const dy = (ev.clientY - sy) / zoom;

      if (!moved && Math.hypot(dx, dy) < 2) return;
      moved = true;

      let nextX = ox + dx;
      let nextY = oy + dy;
      let snapX = false;
      let snapY = false;
      const SNAP_THRESHOLD = 5;

      for (const other of others) {
        if (Math.abs(nextX - other.x) < SNAP_THRESHOLD) {
          nextX = other.x;
          snapX = true;
        }
        if (Math.abs(nextY - other.y) < SNAP_THRESHOLD) {
          nextY = other.y;
          snapY = true;
        }
      }

      setAlignment({ x: snapX, y: snapY });
      onChange({ x: nextX, y: nextY }, false);
    };

    const up = (ev: PointerEvent) => {
      try {
        target.releasePointerCapture(ev.pointerId);
      } catch {
        /* fallback */
      }
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setAlignment({ x: false, y: false });
      if (moved) onChange({}, true);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const startResize = (e: React.PointerEvent, handle: string) => {
    if (obj.locked) return;
    e.stopPropagation();
    if (e.button !== 0) return;

    const target = e.currentTarget as HTMLElement;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {
      /* fallback */
    }

    const sx = e.clientX;
    const sy = e.clientY;
    const { x, y, w, h } = obj;
    const aspect = w / Math.max(1, h);

    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / zoom;
      const dy = (ev.clientY - sy) / zoom;

      let nx = x;
      let ny = y;
      let nw = w;
      let nh = h;

      const isCorner = ["nw", "ne", "sw", "se"].includes(handle);
      const keepAspect = isCorner && obj.type === "image";

      if (handle.includes("e")) {
        nw = Math.max(15, w + dx);
        if (keepAspect) nh = Math.max(15, nw / aspect);
      }
      if (handle.includes("s")) {
        nh = Math.max(15, h + dy);
        if (keepAspect && !handle.includes("e") && !handle.includes("w")) {
          nw = Math.max(15, nh * aspect);
        }
      }
      if (handle.includes("w")) {
        nw = Math.max(15, w - dx);
        nx = x + (w - nw);
        if (keepAspect) nh = Math.max(15, nw / aspect);
      }
      if (handle.includes("n")) {
        nh = Math.max(15, h - dy);
        ny = y + (h - nh);
        if (keepAspect && !handle.includes("e") && !handle.includes("w")) {
          nw = Math.max(15, nh * aspect);
        }
      }

      const SNAP_THRESHOLD = 5;
      let snapX = false;
      let snapY = false;
      for (const other of others) {
        if (Math.abs(nx - other.x) < SNAP_THRESHOLD) snapX = true;
        if (Math.abs(ny - other.y) < SNAP_THRESHOLD) snapY = true;
      }

      setAlignment({ x: snapX, y: snapY });
      onChange({ x: nx, y: ny, w: nw, h: nh }, false);
    };

    const up = (ev: PointerEvent) => {
      try {
        target.releasePointerCapture(ev.pointerId);
      } catch {
        /* fallback */
      }
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setAlignment({ x: false, y: false });
      onChange({}, true);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const z = zoom;
  const style: React.CSSProperties = {
    left: obj.x * z,
    top: obj.y * z,
    width: obj.w * z,
    height: obj.h * z,
    transform: `rotate(${obj.rotation}deg)`,
    opacity: obj.opacity,
  };

  let content: React.ReactNode = null;
  if (obj.type === "text") {
    const textStyle: React.CSSProperties = {
      fontFamily: obj.fontFamily,
      fontSize: obj.fontSize * z,
      fontWeight: obj.bold ? 700 : 400,
      fontStyle: obj.italic ? "italic" : "normal",
      textDecoration: [obj.underline && "underline", obj.strike && "line-through"]
        .filter(Boolean)
        .join(" "),
      textAlign: obj.align,
      color: obj.color,
      background: obj.background ?? "transparent",
      lineHeight: obj.lineHeight,
      letterSpacing: obj.letterSpacing * z,
      padding: 4 * z,
    };
    content = editing ? (
      <textarea
        ref={textRef}
        value={obj.text}
        aria-label="Edit text"
        onChange={(e) => onChange({ text: e.target.value }, false)}
        onBlur={() => {
          setEditing(false);
          onChange({}, true);
        }}
        className="h-full w-full resize-none border-0 bg-transparent outline-none z-20"
        style={textStyle}
      />
    ) : (
      <div
        className="h-full w-full overflow-hidden whitespace-pre-wrap break-words select-none pointer-events-none"
        style={textStyle}
      >
        {obj.text || "Type here…"}
      </div>
    );
  } else if (obj.type === "image") {
    content = (
      <img
        src={obj.dataUrl}
        alt={obj.kind === "signature" ? "Signature" : "Inserted image"}
        className="h-full w-full select-none pointer-events-none object-fill"
        draggable={false}
      />
    );
  } else if (obj.type === "draw") {
    content = (
      <svg
        viewBox={`0 0 ${obj.w} ${obj.h}`}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible pointer-events-none"
      >
        <polyline
          points={obj.points.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke={obj.stroke}
          strokeWidth={obj.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  } else if (obj.type === "stamp") {
    content = (
      <div
        className="flex h-full w-full items-center justify-center rounded-sm font-bold tracking-widest select-none pointer-events-none"
        style={{
          border: `2px solid ${obj.color}`,
          color: obj.color,
          fontSize: Math.min(obj.h * 0.5, (obj.w * 1.55) / Math.max(obj.text.length, 1)) * z,
          fontFamily: "Helvetica, Arial, sans-serif",
        }}
      >
        {obj.text}
      </div>
    );
  } else {
    const sw = obj.strokeWidth;
    content = (
      <svg viewBox={`0 0 ${obj.w} ${obj.h}`} preserveAspectRatio="none" className="h-full w-full pointer-events-none">
        {(obj.type === "rect" || obj.type === "highlight" || obj.type === "redact") && (
          <rect
            x={sw / 2}
            y={sw / 2}
            width={Math.max(0, obj.w - sw)}
            height={Math.max(0, obj.h - sw)}
            fill={obj.type === "redact" ? "#000000" : (obj.fill ?? "none")}
            stroke={sw > 0 ? obj.stroke : "none"}
            strokeWidth={sw}
          />
        )}
        {obj.type === "ellipse" && (
          <ellipse
            cx={obj.w / 2}
            cy={obj.h / 2}
            rx={Math.max(0, obj.w / 2 - sw / 2)}
            ry={Math.max(0, obj.h / 2 - sw / 2)}
            fill={obj.fill ?? "none"}
            stroke={sw > 0 ? obj.stroke : "none"}
            strokeWidth={sw}
          />
        )}
        {obj.type === "triangle" && (
          <polygon
            points={`${obj.w / 2},${sw / 2} ${sw / 2},${obj.h - sw / 2} ${obj.w - sw / 2},${obj.h - sw / 2}`}
            fill={obj.fill ?? "none"}
            stroke={sw > 0 ? obj.stroke : "none"}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        )}
        {(obj.type === "line" || obj.type === "arrow") && (
          <>
            <line
              x1={0}
              y1={obj.h}
              x2={obj.w}
              y2={0}
              stroke={obj.stroke}
              strokeWidth={sw}
              strokeLinecap="round"
            />
            {obj.type === "arrow" &&
              (() => {
                const ang = Math.atan2(-obj.h, obj.w);
                const head = 8 + sw * 2;
                return [0.82, -0.82].map((d, i) => (
                  <line
                    key={i}
                    x1={obj.w}
                    y1={0}
                    x2={obj.w + head * Math.cos(ang + d * Math.PI)}
                    y2={0 - head * Math.sin(ang + d * Math.PI)}
                    stroke={obj.stroke}
                    strokeWidth={sw}
                    strokeLinecap="round"
                  />
                ));
              })()}
          </>
        )}
      </svg>
    );
  }

  return (
    <div
      data-object-id={obj.id}
      role="button"
      tabIndex={0}
      aria-label={`${obj.type} object`}
      onKeyDown={(e) => {
        if (e.key === "Enter" && obj.type === "text") setEditing(true);
      }}
      onPointerDown={startDrag}
      onDoubleClick={() => {
        if (obj.type === "text" && !obj.locked) {
          setEditing(true);
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onSelect();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
      className={cn(
        "absolute origin-center transition-shadow select-none",
        selected ? "ring-2 ring-brand" : "hover:ring-1 hover:ring-brand/50",
        (alignment.x || alignment.y) && "ring-2 ring-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.6)]",
        editing ? "cursor-text" : "cursor-move",
        obj.type === "highlight" && "mix-blend-multiply",
      )}
      style={style}
    >
      {content}

      {alignment.y && (
        <div className="absolute left-[-2000px] right-[-2000px] top-0 h-[1.5px] bg-emerald-500 pointer-events-none z-[-1] opacity-60 shadow-[0_0_4px_white]" />
      )}
      {alignment.x && (
        <div className="absolute top-[-2000px] bottom-[-2000px] left-0 w-[1.5px] bg-emerald-500 pointer-events-none z-[-1] opacity-60 shadow-[0_0_4px_white]" />
      )}

      {obj.locked && (
        <div className="absolute right-1 top-1 p-0.5 rounded-full bg-brand text-white shadow-sm pointer-events-none">
          <Lock className="h-2.5 w-2.5" />
        </div>
      )}

      {selected && !obj.locked && !editing &&
        HANDLES.map(([handle, cls]) => (
          <span
            key={handle}
            onPointerDown={(e) => startResize(e, handle)}
            className={cn(
              "absolute size-3 rounded-full border-2 border-white bg-brand shadow-md z-30 transition-transform hover:scale-125",
              cls,
            )}
          />
        ))}

      {menu && (
        <div
          className="fixed z-50 w-44 rounded-md border border-border bg-popover p-1 text-sm shadow-[var(--shadow-panel)]"
          style={{ left: menu.x, top: menu.y }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          {[
            { label: "Duplicate", fn: onDuplicate },
            { label: "Bring forward", fn: () => onLayer("front") },
            { label: "Send backward", fn: () => onLayer("back") },
            { label: "Delete", fn: onDelete, danger: true },
            { label: obj.locked ? "Unlock" : "Lock", fn: () => onLock(!obj.locked) },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => {
                item.fn();
                setMenu(null);
              }}
              className={cn(
                "block w-full rounded px-2 py-1.5 text-left hover:bg-accent text-xs font-medium",
                item.danger && "text-destructive",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
