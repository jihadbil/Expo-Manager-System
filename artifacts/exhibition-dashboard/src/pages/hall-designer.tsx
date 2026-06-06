import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  useGetVenues, getGetVenuesQueryKey,
  useGetHallsByVenue, getGetHallsByVenueQueryKey,
  useGetBoothsByHall, getGetBoothsByHallQueryKey,
  useCreateBooth, useUpdateBooth, useDeleteBooth,
  useMergeBooth,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus, Trash2, Printer, Save, ZoomIn, ZoomOut, Grid3x3,
  Merge, RotateCcw, Info, ChevronDown,
} from "lucide-react";
import { toast } from "sonner";

/* ─── constants ─────────────────────────────────────── */
const G = 40; // grid cell = 1 meter
const MIN_W = G;
const MIN_H = G;

const STATUS_COLOR: Record<string, string> = {
  Available:   "#16a34a",
  Reserved:    "#dc2626",
  Sold:        "#7c3aed",
  Maintenance: "#d97706",
  Inactive:    "#6b7280",
};
const statusColor = (s?: string) => STATUS_COLOR[s ?? ""] ?? "#3b82f6";

/* ─── types ──────────────────────────────────────────── */
interface Rect { x: number; y: number; w: number; h: number }

/* ─── helpers ────────────────────────────────────────── */
const snap = (v: number) => Math.round(v / G) * G;
const clamp = (v: number, min: number) => Math.max(min, v);

