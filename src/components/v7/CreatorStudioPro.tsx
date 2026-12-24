'use client';

import React, { useEffect, useRef, useState } from 'react';
import { UploadedVaultPayload } from './CloudUploadPanel';
import { idbSet, formatBytes } from '@/lib/vaultStorage';

export type StudioFormatId = 'youtube_thumb' | 'banner' | 'poster' | 'cover' | 'logo' | 'ig_post' | 'tiktok_9_16' | 'x_header';

const FORMAT_PRESETS: Record<
  StudioFormatId,
  { label: string; platform: string; width: number; height: number }
> = {
  youtube_thumb: { label: 'YouTube Thumbnail', platform: 'YouTube 16:9', width: 1280, height: 720 },
  banner: { label: 'Channel Banner', platform: 'YouTube / Web', width: 1500, height: 500 },
  poster: { label: 'Event / Drop Poster', platform: 'Poster 4:5', width: 1080, height: 1350 },
  cover: { label: 'Profile Cover', platform: 'Facebook / Aura', width: 1200, height: 450 },
  logo: { label: 'Brand Logo', platform: '1:1 Emblem', width: 1000, height: 1000 },
  ig_post: { label: 'Instagram Square', platform: 'Instagram 1:1', width: 1080, height: 1080 },
  tiktok_9_16: { label: 'TikTok / Reels', platform: 'Vertical 9:16', width: 1080, height: 1920 },
  x_header: { label: 'X (Twitter) Header', platform: 'X 3:1', width: 1500, height: 500 },
};

interface CreatorStudioProProps {
  onSaveToVault: (file: UploadedVaultPayload) => void;
  onToast: (msg: string) => void;
  onAudit: (action: string, category: 'upload' | 'system', status?: 'SUCCESS') => void;
}

