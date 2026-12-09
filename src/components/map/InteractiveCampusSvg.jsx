import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Flame,
  AlertCircle,
  CheckCircle2,
  Users,
  Move,
} from 'lucide-react';
import ChibiAvatarLayer from './ChibiAvatarLayer';

const WORLD_W = 1000;
const WORLD_H = 680;

const PIN_POS = {
  perpus: { x: 185, y: 64 },
  gkb: { x: 500, y: 28 },
  kantin: { x: 817, y: 72 },
  gerbang: { x: 204, y: 436 },
  parkiran: { x: 525, y: 422 },
  ukm: { x: 819, y: 418 },
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function InteractiveCampusSvg({
  buildings,
  selectedBuildingId,
  focusedBuildingId,
  activeAvatarId,
  studentProfile,
  onSelectBuilding,
  onSelectAvatar,
}) {
  const viewportRef = useRef(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });
  const initializedRef = useRef(false);

  const [viewportSize, setViewportSize] = useState({ w: 900, h: 520 });
  const [camera, setCamera] = useState({ scale: 0.9, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const byId = Object.fromEntries(buildings.map((b) => [b.id, b]));
  const emergencyBuilding =
    buildings.find((b) => b.status === 'darurat') || buildings[0];

  const fitScale = Math.min(
    viewportSize.w / WORLD_W,
    viewportSize.h / WORLD_H
  );
  const minScale = Math.max(0.34, fitScale * 0.96);
  const maxScale = 1.85;

  const clampPan = useCallback(
    (x, y, scale, vw = viewportSize.w, vh = viewportSize.h) => {
      const scaledW = WORLD_W * scale;
      const scaledH = WORLD_H * scale;
      const slack = 48;

      let nextX = x;
      let nextY = y;

      if (scaledW <= vw) {
        nextX = (vw - scaledW) / 2;
      } else {
        nextX = clamp(x, vw - scaledW - slack, slack);
      }

      if (scaledH <= vh) {
        nextY = (vh - scaledH) / 2;
      } else {
        nextY = clamp(y, vh - scaledH - slack, slack);
      }

      return { x: nextX, y: nextY };
    },
    [viewportSize.h, viewportSize.w]
  );

  const focusOnWorldPoint = useCallback(
    (wx, wy, targetScale, vw = viewportSize.w, vh = viewportSize.h) => {
      const nextScale = clamp(targetScale, minScale, maxScale);
      const rawX = vw / 2 - wx * nextScale;
      const rawY = vh / 2 - wy * nextScale;
      const clamped = clampPan(rawX, rawY, nextScale, vw, vh);
      setCamera({ scale: nextScale, x: clamped.x, y: clamped.y });
    },
    [clampPan, maxScale, minScale, viewportSize.h, viewportSize.w]
  );

  const resetCameraToFit = useCallback(
    (vw = viewportSize.w, vh = viewportSize.h) => {
      const isMobile = vw < 640;
      if (isMobile && emergencyBuilding) {
        // On narrow mobile screens, start slightly zoomed in so buildings & chibi crowd are big and crisp
        const mobileScale = Math.max(Math.min(vw / WORLD_W, vh / WORLD_H) * 1.48, 0.56);
        const rawX = vw / 2 - emergencyBuilding.mapPos.x * mobileScale;
        const rawY = vh / 2 - (emergencyBuilding.mapPos.y - 45) * mobileScale;
        const clamped = clampPan(rawX, rawY, mobileScale, vw, vh);
        setCamera({ scale: mobileScale, x: clamped.x, y: clamped.y });
      } else {
        const base = Math.min(vw / WORLD_W, vh / WORLD_H);
        const clamped = clampPan(
          (vw - WORLD_W * base) / 2,
          (vh - WORLD_H * base) / 2,
          base,
          vw,
          vh
        );
        setCamera({ scale: base, x: clamped.x, y: clamped.y });
      }
    },
    [clampPan, emergencyBuilding, viewportSize.h, viewportSize.w]
  );

  const fitEntireCampus = () => {
    const base = Math.min(viewportSize.w / WORLD_W, viewportSize.h / WORLD_H);
    const clamped = clampPan(
      (viewportSize.w - WORLD_W * base) / 2,
      (viewportSize.h - WORLD_H * base) / 2,
      base
    );
    setCamera({ scale: base, x: clamped.x, y: clamped.y });
  };

  // Measure viewport & set initial camera
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      setViewportSize({ w: rect.width, h: rect.height });
      if (!initializedRef.current) {
        initializedRef.current = true;
        resetCameraToFit(rect.width, rect.height);
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [resetCameraToFit]);

  // Smooth Tap-to-Focus whenever focusedBuildingId updates
  useEffect(() => {
    if (!focusedBuildingId || !initializedRef.current) return;
    const target = buildings.find((b) => b.id === focusedBuildingId);
    if (!target) return;
    const desiredScale = Math.max(
      camera.scale,
      viewportSize.w < 640 ? 0.72 : Math.max(fitScale * 1.22, 0.95)
    );
    focusOnWorldPoint(target.mapPos.x, target.mapPos.y, desiredScale);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedBuildingId]);

  const handleZoomStep = (delta) => {
    setCamera((prev) => {
      const nextScale = clamp(prev.scale + delta, minScale, maxScale);
      const centerWorldX = (viewportSize.w / 2 - prev.x) / prev.scale;
      const centerWorldY = (viewportSize.h / 2 - prev.y) / prev.scale;
      const rawX = viewportSize.w / 2 - centerWorldX * nextScale;
      const rawY = viewportSize.h / 2 - centerWorldY * nextScale;
      const clamped = clampPan(rawX, rawY, nextScale);
      return { scale: nextScale, x: clamped.x, y: clamped.y };
    });
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: camera.x,
      originY: camera.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      dragRef.current.moved = true;
    }
    const clamped = clampPan(
      dragRef.current.originX + dx,
      dragRef.current.originY + dy,
      camera.scale
    );
    setCamera((prev) => ({ ...prev, x: clamped.x, y: clamped.y }));
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    setIsDragging(false);
    if (!wasMoved && activeAvatarId) {
      onSelectAvatar(null);
    }
  };

  const handleBuildingActivate = (e, building) => {
    e.stopPropagation();
    if (dragRef.current.moved) return;
    const desiredScale = Math.max(
      camera.scale,
      viewportSize.w < 640 ? 0.72 : Math.max(fitScale * 1.2, 0.92)
    );
    focusOnWorldPoint(building.mapPos.x, building.mapPos.y, desiredScale);
    onSelectBuilding(building.id);
  };

  const zoomPercent = Math.round((camera.scale / Math.max(fitScale, 0.35)) * 100);

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border-[2.5px] border-slate-900 bg-[#C7F284] shadow-comic">
      {/* Top Map Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-white/95 border-b-2 border-slate-900 text-[11px] sm:text-xs font-extrabold z-30 relative">
        <div className="flex items-center gap-1.5 text-slate-800">
          <Move className="w-3.5 h-3.5 text-campus-blue shrink-0" strokeWidth={2.5} />
          <span>Geser peta, tap gedung atau avatar chibi mahasiswa!</span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 text-red-600">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-slate-900 animate-ping" />
            Masalah Aktif
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-slate-900" />
            22 Avatar Live
          </span>
        </div>
      </div>

      {/* Interactive Pan & Zoom Viewport */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative w-full h-[430px] sm:h-[540px] lg:h-[600px] overflow-hidden touch-none select-none bg-[#C7F284] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Scaled & Translated Campus World (1000 x 680) */}
        <div
          style={{
            width: `${WORLD_W}px`,
            height: `${WORLD_H}px`,
            transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.scale})`,
            transformOrigin: '0 0',
          }}
          className={
            isDragging
              ? 'will-change-transform'
              : 'transition-transform duration-300 ease-out will-change-transform'
          }
        >
          {/* === BASE 2D ISOMETRIC-LITE ILLUSTRATED CAMPUS SVG === */}
          <svg
            viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
            width={WORLD_W}
            height={WORLD_H}
            className="block select-none"
            role="img"
            aria-label="Peta Kampus Komen 2D Interaktif"
          >
            <defs>
              <pattern id="isoLawn" width="32" height="32" patternUnits="userSpaceOnUse">
                <circle cx="8" cy="8" r="2" fill="#A3E635" opacity="0.65" />
                <circle cx="24" cy="22" r="1.8" fill="#84CC16" opacity="0.5" />
              </pattern>
            </defs>

            {/* Campus Green Ground */}
            <rect x="0" y="0" width={WORLD_W} height={WORLD_H} fill="#D9F99D" />
            <rect x="0" y="0" width={WORLD_W} height={WORLD_H} fill="url(#isoLawn)" />

            {/* Decorative Campus Hedge Perimeter */}
            <rect
              x="18"
              y="18"
              width={WORLD_W - 36}
              height={WORLD_H - 36}
              rx="32"
              fill="none"
              stroke="#4D7C0F"
              strokeWidth="5"
              strokeDasharray="14 10"
              opacity="0.5"
            />

            {/* Main Exterior Highway at Bottom */}
            <rect x="0" y="624" width={WORLD_W} height="56" fill="#334155" stroke="#0F172A" strokeWidth="3.5" />
            <line
              x1="20"
              y1="652"
              x2="980"
              y2="652"
              stroke="#FACC15"
              strokeWidth="4"
              strokeDasharray="18 14"
            />

            {/* Campus Paved Pathways & Courtyards */}
            <g stroke="#0F172A" strokeWidth="3.2" strokeLinejoin="round">
              {/* Central North-South Spine from GKB to Plaza to Parkiran */}
              <rect x="468" y="210" width="64" height="340" rx="16" fill="#FEF3C7" />
              {/* Upper East-West Boulevard (Perpus - GKB - Kantin) */}
              <rect x="175" y="232" width="650" height="44" rx="18" fill="#FEF3C7" />
              {/* Lower East-West Boulevard (Gerbang - Parkiran - UKM) */}
              <rect x="165" y="458" width="660" height="44" rx="18" fill="#FEF3C7" />
              {/* Entrance Driveway from Gerbang to Main Road */}
              <rect x="175" y="545" width="66" height="84" fill="#94A3B8" />
            </g>

            {/* Central Campus Landmark: Bundaran Tugu Komen */}
            <g transform="translate(500, 355)">
              <ellipse cx="4" cy="8" rx="64" ry="48" fill="#0F172A" opacity="0.18" />
              <ellipse cx="0" cy="0" rx="64" ry="48" fill="#FDE68A" stroke="#0F172A" strokeWidth="3.5" />
              <ellipse cx="0" cy="-3" rx="40" ry="30" fill="#38BDF8" stroke="#0F172A" strokeWidth="3" />
              <circle cx="0" cy="-6" r="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.8" />
              <path d="M-6 -8 L0 -18 L6 -8 Z" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
              <text
                x="0"
                y="36"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="11"
                fontWeight="900"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                BUNDARAN KOMEN
              </text>
            </g>

            {/* Campus Trees & Bushes */}
            {[
              [70, 120],
              [332, 112],
              [668, 110],
              [935, 132],
              [72, 368],
              [338, 344],
              [658, 346],
              [936, 365],
              [66, 568],
              [362, 578],
              [676, 582],
              [944, 572],
            ].map(([tx, ty], i) => (
              <g key={i} transform={`translate(${tx}, ${ty})`}>
                <ellipse cx="3" cy="18" rx="16" ry="7" fill="#0F172A" opacity="0.2" />
                <rect x="-4.5" y="3" width="9" height="16" rx="3" fill="#92400E" stroke="#0F172A" strokeWidth="2.2" />
                <circle cx="0" cy="-5" r="18" fill="#4ADE80" stroke="#0F172A" strokeWidth="2.8" />
                <circle cx="-6" cy="-10" r="6" fill="#86EFAC" />
              </g>
            ))}

            {/* ===================================================== */}
            {/* 1. PERPUSTAKAAN PUSAT (Top-Left: 80, 92)               */}
            {/* ===================================================== */}
            {(() => {
              const b = byId.perpus;
              const isSelected = selectedBuildingId === 'perpus';
              return (
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.name}`}
                  onClick={(e) => handleBuildingActivate(e, b)}
                  className="cursor-pointer"
                >
                  {/* Isometric Shadow */}
                  <rect x="88" y="98" width="210" height="132" rx="20" fill="#0F172A" />
                  {/* Main Body */}
                  <rect
                    x="80"
                    y="88"
                    width="210"
                    height="132"
                    rx="20"
                    fill={b.status === 'darurat' ? '#FEE2E2' : '#CCFBF1'}
                    stroke={isSelected ? '#1D4ED8' : '#0F172A'}
                    strokeWidth={isSelected ? '5' : '3.5'}
                  />
                  {/* Stacked Books Roof */}
                  <rect x="96" y="102" width="178" height="26" rx="8" fill="#0D9488" stroke="#0F172A" strokeWidth="2.6" />
                  <rect x="108" y="132" width="154" height="16" rx="6" fill="#FACC15" stroke="#0F172A" strokeWidth="2.4" />
                  <text x="185" y="119" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">
                    PERPUSTAKAAN PUSAT
                  </text>
                  {/* Skylight Reading Windows */}
                  <rect x="102" y="158" width="72" height="46" rx="9" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2.5" />
                  <rect x="196" y="158" width="72" height="46" rx="9" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2.5" />
                  <text x="138" y="187" textAnchor="middle" fontSize="18">
                    📚
                  </text>
                  <text x="232" y="187" textAnchor="middle" fontSize="18">
                    ❄️
                  </text>
                </g>
              );
            })()}

            {/* ===================================================== */}
            {/* 2. GEDUNG KULIAH BERSAMA / GKB (Top-Center: 378, 62)   */}
            {/* ===================================================== */}
            {(() => {
              const b = byId.gkb;
              const isSelected = selectedBuildingId === 'gkb';
              return (
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.name}`}
                  onClick={(e) => handleBuildingActivate(e, b)}
                  className="cursor-pointer"
                >
                  <rect x="386" y="72" width="244" height="156" rx="22" fill="#0F172A" />
                  <rect
                    x="378"
                    y="62"
                    width="244"
                    height="156"
                    rx="22"
                    fill={b.status === 'darurat' ? '#FEE2E2' : '#DBEAFE'}
                    stroke={isSelected ? '#1D4ED8' : '#0F172A'}
                    strokeWidth={isSelected ? '5' : '3.5'}
                  />
                  {/* Pediment Roof */}
                  <path
                    d="M390 108 L500 44 L610 108 Z"
                    fill="#1D4ED8"
                    stroke="#0F172A"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="500" cy="84" r="13" fill="#FEF08A" stroke="#0F172A" strokeWidth="2.6" />
                  <path d="M500 76 V84 H506" stroke="#DC2626" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  {/* Multi-Floor Windows */}
                  {[0, 1, 2, 3, 4].map((i) => (
                    <rect
                      key={i}
                      x={398 + i * 42}
                      y="120"
                      width="32"
                      height="26"
                      rx="6"
                      fill="#FFFFFF"
                      stroke="#0F172A"
                      strokeWidth="2.2"
                    />
                  ))}
                  {/* Main Hall Entrance */}
                  <rect x="448" y="158" width="104" height="60" rx="12" fill="#FACC15" stroke="#0F172A" strokeWidth="2.8" />
                  <text x="500" y="182" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="900">
                    GKB • LT. 1–4
                  </text>
                  <text x="500" y="198" textAnchor="middle" fill="#1E3A8A" fontSize="10" fontWeight="800">
                    R. SIDANG 304
                  </text>
                </g>
              );
            })()}

            {/* ===================================================== */}
            {/* 3. KANTIN KEJUJURAN (Top-Right: 710, 96)               */}
            {/* ===================================================== */}
            {(() => {
              const b = byId.kantin;
              const isSelected = selectedBuildingId === 'kantin';
              return (
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.name}`}
                  onClick={(e) => handleBuildingActivate(e, b)}
                  className="cursor-pointer"
                >
                  <rect x="718" y="106" width="214" height="140" rx="20" fill="#0F172A" />
                  <rect
                    x="710"
                    y="96"
                    width="214"
                    height="140"
                    rx="20"
                    fill={b.status === 'darurat' ? '#FEE2E2' : '#DCFCE7'}
                    stroke={isSelected ? '#16A34A' : '#0F172A'}
                    strokeWidth={isSelected ? '5' : '3.5'}
                  />
                  {/* Striped Canteen Canopy */}
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <rect
                      key={i}
                      x={722 + i * 31.6}
                      y="108"
                      width="31.6"
                      height="30"
                      rx="5"
                      fill={i % 2 === 0 ? '#16A34A' : '#FACC15'}
                      stroke="#0F172A"
                      strokeWidth="2.2"
                    />
                  ))}
                  {/* Outdoor Round Tables */}
                  {[0, 1, 2].map((i) => (
                    <g key={i} transform={`translate(${754 + i * 62}, 174)`}>
                      <circle cx="0" cy="0" r="19" fill="#FEF08A" stroke="#0F172A" strokeWidth="2.5" />
                      <text x="0" y="6" textAnchor="middle" fontSize="15">
                        {i === 1 ? '🧋' : '🍜'}
                      </text>
                    </g>
                  ))}
                  <rect x="742" y="204" width="150" height="22" rx="7" fill="#0F172A" />
                  <text x="817" y="219" textAnchor="middle" fill="#86EFAC" fontSize="10.5" fontWeight="900">
                    KANTIN KEJUJURAN
                  </text>
                </g>
              );
            })()}

            {/* ===================================================== */}
            {/* 4. GERBANG UTAMA & POS SATPAM (Bottom-Left: 92, 462)   */}
            {/* ===================================================== */}
            {(() => {
              const b = byId.gerbang;
              const isSelected = selectedBuildingId === 'gerbang';
              return (
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.name}`}
                  onClick={(e) => handleBuildingActivate(e, b)}
                  className="cursor-pointer"
                >
                  <rect x="100" y="470" width="224" height="124" rx="20" fill="#0F172A" />
                  <rect
                    x="92"
                    y="462"
                    width="224"
                    height="124"
                    rx="20"
                    fill={b.status === 'darurat' ? '#FEE2E2' : '#F1F5F9'}
                    stroke={isSelected ? '#1D4ED8' : '#0F172A'}
                    strokeWidth={isSelected ? '5' : '3.5'}
                  />
                  {/* Arch Gate */}
                  <rect x="108" y="476" width="192" height="28" rx="9" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2.6" />
                  <text x="204" y="494" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="900">
                    GERBANG & POS SATPAM
                  </text>
                  {/* Guard Booth */}
                  <rect x="112" y="514" width="66" height="56" rx="10" fill="#34D399" stroke="#0F172A" strokeWidth="2.5" />
                  <rect x="122" y="524" width="46" height="22" rx="5" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2" />
                  <text x="145" y="564" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="900">
                    POS 24 JAM
                  </text>
                  {/* Red-White Boom Barrier */}
                  <rect x="188" y="534" width="108" height="12" rx="6" fill="#EF4444" stroke="#0F172A" strokeWidth="2.2" />
                  <rect x="208" y="534" width="20" height="12" fill="#FFFFFF" />
                  <rect x="248" y="534" width="20" height="12" fill="#FFFFFF" />
                </g>
              );
            })()}

            {/* ===================================================== */}
            {/* 5. PARKIRAN MAHASISWA (Bottom-Center: 404, 452)        */}
            {/* ===================================================== */}
            {(() => {
              const b = byId.parkiran;
              const isSelected = selectedBuildingId === 'parkiran';
              const isEmergency = b.status === 'darurat';
              return (
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.name}`}
                  onClick={(e) => handleBuildingActivate(e, b)}
                  className="cursor-pointer"
                >
                  <rect x="412" y="460" width="246" height="136" rx="22" fill="#0F172A" />
                  <rect
                    x="404"
                    y="452"
                    width="246"
                    height="136"
                    rx="22"
                    fill="#475569"
                    stroke={isEmergency ? '#EF4444' : isSelected ? '#1D4ED8' : '#0F172A'}
                    strokeWidth={isEmergency || isSelected ? '5' : '3.5'}
                  />
                  {/* Parking Bay Lines */}
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <line
                      key={i}
                      x1={434 + i * 36}
                      y1="468"
                      x2={434 + i * 36}
                      y2="538"
                      stroke="#FACC15"
                      strokeWidth="3"
                      strokeDasharray="7 5"
                    />
                  ))}
                  {/* Jam-Packed 2 Rows of Colorful Scooters */}
                  {['#EF4444', '#38BDF8', '#FACC15', '#4ADE80', '#FB923C', '#C084FC'].map(
                    (col, idx) => (
                      <g key={`r1-${idx}`} transform={`translate(${420 + idx * 36}, 470)`}>
                        <rect x="0" y="0" width="22" height="30" rx="6" fill={col} stroke="#0F172A" strokeWidth="2.2" />
                        <rect x="4" y="5" width="14" height="7" rx="2" fill="#E2E8F0" />
                      </g>
                    )
                  )}
                  {['#F43F5E', '#60A5FA', '#FBBF24', '#34D399', '#A78BFA', '#FB7185'].map(
                    (col, idx) => (
                      <g key={`r2-${idx}`} transform={`translate(${424 + idx * 35}, 506)`}>
                        <rect x="0" y="0" width="22" height="30" rx="6" fill={col} stroke="#0F172A" strokeWidth="2.2" />
                        <circle cx="11" cy="18" r="5" fill="#0F172A" opacity="0.35" />
                      </g>
                    )
                  )}
                  {/* "P" Sign & Status Strip */}
                  <rect x="420" y="546" width="32" height="30" rx="8" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2.4" />
                  <text x="436" y="567" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="900">
                    P
                  </text>
                  <rect
                    x="460"
                    y="548"
                    width="174"
                    height="26"
                    rx="8"
                    fill={isEmergency ? '#EF4444' : '#1E293B'}
                    stroke="#0F172A"
                    strokeWidth="2.4"
                  />
                  <text x="547" y="565" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">
                    {isEmergency ? 'PARKIRAN • PENUH 120%!' : 'PARKIRAN MAHASISWA'}
                  </text>
                </g>
              );
            })()}

            {/* ===================================================== */}
            {/* 6. LAPANGAN & SEKRETARIAT UKM (Bottom-Right: 706, 444) */}
            {/* ===================================================== */}
            {(() => {
              const b = byId.ukm;
              const isSelected = selectedBuildingId === 'ukm';
              return (
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.name}`}
                  onClick={(e) => handleBuildingActivate(e, b)}
                  className="cursor-pointer"
                >
                  <rect x="714" y="452" width="226" height="138" rx="22" fill="#0F172A" />
                  <rect
                    x="706"
                    y="444"
                    width="226"
                    height="138"
                    rx="22"
                    fill={b.status === 'darurat' ? '#FEE2E2' : '#FFEDD5'}
                    stroke={isSelected ? '#D97706' : '#0F172A'}
                    strokeWidth={isSelected ? '5' : '3.5'}
                  />
                  {/* Basketball / Futsal Court */}
                  <rect x="720" y="458" width="128" height="82" rx="10" fill="#FB923C" stroke="#0F172A" strokeWidth="2.5" />
                  <line x1="784" y1="458" x2="784" y2="540" stroke="#FFFFFF" strokeWidth="2.5" />
                  <circle cx="784" cy="499" r="16" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
                  {/* UKM Container Booths */}
                  <rect x="858" y="458" width="58" height="38" rx="8" fill="#A855F7" stroke="#0F172A" strokeWidth="2.4" />
                  <rect x="858" y="502" width="58" height="38" rx="8" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.4" />
                  <text x="887" y="482" textAnchor="middle" fontSize="16">
                    🎸
                  </text>
                  <text x="887" y="526" textAnchor="middle" fontSize="16">
                    📢
                  </text>
                  <rect x="724" y="548" width="190" height="22" rx="7" fill="#0F172A" />
                  <text x="819" y="563" textAnchor="middle" fill="#FACC15" fontSize="10.5" fontWeight="900">
                    LAPANGAN & SEKRE UKM
                  </text>
                </g>
              );
            })()}
          </svg>

          {/* === BUILDING LABELS & PULSING ACTIVE CRISIS PINS + SPEECH BUBBLES === */}
          <div className="absolute inset-0 pointer-events-none">
            {buildings.map((b) => {
              const isEmergency = b.status === 'darurat';
              const isDone = b.status === 'selesai';
              const pinCoord = PIN_POS[b.id] || {
                x: b.mapPos.x,
                y: b.mapPos.y - 78,
              };

              if (isEmergency) {
                return (
                  <div
                    key={`pin-${b.id}`}
                    style={{
                      left: `${pinCoord.x}px`,
                      top: `${pinCoord.y}px`,
                      zIndex: 34,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
                  >
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => handleBuildingActivate(e, b)}
                      className="group relative flex items-center gap-2 focus:outline-none"
                    >
                      {/* Pulsing Exclamation Pin */}
                      <span className="relative flex items-center justify-center w-11 h-11 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-80" />
                        <span className="relative flex items-center justify-center w-10 h-10 rounded-full bg-red-600 text-white font-display font-black text-2xl border-[2.5px] border-slate-900 shadow-[3px_3px_0px_0px_#0F172A]">
                          !
                        </span>
                      </span>

                      {/* Crisis Speech Bubble */}
                      <div className="relative bg-white text-slate-900 border-[2.5px] border-slate-900 rounded-2xl px-3 py-1.5 shadow-[4px_4px_0px_0px_#DC2626] text-left group-hover:-translate-y-0.5 transition-transform">
                        <span className="block text-[9px] font-black uppercase tracking-wider text-red-600 leading-none mb-0.5">
                          🚨 Zona Masalah Aktif • {b.shortLabel}
                        </span>
                        <span className="block text-xs font-black text-slate-900 whitespace-nowrap">
                          {b.alertBubble || 'Macet total! Butuh bantuan!'}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={`lbl-${b.id}`}
                  style={{
                    left: `${pinCoord.x}px`,
                    top: `${pinCoord.y}px`,
                    zIndex: 30,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
                >
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => handleBuildingActivate(e, b)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] text-xs font-extrabold whitespace-nowrap transition-transform hover:-translate-y-0.5 ${
                      isDone
                        ? 'bg-emerald-400 text-slate-900'
                        : 'bg-white text-slate-900'
                    }`}
                  >
                    <span>{b.iconEmoji}</span>
                    <span>{b.shortLabel}</span>
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-950" />
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold text-slate-500">
                        <Users className="w-3 h-3" />
                        {b.crowdCount}
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* === REAL-TIME CHIBI STUDENT AVATARS LAYER (21–22 Avatars + Self) === */}
          <ChibiAvatarLayer
            activeAvatarId={activeAvatarId}
            onSelectAvatar={onSelectAvatar}
            studentProfile={studentProfile}
          />
        </div>

        {/* === FLOATING CAMERA CONTROLS (ZOOM / FIT / FOCUS CRISIS) === */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute right-3 bottom-3 z-40 flex flex-col gap-1.5"
        >
          <button
            type="button"
            onClick={() => handleZoomStep(0.18)}
            aria-label="Perbesar Peta"
            title="Zoom In"
            className="w-10 h-10 rounded-xl bg-white hover:bg-yellow-200 border-2 border-slate-900 shadow-[2.5px_2.5px_0px_0px_#0F172A] flex items-center justify-center active:translate-y-0.5"
          >
            <ZoomIn className="w-4 h-4 text-slate-900" strokeWidth={2.6} />
          </button>
          <button
            type="button"
            onClick={() => handleZoomStep(-0.18)}
            aria-label="Perkecil Peta"
            title="Zoom Out"
            className="w-10 h-10 rounded-xl bg-white hover:bg-yellow-200 border-2 border-slate-900 shadow-[2.5px_2.5px_0px_0px_#0F172A] flex items-center justify-center active:translate-y-0.5"
          >
            <ZoomOut className="w-4 h-4 text-slate-900" strokeWidth={2.6} />
          </button>
          <button
            type="button"
            onClick={fitEntireCampus}
            aria-label="Lihat Seluruh Peta"
            title="Lihat Seluruh Kampus"
            className="w-10 h-10 rounded-xl bg-white hover:bg-sky-100 border-2 border-slate-900 shadow-[2.5px_2.5px_0px_0px_#0F172A] flex items-center justify-center active:translate-y-0.5"
          >
            <Maximize2 className="w-4 h-4 text-slate-900" strokeWidth={2.6} />
          </button>
        </div>

        {/* Bottom-Left Quick Crisis Focus Pill & Zoom Badge */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute left-3 bottom-3 z-40 flex items-center gap-2"
        >
          {emergencyBuilding && (
            <button
              type="button"
              onClick={(e) => handleBuildingActivate(e, emergencyBuilding)}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-[11px] sm:text-xs font-black px-3 py-2 rounded-xl border-2 border-slate-900 shadow-[2.5px_2.5px_0px_0px_#0F172A] active:translate-y-0.5"
            >
              <Flame className="w-3.5 h-3.5 text-yellow-300 animate-pulse" strokeWidth={2.6} />
              <span>Ke Zona Masalah</span>
            </button>
          )}
          <span className="hidden sm:inline-flex items-center gap-1 bg-white/95 text-slate-800 font-mono text-[11px] font-bold px-2.5 py-1.5 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A]">
            <AlertCircle className="w-3.5 h-3.5 text-campus-blue" />
            {zoomPercent}%
          </span>
        </div>
      </div>
    </div>
  );
}