function autoLayout(booths: any[]): Record<number, Rect> {
  const out: Record<number, Rect> = {};
  const COLS = 5;
  const PAD  = G;
  let maxRowH = 0, colIdx = 0, rowY = PAD;
  booths.forEach((b, i) => {
    const side = Math.max(1, Math.round(Math.sqrt(b.currentAreaSqM || 9)));
    const w = side * G, h = side * G;
    colIdx = i % COLS;
    if (colIdx === 0 && i > 0) { rowY += maxRowH + PAD; maxRowH = 0; }
    const rowBefore = booths.slice(Math.floor(i / COLS) * COLS, i);
    const x = PAD + rowBefore.reduce((acc: number, rb: any) => {
      const s = Math.max(1, Math.round(Math.sqrt(rb.currentAreaSqM || 9)));
      return acc + s * G + PAD;
    }, 0);
    out[b.boothID] = { x, y: rowY, w, h };
    maxRowH = Math.max(maxRowH, h);
  });
  return out;
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════ */
export default function HallDesigner() {
  /* selectors */
  const [venueId, setVenueId] = useState<number | "">("");
  const [hallId,  setHallId]  = useState<number | "">("");

  /* layout: positions keyed by boothID */
  const [rects,   setRects]   = useState<Record<number, Rect>>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());

  /* ui state */
  const [zoom,     setZoom]     = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [mergeOpen, setMergeOpen] = useState(false);
  const [addOpen,   setAddOpen]   = useState(false);
  const [editOpen,  setEditOpen]  = useState(false);
  const [editBooth, setEditBooth] = useState<any>(null);
  const [mergeForm, setMergeForm] = useState({ boothNumber: "", boothType: "Standard" });
  const [addForm,   setAddForm]   = useState({ boothNumber: "", boothType: "Standard", areaSqM: "9" });
  const [editForm,  setEditForm]  = useState({ boothNumber: "", boothType: "", areaSqM: "", status: "" });

  /* refs for drag/resize (avoid re-renders during interaction) */
  const dragRef   = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number } | null>(null);
  const resizeRef = useRef<{ id: number; handle: string; sx: number; sy: number; orig: Rect } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const qc = useQueryClient();

  /* ── data ─────────────────────────────────────────── */
  const { data: venuesRaw } = useGetVenues(undefined, { query: { queryKey: getGetVenuesQueryKey() } });
  const venues = (Array.isArray(venuesRaw) ? venuesRaw : (venuesRaw as any)?.items) ?? [];

  const { data: hallsRaw } = useGetHallsByVenue(
    venueId as number,
    { query: { queryKey: getGetHallsByVenueQueryKey(venueId as number), enabled: !!venueId } }
  );
  const halls = (Array.isArray(hallsRaw) ? hallsRaw : (hallsRaw as any)?.items) ?? [];

  const { data: boothsRaw = [], isLoading: boothsLoading } = useGetBoothsByHall(
    hallId as number,
    { query: { queryKey: getGetBoothsByHallQueryKey(hallId as number), enabled: !!hallId } }
  );
  const booths: any[] = Array.isArray(boothsRaw) ? boothsRaw : [];

  const selectedHall = halls.find((h: any) => h.hallID === hallId);

  /* mutations */
  const createMut = useCreateBooth();
  const updateMut = useUpdateBooth();
  const deleteMut = useDeleteBooth();
  const mergeMut  = useMergeBooth();

  /* ── load layout when hall / booths change ────────── */
  useEffect(() => {
    if (!hallId || booths.length === 0) return;
    const saved = localStorage.getItem(`hd_layout_${hallId}`);
    if (saved) {
      try { setRects(JSON.parse(saved)); return; } catch { /* ignore */ }
    }
    setRects(autoLayout(booths));
  }, [hallId, booths.length]);

  /* ── save layout ──────────────────────────────────── */
  const saveLayout = () => {
    localStorage.setItem(`hd_layout_${hallId}`, JSON.stringify(rects));
    toast.success("Layout saved to browser storage");
  };

  const resetLayout = () => {
    localStorage.removeItem(`hd_layout_${hallId}`);
    setRects(autoLayout(booths));
    toast.success("Layout reset");
  };

  /* ── canvas size ──────────────────────────────────── */
  const canvasW = Math.max(
    1600,
    ...Object.values(rects).map(r => r.x + r.w + G * 2)
  );
  const canvasH = Math.max(
    900,
    selectedHall?.areaSqM ? Math.sqrt(selectedHall.areaSqM) * G + G * 4 : 900,
    ...Object.values(rects).map(r => r.y + r.h + G * 2)
  );

  /* ── selection helpers ────────────────────────────── */
  const selectOnly  = (id: number) => setSelected(new Set([id]));
  const toggleSel   = (id: number) => setSelected(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });
  const clearSel = () => setSelected(new Set());

  /* ── mouse handlers ───────────────────────────────── */
  const onBoothDown = useCallback((e: React.MouseEvent, id: number, handle?: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.shiftKey) { toggleSel(id); return; }
    if (handle) {
      if (!selected.has(id)) selectOnly(id);
      resizeRef.current = { id, handle, sx: e.clientX, sy: e.clientY, orig: { ...rects[id] } };
    } else {
      if (!selected.has(id)) selectOnly(id);
      dragRef.current = { id, sx: e.clientX, sy: e.clientY, ox: rects[id].x, oy: rects[id].y };
    }
  }, [rects, selected]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (dragRef.current) {
      const { id, sx, sy, ox, oy } = dragRef.current;
      const dx = (e.clientX - sx) / zoom;
      const dy = (e.clientY - sy) / zoom;
      const nx = snap(clamp(ox + dx, 0));
      const ny = snap(clamp(oy + dy, 0));
      setRects(prev => ({ ...prev, [id]: { ...prev[id], x: nx, y: ny } }));
    }
    if (resizeRef.current) {
      const { id, handle, sx, sy, orig } = resizeRef.current;
      const dx = (e.clientX - sx) / zoom;
      const dy = (e.clientY - sy) / zoom;
      let { x, y, w, h } = orig;
      if (handle.includes("e")) w = snap(clamp(w + dx, MIN_W));
      if (handle.includes("s")) h = snap(clamp(h + dy, MIN_H));
      if (handle.includes("w")) {
        const nw = snap(clamp(w - dx, MIN_W));
        x = snap(orig.x + (w - nw));
        w = nw;
      }
      if (handle.includes("n")) {
        const nh = snap(clamp(h - dy, MIN_H));
        y = snap(orig.y + (h - nh));
        h = nh;
      }
      setRects(prev => ({ ...prev, [id]: { x, y, w, h } }));
    }
  }, [zoom]);

  const onMouseUp = useCallback(() => {
    dragRef.current   = null;
    resizeRef.current = null;
  }, []);

  /* ── double-click to edit ─────────────────────────── */
  const onBoothDblClick = (e: React.MouseEvent, booth: any) => {
    e.preventDefault();
    setEditBooth(booth);
    setEditForm({
      boothNumber: booth.boothNumber ?? "",
      boothType:   booth.boothType   ?? "",
      areaSqM:     String(booth.currentAreaSqM ?? ""),
      status:      booth.status       ?? "",
    });
    setEditOpen(true);
  };

  /* ── merge ────────────────────────────────────────── */
  const handleMerge = () => {
    if (selected.size < 2) { toast.error("Select at least 2 booths (Shift+click) to merge"); return; }
    const ids = Array.from(selected);
    const defaultNum = `M-${ids.join("-")}`;
    setMergeForm({ boothNumber: defaultNum, boothType: "Standard" });
    setMergeOpen(true);
  };

  const confirmMerge = () => {
    const ids = Array.from(selected);
    mergeMut.mutate(
      { data: { boothIDs: ids, newBoothNumber: mergeForm.boothNumber, newBoothType: mergeForm.boothType || undefined } },
      {
        onSuccess: (result) => {
          toast.success("Booths merged");
          const boxes = ids.map(id => rects[id]).filter(Boolean);
          if (boxes.length > 0 && result.newBoothID) {
            const minX = Math.min(...boxes.map(b => b.x));
            const minY = Math.min(...boxes.map(b => b.y));
            const maxX = Math.max(...boxes.map(b => b.x + b.w));
            const maxY = Math.max(...boxes.map(b => b.y + b.h));
            setRects(prev => {
              const next = { ...prev };
              ids.forEach(id => delete next[id]);
              next[result.newBoothID!] = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
              return next;
            });
          }
          setSelected(new Set());
          setMergeOpen(false);
          qc.invalidateQueries({ queryKey: getGetBoothsByHallQueryKey(hallId as number) });
        },
        onError: (e: any) => toast.error(e?.message || "Merge failed"),
      }
    );
  };

  /* ── add booth ────────────────────────────────────── */
  const handleAddBooth = () => {
    if (!hallId) { toast.error("Select a hall first"); return; }
    createMut.mutate(
      {
        data: {
          hallID: hallId as number,
          boothNumber: addForm.boothNumber,
          boothType:   addForm.boothType   || undefined,
          currentAreaSqM: Number(addForm.areaSqM) || 9,
        },
      },
      {
        onSuccess: (newBooth) => {
          toast.success("Booth added");
          const side = Math.max(1, Math.round(Math.sqrt(Number(addForm.areaSqM) || 9)));
          const maxY = Math.max(G, ...Object.values(rects).map(r => r.y + r.h));
          setRects(prev => ({
            ...prev,
            [newBooth.boothID!]: { x: G, y: maxY + G, w: side * G, h: side * G },
          }));
          setAddOpen(false);
          setAddForm({ boothNumber: "", boothType: "Standard", areaSqM: "9" });
          qc.invalidateQueries({ queryKey: getGetBoothsByHallQueryKey(hallId as number) });
        },
        onError: (e: any) => toast.error(e?.message || "Failed to add booth"),
      }
    );
  };

  /* ── edit booth ───────────────────────────────────── */
  const handleEditBooth = () => {
    if (!editBooth) return;
    updateMut.mutate(
      {
        boothId: editBooth.boothID,
        data: {
          boothNumber:    editForm.boothNumber || undefined,
          boothType:      editForm.boothType   || undefined,
          currentAreaSqM: Number(editForm.areaSqM) || undefined,
          status:         editForm.status      || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Booth updated");
          setEditOpen(false);
          qc.invalidateQueries({ queryKey: getGetBoothsByHallQueryKey(hallId as number) });
        },
        onError: (e: any) => toast.error(e?.message || "Update failed"),
      }
    );
  };

  /* ── delete selected ──────────────────────────────── */
  const handleDelete = () => {
    if (selected.size === 0) { toast.error("Select a booth first"); return; }
    const ids = Array.from(selected);
    Promise.all(
      ids.map(id => new Promise<void>((res, rej) =>
        deleteMut.mutate({ boothId: id }, { onSuccess: () => res(), onError: rej })
      ))
    ).then(() => {
      toast.success(`${ids.length} booth(s) deleted`);
      setRects(prev => {
        const next = { ...prev };
        ids.forEach(id => delete next[id]);
        return next;
      });
      setSelected(new Set());
      qc.invalidateQueries({ queryKey: getGetBoothsByHallQueryKey(hallId as number) });
    }).catch(() => toast.error("Some deletions failed"));
  };

  /* ── print ────────────────────────────────────────── */
  const handlePrint = () => window.print();

  /* ─────────────────────────────────────────────────── */
  const selectedBooth = selected.size === 1 ? booths.find(b => b.boothID === Array.from(selected)[0]) : null;

  /* ════════════════════════════════════════════════════
     RENDER
  ════════════════════════════════════════════════════ */
  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #hall-designer-canvas, #hall-designer-canvas * { visibility: visible !important; }
          #hall-designer-canvas {
            position: fixed !important;
            top: 0; left: 0;
            transform: none !important;
            width: 100vw !important;
            height: 100vh !important;
            overflow: visible !important;
          }
        }
      `}</style>

      <div className="flex flex-col h-full -m-6 overflow-hidden">
        {/* ── TOP TOOLBAR ──────────────────────────────── */}
        <div className="flex items-center gap-2 px-4 py-2 border-b bg-card shrink-0 print:hidden flex-wrap">
          <span className="font-semibold text-sm mr-2">Hall Designer</span>

          {/* Venue selector */}
          <select
            className="border rounded-md px-2 py-1 text-sm bg-background"
            value={venueId}
            onChange={e => { setVenueId(Number(e.target.value) || ""); setHallId(""); setRects({}); setSelected(new Set()); }}
          >
            <option value="">— Select Venue —</option>
            {venues.map((v: any) => <option key={v.venueID} value={v.venueID}>{v.name}</option>)}
          </select>

          {/* Hall selector */}
          <select
            className="border rounded-md px-2 py-1 text-sm bg-background"
            value={hallId}
            onChange={e => { setHallId(Number(e.target.value) || ""); setRects({}); setSelected(new Set()); }}
            disabled={!venueId}
          >
            <option value="">— Select Hall —</option>
            {halls.map((h: any) => <option key={h.hallID} value={h.hallID}>{h.hallName} ({h.areaSqM ?? "?"}m²)</option>)}
          </select>

          <div className="w-px h-6 bg-border mx-1" />

          <Button size="sm" variant="outline" onClick={() => setAddOpen(true)} disabled={!hallId}>
            <Plus className="w-3.5 h-3.5 mr-1" />Add Booth
          </Button>
          <Button size="sm" variant="outline" onClick={handleMerge} disabled={selected.size < 2}>
            <Merge className="w-3.5 h-3.5 mr-1" />Merge ({selected.size})
          </Button>
          <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={handleDelete} disabled={selected.size === 0}>
            <Trash2 className="w-3.5 h-3.5 mr-1" />Delete
          </Button>

          <div className="w-px h-6 bg-border mx-1" />

          <Button size="sm" variant="ghost" onClick={() => setShowGrid(v => !v)}>
            <Grid3x3 className="w-3.5 h-3.5 mr-1" />{showGrid ? "Hide Grid" : "Show Grid"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setZoom(z => Math.min(2, +(z + 0.1).toFixed(1)))}><ZoomIn className="w-4 h-4" /></Button>
          <span className="text-xs text-muted-foreground w-10 text-center">{Math.round(zoom * 100)}%</span>
          <Button size="sm" variant="ghost" onClick={() => setZoom(z => Math.max(0.3, +(z - 0.1).toFixed(1)))}><ZoomOut className="w-4 h-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setZoom(1)}>Reset</Button>

          <div className="w-px h-6 bg-border mx-1" />

          <Button size="sm" variant="outline" onClick={resetLayout} disabled={!hallId}>
            <RotateCcw className="w-3.5 h-3.5 mr-1" />Auto Arrange
          </Button>
          <Button size="sm" onClick={saveLayout} disabled={!hallId}>
            <Save className="w-3.5 h-3.5 mr-1" />Save Layout
          </Button>
          <Button size="sm" variant="outline" onClick={handlePrint} disabled={!hallId}>
            <Printer className="w-3.5 h-3.5 mr-1" />Print
          </Button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* ── LEFT PANEL ───────────────────────────── */}
          <aside className="w-52 border-r bg-card shrink-0 flex flex-col overflow-hidden print:hidden">
            {/* Legend */}
            <div className="p-3 border-b">
              <p className="text-xs font-semibold text-muted-foreground mb-2">STATUS LEGEND</p>
              {Object.entries(STATUS_COLOR).map(([s, c]) => (
                <div key={s} className="flex items-center gap-2 text-xs py-0.5">
                  <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: c }} />
                  {s}
                </div>
              ))}
            </div>

            {/* Booth list */}
            <div className="flex-1 overflow-y-auto p-2">
              <p className="text-xs font-semibold text-muted-foreground px-1 mb-1">BOOTHS ({booths.length})</p>
              {boothsLoading && <Skeleton className="h-40 w-full" />}
              {!boothsLoading && booths.length === 0 && hallId && (
                <p className="text-xs text-muted-foreground px-1">No booths in this hall</p>
              )}
              {booths.map((b: any) => (
                <button
                  key={b.boothID}
                  onClick={() => selectOnly(b.boothID)}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center gap-2 transition-colors mb-0.5
                    ${selected.has(b.boothID) ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`}
                >
                  <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: statusColor(b.status) }} />
                  <span className="flex-1 truncate">{b.boothNumber}</span>
                  <span className="text-muted-foreground shrink-0">{b.currentAreaSqM}m²</span>
                </button>
              ))}
            </div>

            {/* Selected info */}
            {selectedBooth && (
              <div className="p-3 border-t bg-muted/30 text-xs space-y-1">
                <p className="font-semibold">{selectedBooth.boothNumber}</p>
                <p className="text-muted-foreground">Type: {selectedBooth.boothType || "—"}</p>
                <p className="text-muted-foreground">Area: {selectedBooth.currentAreaSqM}m²</p>
                <p className="text-muted-foreground">Status: {selectedBooth.status}</p>
                {rects[selectedBooth.boothID] && (
                  <p className="text-muted-foreground">
                    Pos: {Math.round(rects[selectedBooth.boothID].x / G)}m, {Math.round(rects[selectedBooth.boothID].y / G)}m
                    {" · "}
                    {Math.round(rects[selectedBooth.boothID].w / G)}×{Math.round(rects[selectedBooth.boothID].h / G)}m
                  </p>
                )}
                <Button size="sm" variant="outline" className="w-full mt-2 h-7 text-xs"
                  onClick={() => {
                    setEditBooth(selectedBooth);
                    setEditForm({ boothNumber: selectedBooth.boothNumber ?? "", boothType: selectedBooth.boothType ?? "", areaSqM: String(selectedBooth.currentAreaSqM ?? ""), status: selectedBooth.status ?? "" });
                    setEditOpen(true);
                  }}>
                  Edit Booth Info
                </Button>
              </div>
            )}
          </aside>

          {/* ── CANVAS ───────────────────────────────── */}
          <div
            className="flex-1 overflow-auto bg-muted/20"
            style={{ cursor: dragRef.current ? "grabbing" : "default" }}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
            onClick={e => { if (e.target === e.currentTarget) clearSel(); }}
          >
            {!hallId ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
                <Info className="w-10 h-10 opacity-30" />
                <p className="text-sm">Select a venue and hall to start designing</p>
              </div>
            ) : (
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                  width: canvasW,
                  height: canvasH,
                  position: "relative",
                  userSelect: "none",
                  backgroundImage: showGrid
                    ? `linear-gradient(to right, rgba(99,102,241,0.12) 1px, transparent 1px),
                       linear-gradient(to bottom, rgba(99,102,241,0.12) 1px, transparent 1px)`
                    : "none",
                  backgroundSize: `${G}px ${G}px`,
                  backgroundColor: "white",
                }}
                id="hall-designer-canvas"
                onClick={e => { if (e.target === e.currentTarget) clearSel(); }}
              >
                {/* Hall outline */}
                {selectedHall && (
                  <div
                    className="absolute border-2 border-dashed border-indigo-300 rounded pointer-events-none"
                    style={{
                      left: G / 2,
                      top:  G / 2,
                      width:  canvasW - G,
                      height: canvasH - G,
                    }}
                  >
                    <span className="absolute top-1 left-2 text-xs text-indigo-400 font-semibold select-none">
                      {selectedHall.hallName} — {selectedHall.areaSqM ?? "?"}m²
                    </span>
                  </div>
                )}

                {/* Meter ruler — top */}
                {Array.from({ length: Math.floor(canvasW / G) }).map((_, i) => (
                  i % 5 === 0 && (
                    <div key={i} className="absolute text-[9px] text-indigo-300 select-none pointer-events-none"
                      style={{ left: i * G + 2, top: 2 }}>
                      {i}m
                    </div>
                  )
                ))}

                {/* Booths */}
                {booths.map((booth: any) => {
                  const r = rects[booth.boothID];
                  if (!r) return null;
                  const isSel  = selected.has(booth.boothID);
                  const color  = statusColor(booth.status);
                  const labelW = r.w < 60 ? 8 : 11;
                  const wm = Math.round(r.w / G);
                  const hm = Math.round(r.h / G);

                  return (
                    <div
                      key={booth.boothID}
                      data-testid={`booth-${booth.boothID}`}
                      style={{
                        position:  "absolute",
                        left:      r.x,
                        top:       r.y,
                        width:     r.w,
                        height:    r.h,
                        backgroundColor: color + "33",
                        border: isSel
                          ? `2px solid ${color}`
                          : `1.5px solid ${color}88`,
                        borderRadius: 4,
                        boxShadow: isSel ? `0 0 0 2px ${color}55` : undefined,
                        cursor: "grab",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        transition: "box-shadow 0.1s",
                      }}
                      onMouseDown={e => onBoothDown(e, booth.boothID)}
                      onDoubleClick={e => onBoothDblClick(e, booth)}
                    >
                      {/* Booth label */}
                      <div style={{ pointerEvents: "none", textAlign: "center", padding: 2 }}>
                        <div style={{ fontSize: labelW, fontWeight: 700, color, lineHeight: 1.2, wordBreak: "break-all" }}>
                          {booth.boothNumber}
                        </div>
                        {r.h >= 40 && (
                          <div style={{ fontSize: Math.max(8, labelW - 1), color: color + "cc", lineHeight: 1 }}>
                            {wm}×{hm}m
                          </div>
                        )}
                        {r.h >= 56 && (
                          <div style={{ fontSize: Math.max(7, labelW - 2), color: color + "99", marginTop: 1 }}>
                            {booth.status}
                          </div>
                        )}
                      </div>

                      {/* Resize handles — only shown when selected */}
                      {isSel && (
                        <>
                          {[
                            { handle: "n",  style: { top: -4, left: "50%", transform: "translateX(-50%)", width: 20, height: 8, cursor: "n-resize" } },
                            { handle: "s",  style: { bottom: -4, left: "50%", transform: "translateX(-50%)", width: 20, height: 8, cursor: "s-resize" } },
                            { handle: "e",  style: { right: -4, top: "50%", transform: "translateY(-50%)", width: 8, height: 20, cursor: "e-resize" } },
                            { handle: "w",  style: { left: -4, top: "50%", transform: "translateY(-50%)", width: 8, height: 20, cursor: "w-resize" } },
                            { handle: "nw", style: { top: -4, left: -4, width: 10, height: 10, cursor: "nw-resize" } },
                            { handle: "ne", style: { top: -4, right: -4, width: 10, height: 10, cursor: "ne-resize" } },
                            { handle: "sw", style: { bottom: -4, left: -4, width: 10, height: 10, cursor: "sw-resize" } },
                            { handle: "se", style: { bottom: -4, right: -4, width: 10, height: 10, cursor: "se-resize" } },
                          ].map(({ handle, style }) => (
                            <div
                              key={handle}
                              style={{
                                position: "absolute",
                                backgroundColor: color,
                                borderRadius: 2,
                                zIndex: 10,
                                ...style as any,
                              }}
                              onMouseDown={e => { e.stopPropagation(); onBoothDown(e, booth.boothID, handle); }}
                            />
                          ))}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── ADD BOOTH DIALOG ──────────────────────────── */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Booth</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Booth Number *</Label>
              <Input value={addForm.boothNumber} onChange={e => setAddForm({ ...addForm, boothNumber: e.target.value })} placeholder="e.g. A-01" />
            </div>
            <div className="space-y-1">
              <Label>Booth Type</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                value={addForm.boothType}
                onChange={e => setAddForm({ ...addForm, boothType: e.target.value })}>
                {["Standard", "Corner", "Premium", "Open-Space", "Island"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Area (m²)</Label>
              <Input type="number" min="1" value={addForm.areaSqM}
                onChange={e => setAddForm({ ...addForm, areaSqM: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button disabled={!addForm.boothNumber || createMut.isPending} onClick={handleAddBooth}>
              {createMut.isPending ? "Adding..." : "Add Booth"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── EDIT BOOTH DIALOG ─────────────────────────── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Edit Booth</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Booth Number</Label>
              <Input value={editForm.boothNumber} onChange={e => setEditForm({ ...editForm, boothNumber: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Booth Type</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                value={editForm.boothType}
                onChange={e => setEditForm({ ...editForm, boothType: e.target.value })}>
                {["Standard", "Corner", "Premium", "Open-Space", "Island"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Area (m²)</Label>
              <Input type="number" min="1" value={editForm.areaSqM}
                onChange={e => setEditForm({ ...editForm, areaSqM: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                value={editForm.status}
                onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                {["Available", "Reserved", "Sold", "Maintenance"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button disabled={updateMut.isPending} onClick={handleEditBooth}>
              {updateMut.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── MERGE DIALOG ──────────────────────────────── */}
      <Dialog open={mergeOpen} onOpenChange={setMergeOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Merge {selected.size} Booths</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">
            Merging booths: {Array.from(selected).map(id => booths.find(b => b.boothID === id)?.boothNumber).join(", ")}
          </p>
          <div className="space-y-3 mt-2">
            <div className="space-y-1">
              <Label>New Booth Number *</Label>
              <Input value={mergeForm.boothNumber}
                onChange={e => setMergeForm({ ...mergeForm, boothNumber: e.target.value })}
                placeholder="e.g. A-MEGA" />
            </div>
            <div className="space-y-1">
              <Label>New Booth Type</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                value={mergeForm.boothType}
                onChange={e => setMergeForm({ ...mergeForm, boothType: e.target.value })}>
                {["Standard", "Corner", "Premium", "Open-Space", "Island"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMergeOpen(false)}>Cancel</Button>
            <Button disabled={!mergeForm.boothNumber || mergeMut.isPending} onClick={confirmMerge}>
              {mergeMut.isPending ? "Merging..." : "Merge Booths"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
