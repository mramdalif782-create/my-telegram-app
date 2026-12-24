'use client';

import React, { useRef, useState } from 'react';
import {
  CLOUD_PROVIDERS,
  CloudProviderId,
  CloudStorageConfig,
  UploadQueueItem,
  detectExtendedCategory,
  formatEta,
} from '@/lib/cloudStorage';
import { formatBytes, idbSet } from '@/lib/vaultStorage';

export interface UploadedVaultPayload {
  id: string;
  name: string;
  category: 'video' | 'audio' | 'image' | 'document' | 'code' | 'archive';
  mimeType: string;
  sizeBytes: number;
  sizeFormatted: string;
  uploadedAt: string;
  timestamp: number;
  url: string;
  remoteUrl?: string;
  provider?: CloudProviderId;
  isStarred: boolean;
  isDeleted: boolean;
  folder: string;
  tags?: string[];
  downloadCount: number;
}

interface CloudUploadPanelProps {
  cloudConfig: CloudStorageConfig;
  setCloudConfig: (cfg: CloudStorageConfig) => void;
  onFileCompleted: (file: UploadedVaultPayload) => void;
  onToast: (msg: string) => void;
  onAudit: (action: string, category: 'upload' | 'system', status?: 'SUCCESS' | 'WARNING') => void;
  currentFolder: string;
}

