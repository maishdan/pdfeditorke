import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { getPageSizes, loadPdf } from "./pdfjs";
import { pageStateFromSizes } from "./export";
import {
  clearDocState,
  loadDocState,
  loadFileBytes,
  saveDocState,
  saveFileBytes,
} from "./storage";
import { uid, type DocState, type EditorObj, type PageState, type Rotation } from "./types";

export type SaveStatus = "idle" | "saving" | "saved";

interface Snapshot {
  pages: PageState[];
  objects: EditorObj[];
}

export function useEditor() {
  const [doc, setDoc] = useState<DocState | null>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [restoring, setRestoring] = useState(true);

  const past = useRef<Snapshot[]>([]);
  const future = useRef<Snapshot[]>([]);
  const [histVersion, setHistVersion] = useState(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---------------- restore previous session ---------------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = loadDocState();
      if (!saved) {
        setRestoring(false);
        return;
      }
      const savedBytes = await loadFileBytes(saved.id);
      if (cancelled) return;
      if (!savedBytes) {
        clearDocState();
        setRestoring(false);
        return;
      }
      try {
        const proxy = await loadPdf(savedBytes);
        if (cancelled) return;
        setBytes(savedBytes);
        setPdf(proxy);
        setDoc(saved);
        setActivePageId(saved.pages[0]?.id ?? null);
        setStatus("saved");
      } catch {
        clearDocState();
      }
      setRestoring(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------- autosave ---------------- */
  const scheduleSave = useCallback((next: DocState) => {
    setStatus("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveDocState(next);
      setStatus("saved");
    }, 600);
  }, []);

  const commit = useCallback(
    (updater: (d: DocState) => DocState, recordHistory = true) => {
      setDoc((prev) => {
        if (!prev) return prev;
        if (recordHistory) {
          past.current = [
            ...past.current.slice(-59),
            { pages: prev.pages, objects: prev.objects },
          ];
          future.current = [];
          setHistVersion((v) => v + 1);
        }
        const next = updater(prev);
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave],
  );

  const undo = useCallback(() => {
    setDoc((prev) => {
      if (!prev) return prev;
      const snap = past.current.pop();
      if (!snap) return prev;
      future.current.push({ pages: prev.pages, objects: prev.objects });
      setHistVersion((v) => v + 1);
      const next = { ...prev, ...snap };
      scheduleSave(next);
      return next;
    });
  }, [scheduleSave]);

  const redo = useCallback(() => {
    setDoc((prev) => {
      if (!prev) return prev;
      const snap = future.current.pop();
      if (!snap) return prev;
      past.current.push({ pages: prev.pages, objects: prev.objects });
      setHistVersion((v) => v + 1);
      const next = { ...prev, ...snap };
      scheduleSave(next);
      return next;
    });
  }, [scheduleSave]);

  /* ---------------- open a file ---------------- */
  const openFile = useCallback(async (file: File) => {
    setError(null);
    if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) {
      setError("That file isn't a PDF. Please choose a .pdf document.");
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      setError("This file is too large. The editor supports PDFs up to 100 MB.");
      return;
    }
    setLoading("Loading PDF…");
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const proxy = await loadPdf(buf);
      setLoading("Rendering pages…");
      const sizes = await getPageSizes(proxy);
      const id = uid();
      const state: DocState = {
        id,
        filename: file.name,
        pages: pageStateFromSizes(sizes, uid),
        objects: [],
        meta: { title: file.name.replace(/\.pdf$/i, ""), author: "", subject: "", keywords: "" },
      };
      past.current = [];
      future.current = [];
      setHistVersion((v) => v + 1);
      await saveFileBytes(id, buf);
      saveDocState(state);
      setBytes(buf);
      setPdf(proxy);
      setDoc(state);
      setActivePageId(state.pages[0]?.id ?? null);
      setSelectedId(null);
      setStatus("saved");
    } catch {
      setError("Unable to open PDF. This file appears to be corrupted or password protected.");
    } finally {
      setLoading(null);
    }
  }, []);

  const closeDoc = useCallback(() => {
    clearDocState();
    setDoc(null);
    setPdf(null);
    setBytes(null);
    setSelectedId(null);
    past.current = [];
    future.current = [];
    setStatus("idle");
  }, []);

  /* ---------------- object helpers ---------------- */
  const addObject = useCallback(
    (obj: EditorObj) => {
      commit((d) => ({ ...d, objects: [...d.objects, obj] }));
      setSelectedId(obj.id);
    },
    [commit],
  );

  const updateObject = useCallback(
    (id: string, patch: Partial<EditorObj>, recordHistory = true) => {
      commit(
        (d) => ({
          ...d,
          objects: d.objects.map((o) => (o.id === id ? ({ ...o, ...patch } as EditorObj) : o)),
        }),
        recordHistory,
      );
    },
    [commit],
  );

  const deleteObject = useCallback(
    (id: string) => {
      commit((d) => ({ ...d, objects: d.objects.filter((o) => o.id !== id) }));
      setSelectedId((cur) => (cur === id ? null : cur));
    },
    [commit],
  );

  const duplicateObject = useCallback(
    (id: string) => {
      let newId = "";
      commit((d) => {
        const o = d.objects.find((x) => x.id === id);
        if (!o) return d;
        newId = uid();
        return { ...d, objects: [...d.objects, { ...o, id: newId, x: o.x + 16, y: o.y + 16 }] };
      });
      if (newId) setSelectedId(newId);
    },
    [commit],
  );

  const reorderObject = useCallback(
    (id: string, dir: "front" | "back") => {
      commit((d) => {
        const o = d.objects.find((x) => x.id === id);
        if (!o) return d;
        const rest = d.objects.filter((x) => x.id !== id);
        return { ...d, objects: dir === "front" ? [...rest, o] : [o, ...rest] };
      });
    },
    [commit],
  );

  /* ---------------- page helpers ---------------- */
  const rotatePage = useCallback(
    (pageId: string, delta: 90 | -90 | 180) => {
      commit((d) => ({
        ...d,
        pages: d.pages.map((p) =>
          p.id === pageId
            ? { ...p, rotation: (((p.rotation + delta + 360) % 360) as Rotation) }
            : p,
        ),
      }));
    },
    [commit],
  );

  const deletePage = useCallback(
    (pageId: string) => {
      commit((d) => ({
        ...d,
        pages: d.pages.filter((p) => p.id !== pageId),
        objects: d.objects.filter((o) => o.pageId !== pageId),
      }));
    },
    [commit],
  );

  const duplicatePage = useCallback(
    (pageId: string) => {
      commit((d) => {
        const idx = d.pages.findIndex((p) => p.id === pageId);
        if (idx < 0) return d;
        const source = d.pages[idx]!;
        const clone: PageState = { ...source, id: uid() };
        const pages = [...d.pages];
        pages.splice(idx + 1, 0, clone);
        const clonedObjects = d.objects
          .filter((o) => o.pageId === pageId)
          .map((o) => ({ ...o, id: uid(), pageId: clone.id }) as EditorObj);
        return { ...d, pages, objects: [...d.objects, ...clonedObjects] };
      });
    },
    [commit],
  );

  const addBlankPage = useCallback(
    (afterPageId?: string) => {
      commit((d) => {
        const ref = d.pages.find((p) => p.id === afterPageId) ?? d.pages[d.pages.length - 1];
        const page: PageState = {
          id: uid(),
          src: null,
          pw: ref?.pw ?? 595.28,
          ph: ref?.ph ?? 841.89,
          rotation: 0,
        };
        const idx = afterPageId ? d.pages.findIndex((p) => p.id === afterPageId) + 1 : d.pages.length;
        const pages = [...d.pages];
        pages.splice(idx, 0, page);
        return { ...d, pages };
      });
    },
    [commit],
  );

  const movePage = useCallback(
    (from: number, to: number) => {
      commit((d) => {
        const pages = [...d.pages];
        const [p] = pages.splice(from, 1);
        if (!p) return d;
        pages.splice(to, 0, p);
        return { ...d, pages };
      });
    },
    [commit],
  );

  const setMeta = useCallback(
    (patch: Partial<DocState["meta"]>) => {
      commit((d) => ({ ...d, meta: { ...d.meta, ...patch } }));
    },
    [commit],
  );

  const rename = useCallback(
    (filename: string) => {
      commit((d) => ({ ...d, filename }), false);
    },
    [commit],
  );

  const selected = doc?.objects.find((o) => o.id === selectedId) ?? null;

  return {
    doc,
    pdf,
    bytes,
    loading,
    error,
    setError,
    restoring,
    status,
    selected,
    selectedId,
    setSelectedId,
    activePageId,
    setActivePageId,
    openFile,
    closeDoc,
    addObject,
    updateObject,
    deleteObject,
    duplicateObject,
    reorderObject,
    rotatePage,
    deletePage,
    duplicatePage,
    addBlankPage,
    movePage,
    setMeta,
    rename,
    undo,
    redo,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    histVersion,
  };
}

export type EditorApi = ReturnType<typeof useEditor>;
