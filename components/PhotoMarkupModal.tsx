'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
  Circle,
  ArrowUpRight,
  AlertTriangle,
  Type,
  RotateCcw,
  Check,
  X,
  Palette,
  Minus,
} from 'lucide-react';

interface PhotoMarkupModalProps {
  photoUrl: string;
  onSave: (annotatedDataUrl: string) => void;
  onClose: () => void;
}

type ToolType = 'CIRCLE' | 'ARROW' | 'ALERT' | 'FREE' | 'TEXT';

export default function PhotoMarkupModal({ photoUrl, onSave, onClose }: PhotoMarkupModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentTool, setCurrentTool] = useState<ToolType>('CIRCLE');
  const [strokeColor, setStrokeColor] = useState<string>('#EF4444'); // Rouge sécurité par défaut
  const [lineWidth, setLineWidth] = useState<number>(5);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = photoUrl;
    img.onload = () => {
      // Dimensionner le canvas selon la photo avec un max de 900px pour réactivité
      const maxWidth = Math.min(window.innerWidth - 32, 800);
      const scale = maxWidth / img.width;
      canvas.width = maxWidth;
      canvas.height = img.height * scale;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const initialSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setHistory([initialSnapshot]);
    };
  }, [photoUrl]);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => [...prev, snapshot]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newHistory = history.slice(0, -1);
    const last = newHistory[newHistory.length - 1];
    ctx.putImageData(last, 0, 0);
    setHistory(newHistory);
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);
    setIsDrawing(true);
    setStartPos(coords);

    if (currentTool === 'ALERT') {
      drawAlertIcon(coords.x, coords.y);
      setIsDrawing(false);
      saveToHistory();
    }
  };

  const drawAlertIcon = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    // Dessiner triangle alerte jaune/rouge
    const size = 32;
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(x, y, size / 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', x, y);
    ctx.restore();
  };

  const drawShape = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPos) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCanvasCoords(e);

    // Restaurer le dernier snapshot d'historique pour l'effet "glisser en direct"
    if (history.length > 0) {
      ctx.putImageData(history[history.length - 1], 0, 0);
    }

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (currentTool === 'CIRCLE') {
      const radiusX = Math.abs(coords.x - startPos.x) / 2;
      const radiusY = Math.abs(coords.y - startPos.y) / 2;
      const centerX = Math.min(startPos.x, coords.x) + radiusX;
      const centerY = Math.min(startPos.y, coords.y) + radiusY;

      ctx.beginPath();
      ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (currentTool === 'ARROW') {
      const headlen = 16;
      const dx = coords.x - startPos.x;
      const dy = coords.y - startPos.y;
      const angle = Math.atan2(dy, dx);

      ctx.beginPath();
      ctx.moveTo(startPos.x, startPos.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.lineTo(
        coords.x - headlen * Math.cos(angle - Math.PI / 6),
        coords.y - headlen * Math.sin(angle - Math.PI / 6)
      );
      ctx.moveTo(coords.x, coords.y);
      ctx.lineTo(
        coords.x - headlen * Math.cos(angle + Math.PI / 6),
        coords.y - headlen * Math.sin(angle + Math.PI / 6)
      );
      ctx.stroke();
    } else if (currentTool === 'FREE') {
      ctx.beginPath();
      ctx.moveTo(startPos.x, startPos.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      setStartPos(coords);
    }
  };

  const endDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setStartPos(null);
    saveToHistory();
  };

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const annotatedUrl = canvas.toDataURL('image/jpeg', 0.88);
    onSave(annotatedUrl);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh]">
        {/* Header Modale */}
        <div className="p-3 sm:p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <h3 className="font-display font-extrabold text-sm sm:text-base">
              Annoter la Photo Terrain (Cercles, Flèches, Alertes)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Barre d'outils tactique */}
        <div className="p-2 sm:p-3 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 overflow-x-auto shrink-0 text-xs font-bold">
          {/* Choix des formes */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentTool('CIRCLE')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                currentTool === 'CIRCLE'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
              }`}
            >
              <Circle className="w-4 h-4" />
              <span>Cercle Rouge</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTool('ARROW')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                currentTool === 'ARROW'
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Flèche</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTool('ALERT')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                currentTool === 'ALERT'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Icône Alerte (!)</span>
            </button>
          </div>

          {/* Couleur & Annuler */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Palette */}
            <div className="flex items-center gap-1">
              {[
                { col: '#EF4444', label: 'Rouge' },
                { col: '#F97316', label: 'Orange' },
                { col: '#EAB308', label: 'Jaune' },
                { col: '#10B981', label: 'Vert' },
                { col: '#2563EB', label: 'Bleu' },
              ].map((c) => (
                <button
                  key={c.col}
                  type="button"
                  onClick={() => setStrokeColor(c.col)}
                  style={{ backgroundColor: c.col }}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    strokeColor === c.col ? 'scale-115 border-white shadow-md ring-2 ring-slate-900' : 'border-transparent'
                  }`}
                  title={c.label}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length <= 1}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-200"
              title="Annuler le dernier tracé"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Zone de Dessin Canvas */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950/90 select-none">
          <canvas
            ref={canvasRef}
            onMouseDown={startDraw}
            onMouseMove={drawShape}
            onMouseUp={endDraw}
            onTouchStart={startDraw}
            onTouchMove={drawShape}
            onTouchEnd={endDraw}
            className="cursor-crosshair rounded-xl shadow-2xl touch-none border border-slate-700"
          />
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold hidden sm:inline">
            Touchez ou glissez sur la photo pour encercler le défaut ou pointer avec une flèche.
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 sm:flex-initial h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover active:scale-95 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Valider l’Annotation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