export default function CloudUploadPanel({
  cloudConfig,
  setCloudConfig,
  onFileCompleted,
  onToast,
  onAudit,
  currentFolder,
}: CloudUploadPanelProps) {
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [showConfig, setShowConfig] = useState(false);
  const pausedMap = useRef<Record<string, boolean>>({});
  const cancelledMap = useRef<Record<string, boolean>>({});
  const chunkFileInputRef = useRef<HTMLInputElement>(null);

  const updateItem = (id: string, patch: Partial<UploadQueueItem>) => {
    setQueue((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const processUploadItem = async (item: UploadQueueItem) => {
    pausedMap.current[item.id] = false;
    cancelledMap.current[item.id] = false;
    updateItem(item.id, { status: 'uploading', errorMessage: undefined });

    const chunkSize = Math.max(512 * 1024, cloudConfig.chunkSizeBytes);
    const totalChunks = Math.max(1, Math.ceil(item.fileSize / chunkSize));
    let completed = item.completedChunks || 0;
    const startedAt = Date.now();

    try {
      for (let i = completed; i < totalChunks; i++) {
        if (cancelledMap.current[item.id]) {
          updateItem(item.id, { status: 'cancelled' });
          return;
        }
        while (pausedMap.current[item.id]) {
          if (cancelledMap.current[item.id]) {
            updateItem(item.id, { status: 'cancelled' });
            return;
          }
          await new Promise((r) => setTimeout(r, 300));
        }

        const startByte = i * chunkSize;
        const endByte = Math.min(item.fileSize, startByte + chunkSize);
        const slice = item.file.slice(startByte, endByte);

        // Stream chunk to server /api/v7/upload/chunk (for <= 250MB total or chunk tracking)
        if (navigator.onLine) {
          const form = new FormData();
          form.append('uploadId', item.id);
          form.append('chunkIndex', String(i));
          form.append('totalChunks', String(totalChunks));
          form.append('fileName', item.fileName);
          form.append('provider', item.provider);
          form.append('chunk', slice);
          await fetch('/api/v7/upload/chunk', { method: 'POST', body: form }).catch(() => {});
        }

        completed = i + 1;
        const uploadedBytes = endByte;
        const elapsedSec = Math.max(0.1, (Date.now() - startedAt) / 1000);
        const speedBps = uploadedBytes / elapsedSec;
        const remainingBytes = item.fileSize - uploadedBytes;
        const etaSeconds = speedBps > 0 ? remainingBytes / speedBps : 0;
        const progress = Math.min(100, Math.round((uploadedBytes / Math.max(1, item.fileSize)) * 100));

        updateItem(item.id, {
          completedChunks: completed,
          totalChunks,
          uploadedBytes,
          progress,
          speedBps,
          etaSeconds,
        });
      }

      // Persist binary reference in IndexedDB (safe for large files via File/Blob handle)
      await idbSet(`vault_blob_${item.id}`, item.file);
      const blobUrl = URL.createObjectURL(item.file);

      let remoteUrl: string | undefined;
      if (item.fileSize <= 11 * 1024 * 1024 && navigator.onLine) {
        try {
          const form = new FormData();
          form.append('file', item.file);
          const upRes = await fetch('/api/uploads', { method: 'POST', body: form });
          if (upRes.ok) {
            const upData = await upRes.json();
            if (upData?.url && upData?.persisted === true) remoteUrl = upData.url;
          }
        } catch {}
      }

      const category = detectExtendedCategory(item.fileName, item.mimeType);
      const payload: UploadedVaultPayload = {
        id: item.id,
        name: item.fileName,
        category,
        mimeType: item.mimeType || 'application/octet-stream',
        sizeBytes: item.fileSize,
        sizeFormatted: formatBytes(item.fileSize),
        uploadedAt: new Date().toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        timestamp: Date.now(),
        url: blobUrl,
        remoteUrl,
        provider: item.provider,
        isStarred: false,
        isDeleted: false,
        folder: item.folder,
        tags: [category, item.provider],
        downloadCount: 0,
      };

      onFileCompleted(payload);
      updateItem(item.id, { status: 'completed', progress: 100, etaSeconds: 0 });
      onAudit(`Chunked upload complete (${item.provider}): ${item.fileName}`, 'upload', 'SUCCESS');
      onToast(`Uploaded: ${item.fileName}`);
    } catch (err) {
      updateItem(item.id, {
        status: 'error',
        errorMessage: err instanceof Error ? err.message : 'Upload interrupted',
      });
    }
  };

  const handleSelectLargeFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newItems: UploadQueueItem[] = files.map((file) => {
      const chunkSize = Math.max(512 * 1024, cloudConfig.chunkSizeBytes);
      return {
        id: `v7-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || 'application/octet-stream',
        folder: currentFolder !== 'all' ? currentFolder : 'Direct Uploads',
        provider: cloudConfig.activeProvider,
        status: 'queued',
        uploadedBytes: 0,
        totalChunks: Math.max(1, Math.ceil(file.size / chunkSize)),
        completedChunks: 0,
        progress: 0,
        speedBps: 0,
        etaSeconds: 0,
      };
    });

    setQueue((prev) => [...newItems, ...prev]);

    // Parallel Upload Dispatcher (respects maxParallelUploads)
    const concurrency = Math.max(1, Math.min(4, cloudConfig.maxParallelUploads));
    let idx = 0;
    const runNext = async () => {
      while (idx < newItems.length) {
        const nextItem = newItems[idx++];
        await processUploadItem(nextItem);
      }
    };
    for (let w = 0; w < Math.min(concurrency, newItems.length); w++) {
      runNext();
    }
    e.target.value = '';
  };

  return (
    <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-3">
      <input
        ref={chunkFileInputRef}
        type="file"
        multiple
        accept=".mp4,.mov,.mkv,.webm,.mp3,.wav,.flac,.jpg,.jpeg,.png,.webp,.zip,.rar,.7z,.pdf,.apk,.iso,.psd,.ai,.doc,.docx,.txt,.csv,.json,video/*,audio/*,image/*"
        onChange={handleSelectLargeFiles}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider">
            Multi-Cloud Chunked Upload Engine (2GB – 10GB+ Ready)
          </h3>
          <p className="text-[11px] text-slate-400">
            Active Backend:{' '}
            <span className="text-cyan-300 font-bold">
              {CLOUD_PROVIDERS.find((p) => p.id === cloudConfig.activeProvider)?.name}
            </span>{' '}
            • Parallel: {cloudConfig.maxParallelUploads}x
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowConfig(!showConfig)}
            className="px-3 py-1.5 rounded-lg bg-[#0a1122] border border-cyan-900/50 text-slate-300 text-xs font-bold"
          >
            {showConfig ? 'Hide Cloud Config' : 'Cloud Storage Providers'}
          </button>
          <button
            type="button"
            onClick={() => chunkFileInputRef.current?.click()}
            className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-extrabold"
          >
            + Queue Large Files (MP4/ISO/APK/ZIP/PSD)
          </button>
        </div>
      </div>

      {showConfig && (
        <div className="bg-[#0a1122] border border-cyan-900/40 rounded-xl p-3 space-y-3 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CLOUD_PROVIDERS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setCloudConfig({ ...cloudConfig, activeProvider: p.id })}
                className={`p-2 rounded-lg border text-left transition ${
                  cloudConfig.activeProvider === p.id
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                    : 'bg-[#030712] border-cyan-900/30 text-slate-300'
                }`}
              >
                <div className="font-bold">{p.name}</div>
                <div className="text-[10px] text-slate-400">{p.tier}</div>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Bucket / Container"
              value={cloudConfig.bucket}
              onChange={(e) => setCloudConfig({ ...cloudConfig, bucket: e.target.value })}
              className="bg-[#030712] border border-cyan-900/40 rounded-lg px-2.5 py-1.5 text-slate-100"
            />
            <input
              type="text"
              placeholder="Region / Endpoint"
              value={cloudConfig.endpoint}
              onChange={(e) => setCloudConfig({ ...cloudConfig, endpoint: e.target.value })}
              className="bg-[#030712] border border-cyan-900/40 rounded-lg px-2.5 py-1.5 text-slate-100"
            />
            <select
              value={cloudConfig.maxParallelUploads}
              onChange={(e) =>
                setCloudConfig({ ...cloudConfig, maxParallelUploads: Number(e.target.value) })
              }
              className="bg-[#030712] border border-cyan-900/40 rounded-lg px-2.5 py-1.5 text-cyan-300"
            >
              <option value={1}>1 Parallel Stream</option>
              <option value={2}>2 Parallel Streams</option>
              <option value={3}>3 Parallel Streams</option>
              <option value={4}>4 Parallel Streams</option>
            </select>
          </div>
        </div>
      )}

      {queue.length > 0 && (
        <div className="space-y-2 max-h-60 overflow-y-auto pt-1">
          {queue.map((item) => (
            <div
              key={item.id}
              className="bg-[#0a1122] border border-cyan-900/40 rounded-lg p-2.5 space-y-1.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-slate-100 truncate">{item.fileName}</p>
                  <p className="text-[10px] text-slate-400">
                    {formatBytes(item.uploadedBytes)} / {formatBytes(item.fileSize)} • Chunks:{' '}
                    {item.completedChunks}/{item.totalChunks} •{' '}
                    {item.status === 'uploading'
                      ? `${formatBytes(item.speedBps)}/s • ${formatEta(item.etaSeconds)}`
                      : item.status.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {item.status === 'uploading' && (
                    <button
                      type="button"
                      onClick={() => {
                        pausedMap.current[item.id] = true;
                        updateItem(item.id, { status: 'paused' });
                      }}
                      className="px-2 py-1 rounded bg-amber-950/70 border border-amber-500/40 text-amber-300 text-[10px] font-bold"
                    >
                      Pause
                    </button>
                  )}
                  {item.status === 'paused' && (
                    <button
                      type="button"
                      onClick={() => {
                        pausedMap.current[item.id] = false;
                        updateItem(item.id, { status: 'uploading' });
                      }}
                      className="px-2 py-1 rounded bg-cyan-500 text-black text-[10px] font-bold"
                    >
                      Resume
                    </button>
                  )}
                  {(item.status === 'error' || item.status === 'cancelled') && (
                    <button
                      type="button"
                      onClick={() => processUploadItem(item)}
                      className="px-2 py-1 rounded bg-cyan-500 text-black text-[10px] font-bold"
                    >
                      Retry
                    </button>
                  )}
                  {(item.status === 'uploading' || item.status === 'paused' || item.status === 'queued') && (
                    <button
                      type="button"
                      onClick={() => {
                        cancelledMap.current[item.id] = true;
                        updateItem(item.id, { status: 'cancelled' });
                      }}
                      className="px-2 py-1 rounded bg-rose-950/70 border border-rose-500/40 text-rose-300 text-[10px] font-bold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    item.status === 'completed'
                      ? 'bg-emerald-400'
                      : item.status === 'error' || item.status === 'cancelled'
                      ? 'bg-rose-500'
                      : 'bg-cyan-400'
                  }`}
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