export default function CreatorStudioPro({
  onSaveToVault,
  onToast,
  onAudit,
}: CreatorStudioProProps) {
  const [preset, setPreset] = useState<StudioFormatId>('youtube_thumb');
  const [headline, setHeadline] = useState('AURA VIP V7.0');
  const [subline, setSubline] = useState('ENTERPRISE CREATOR STUDIO');
  const [brandName, setBrandName] = useState('AURA VIP');
  const [watermarkText, setWatermarkText] = useState('@aurafounder • PROTECTED');
  const [primaryColor, setPrimaryColor] = useState('#22d3ee');
  const [secondaryColor, setSecondaryColor] = useState('#2563eb');
  const [showWatermark, setShowWatermark] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const spec = FORMAT_PRESETS[preset];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = spec.width;
    canvas.height = spec.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background obsidian gradient
    const bg = ctx.createLinearGradient(0, 0, spec.width, spec.height);
    bg.addColorStop(0, '#030712');
    bg.addColorStop(0.55, '#071429');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, spec.width, spec.height);

    // Glow orbs
    const g1 = ctx.createRadialGradient(
      spec.width * 0.2,
      spec.height * 0.25,
      10,
      spec.width * 0.2,
      spec.height * 0.25,
      spec.width * 0.45
    );
    g1.addColorStop(0, `${primaryColor}44`);
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, spec.width, spec.height);

    const g2 = ctx.createRadialGradient(
      spec.width * 0.85,
      spec.height * 0.8,
      10,
      spec.width * 0.85,
      spec.height * 0.8,
      spec.width * 0.45
    );
    g2.addColorStop(0, `${secondaryColor}44`);
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, spec.width, spec.height);

    // Neon Border Frame
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = Math.max(4, Math.round(spec.width * 0.005));
    ctx.strokeRect(24, 24, spec.width - 48, spec.height - 48);

    // Brand Pill
    const baseSize = Math.min(spec.width, spec.height);
    ctx.fillStyle = `${primaryColor}28`;
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 2;
    const pillW = Math.min(spec.width - 120, Math.max(220, brandName.length * 22 + 60));
    const pillH = Math.max(44, Math.round(baseSize * 0.065));
    ctx.beginPath();
    ctx.roundRect(60, 60, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = primaryColor;
    ctx.font = `800 ${Math.round(pillH * 0.45)}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(brandName.toUpperCase(), 88, 60 + pillH / 2);

    // Logo Emblem if logo preset
    if (preset === 'logo') {
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(spec.width / 2, spec.height / 2 - 40, 210, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center Headline
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    const titleSize = Math.round(baseSize * (preset === 'banner' || preset === 'x_header' ? 0.14 : 0.095));
    ctx.font = `900 ${titleSize}px system-ui, sans-serif`;
    ctx.shadowColor = primaryColor;
    ctx.shadowBlur = 24;
    ctx.fillText(headline.toUpperCase(), spec.width / 2, spec.height * 0.5);
    ctx.shadowBlur = 0;

    // Subline
    ctx.fillStyle = primaryColor;
    ctx.font = `700 ${Math.round(titleSize * 0.36)}px system-ui, sans-serif`;
    ctx.fillText(subline.toUpperCase(), spec.width / 2, spec.height * 0.5 + titleSize * 0.85);

    // Watermark
    if (showWatermark && watermarkText.trim()) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.font = `600 ${Math.max(18, Math.round(baseSize * 0.025))}px monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(watermarkText, spec.width - 48, spec.height - 46);
    }
  }, [preset, headline, subline, brandName, watermarkText, primaryColor, secondaryColor, showWatermark, spec]);

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `aura-${preset}-${Date.now()}.png`;
    a.click();
    onAudit(`Exported ${spec.label} PNG (${spec.width}x${spec.height})`, 'upload', 'SUCCESS');
    onToast(`Exported ${spec.label} PNG!`);
  };

  const saveToVault = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const id = `studio-${Date.now()}`;
      const fileName = `aura-${preset}-${Date.now()}.png`;
      const file = new File([blob], fileName, { type: 'image/png' });
      await idbSet(`vault_blob_${id}`, file);
      const url = URL.createObjectURL(file);
      onSaveToVault({
        id,
        name: fileName,
        category: 'image',
        mimeType: 'image/png',
        sizeBytes: file.size,
        sizeFormatted: formatBytes(file.size),
        uploadedAt: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        timestamp: Date.now(),
        url,
        isStarred: true,
        isDeleted: false,
        folder: 'Brand Kit & Studio',
        tags: ['studio', preset],
        downloadCount: 0,
      });
      onAudit(`Saved ${spec.label} directly to Vault`, 'upload', 'SUCCESS');
      onToast(`${spec.label} saved to Vault!`);
    }, 'image/png');
  };

  return (
    <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-900/30 pb-3">
        <div>
          <h3 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider">
            Creator Studio Pro & Brand Kit
          </h3>
          <p className="text-[11px] text-slate-400">
            Banner • Poster • Thumbnail • Cover • Logo • Watermark • Social Templates ({spec.width}×{spec.height})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={saveToVault}
            className="px-3 py-1.5 rounded-xl bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold text-xs"
          >
            Save to Vault
          </button>
          <button
            type="button"
            onClick={exportPng}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs"
          >
            Download PNG
          </button>
        </div>
      </div>

      {/* Template Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {(Object.entries(FORMAT_PRESETS) as [StudioFormatId, typeof spec][]).map(([id, item]) => (
          <button
            key={id}
            type="button"
            onClick={() => setPreset(id)}
            className={`p-2 rounded-xl border text-left transition ${
              preset === id
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-[#030712] border-cyan-900/30 text-slate-300'
            }`}
          >
            <div className="font-bold truncate">{item.label}</div>
            <div className="text-[10px] text-slate-400">{item.platform}</div>
          </button>
        ))}
      </div>

      {/* Brand Kit & Watermark Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        <input
          type="text"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="Main Headline"
          className="bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
        />
        <input
          type="text"
          value={subline}
          onChange={(e) => setSubline(e.target.value)}
          placeholder="Subtitle"
          className="bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
        />
        <input
          type="text"
          value={brandName}
          onChange={(e) => setBrandName(e.target.value)}
          placeholder="Brand Kit Name"
          className="bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
        />
        <input
          type="text"
          value={watermarkText}
          onChange={(e) => setWatermarkText(e.target.value)}
          placeholder="Watermark Text"
          className="bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
        />
        <div className="flex items-center gap-3 bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-1.5">
          <label className="text-slate-400">Primary</label>
          <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-7 h-7 bg-transparent" />
          <label className="text-slate-400 ml-2">Accent</label>
          <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-7 h-7 bg-transparent" />
        </div>
        <label className="flex items-center justify-between bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 cursor-pointer">
          <span className="text-slate-300">Apply Watermark</span>
          <input
            type="checkbox"
            checked={showWatermark}
            onChange={(e) => setShowWatermark(e.target.checked)}
            className="accent-cyan-400 w-4 h-4"
          />
        </label>
      </div>

      {/* Live Canvas Preview */}
      <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-3 flex justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          className="max-w-full max-h-80 w-auto h-auto rounded-lg border border-cyan-900/30"
        />
      </div>
    </div>
  );
}
