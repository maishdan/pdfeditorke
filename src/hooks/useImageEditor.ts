import { useState, useCallback, useRef } from "react";
import { uid } from "@/lib/pdf/types";

export type ImageLayer = {
  id: string;
  type: "image" | "text" | "shape" | "draw";
  name: string;
  visible: boolean;
  locked: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  opacity: number;
  data?: any; // For text content, shape type, drawing points, etc.
};

export function useImageEditor() {
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [layers, setLayers] = useState<ImageLayer[]>([]);
  const [selectedLayerId, setSelectedId] = useState<string | null>(null);
  const [adjustments, setAdjustments] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    exposure: 100,
    blur: 0,
    sepia: 0,
    grayscale: 0,
    hueRotate: 0,
  });
  const [zoom, setZoom] = useState(1);
  const [history, setHistory] = useState<any[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const uploadImage = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setBaseImage(result);
      setLayers([{
        id: "base",
        type: "image",
        name: "Background",
        visible: true,
        locked: true,
        x: 0,
        y: 0,
        w: 800, // Placeholder, should get actual image size
        h: 600,
        rotation: 0,
        opacity: 1,
      }]);
    };
    reader.readAsDataURL(file);
  }, []);

  const addLayer = useCallback((layer: Omit<ImageLayer, "id">) => {
    const newLayer = { ...layer, id: uid() };
    setLayers(prev => [...prev, newLayer]);
    setSelectedId(newLayer.id);
  }, []);

  const updateLayer = useCallback((id: string, patch: Partial<ImageLayer>) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, ...patch } : l));
  }, []);

  const deleteLayer = useCallback((id: string) => {
    setLayers(prev => prev.filter(l => l.id !== id));
    if (selectedLayerId === id) setSelectedId(null);
  }, [selectedLayerId]);

  return {
    baseImage,
    layers,
    selectedLayerId,
    setSelectedId,
    adjustments,
    setAdjustments,
    zoom,
    setZoom,
    uploadImage,
    addLayer,
    updateLayer,
    deleteLayer,
  };
}
