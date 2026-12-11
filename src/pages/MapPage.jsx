import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Film,
  Flame,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Users,
  MapPin,
  ArrowRight,
  Move,
  Sparkles,
  Crosshair,
  Trophy,
} from 'lucide-react';
import { ONLINE_CITIZENS, FACULTIES } from '../services/dataService';
import { useCampus } from '../context/CampusContext';
import AvatarIllustration from '../components/AvatarIllustration';

const WORLD_W = 1000;
const WORLD_H = 660;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function MapPage() {
  const {
    buildings,
    activeEpisode,
    publicPublishedResults,
    userKtm,
    remoteCitizens,
    selectedBuildingId,
    setSelectedBuildingId,
    setIsChronologyOpen,
    setActiveTab,
    openOnboarding,
  } = useCampus();

  const viewportRef = useRef(null);
  const initializedRef = useRef(false);
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const [vpSize, setVpSize] = useState({ w: 900, h: 520 });
  const [camera, setCamera] = useState({ scale: 0.85, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [activeCitizenId, setActiveCitizenId] = useState(null);

  const byId = useMemo(
    () => Object.fromEntries(buildings.map((b) => [b.id, b])),
    [buildings]
  );

  const crisisBuilding =
    buildings.find((b) => b.status === 'active_crisis') || buildings[1];

  const allCitizens = useMemo(() => {
    const baseList = Array.isArray(remoteCitizens) && remoteCitizens.length > 0
      ? remoteCitizens
      : ONLINE_CITIZENS;
    if (!userKtm) return baseList;
    const fac =
      FACULTIES.find((f) => f.id === userKtm.facultyId) || FACULTIES[0];
    return [
      ...baseList,
      {
        id: 'c-self',
        username: userKtm.username,
        faculty: fac.shortName,
        avatarId: userKtm.avatarId,
        bg: userKtm.avatarBg,
        zoneId: crisisBuilding?.id || 'gkb',
        x: 500,
        y: 344,
        status: `NIM ${userKtm.nim} — Siap bantu Raka!`,
        isSelf: true,
      },
    ];
  }, [crisisBuilding?.id, remoteCitizens, userKtm]);

  const fitScale = Math.min(vpSize.w / WORLD_W, vpSize.h / WORLD_H);
  const minScale = Math.max(0.35, fitScale * 0.96);
  const maxScale = 1.75;

  const clampPan = useCallback(
    (x, y, scale, vw = vpSize.w, vh = vpSize.h) => {
      const sw = WORLD_W * scale;
      const sh = WORLD_H * scale;
      const pad = 42;
      return {
        x: sw <= vw ? (vw - sw) / 2 : clamp(x, vw - sw - pad, pad),
        y: sh <= vh ? (vh - sh) / 2 : clamp(y, vh - sh - pad, pad),
      };
    },
    [vpSize.h, vpSize.w]
  );

  const focusPoint = useCallback(
    (wx, wy, targetScale, vw = vpSize.w, vh = vpSize.h) => {
      const ns = clamp(targetScale, minScale, maxScale);
      const p = clampPan(vw / 2 - wx * ns, vh / 2 - wy * ns, ns, vw, vh);
      setCamera({ scale: ns, x: p.x, y: p.y });
    },
    [clampPan, maxScale, minScale, vpSize.h, vpSize.w]
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const update = () => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      setVpSize({ w: r.width, h: r.height });
      if (!initializedRef.current) {
        initializedRef.current = true;
        const baseFit = Math.min(r.width / WORLD_W, r.height / WORLD_H);
        if (r.width < 640 && crisisBuilding) {
          // On 390px phones, frame GKB crisis right in view with crisp legible pin!
          const mScale = Math.max(baseFit * 1.42, 0.56);
          const p = clampPan(
            r.width / 2 - crisisBuilding.mapPos.x * mScale,
            r.height / 2 - (crisisBuilding.mapPos.y + 10) * mScale,
            mScale,
            r.width,
            r.height
          );
          setCamera({ scale: mScale, x: p.x, y: p.y });
        } else {
          const p = clampPan(
            (r.width - WORLD_W * baseFit) / 2,
            (r.height - WORLD_H * baseFit) / 2,
            baseFit,
            r.width,
            r.height
          );
          setCamera({ scale: baseFit, x: p.x, y: p.y });
        }
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [clampPan, crisisBuilding]);

  const handleZoom = (delta) => {
    setCamera((prev) => {
      const ns = clamp(prev.scale + delta, minScale, maxScale);
      const cx = (vpSize.w / 2 - prev.x) / prev.scale;
      const cy = (vpSize.h / 2 - prev.y) / prev.scale;
      const p = clampPan(vpSize.w / 2 - cx * ns, vpSize.h / 2 - cy * ns, ns);
      return { scale: ns, x: p.x, y: p.y };
    });
  };

  const fitAll = () => {
    const p = clampPan(
      (vpSize.w - WORLD_W * fitScale) / 2,
      (vpSize.h - WORLD_H * fitScale) / 2,
      fitScale
    );
    setCamera({ scale: fitScale, x: p.x, y: p.y });
  };

  const onPointerDown = (e) => {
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

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragRef.current.moved = true;
    const p = clampPan(
      dragRef.current.originX + dx,
      dragRef.current.originY + dy,
      camera.scale
    );
    setCamera((prev) => ({ ...prev, x: p.x, y: p.y }));
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    const moved = dragRef.current.moved;
    dragRef.current.active = false;
    setIsDragging(false);
    if (!moved && activeCitizenId) setActiveCitizenId(null);
  };

  const openBuilding = (e, building) => {
    e?.stopPropagation();
    if (dragRef.current.moved) return;
    setActiveCitizenId(null);
    const targetScale = Math.max(
      camera.scale,
      vpSize.w < 640 ? 0.68 : Math.max(fitScale * 1.15, 0.9)
    );
    focusPoint(building.mapPos.x, building.mapPos.y, targetScale);
    setSelectedBuildingId(building.id);
  };

  const progressPct = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
  }).format(
    Math.round((activeEpisode.totalVotes / activeEpisode.targetVotes) * 1000) / 10
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Hero Story Intro Strip + "Lihat Kronologi Kejadian" */}
      <section className="comic-card bg-gradient-to-br from-[#38BDF8] via-sky-400 to-[#2563EB] p-4 sm:p-5 text-[#1E293B]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 bg-[#FB7185] text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border-2 border-[#1E293B] shadow-[2px_2px_0px_#1E293B]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FACC15] animate-ping" />
                KRISIS AKTIF •{' '}
                {crisisBuilding?.id === 'gkb'
                  ? 'GKB LT. 2'
                  : (crisisBuilding?.shortLabel || 'ZONA KAMPUS').toUpperCase()}
              </span>
              <span className="inline-flex items-center gap-1 bg-[#FFFDF5] text-[#1E293B] text-[10px] font-black px-2.5 py-0.5 rounded-full border-2 border-[#1E293B]">
                {new Intl.NumberFormat('id-ID').format(activeEpisode.totalVotes)} /{' '}
                {new Intl.NumberFormat('id-ID').format(activeEpisode.targetVotes)} Suara ({progressPct}%)
              </span>
            </div>

            <h1 className="font-display font-bold text-xl sm:text-2xl text-white drop-shadow-[2px_2px_0px_#1E293B] leading-tight">
              {activeEpisode.title}
            </h1>
            <p className="text-xs sm:text-sm font-bold text-[#FFFDF5]/95 leading-snug">
              {crisisBuilding?.id === 'gkb' ? (
                <>
                  Doni tersandung kabel proyektor saat presentasi UAS! Klik pin merah di{' '}
                  <span className="underline decoration-[#FACC15] decoration-2">
                    Gedung GKB
                  </span>{' '}
                  atau tonton kronologi 3-slide sebelum membantu Raka!
                </>
              ) : (
                <>
                  Situasi darurat pecah di{' '}
                  <span className="underline decoration-[#FACC15] decoration-2">
                    {crisisBuilding?.name}
                  </span>
                  ! Klik pin merah di peta untuk melihat detail dan ikut voting solusi!
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col xs:flex-row gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsChronologyOpen(true)}
              className="comic-btn bg-[#FFFDF5] hover:bg-[#FEF9C3] text-[#1E293B] px-3.5 py-2.5 text-xs sm:text-sm"
            >
              <Film className="w-4 h-4 text-[#E11D48]" strokeWidth={2.6} />
              <span>Lihat Kronologi Kejadian</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mission')}
              className="comic-btn bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B] px-4 py-2.5 text-xs sm:text-sm"
            >
              <Flame className="w-4 h-4 text-[#E11D48]" strokeWidth={2.6} />
              <span>Bantu Vote!</span>
            </button>
          </div>
        </div>
      </section>

      {/* Published Previous Episode Result Notice Banner */}
      {Array.isArray(publicPublishedResults) &&
        publicPublishedResults.length > 0 && (
          <div className="comic-card p-3 sm:p-3.5 bg-gradient-to-r from-[#FEF08A] via-[#FFFDF5] to-[#ECFDF5] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#1E293B] text-[#FACC15] border-2 border-[#1E293B] flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4" strokeWidth={2.6} />
              </span>
              <div className="min-w-0">
                <span className="block text-[10px] font-black uppercase text-[#065F46]">
                  HASIL RESMI EPISODE {publicPublishedResults[0].episodeNumber}{' '}
                  DIPUBLIKASIKAN!
                </span>
                <p className="font-display font-bold text-xs sm:text-sm text-[#1E293B] truncate">
                  Pemenang: Opsi{' '}
                  {publicPublishedResults[0].winnerOption?.code || 'A'} —{' '}
                  {publicPublishedResults[0].winnerOption?.title}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('mission')}
              className="comic-btn bg-white hover:bg-[#FEF9C3] text-[#1E293B] px-3.5 py-2 text-xs font-black shrink-0"
            >
              <span>Lihat Hasil Resmi</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.8} />
            </button>
          </div>
        )}

      {/* Tap-to-Focus Quick Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase text-slate-600 shrink-0">
          <Crosshair className="w-3.5 h-3.5 text-[#2563EB]" />
          Zona:
        </span>
        {[...buildings]
          .sort((a, b) => (b.status === 'active_crisis') - (a.status === 'active_crisis'))
          .map((b) => {
            const isCrisis = b.status === 'active_crisis';
            return (
              <button
                key={b.id}
                type="button"
                onClick={() =>
                  focusPoint(
                    b.mapPos.x,
                    b.mapPos.y,
                    vpSize.w < 640 ? 0.68 : Math.max(fitScale * 1.15, 0.9)
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-[#1E293B] text-xs font-extrabold whitespace-nowrap shrink-0 min-h-[44px] active:translate-y-0.5 transition-transform ${
                  isCrisis
                    ? 'bg-[#FB7185] text-white shadow-[2px_2px_0px_#1E293B]'
                    : 'bg-white hover:bg-[#FEF9C3] text-[#1E293B] shadow-[1.5px_1.5px_0px_#1E293B]'
                }`}
              >
                <span>{b.emoji}</span>
                <span>{b.shortLabel}</span>
                {isCrisis && (
                  <span className="w-2 h-2 rounded-full bg-[#FACC15] animate-ping" />
                )}
              </button>
            );
          })}
      </div>

      {/* === INTERACTIVE 2D CAMPUS MAP === */}
      <section
        aria-label="Peta Kampus Interaktif"
        className="comic-card overflow-hidden bg-[#D9F99D]"
      >
        {/* Map Instruction Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-white border-b-2 border-[#1E293B] text-[11px] font-extrabold text-[#1E293B]">
          <span className="inline-flex items-center gap-1.5">
            <Move className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={2.5} />
            {allCitizens.length > 0
              ? 'Geser peta, tap gedung, atau klik avatarmu di peta kampus!'
              : 'Geser peta & tap salah satu dari 6 gedung untuk melihat situasi kampus!'}
          </span>
          {!userKtm && (
            <button
              type="button"
              onClick={() =>
                openOnboarding('Daftar KTM kilat biar avatarmu ikut muncul di peta kampus!')
              }
              className="text-[#2563EB] hover:underline font-black min-h-[44px] inline-flex items-center px-1"
            >
              + Munculkan Avatarmu
            </button>
          )}
        </div>

        {/* Pan/Zoom Viewport */}
        <div
          ref={viewportRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
          className={`relative w-full h-[430px] sm:h-[540px] lg:h-[580px] overflow-hidden touch-none select-none bg-[#D9F99D] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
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
            {/* Base Illustrated SVG Map */}
            <svg
              viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
              width={WORLD_W}
              height={WORLD_H}
              className="block"
              role="img"
              aria-label="Ilustrasi SVG Peta Kampus Komen"
            >
              <defs>
                <pattern id="bpGrass" width="32" height="32" patternUnits="userSpaceOnUse">
                  <circle cx="8" cy="10" r="2.2" fill="#A3E635" opacity="0.7" />
                  <circle cx="24" cy="24" r="1.8" fill="#84CC16" opacity="0.55" />
                </pattern>
              </defs>

              <rect width={WORLD_W} height={WORLD_H} fill="#D9F99D" />
              <rect width={WORLD_W} height={WORLD_H} fill="url(#bpGrass)" />

              {/* Campus Perimeter Dashed Fence */}
              <rect
                x="18"
                y="18"
                width={WORLD_W - 36}
                height={WORLD_H - 36}
                rx="30"
                fill="none"
                stroke="#4D7C0F"
                strokeWidth="4.5"
                strokeDasharray="14 10"
                opacity="0.45"
              />

              {/* Exterior Main Road */}
              <rect x="0" y="606" width={WORLD_W} height="54" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
              <line x1="16" y1="633" x2="984" y2="633" stroke="#FACC15" strokeWidth="4" strokeDasharray="18 14" />

              {/* Cream Paper Sidewalks / Walkways */}
              <g stroke="#1E293B" strokeWidth="3" strokeLinejoin="round">
                <rect x="468" y="218" width="64" height="310" rx="16" fill="#FFFDF5" />
                <rect x="170" y="242" width="660" height="42" rx="16" fill="#FFFDF5" />
                <rect x="165" y="452" width="665" height="42" rx="16" fill="#FFFDF5" />
                <rect x="162" y="540" width="66" height="72" fill="#94A3B8" />
              </g>

              {/* Central Plaza Fountain */}
              <g transform="translate(500, 366)">
                <ellipse cx="4" cy="7" rx="58" ry="42" fill="#1E293B" opacity="0.18" />
                <ellipse cx="0" cy="0" rx="58" ry="42" fill="#FDE68A" stroke="#1E293B" strokeWidth="3.2" />
                <ellipse cx="0" cy="-2" rx="35" ry="25" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.8" />
                <circle cx="0" cy="-4" r="11" fill="#FFFDF5" stroke="#1E293B" strokeWidth="2.5" />
                <text x="0" y="32" textAnchor="middle" fill="#1E293B" fontSize="10" fontWeight="900">
                  PLAZA KOMEN
                </text>
              </g>

              {/* Stylized Cartoon Trees */}
              {[
                [68, 134], [330, 128], [672, 124], [934, 138],
                [72, 362], [342, 344], [656, 348], [932, 366],
                [66, 558], [356, 566], [670, 566], [942, 558],
              ].map(([tx, ty], i) => (
                <g key={i} transform={`translate(${tx}, ${ty})`}>
                  <ellipse cx="3" cy="17" rx="15" ry="6.5" fill="#1E293B" opacity="0.2" />
                  <rect x="-4" y="2" width="8" height="15" rx="3" fill="#92400E" stroke="#1E293B" strokeWidth="2.2" />
                  <circle cx="0" cy="-5" r="17" fill="#34D399" stroke="#1E293B" strokeWidth="2.8" />
                  <circle cx="-5" cy="-10" r="5.5" fill="#A7F3D0" />
                </g>
              ))}

              {/* === 1. PERPUSTAKAAN PUSAT === */}
              {(() => {
                const b = byId.perpus;
                const sel = selectedBuildingId === 'perpus';
                return (
                  <g role="button" tabIndex={0} aria-label={b.name} onClick={(e) => openBuilding(e, b)} className="cursor-pointer">
                    <rect x="92" y="124" width="206" height="128" rx="20" fill="#1E293B" />
                    <rect x="85" y="116" width="206" height="128" rx="20" fill="#CCFBF1" stroke={sel ? '#2563EB' : '#1E293B'} strokeWidth={sel ? '5' : '3.5'} />
                    <rect x="102" y="130" width="172" height="26" rx="8" fill="#0D9488" stroke="#1E293B" strokeWidth="2.5" />
                    <rect x="114" y="160" width="148" height="14" rx="5" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
                    <text x="188" y="147" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">PERPUSTAKAAN PUSAT</text>
                    <rect x="108" y="184" width="70" height="44" rx="8" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.4" />
                    <rect x="198" y="184" width="70" height="44" rx="8" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.4" />
                    <text x="143" y="212" textAnchor="middle" fontSize="18">📚</text>
                    <text x="233" y="212" textAnchor="middle" fontSize="18">❄️</text>
                  </g>
                );
              })()}

              {/* === 2. GEDUNG KULIAH BERSAMA / GKB (CRISIS ZONE EP 1!) === */}
              {(() => {
                const b = byId.gkb;
                const sel = selectedBuildingId === 'gkb';
                const crisis = b.status === 'active_crisis';
                return (
                  <g role="button" tabIndex={0} aria-label={b.name} onClick={(e) => openBuilding(e, b)} className="cursor-pointer">
                    {/* Pulsing Red Aura Ring when Crisis Active */}
                    {crisis && (
                      <>
                        <motion.ellipse
                          cx="500"
                          cy="176"
                          rx="132"
                          ry="86"
                          fill="#FB7185"
                          initial={{ scale: 0.94, opacity: 0.48 }}
                          animate={{ scale: 1.24, opacity: 0 }}
                          transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
                        />
                        <motion.ellipse
                          cx="500"
                          cy="176"
                          rx="132"
                          ry="86"
                          fill="none"
                          stroke="#E11D48"
                          strokeWidth="6"
                          initial={{ scale: 0.98, opacity: 0.9 }}
                          animate={{ scale: 1.18, opacity: 0 }}
                          transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut', delay: 0.35 }}
                        />
                      </>
                    )}
                    <rect x="386" y="106" width="242" height="146" rx="22" fill="#1E293B" />
                    <rect
                      x="379"
                      y="98"
                      width="242"
                      height="146"
                      rx="22"
                      fill={crisis ? '#FFF1F2' : '#DBEAFE'}
                      stroke={crisis ? '#E11D48' : sel ? '#2563EB' : '#1E293B'}
                      strokeWidth={crisis || sel ? '5' : '3.5'}
                    />
                    <path d="M392 140 L500 84 L608 140 Z" fill="#2563EB" stroke="#1E293B" strokeWidth="3.2" strokeLinejoin="round" />
                    <circle cx="500" cy="118" r="12" fill="#FACC15" stroke="#1E293B" strokeWidth="2.4" />
                    <path d="M500 111 V118 H505" stroke="#1E293B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                    {[0, 1, 2, 3, 4].map((i) => (
                      <rect
                        key={i}
                        x={398 + i * 42}
                        y="150"
                        width="32"
                        height="26"
                        rx="6"
                        fill={crisis && i === 1 ? '#38BDF8' : '#FFFFFF'}
                        stroke="#1E293B"
                        strokeWidth="2.2"
                      />
                    ))}
                    <rect x="444" y="188" width="112" height="56" rx="12" fill="#FACC15" stroke="#1E293B" strokeWidth="2.8" />
                    <text x="500" y="212" textAnchor="middle" fill="#1E293B" fontSize="11.5" fontWeight="900">GKB • LANTAI 2</text>
                    <text x="500" y="227" textAnchor="middle" fill="#E11D48" fontSize="9.5" fontWeight="900">
                      {crisis ? 'NO SIGNAL!' : 'RUANG UAS'}
                    </text>
                  </g>
                );
              })()}

              {/* === 3. KANTIN KEJUJURAN (Episode 2: Segera) === */}
              {(() => {
                const b = byId.kantin;
                const sel = selectedBuildingId === 'kantin';
                const crisis = b.status === 'active_crisis';
                return (
                  <g role="button" tabIndex={0} aria-label={b.name} onClick={(e) => openBuilding(e, b)} className="cursor-pointer">
                    <rect x="714" y="128" width="210" height="132" rx="20" fill="#1E293B" />
                    <rect x="706" y="120" width="210" height="132" rx="20" fill={crisis ? '#FFF1F2' : '#D1FAE5'} stroke={crisis ? '#E11D48' : sel ? '#10B981' : '#1E293B'} strokeWidth={crisis || sel ? '5' : '3.5'} />
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <rect key={i} x={718 + i * 31} y="132" width="31" height="28" rx="5" fill={i % 2 === 0 ? '#10B981' : '#FACC15'} stroke="#1E293B" strokeWidth="2.2" />
                    ))}
                    {[0, 1, 2].map((i) => (
                      <g key={i} transform={`translate(${750 + i * 61}, 194)`}>
                        <circle cx="0" cy="0" r="18" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.4" />
                        <text x="0" y="6" textAnchor="middle" fontSize="14">{i === 1 ? '🧋' : '🍜'}</text>
                      </g>
                    ))}
                    <rect x="738" y="220" width="146" height="22" rx="7" fill="#1E293B" />
                    <text x="811" y="235" textAnchor="middle" fill="#34D399" fontSize="10" fontWeight="900">KANTIN KEJUJURAN</text>
                  </g>
                );
              })()}

              {/* === 4. GERBANG UTAMA & POS SATPAM === */}
              {(() => {
                const b = byId.gerbang;
                const sel = selectedBuildingId === 'gerbang';
                return (
                  <g role="button" tabIndex={0} aria-label={b.name} onClick={(e) => openBuilding(e, b)} className="cursor-pointer">
                    <rect x="94" y="454" width="216" height="118" rx="20" fill="#1E293B" />
                    <rect x="87" y="446" width="216" height="118" rx="20" fill="#FFFDF5" stroke={sel ? '#2563EB' : '#1E293B'} strokeWidth={sel ? '5' : '3.5'} />
                    <rect x="102" y="460" width="186" height="26" rx="8" fill="#2563EB" stroke="#1E293B" strokeWidth="2.5" />
                    <text x="195" y="477" textAnchor="middle" fill="#FACC15" fontSize="10.5" fontWeight="900">GERBANG &amp; POS SATPAM</text>
                    <rect x="106" y="496" width="64" height="54" rx="10" fill="#34D399" stroke="#1E293B" strokeWidth="2.4" />
                    <rect x="116" y="505" width="44" height="20" rx="5" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2" />
                    <text x="138" y="542" textAnchor="middle" fill="#1E293B" fontSize="9" fontWeight="900">POS 24J</text>
                    <rect x="180" y="514" width="104" height="12" rx="6" fill="#FB7185" stroke="#1E293B" strokeWidth="2.2" />
                    <rect x="200" y="514" width="18" height="12" fill="#FFFFFF" />
                    <rect x="238" y="514" width="18" height="12" fill="#FFFFFF" />
                  </g>
                );
              })()}

              {/* === 5. PARKIRAN MAHASISWA === */}
              {(() => {
                const b = byId.parkiran;
                const sel = selectedBuildingId === 'parkiran';
                return (
                  <g role="button" tabIndex={0} aria-label={b.name} onClick={(e) => openBuilding(e, b)} className="cursor-pointer">
                    <rect x="394" y="448" width="236" height="124" rx="22" fill="#1E293B" />
                    <rect x="387" y="440" width="236" height="124" rx="22" fill="#475569" stroke={sel ? '#2563EB' : '#1E293B'} strokeWidth={sel ? '5' : '3.5'} />
                    {[0, 1, 2, 3, 4].map((i) => (
                      <line key={i} x1={424 + i * 40} y1="454" x2={424 + i * 40} y2="516" stroke="#FACC15" strokeWidth="2.8" strokeDasharray="6 4" />
                    ))}
                    {['#FB7185', '#38BDF8', '#FACC15', '#34D399', '#A855F7'].map((col, idx) => (
                      <rect key={idx} x={399 + idx * 40} y="460" width="20" height="28" rx="5" fill={col} stroke="#1E293B" strokeWidth="2.2" />
                    ))}
                    <rect x="404" y="526" width="30" height="26" rx="7" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.2" />
                    <text x="419" y="544" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">P</text>
                    <rect x="442" y="527" width="164" height="24" rx="7" fill="#1E293B" />
                    <text x="524" y="543" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">PARKIRAN MAHASISWA</text>
                  </g>
                );
              })()}

              {/* === 6. LAPANGAN & SEKRETARIAT UKM === */}
              {(() => {
                const b = byId.ukm;
                const sel = selectedBuildingId === 'ukm';
                return (
                  <g role="button" tabIndex={0} aria-label={b.name} onClick={(e) => openBuilding(e, b)} className="cursor-pointer">
                    <rect x="708" y="444" width="222" height="128" rx="22" fill="#1E293B" />
                    <rect x="701" y="436" width="222" height="128" rx="22" fill="#FFEDD5" stroke={sel ? '#F97316' : '#1E293B'} strokeWidth={sel ? '5' : '3.5'} />
                    <rect x="714" y="448" width="124" height="78" rx="10" fill="#FB923C" stroke="#1E293B" strokeWidth="2.5" />
                    <line x1="776" y1="448" x2="776" y2="526" stroke="#FFFFFF" strokeWidth="2.4" />
                    <circle cx="776" cy="487" r="15" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
                    <rect x="848" y="448" width="60" height="36" rx="7" fill="#A855F7" stroke="#1E293B" strokeWidth="2.2" />
                    <rect x="848" y="490" width="60" height="36" rx="7" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.2" />
                    <text x="878" y="471" textAnchor="middle" fontSize="15">🔧</text>
                    <text x="878" y="513" textAnchor="middle" fontSize="15">🎸</text>
                    <rect x="720" y="534" width="184" height="20" rx="6" fill="#1E293B" />
                    <text x="812" y="548" textAnchor="middle" fill="#FACC15" fontSize="10" fontWeight="900">LAPANGAN &amp; SEKRE UKM</text>
                  </g>
                );
              })()}
            </svg>

            {/* === BUILDING PINS & GKB EMERGENCY SPEECH BUBBLE === */}
            <div className="absolute inset-0 pointer-events-none">
              {buildings.map((b) => {
                const isCrisis = b.status === 'active_crisis';
                if (isCrisis) {
                  return (
                    <div
                      key={`pin-${b.id}`}
                      style={{ left: `${b.pinPos.x}px`, top: `${b.pinPos.y}px`, zIndex: 35 }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
                    >
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => openBuilding(e, b)}
                        className="animate-pin-bounce flex items-center gap-2 focus:outline-none group"
                      >
                        {/* Giant Pulsing Exclamation Pin */}
                        <span className="relative flex items-center justify-center w-12 h-12 shrink-0">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FB7185] opacity-85" />
                          <span className="relative w-11 h-11 rounded-full bg-[#E11D48] text-white font-display font-bold text-3xl border-[3px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] flex items-center justify-center leading-none">
                            !
                          </span>
                        </span>

                        {/* Speech Bubble */}
                        <div className="bg-white border-[2.5px] border-[#1E293B] rounded-2xl px-3.5 py-2 shadow-[4px_4px_0px_#E11D48] text-left">
                          <span className="block text-[9.5px] font-black uppercase tracking-wider text-[#E11D48] leading-none mb-0.5">
                            🚨 ZONA KRISIS • {b.shortLabel}
                          </span>
                          <span className="block text-xs sm:text-sm font-black text-[#1E293B] whitespace-nowrap">
                            {b.alertBubble}
                          </span>
                        </div>
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={`lbl-${b.id}`}
                    style={{ left: `${b.pinPos.x}px`, top: `${b.pinPos.y}px`, zIndex: 28 }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto flex flex-col items-center gap-1"
                  >
                    {b.upcomingLabel && (
                      <span className="inline-flex items-center gap-1 bg-[#FACC15] text-[#1E293B] text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full border-2 border-[#1E293B] shadow-[1.5px_1.5px_0px_#1E293B] whitespace-nowrap">
                        <Sparkles className="w-2.5 h-2.5" />
                        {b.upcomingLabel}
                      </span>
                    )}
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => openBuilding(e, b)}
                      className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FEF9C3] text-[#1E293B] px-3 py-1 rounded-full border-2 border-[#1E293B] shadow-[2px_2px_0px_#1E293B] text-xs font-extrabold whitespace-nowrap transition-transform hover:-translate-y-0.5"
                    >
                      <span>{b.emoji}</span>
                      <span>{b.shortLabel}</span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {b.zoneCode}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* === 20 MOVING / IDLE-BOUNCE CITIZEN AVATARS + TOOLTIPS === */}
            <div className="absolute inset-0 pointer-events-none">
              {allCitizens.map((c, idx) => {
                const isActive = activeCitizenId === c.id;
                const below = c.y < 165;
                return (
                  <div
                    key={c.id}
                    style={{
                      left: `${c.x}px`,
                      top: `${c.y}px`,
                      zIndex: isActive ? 75 : c.isSelf ? 40 : 24,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
                  >
                    <div
                      style={{
                        animationDuration: `${2.1 + (idx % 5) * 0.34}s`,
                        animationDelay: `${(idx % 6) * 0.25}s`,
                      }}
                      className="animate-float-slow relative flex flex-col items-center"
                    >
                      <button
                        type="button"
                        aria-label={`${c.username} • ${c.faculty}`}
                        onMouseEnter={() => setActiveCitizenId(c.id)}
                        onMouseLeave={() => {
                          if (activeCitizenId === c.id) setActiveCitizenId(null);
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCitizenId(isActive ? null : c.id);
                        }}
                        className={`relative w-9 h-9 rounded-full border-[2.5px] border-[#1E293B] shadow-[2px_2px_0px_#1E293B] transition-transform focus:outline-none ${
                          isActive ? 'scale-125 ring-2 ring-[#FACC15]' : 'hover:scale-110'
                        } ${c.isSelf ? 'ring-2 ring-[#2563EB]' : ''}`}
                      >
                        <div className="w-full h-full rounded-full overflow-hidden">
                          <AvatarIllustration
                            avatarId={c.avatarId}
                            bgColor={c.bg}
                            rounded="40"
                          />
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#34D399] border-[1.5px] border-[#1E293B]" />
                        {c.isSelf && (
                          <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 bg-[#2563EB] text-[#FACC15] text-[8px] font-black px-1.5 rounded-full border border-[#1E293B]">
                            KAMU
                          </span>
                        )}
                      </button>

                      {/* Tooltip: @username • Fakultas + status singkat */}
                      {isActive && (
                        <div
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          className={`absolute ${
                            below ? 'top-11' : 'bottom-11'
                          } left-1/2 -translate-x-1/2 bg-[#1E293B] text-white border-2 border-[#FACC15] rounded-xl px-2.5 py-1.5 shadow-[3px_3px_0px_#1E293B] whitespace-nowrap z-50`}
                        >
                          <p className="text-[11px] font-extrabold text-[#FACC15] leading-tight">
                            {c.username} • {c.faculty}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-200 leading-tight mt-0.5">
                            {c.status}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Floating Camera Controls (44x44px touch targets) */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute right-3 bottom-3 z-40 flex flex-col gap-1.5"
          >
            <button
              type="button"
              onClick={() => handleZoom(0.18)}
              aria-label="Zoom In Peta"
              className="w-11 h-11 rounded-xl bg-white hover:bg-[#FACC15] border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-center active:translate-y-0.5"
            >
              <ZoomIn className="w-4 h-4 text-[#1E293B]" strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(-0.18)}
              aria-label="Zoom Out Peta"
              className="w-11 h-11 rounded-xl bg-white hover:bg-[#FACC15] border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-center active:translate-y-0.5"
            >
              <ZoomOut className="w-4 h-4 text-[#1E293B]" strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={fitAll}
              aria-label="Reset Peta Penuh"
              className="w-11 h-11 rounded-xl bg-white hover:bg-[#38BDF8] border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-center active:translate-y-0.5"
            >
              <Maximize2 className="w-4 h-4 text-[#1E293B]" strokeWidth={2.6} />
            </button>
          </div>

          {/* Bottom-Left Crisis Focus Button (44px min-height) */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-3 bottom-3 z-40"
          >
            {crisisBuilding && (
              <button
                type="button"
                onClick={(e) => openBuilding(e, crisisBuilding)}
                className="inline-flex items-center gap-1.5 bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-black px-3.5 py-2.5 rounded-xl border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] active:translate-y-0.5 min-h-[44px]"
              >
                <Flame className="w-3.5 h-3.5 text-[#FACC15] animate-pulse" strokeWidth={2.6} />
                <span>
                  Cek Krisis{' '}
                  {crisisBuilding.id === 'gkb' ? 'GKB' : crisisBuilding.shortLabel}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 6 Building Directory Cards (Easy Thumb Tap on 390px) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-[#1E293B]">
            6 Zona Kampus Komen
          </h2>
          <span className="text-xs font-bold text-slate-500">Tap untuk buka detail</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {buildings.map((b) => {
            const isCrisis = b.status === 'active_crisis';
            return (
              <button
                key={b.id}
                type="button"
                onClick={(e) => openBuilding(e, b)}
                className={`text-left p-4 rounded-2xl border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none ${
                  isCrisis ? 'bg-[#FFF1F2] ring-2 ring-[#FB7185]' : 'bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-[10.5px] font-bold bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded-md">
                    {b.emoji} {b.zoneCode}
                  </span>
                  {isCrisis ? (
                    <span className="text-[10px] font-black uppercase bg-[#E11D48] text-white border border-[#1E293B] px-2 py-0.5 rounded-full">
                      🚨 Krisis Ep. {activeEpisode.number}
                    </span>
                  ) : b.upcomingLabel ? (
                    <span className="text-[10px] font-black uppercase bg-[#FACC15] text-[#1E293B] border border-[#1E293B] px-2 py-0.5 rounded-full">
                      {b.upcomingLabel}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-[#ECFDF5] text-[#065F46] border border-[#1E293B] px-2 py-0.5 rounded-full">
                      <MapPin className="w-3 h-3" />
                      Aman
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-base text-[#1E293B] leading-snug">
                  {b.name}
                </h3>
                <p className="text-xs font-medium text-slate-600 mt-1 line-clamp-2">
                  {b.description}
                </p>

                <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-extrabold">
                  <span className="text-slate-600">📍 {b.shortLabel}</span>
                  <span className="inline-flex items-center gap-1 text-[#2563EB]">
                    {isCrisis ? 'Masuk Kelas' : 'Detail'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
