export type CloudProviderId = 'local_idb' | 'aws_s3' | 'cloudflare_r2' | 'supabase' | 'firebase' | 'backblaze';

export interface CloudStorageConfig {
  activeProvider: CloudProviderId;
  bucket: string;
  region: string;
  endpoint: string;
  publicBaseUrl: string;
  chunkSizeBytes: number;
  maxParallelUploads: number;
}

export const DEFAULT_CLOUD_CONFIG: CloudStorageConfig = {
  activeProvider: 'local_idb',
  bucket: 'aura-vip-vault',
  region: 'auto',
  endpoint: '',
  publicBaseUrl: '',
  chunkSizeBytes: 2 * 1024 * 1024, // 2 MB chunks for mobile stability & 10GB+ streaming
  maxParallelUploads: 2,
};

export interface CloudProviderMeta {
  id: CloudProviderId;
  name: string;
  tier: string;
  supportsMultipart: boolean;
}

export const CLOUD_PROVIDERS: CloudProviderMeta[] = [
  { id: 'local_idb', name: 'Local Vault + Server Sync', tier: 'Built-in Offline Ready', supportsMultipart: true },
  { id: 'aws_s3', name: 'AWS S3 Multipart', tier: 'Enterprise Object Storage', supportsMultipart: true },
  { id: 'cloudflare_r2', name: 'Cloudflare R2', tier: 'Zero Egress CDN', supportsMultipart: true },
  { id: 'supabase', name: 'Supabase Storage', tier: 'Postgres Integrated', supportsMultipart: true },
  { id: 'firebase', name: 'Firebase Storage', tier: 'Google Cloud Bucket', supportsMultipart: true },
  { id: 'backblaze', name: 'Backblaze B2', tier: 'High Capacity Archive', supportsMultipart: true },
];

export interface UploadQueueItem {
  id: string;
  file: File;
  fileName: string;
  fileSize: number;
  mimeType: string;
  folder: string;
  provider: CloudProviderId;
  status: 'queued' | 'uploading' | 'paused' | 'completed' | 'error' | 'cancelled';
  uploadedBytes: number;
  totalChunks: number;
  completedChunks: number;
  progress: number;
  speedBps: number;
  etaSeconds: number;
  errorMessage?: string;
}

export function formatEta(seconds: number): string {
  if (!isFinite(seconds) || seconds <= 0) return 'Calculating...';
  if (seconds < 60) return `${Math.ceil(seconds)}s left`;
  const m = Math.floor(seconds / 60);
  const s = Math.ceil(seconds % 60);
  if (m < 60) return `${m}m ${s}s left`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m left`;
}

export function detectExtendedCategory(
  fileName: string,
  mimeType: string
): 'video' | 'audio' | 'image' | 'document' | 'code' | 'archive' {
  const lower = fileName.toLowerCase();
  if (mimeType.startsWith('video/') || /\.(mp4|mov|mkv|webm|avi|m4v)$/.test(lower)) return 'video';
  if (mimeType.startsWith('audio/') || /\.(mp3|wav|ogg|flac|aac|m4a)$/.test(lower)) return 'audio';
  if (mimeType.startsWith('image/') || /\.(png|jpg|jpeg|gif|webp|svg|bmp|heic|psd|ai)$/.test(lower)) return 'image';
  if (/\.(zip|rar|7z|tar|gz|iso|apk|dmg)$/.test(lower)) return 'archive';
  if (/\.(js|ts|tsx|jsx|py|html|css|json|sql|sh|yml|yaml|xml)$/.test(lower)) return 'code';
  return 'document';
}
