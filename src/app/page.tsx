'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import QRCode from 'qrcode';
import {
  idbGet,
  idbSet,
  idbDelete,
  formatBytes,
  fileToDataUrl,
} from '@/lib/vaultStorage';
import {
  EnterpriseAuthState,
  detectClientEnv,
  generateRecoveryCodes,
  generateTotpSecret,
} from '@/lib/authV7';
import {
  CloudProviderId,
  CloudStorageConfig,
  DEFAULT_CLOUD_CONFIG,
} from '@/lib/cloudStorage';
import { AI_ENGINES_V7, runEnterpriseAiEngine } from '@/lib/aiEnginesV7';
import AuthSecurityModals from '@/components/v7/AuthSecurityModals';
import CloudUploadPanel from '@/components/v7/CloudUploadPanel';
import CreatorStudioPro from '@/components/v7/CreatorStudioPro';
import AdminSecurityCenter, { RestorePointRecord } from '@/components/v7/AdminSecurityCenter';
import GlobalSearchModal from '@/components/v7/GlobalSearchModal';

export type NavTab =
  | 'feed'
  | 'vault'
  | 'video_studio'
  | 'ai_studio'
  | 'downloads'
  | 'analytics'
  | 'profile'
  | 'security';

export type FeedSubFilter = 'all' | 'trending' | 'following' | 'saved' | 'drafts';

export type VaultCategory =
  | 'all'
  | 'recent'
  | 'favorites'
  | 'trash'
  | 'video'
  | 'audio'
  | 'image'
  | 'document'
  | 'code'
  | 'archive';

export interface VaultFile {
  id: string;
  name: string;
  category: 'video' | 'audio' | 'image' | 'document' | 'code' | 'archive';
  mimeType?: string;
  sizeBytes: number;
  sizeFormatted: string;
  uploadedAt: string;
  timestamp: number;
  url: string;
  remoteUrl?: string;
  isStarred: boolean;
  isDeleted: boolean;
  deletedAt?: number;
  folder?: string;
  notes?: string;
  tags?: string[];
  provider?: CloudProviderId;
  downloadCount: number;
}

export interface DownloadRecord {
  id: string;
  fileId: string;
  fileName: string;
  sizeFormatted: string;
  timestamp: number;
  timeLabel: string;
  action: 'download' | 'share' | 'copy';
  country?: string;
  city?: string;
  device?: string;
  os?: string;
  browser?: string;
  bytesTransferred?: number;
}

export interface ThreadedComment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  replies?: ThreadedComment[];
}

export interface BroadcastPost {
  id: string;
  author: string;
  authorHandle: string;
  authorBadge: string;
  authorAvatar: string;
  isOwner?: boolean;
  isPinned: boolean;
  isDraft: boolean;
  title: string;
  contentMarkdown: string;
  tags: string[];
  createdAt: string;
  timestamp: number;
  views: number;
  bookmarks: number;
  isBookmarked: boolean;
  userReaction?: 'rocket' | 'like' | 'heart' | 'fire' | 'dislike';
  reactions: {
    rocket: number;
    like: number;
    heart: number;
    fire: number;
    dislike: number;
  };
  poll?: {
    question: string;
    isQuiz: boolean;
    correctOptionIndex?: number;
    userVotedIndex?: number;
    options: { text: string; votes: number }[];
  };
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'audio';
  isVipOnly?: boolean;
  scheduledAt?: string;
  galleryUrls?: string[];
  comments: ThreadedComment[];
}

export interface UserProfile {
  displayName: string;
  handle: string;
  roleBadge: string;
  isOwner?: boolean;
  bio: string;
  website: string;
  avatarUrl: string;
  coverUrl: string;
  followersCount?: number;
  followingCount?: number;
  socials: {
    telegram: string;
    youtube: string;
    discord: string;
    twitter: string;
    instagram: string;
    github: string;
    patreon: string;
    tiktok: string;
    facebook: string;
  };
}

export interface AuditLog {
  id: string;
  action: string;
  category: 'auth' | 'upload' | 'delete' | 'ai' | 'system' | 'edit';
  timestamp: string;
  status: 'SUCCESS' | 'WARNING' | 'CRITICAL';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  type: 'system' | 'upload' | 'social' | 'security';
}

const DEFAULT_AVATAR_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><rect width="200" height="200" fill="#071124"/><circle cx="100" cy="76" r="36" fill="url(#g)"/><path d="M40 176c8-36 32-52 60-52s52 16 60 52" fill="url(#g)" opacity="0.85"/></svg>'
  );

const DEFAULT_COVER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#030712"/><stop offset="50%" stop-color="#082f49"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient></defs><rect width="1200" height="400" fill="url(#bg)"/><circle cx="240" cy="120" r="180" fill="#22d3ee" opacity="0.12"/><circle cx="960" cy="280" r="220" fill="#3b82f6" opacity="0.14"/></svg>'
  );

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Aura VIP Founder',
  handle: '@aurafounder',
  roleBadge: 'FOUNDER & CHIEF CREATOR',
  isOwner: true,
  bio: 'Owner & Architect of Aura VIP Secret Lounge. Sovereign creator workspace for media, vault storage & AI production.',
  website: 'https://my-telegram-app-6lxt.vercel.app',
  avatarUrl: DEFAULT_AVATAR_SVG,
  coverUrl: DEFAULT_COVER_SVG,
  socials: {
    telegram: 'https://t.me/AuraVIPSecretLounge',
    youtube: 'https://youtube.com/@AuraVIPLounge',
    discord: 'https://discord.gg/auravip',
    twitter: 'https://x.com/AuraVIPLounge',
    instagram: 'https://instagram.com/auraviplounge',
    github: 'https://github.com/mramdalif782-create/my-telegram-app',
    patreon: 'https://patreon.com/AuraVIP',
    tiktok: 'https://tiktok.com/@auraviplounge',
    facebook: 'https://facebook.com/AuraVIPSecretLounge',
  },
};

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    action: 'Aura v6.0 Production Engine Initialized',
    category: 'system',
    timestamp: new Date().toLocaleTimeString(),
    status: 'SUCCESS',
  },
];

export default function AuraVIPSecretLoungeV6() {
  const [activeTab, setActiveTab] = useState<NavTab>('feed');
  const [feedFilter, setFeedFilter] = useState<FeedSubFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState<UserProfile>(DEFAULT_PROFILE);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [vaultFiles, setVaultFiles] = useState<VaultFile[]>([]);
  const [vaultCategory, setVaultCategory] = useState<VaultCategory>('all');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const postMediaInputRef = useRef<HTMLInputElement>(null);
  const jsonImportInputRef = useRef<HTMLInputElement>(null);

  const [previewFile, setPreviewFile] = useState<VaultFile | null>(null);
  const [previewTextContent, setPreviewTextContent] = useState<string>('');
  const [qrModalData, setQrModalData] = useState<{
    file: VaultFile;
    dataUrl: string;
    shareUrl: string;
  } | null>(null);
  const [fileActionModal, setFileActionModal] = useState<{
    mode: 'rename' | 'edit' | 'move' | 'copy';
    file: VaultFile;
    name: string;
    folder: string;
    notes: string;
  } | null>(null);

  const [downloadHistory, setDownloadHistory] = useState<DownloadRecord[]>([]);
  const [selectedStudioVideoId, setSelectedStudioVideoId] = useState<string>('');

  const [posts, setPosts] = useState<BroadcastPost[]>([]);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTags, setNewPostTags] = useState('');
  const [newPostMediaUrl, setNewPostMediaUrl] = useState('');
  const [newPostMediaType, setNewPostMediaType] = useState<'image' | 'video' | 'audio'>('image');
  const [isPollCreatorOpen, setIsPollCreatorOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollIsQuiz, setPollIsQuiz] = useState(false);
  const [pollCorrectIndex, setPollCorrectIndex] = useState(0);
  const [pollOption1, setPollOption1] = useState('');
  const [pollOption2, setPollOption2] = useState('');
  const [pollOption3, setPollOption3] = useState('');
  const [pollOption4, setPollOption4] = useState('');
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [replyInputs, setReplyInputs] = useState<{ [commentId: string]: string }>({});
  const [activeReplyBox, setActiveReplyBox] = useState<string | null>(null);
  const [revealedSpoilers, setRevealedSpoilers] = useState<{ [key: string]: boolean }>({});

  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1.0);
  const proVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (proVideoRef.current) {
      proVideoRef.current.playbackRate = videoPlaybackRate;
    }
  }, [videoPlaybackRate, selectedStudioVideoId]);

  const [aiEngine, setAiEngine] = useState<string>('caption');
  const [aiInputPrompt, setAiInputPrompt] = useState<string>('');
  const [aiOutputResult, setAiOutputResult] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  const [thumbHeadline, setThumbHeadline] = useState('AURA VIP SECRET LOUNGE');
  const [thumbSubtitle, setThumbSubtitle] = useState('CREATOR STUDIO v6.0');
  const [thumbTheme, setThumbTheme] = useState<'cyan' | 'gold' | 'crimson' | 'purple' | 'emerald'>('cyan');

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(DEFAULT_AUDIT_LOGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // V7.0 Enterprise State (Non-destructive additions)
  const [authState, setAuthState] = useState<EnterpriseAuthState>(() => ({
    isAuthenticated: true,
    currentUser: {
      id: 'usr-founder-01',
      email: 'founder@auravip.app',
      username: '@aurafounder',
      displayName: 'Aura VIP Founder',
      role: 'Founder',
      passwordHash: '',
      salt: '',
      twoFactorEnabled: false,
      totpSecret: 'JBSWY3DPEHPK3PXP',
      recoveryCodes: ['AURA-7V9X-K2M4', 'AURA-8B3P-Q9W1', 'AURA-4Z6N-R8T5', 'AURA-1L5C-H7J2'],
      createdAt: new Date().toLocaleDateString(),
      status: 'active',
    },
    accessToken: '',
    refreshToken: '',
    tokenExpiresAt: 0,
    loginNotificationsEnabled: true,
    sessions: [
      {
        id: 'sess-initial',
        deviceName: 'Current Browser',
        browser: 'Chrome',
        os: 'Web',
        ip: 'Local-Encrypted',
        location: 'Primary Workspace',
        trusted: true,
        current: true,
        lastActive: new Date().toLocaleTimeString(),
        createdAt: new Date().toLocaleString(),
      },
    ],
    loginHistory: [],
    usersDirectory: [
      {
        id: 'usr-founder-01',
        email: 'founder@auravip.app',
        username: '@aurafounder',
        displayName: 'Aura VIP Founder',
        role: 'Founder',
        passwordHash: '',
        salt: '',
        twoFactorEnabled: false,
        totpSecret: 'JBSWY3DPEHPK3PXP',
        recoveryCodes: ['AURA-7V9X-K2M4', 'AURA-8B3P-Q9W1'],
        createdAt: new Date().toLocaleDateString(),
        status: 'active',
      },
    ],
  }));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [cloudConfig, setCloudConfig] = useState<CloudStorageConfig>(DEFAULT_CLOUD_CONFIG);
  const [selectedVaultIds, setSelectedVaultIds] = useState<string[]>([]);
  const [vaultSortBy, setVaultSortBy] = useState<'newest' | 'oldest' | 'name' | 'size' | 'downloads'>('newest');
  const [vaultTagFilter, setVaultTagFilter] = useState<string>('all');
  const [newFolderInput, setNewFolderInput] = useState('');
  const [shareSecurityMap, setShareSecurityMap] = useState<Record<string, { password?: string; expiresAt?: string }>>({});
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
  const [aiCategoryFilter, setAiCategoryFilter] = useState<string>('All');
  const [newPostVipOnly, setNewPostVipOnly] = useState(false);
  const [newPostScheduledAt, setNewPostScheduledAt] = useState('');
  const [restorePoints, setRestorePoints] = useState<RestorePointRecord[]>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const addAuditLog = (
    action: string,
    category: AuditLog['category'],
    status: AuditLog['status'] = 'SUCCESS'
  ) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      category,
      timestamp: new Date().toLocaleTimeString(),
      status,
    };
    setAuditLogs((prev) => {
      const next = [newLog, ...prev.slice(0, 49)];
      try {
        localStorage.setItem('aura_v6_logs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const pushNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'] = 'system'
  ) => {
    const item: NotificationItem = {
      id: `n-${Date.now()}`,
      title,
      message,
      time: new Date().toLocaleTimeString(),
      isRead: false,
      type,
    };
    setNotifications((prev) => [item, ...prev.slice(0, 29)]);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body: message, icon: '/icon-192.svg' });
      } catch {}
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const idbProfile = await idbGet<UserProfile>('user_profile');
        const lsProfile = localStorage.getItem('aura_v6_profile');
        const resolvedProfile = idbProfile || (lsProfile ? JSON.parse(lsProfile) : null);
        if (resolvedProfile && active) {
          const safeProfile: UserProfile = {
            ...DEFAULT_PROFILE,
            ...resolvedProfile,
            isOwner: true,
            socials: { ...DEFAULT_PROFILE.socials, ...(resolvedProfile.socials || {}) },
          };
          setProfile(safeProfile);
          setEditProfileForm(safeProfile);
        }

        const idbVault = await idbGet<VaultFile[]>('vault_files');
        const lsVault = localStorage.getItem('aura_v6_vault');
        const rawVault: VaultFile[] = idbVault || (lsVault ? JSON.parse(lsVault) : []);
        if (Array.isArray(rawVault) && active) {
          const hydratedVault = await Promise.all(
            rawVault.map(async (f) => {
              const blob = await idbGet<Blob>(`vault_blob_${f.id}`);
              if (blob instanceof Blob) {
                return { ...f, url: URL.createObjectURL(blob) };
              }
              return f;
            })
          );
          setVaultFiles(hydratedVault);
          const firstVid = hydratedVault.find((v) => v.category === 'video' && !v.isDeleted);
          if (firstVid) setSelectedStudioVideoId(firstVid.id);
        }

        const idbPosts = await idbGet<BroadcastPost[]>('broadcast_posts');
        const lsPosts = localStorage.getItem('aura_v6_posts');
        const rawPosts = idbPosts || (lsPosts ? JSON.parse(lsPosts) : []);
        if (Array.isArray(rawPosts) && active) {
          setPosts(rawPosts);
        }

        const idbHistory = await idbGet<DownloadRecord[]>('download_history');
        const lsHistory = localStorage.getItem('aura_v6_dl_history');
        const rawHistory = idbHistory || (lsHistory ? JSON.parse(lsHistory) : []);
        if (Array.isArray(rawHistory) && active) {
          setDownloadHistory(rawHistory);
        }

        const idbAuth = await idbGet<EnterpriseAuthState>('auth_v7_state');
        const lsAuth = localStorage.getItem('aura_v7_auth');
        const rawAuth = idbAuth || (lsAuth ? JSON.parse(lsAuth) : null);
        if (rawAuth && rawAuth.currentUser && active) {
          setAuthState(rawAuth);
        } else if (active) {
          const env = detectClientEnv();
          setAuthState((prev) => ({
            ...prev,
            currentUser: {
              ...prev.currentUser,
              totpSecret: prev.currentUser.totpSecret || generateTotpSecret(),
              recoveryCodes: prev.currentUser.recoveryCodes?.length ? prev.currentUser.recoveryCodes : generateRecoveryCodes(8),
            },
            sessions: prev.sessions.map((s, i) =>
              i === 0 ? { ...s, deviceName: env.deviceName, browser: env.browser, os: env.os, location: env.city + ', ' + env.country } : s
            ),
          }));
        }

        const idbCloud = await idbGet<CloudStorageConfig>('cloud_v7_config');
        if (idbCloud && active) setCloudConfig({ ...DEFAULT_CLOUD_CONFIG, ...idbCloud });

        const idbShareSec = await idbGet<Record<string, { password?: string; expiresAt?: string }>>('share_sec_v7');
        if (idbShareSec && active) setShareSecurityMap(idbShareSec);

        const idbRestore = await idbGet<RestorePointRecord[]>('restore_points_meta_v7');
        if (Array.isArray(idbRestore) && active) setRestorePoints(idbRestore);

        const lsLogs = localStorage.getItem('aura_v6_logs');
        if (lsLogs && active) {
          const parsedLogs = JSON.parse(lsLogs);
          if (Array.isArray(parsedLogs) && parsedLogs.length > 0) {
            setAuditLogs(parsedLogs);
          }
        }
      } catch (e) {
        console.warn('Hydration fallback:', e);
      }
    };
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    idbSet('auth_v7_state', authState).catch(() => {});
    try { localStorage.setItem('aura_v7_auth', JSON.stringify(authState)); } catch {}
  }, [authState]);

  useEffect(() => {
    idbSet('cloud_v7_config', cloudConfig).catch(() => {});
  }, [cloudConfig]);

  useEffect(() => {
    idbSet('share_sec_v7', shareSecurityMap).catch(() => {});
  }, [shareSecurityMap]);

  const createRestoreSnapshot = async (label: string) => {
    const id = `rp-${Date.now()}`;
    const snapshot = {
      profile,
      vault: vaultFiles.map((f) => ({ ...f, url: f.url.startsWith('blob:') ? f.remoteUrl || '' : f.url })),
      posts,
      downloadHistory,
      auditLogs,
    };
    await idbSet(`restore_payload_${id}`, snapshot);
    const meta: RestorePointRecord = {
      id,
      label,
      createdAt: new Date().toLocaleString(),
      fileCount: vaultFiles.length,
      postCount: posts.length,
      version: 'v7.0',
    };
    const nextMeta = [meta, ...restorePoints.slice(0, 14)];
    setRestorePoints(nextMeta);
    await idbSet('restore_points_meta_v7', nextMeta);
    addAuditLog(`Created DB Restore Point: ${label}`, 'system', 'SUCCESS');
    showToast('Database Restore Point created!');
  };

  const restoreFromSnapshot = async (id: string) => {
    const snap = await idbGet<{
      profile?: UserProfile;
      vault?: VaultFile[];
      posts?: BroadcastPost[];
      downloadHistory?: DownloadRecord[];
      auditLogs?: AuditLog[];
    }>(`restore_payload_${id}`);
    if (!snap) {
      showToast('Snapshot payload not found.');
      return;
    }
    if (snap.profile) setProfile(snap.profile);
    if (Array.isArray(snap.vault)) {
      const hydrated = await Promise.all(
        snap.vault.map(async (f) => {
          const b = await idbGet<Blob>(`vault_blob_${f.id}`);
          return b instanceof Blob ? { ...f, url: URL.createObjectURL(b) } : f;
        })
      );
      setVaultFiles(hydrated);
    }
    if (Array.isArray(snap.posts)) setPosts(snap.posts);
    if (Array.isArray(snap.downloadHistory)) setDownloadHistory(snap.downloadHistory);
    saveAllToStorage(snap.profile, snap.vault, snap.posts, snap.downloadHistory);
    addAuditLog(`Restored workspace from snapshot ${id}`, 'system', 'WARNING');
    showToast('Workspace restored from backup point!');
  };

  const handleBulkDelete = () => {
    if (!selectedVaultIds.length) return;
    const updated = vaultFiles.map((f) =>
      selectedVaultIds.includes(f.id) ? { ...f, isDeleted: true, deletedAt: Date.now() } : f
    );
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated);
    addAuditLog(`Bulk moved ${selectedVaultIds.length} files to Trash`, 'delete', 'WARNING');
    showToast(`Moved ${selectedVaultIds.length} files to Trash`);
    setSelectedVaultIds([]);
  };

  const handleBulkMove = () => {
    if (!selectedVaultIds.length) return;
    const targetFolder = prompt('Enter destination folder (supports nested like VIP/2026):', 'VIP/Archive');
    if (!targetFolder || !targetFolder.trim()) return;
    const updated = vaultFiles.map((f) =>
      selectedVaultIds.includes(f.id) ? { ...f, folder: targetFolder.trim() } : f
    );
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated);
    addAuditLog(`Bulk moved ${selectedVaultIds.length} files to ${targetFolder.trim()}`, 'edit', 'SUCCESS');
    showToast(`Moved ${selectedVaultIds.length} files to ${targetFolder.trim()}`);
    setSelectedVaultIds([]);
  };

  const handleBulkDownload = async () => {
    if (!selectedVaultIds.length) return;
    const targets = vaultFiles.filter((f) => selectedVaultIds.includes(f.id));
    for (const file of targets) {
      await handleDirectDownload(file);
    }
    setSelectedVaultIds([]);
  };

  const runAiEngineV7 = () => {
    if (!aiInputPrompt.trim()) {
      showToast('Enter a prompt first.');
      return;
    }
    setIsAiLoading(true);
    setTimeout(() => {
      const out = runEnterpriseAiEngine(aiEngine, aiInputPrompt);
      setAiOutputResult(out);
      setIsAiLoading(false);
      addAuditLog(`Executed AI Engine (${aiEngine})`, 'ai', 'SUCCESS');
    }, 180);
  };

  const saveAllToStorage = (
    updatedProfile?: UserProfile,
    updatedVault?: VaultFile[],
    updatedPosts?: BroadcastPost[],
    updatedHistory?: DownloadRecord[]
  ) => {
    try {
      if (updatedProfile) {
        const safe = { ...updatedProfile, isOwner: true };
        idbSet('user_profile', safe);
        try {
          localStorage.setItem('aura_v6_profile', JSON.stringify(safe));
        } catch {}
      }
      if (updatedVault) {
        const serializable = updatedVault.map((f) => ({
          ...f,
          url: f.url.startsWith('blob:') ? f.remoteUrl || '' : f.url,
        }));
        idbSet('vault_files', serializable);
        try {
          localStorage.setItem('aura_v6_vault', JSON.stringify(serializable));
        } catch {}
      }
      if (updatedPosts) {
        idbSet('broadcast_posts', updatedPosts);
        try {
          localStorage.setItem('aura_v6_posts', JSON.stringify(updatedPosts));
        } catch {}
      }
      if (updatedHistory) {
        idbSet('download_history', updatedHistory);
        try {
          localStorage.setItem('aura_v6_dl_history', JSON.stringify(updatedHistory));
        } catch {}
      }
    } catch (e) {
      console.error('Error saving state:', e);
    }
  };

  const renderOwnerBadges = (isOwnerFlag: boolean = true, compact: boolean = false) => {
    if (!isOwnerFlag) return null;
    const sz = compact ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5';
    return (
      <span className="inline-flex flex-wrap items-center gap-1 align-middle">
        <span
          title="Verified Owner"
          className={`${sz} inline-flex items-center gap-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/60 font-bold`}
        >
          <svg className="w-3 h-3 fill-sky-400" viewBox="0 0 24 24">
            <path d="M12 2l2.4 2.2 3.2-.3 1.1 3 2.8 1.6-.6 3.2 1.6 2.8-2.4 2.1.3 3.2-3 1.1-1.6 2.8-3.2-.6L12 24l-2.4-2.2-3.2.3-1.1-3-2.8-1.6.6-3.2L1.5 11.5l2.4-2.1-.3-3.2 3-1.1L8.2 2.3l3.2.6L12 2zm-1.2 13.7l5.4-5.4-1.4-1.4-4 4-1.8-1.8-1.4 1.4 3.2 3.2z" />
          </svg>
          {!compact && <span>Verified</span>}
        </span>
        <span
          title="Founder"
          className={`${sz} inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/50 font-bold`}
        >
          👑 Founder
        </span>
        <span
          title="Creator"
          className={`${sz} inline-flex items-center gap-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/50 font-bold`}
        >
          ⚡ Creator
        </span>
        <span
          title="Premium Diamond"
          className={`${sz} inline-flex items-center gap-1 rounded-full bg-violet-500/20 text-violet-200 border border-violet-400/50 font-bold`}
        >
          💎 Premium
        </span>
      </span>
    );
  };

  const handleProfileImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'avatar' | 'cover'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.');
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      const nextForm = {
        ...editProfileForm,
        [target === 'avatar' ? 'avatarUrl' : 'coverUrl']: dataUrl,
      };
      const nextProfile = {
        ...profile,
        isOwner: true,
        [target === 'avatar' ? 'avatarUrl' : 'coverUrl']: dataUrl,
      };
      setEditProfileForm(nextForm);
      setProfile(nextProfile);
      saveAllToStorage(nextProfile);
      addAuditLog(`Updated ${target} image`, 'edit', 'SUCCESS');
      showToast(target === 'avatar' ? 'Profile avatar updated!' : 'Cover banner updated!');
    } catch {
      showToast('Failed to read image file.');
    }
  };

  const detectCategory = (file: File): VaultFile['category'] => {
    const type = file.type.toLowerCase();
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (type.startsWith('video/') || ['mp4', 'mkv', 'mov', 'webm', 'avi'].includes(ext)) return 'video';
    if (type.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(ext)) return 'audio';
    if (type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
    if (['zip', 'rar', '7z', 'tar', 'gz', 'apk'].includes(ext) || type.includes('zip')) return 'archive';
    if (['ts', 'tsx', 'js', 'jsx', 'json', 'py', 'html', 'css', 'sql', 'md'].includes(ext)) return 'code';
    return 'document';
  };

  const handleLocalFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    forcedFolder?: string
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const selected = Array.from(files);
    e.target.value = '';
    setIsUploading(true);

    try {
      const newFiles: VaultFile[] = [];
      for (let index = 0; index < selected.length; index++) {
        const file = selected[index];
        const id = `f-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`;
        const cat = detectCategory(file);
        const blobUrl = URL.createObjectURL(file);

        await idbSet(`vault_blob_${id}`, file);

        let remoteUrl: string | undefined;
        if (file.size <= 11 * 1024 * 1024 && navigator.onLine) {
          try {
            const form = new FormData();
            form.append('file', file);
            const res = await fetch('/api/uploads', { method: 'POST', body: form });
            if (res.ok) {
              const data = await res.json();
              if (data?.url && data?.persisted === true) remoteUrl = data.url;
            }
          } catch {}
        }

        newFiles.push({
          id,
          name: file.name,
          category: cat,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
          sizeFormatted: formatBytes(file.size),
          uploadedAt: new Date().toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          timestamp: Date.now(),
          url: blobUrl,
          remoteUrl,
          isStarred: false,
          isDeleted: false,
          folder: forcedFolder || (selectedFolder !== 'all' ? selectedFolder : 'Direct Uploads'),
          downloadCount: 0,
        });
      }

      const updated = [...newFiles, ...vaultFiles];
      setVaultFiles(updated);
      saveAllToStorage(undefined, updated);
      const firstVid = newFiles.find((v) => v.category === 'video');
      if (firstVid && !selectedStudioVideoId) setSelectedStudioVideoId(firstVid.id);
      addAuditLog(`Uploaded ${newFiles.length} file(s) to Vault`, 'upload', 'SUCCESS');
      pushNotification('Upload Complete', `${newFiles.length} file(s) stored in Vault.`, 'upload');
      showToast(`${newFiles.length} file(s) uploaded & saved!`);
      setIsUploadModalOpen(false);
    } catch (err) {
      console.error(err);
      showToast('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const toggleStarFile = (id: string) => {
    const updated = vaultFiles.map((f) => (f.id === id ? { ...f, isStarred: !f.isStarred } : f));
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated);
    showToast('Favorites updated');
  };

  const moveToTrash = (id: string) => {
    const target = vaultFiles.find((f) => f.id === id);
    const updated = vaultFiles.map((f) =>
      f.id === id ? { ...f, isDeleted: true, deletedAt: Date.now() } : f
    );
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated);
    addAuditLog(`Moved "${target?.name || id}" to Trash`, 'delete', 'WARNING');
    showToast('Moved to Trash');
  };

  const restoreFromTrash = (id: string) => {
    const target = vaultFiles.find((f) => f.id === id);
    const updated = vaultFiles.map((f) =>
      f.id === id ? { ...f, isDeleted: false, deletedAt: undefined } : f
    );
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated);
    addAuditLog(`Restored "${target?.name || id}" from Trash`, 'upload', 'SUCCESS');
    showToast('File restored');
  };

  const purgePermanently = async (id: string) => {
    const target = vaultFiles.find((f) => f.id === id);
    if (target?.url.startsWith('blob:')) URL.revokeObjectURL(target.url);
    await idbDelete(`vault_blob_${id}`);
    const updated = vaultFiles.filter((f) => f.id !== id);
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated);
    addAuditLog(`Permanently deleted "${target?.name || id}"`, 'delete', 'CRITICAL');
    showToast('File permanently deleted');
  };

  const emptyTrash = async () => {
    const trashed = vaultFiles.filter((f) => f.isDeleted);
    for (const f of trashed) {
      if (f.url.startsWith('blob:')) URL.revokeObjectURL(f.url);
      await idbDelete(`vault_blob_${f.id}`);
    }
    const updated = vaultFiles.filter((f) => !f.isDeleted);
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated);
    addAuditLog(`Emptied Trash (${trashed.length} items)`, 'delete', 'CRITICAL');
    showToast('Trash emptied');
  };

  const openFileAction = (
    mode: 'rename' | 'edit' | 'move' | 'copy',
    file: VaultFile
  ) => {
    setFileActionModal({
      mode,
      file,
      name: mode === 'copy' ? `${file.name.replace(/(\.[^.]+)$/, '')} (Copy)${file.name.includes('.') ? '.' + file.name.split('.').pop() : ''}` : file.name,
      folder: file.folder || 'Direct Uploads',
      notes: file.notes || '',
    });
  };

  const submitFileAction = async () => {
    if (!fileActionModal) return;
    const { mode, file, name, folder, notes } = fileActionModal;
    const cleanName = name.trim() || file.name;
    const cleanFolder = folder.trim() || 'Direct Uploads';

    if (mode === 'rename' || mode === 'edit' || mode === 'move') {
      const updated = vaultFiles.map((f) =>
        f.id === file.id
          ? {
              ...f,
              name: cleanName,
              folder: cleanFolder,
              notes: notes.trim(),
            }
          : f
      );
      setVaultFiles(updated);
      saveAllToStorage(undefined, updated);
      addAuditLog(`${mode.toUpperCase()}: ${cleanName} (${cleanFolder})`, 'edit', 'SUCCESS');
      showToast(`File ${mode}d successfully`);
    } else if (mode === 'copy') {
      const newId = `f-${Date.now()}-cp-${Math.random().toString(36).slice(2, 6)}`;
      const blob = await idbGet<Blob>(`vault_blob_${file.id}`);
      let newUrl = file.url;
      if (blob instanceof Blob) {
        await idbSet(`vault_blob_${newId}`, blob);
        newUrl = URL.createObjectURL(blob);
      }
      const copyItem: VaultFile = {
        ...file,
        id: newId,
        name: cleanName,
        folder: cleanFolder,
        notes: notes.trim(),
        url: newUrl,
        timestamp: Date.now(),
        uploadedAt: 'Just now',
        downloadCount: 0,
      };
      const updated = [copyItem, ...vaultFiles];
      setVaultFiles(updated);
      saveAllToStorage(undefined, updated);
      addAuditLog(`Copied "${file.name}" to "${cleanFolder}"`, 'upload', 'SUCCESS');
      showToast(`Copied to ${cleanFolder}`);
    }
    setFileActionModal(null);
  };

  const duplicateVaultFile = async (file: VaultFile) => {
    const newId = `f-${Date.now()}-dup-${Math.random().toString(36).slice(2, 6)}`;
    const blob = await idbGet<Blob>(`vault_blob_${file.id}`);
    let newUrl = file.url;
    if (blob instanceof Blob) {
      await idbSet(`vault_blob_${newId}`, blob);
      newUrl = URL.createObjectURL(blob);
    }
    const ext = file.name.includes('.') ? `.${file.name.split('.').pop()}` : '';
    const base = ext ? file.name.slice(0, -ext.length) : file.name;
    const dup: VaultFile = {
      ...file,
      id: newId,
      name: `${base} (Copy)${ext}`,
      url: newUrl,
      timestamp: Date.now(),
      uploadedAt: 'Just now',
      downloadCount: 0,
    };
    const updated = [dup, ...vaultFiles];
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated);
    addAuditLog(`Duplicated "${file.name}"`, 'upload', 'SUCCESS');
    showToast('File duplicated');
  };

  const getFileShareUrl = (file: VaultFile) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    if (file.remoteUrl) return `${origin}${file.remoteUrl}`;
    if (file.url && !file.url.startsWith('blob:')) return file.url;
    return `${origin}/?vaultFile=${encodeURIComponent(file.id)}&name=${encodeURIComponent(file.name)}`;
  };

  const recordDownloadEvent = (file: VaultFile, action: DownloadRecord['action']) => {
    const env = detectClientEnv();
    const rec: DownloadRecord = {
      id: `dl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      fileId: file.id,
      fileName: file.name,
      sizeFormatted: file.sizeFormatted,
      timestamp: Date.now(),
      timeLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action,
      country: env.country,
      city: env.city,
      device: env.deviceName,
      os: env.os,
      browser: env.browser,
      bytesTransferred: action === 'download' ? file.sizeBytes : 0,
    };
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      fetch('/api/v7/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: action, fileName: file.name, env }),
      }).catch(() => {});
    }
    const nextHistory = [rec, ...downloadHistory.slice(0, 99)];
    setDownloadHistory(nextHistory);
    return nextHistory;
  };

  const handleDirectDownload = async (file: VaultFile) => {
    let downloadHref = file.url;
    if (!downloadHref || downloadHref.startsWith('blob:')) {
      const blob = await idbGet<Blob>(`vault_blob_${file.id}`);
      if (blob instanceof Blob) {
        downloadHref = URL.createObjectURL(blob);
      }
    }
    if (!downloadHref && file.remoteUrl) {
      downloadHref = file.remoteUrl;
    }
    if (!downloadHref) {
      showToast('File binary not available for download.');
      return;
    }

    const updatedVault = vaultFiles.map((f) =>
      f.id === file.id ? { ...f, downloadCount: f.downloadCount + 1 } : f
    );
    const nextHistory = recordDownloadEvent(file, 'download');
    setVaultFiles(updatedVault);
    saveAllToStorage(undefined, updatedVault, undefined, nextHistory);

    const a = document.createElement('a');
    a.href = downloadHref;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    addAuditLog(`Downloaded: ${file.name}`, 'upload', 'SUCCESS');
    showToast(`Downloading: ${file.name}`);
  };

  const copyFileLink = async (file: VaultFile) => {
    const link = getFileShareUrl(file);
    try {
      await navigator.clipboard.writeText(link);
      const nextHistory = recordDownloadEvent(file, 'copy');
      saveAllToStorage(undefined, undefined, undefined, nextHistory);
      showToast('Link copied to clipboard!');
    } catch {
      showToast('Unable to copy link.');
    }
  };

  const shareVaultFile = async (file: VaultFile) => {
    const link = getFileShareUrl(file);
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: file.name,
          text: `Shared from Aura VIP Secret Lounge: ${file.name} (${file.sizeFormatted})`,
          url: link,
        });
        const nextHistory = recordDownloadEvent(file, 'share');
        saveAllToStorage(undefined, undefined, undefined, nextHistory);
        return;
      } catch {}
    }
    await copyFileLink(file);
  };

  const openQrModal = async (file: VaultFile) => {
    const shareUrl = getFileShareUrl(file);
    try {
      const dataUrl = await QRCode.toDataURL(shareUrl, {
        width: 320,
        margin: 2,
        color: { dark: '#22d3ee', light: '#030712' },
      });
      setQrModalData({ file, dataUrl, shareUrl });
    } catch {
      showToast('Failed to generate QR code.');
    }
  };

  const openPreviewModal = async (file: VaultFile) => {
    let resolvedUrl = file.url;
    const blob = await idbGet<Blob>(`vault_blob_${file.id}`);
    if (blob instanceof Blob) {
      resolvedUrl = URL.createObjectURL(blob);
      if (file.category === 'code' || file.name.endsWith('.txt') || file.name.endsWith('.json') || file.name.endsWith('.md')) {
        try {
          const text = await blob.text();
          setPreviewTextContent(text.slice(0, 30000));
        } catch {
          setPreviewTextContent('');
        }
      } else {
        setPreviewTextContent('');
      }
    } else {
      setPreviewTextContent('');
    }
    setPreviewFile({ ...file, url: resolvedUrl || file.remoteUrl || '' });
  };

  const activeVaultFiles = useMemo(() => vaultFiles.filter((f) => !f.isDeleted), [vaultFiles]);
  const trashedVaultFiles = useMemo(() => vaultFiles.filter((f) => f.isDeleted), [vaultFiles]);
  const vaultFolders = useMemo(() => {
    const set = new Set<string>(['Direct Uploads', 'Documents', 'Media', 'Archives', 'Confidential']);
    activeVaultFiles.forEach((f) => {
      if (f.folder) set.add(f.folder);
    });
    return Array.from(set);
  }, [activeVaultFiles]);

  const totalVaultBytes = useMemo(
    () => vaultFiles.reduce((acc, f) => acc + (f.sizeBytes || 0), 0),
    [vaultFiles]
  );
  const totalDownloadsCount = useMemo(
    () => vaultFiles.reduce((acc, f) => acc + (f.downloadCount || 0), 0),
    [vaultFiles]
  );
  const totalPostViews = useMemo(
    () => posts.reduce((acc, p) => acc + (p.views || 0), 0),
    [posts]
  );

  const weeklyActivityBars = useMemo(() => {
    const days: { day: string; count: number; pct: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const end = start + 86400000;
      const count =
        vaultFiles.filter((f) => f.timestamp >= start && f.timestamp < end).length +
        posts.filter((p) => p.timestamp >= start && p.timestamp < end).length +
        downloadHistory.filter((h) => h.timestamp >= start && h.timestamp < end).length;
      days.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        count,
        pct: 0,
      });
    }
    const max = Math.max(1, ...days.map((d) => d.count));
    return days.map((d) => ({
      ...d,
      pct: d.count === 0 ? 8 : Math.round((d.count / max) * 100),
    }));
  }, [vaultFiles, posts, downloadHistory]);

  const displayedVaultFiles = useMemo(() => {
    const filtered = vaultFiles.filter((f) => {
      if (searchQuery.trim() && !f.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      if (vaultCategory === 'trash') return f.isDeleted;
      if (f.isDeleted) return false;
      if (selectedFolder !== 'all' && (f.folder || 'Direct Uploads') !== selectedFolder) {
        return false;
      }
      if (vaultTagFilter !== 'all') {
        const tagQ = vaultTagFilter.toLowerCase().replace(/^#/, '');
        const hasTag = (f.tags || []).some((t) => t.toLowerCase().includes(tagQ)) || f.category.toLowerCase().includes(tagQ);
        if (!hasTag) return false;
      }
      if (vaultCategory === 'all') return true;
      if (vaultCategory === 'favorites') return f.isStarred;
      if (vaultCategory === 'recent') return Date.now() - f.timestamp < 1000 * 60 * 60 * 48;
      return f.category === vaultCategory;
    });
    return [...filtered].sort((a, b) => {
      if (vaultSortBy === 'oldest') return a.timestamp - b.timestamp;
      if (vaultSortBy === 'name') return a.name.localeCompare(b.name);
      if (vaultSortBy === 'size') return b.sizeBytes - a.sizeBytes;
      if (vaultSortBy === 'downloads') return b.downloadCount - a.downloadCount;
      return b.timestamp - a.timestamp;
    });
  }, [vaultFiles, vaultCategory, selectedFolder, searchQuery, vaultTagFilter, vaultSortBy]);

  const handlePostMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const cat = detectCategory(file);
      if (cat === 'image') {
        const dataUrl = await fileToDataUrl(file);
        setNewPostMediaUrl(dataUrl);
        setNewPostMediaType('image');
        showToast('Image attached to broadcast');
      } else if (cat === 'video' || cat === 'audio') {
        const url = URL.createObjectURL(file);
        setNewPostMediaUrl(url);
        setNewPostMediaType(cat);
        showToast(`${cat} attached to broadcast`);
      } else {
        showToast('Attach image, video or audio for broadcast media.');
      }
    } catch {
      showToast('Failed to attach media.');
    }
  };

  const handleCreatePost = (isDraftMode: boolean = false) => {
    if (!newPostContent.trim() && !newPostTitle.trim()) {
      showToast('Broadcast title or content cannot be empty.');
      return;
    }

    const tagsArray = newPostTags
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter((t) => t.length > 0);

    let pollObj: BroadcastPost['poll'] = undefined;
    if (isPollCreatorOpen && pollQuestion.trim()) {
      const opts = [pollOption1, pollOption2, pollOption3, pollOption4]
        .filter((o) => o.trim().length > 0)
        .map((text) => ({ text, votes: 0 }));

      if (opts.length >= 2) {
        pollObj = {
          question: pollQuestion,
          isQuiz: pollIsQuiz,
          correctOptionIndex: pollIsQuiz ? pollCorrectIndex : undefined,
          options: opts,
        };
      }
    }

    const newPost: BroadcastPost = {
      id: `post-${Date.now()}`,
      author: profile.displayName,
      authorHandle: profile.handle,
      authorBadge: profile.roleBadge,
      authorAvatar: profile.avatarUrl,
      isOwner: true,
      isPinned: false,
      isDraft: isDraftMode,
      title: newPostTitle.trim() || 'VIP Broadcast',
      contentMarkdown: newPostContent.trim(),
      tags: tagsArray.length > 0 ? tagsArray : ['AuraVIP'],
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now(),
      views: 1,
      bookmarks: 0,
      isBookmarked: false,
      reactions: { rocket: 0, like: 0, heart: 0, fire: 0, dislike: 0 },
      poll: pollObj,
      mediaUrl: newPostMediaUrl.trim() || undefined,
      mediaType:
        newPostMediaType || (newPostMediaUrl.includes('.mp4') ? 'video' : 'image'),
      isVipOnly: newPostVipOnly,
      scheduledAt: newPostScheduledAt || undefined,
      comments: [],
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);

    setNewPostTitle('');
    setNewPostContent('');
    setNewPostTags('');
    setNewPostMediaUrl('');
    setNewPostVipOnly(false);
    setNewPostScheduledAt('');
    setIsPollCreatorOpen(false);
    setPollQuestion('');
    setPollOption1('');
    setPollOption2('');
    setPollOption3('');
    setPollOption4('');

    addAuditLog(`Created Broadcast: "${newPost.title}"`, 'edit', 'SUCCESS');
    showToast(isDraftMode ? 'Draft saved!' : 'Broadcast published!');
  };

  const handleDeletePost = (postId: string) => {
    const updated = posts.filter((p) => p.id !== postId);
    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    addAuditLog(`Deleted broadcast (${postId})`, 'delete', 'WARNING');
    showToast('Broadcast deleted');
  };

  const handleToggleReaction = (
    postId: string,
    reactionType: 'rocket' | 'like' | 'heart' | 'fire' | 'dislike'
  ) => {
    const updated = posts.map((p) => {
      if (p.id !== postId) return p;
      const currentReact = p.userReaction;
      const newReactions = { ...p.reactions };

      if (currentReact === reactionType) {
        newReactions[reactionType] = Math.max(0, newReactions[reactionType] - 1);
        return { ...p, userReaction: undefined, reactions: newReactions };
      } else {
        if (currentReact) {
          newReactions[currentReact] = Math.max(0, newReactions[currentReact] - 1);
        }
        newReactions[reactionType] += 1;
        return { ...p, userReaction: reactionType, reactions: newReactions };
      }
    });

    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
  };

  const handleVotePoll = (postId: string, optionIndex: number) => {
    const updated = posts.map((p) => {
      if (p.id !== postId || !p.poll || p.poll.userVotedIndex !== undefined) return p;
      const newOptions = p.poll.options.map((opt, idx) =>
        idx === optionIndex ? { ...opt, votes: opt.votes + 1 } : opt
      );
      return {
        ...p,
        poll: { ...p.poll, userVotedIndex: optionIndex, options: newOptions },
      };
    });
    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    showToast('Vote recorded');
  };

  const handleToggleBookmark = (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id !== postId) return p;
      const isSaved = !p.isBookmarked;
      return {
        ...p,
        isBookmarked: isSaved,
        bookmarks: isSaved ? p.bookmarks + 1 : Math.max(0, p.bookmarks - 1),
      };
    });
    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    showToast('Bookmark updated');
  };

  const handleAddComment = (postId: string) => {
    const content = commentInputs[postId];
    if (!content || !content.trim()) return;
    const newComment: ThreadedComment = {
      id: `c-${Date.now()}`,
      author: profile.displayName,
      avatar: profile.avatarUrl,
      content: content.trim(),
      timestamp: 'Just now',
      replies: [],
    };
    const updated = posts.map((p) =>
      p.id === postId ? { ...p, comments: [newComment, ...p.comments] } : p
    );
    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    showToast('Comment posted');
  };

  const handleAddReply = (postId: string, commentId: string) => {
    const content = replyInputs[commentId];
    if (!content || !content.trim()) return;
    const newReply: ThreadedComment = {
      id: `r-${Date.now()}`,
      author: profile.displayName,
      avatar: profile.avatarUrl,
      content: content.trim(),
      timestamp: 'Just now',
    };
    const updated = posts.map((p) => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: p.comments.map((c) =>
          c.id === commentId ? { ...c, replies: [...(c.replies || []), newReply] } : c
        ),
      };
    });
    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    setReplyInputs((prev) => ({ ...prev, [commentId]: '' }));
    setActiveReplyBox(null);
    showToast('Reply sent');
  };

  const displayedPosts = useMemo(() => {
    return posts.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchContent = p.contentMarkdown.toLowerCase().includes(q);
        const matchTag = p.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchTitle && !matchContent && !matchTag) return false;
      }
      if (feedFilter === 'drafts') return p.isDraft;
      if (p.isDraft) return false;
      if (feedFilter === 'all') return true;
      if (feedFilter === 'trending') return p.reactions.rocket + p.reactions.fire + p.reactions.heart >= 1;
      if (feedFilter === 'following') return Boolean(p.isOwner || p.authorHandle === profile.handle);
      if (feedFilter === 'saved') return p.isBookmarked;
      return true;
    });
  }, [posts, feedFilter, searchQuery, profile.handle]);

  const runAiEngine = () => {
    if (!aiInputPrompt.trim()) {
      showToast('Please provide an input prompt for the AI Engine.');
      return;
    }
    setIsAiLoading(true);
    setAiOutputResult('');

    setTimeout(() => {
      let result = '';
      const p = aiInputPrompt.trim();
      switch (aiEngine) {
        case 'caption':
          result = `[CAPTION]\n"${p}"\n\nBuilt for creators in Aura VIP Secret Lounge.\n#AuraVIP #CreatorCMS`;
          break;
        case 'hashtags':
          result = `#AuraVIP #${p.replace(/[^a-zA-Z0-9]/g, '') || 'Creator'} #ContentStudio #DigitalVault #CreatorEconomy`;
          break;
        case 'seo_title':
          result = `1. ${p}: Complete Guide\n2. How to Master ${p}\n3. ${p} — Pro Workflow`;
          break;
        case 'description':
          result = `Official overview for "${p}".\n\nExplore files, media, and updates inside Aura VIP Secret Lounge.`;
          break;
        case 'script':
          result = `[INTRO]\nHook: "Here is everything you need to know about ${p}."\n\n[BODY]\nBreak down the core workflow clearly.\n\n[OUTRO]\nShare your feedback below.`;
          break;
        case 'blog':
          result = `# ${p}\n\n## Overview\nA structured breakdown of ${p} for creators.\n\n## Key Steps\n1. Prepare assets in Vault.\n2. Publish cleanly to your audience.`;
          break;
        case 'rewrite':
          result = `Refined Version:\n"${p.charAt(0).toUpperCase() + p.slice(1)}"`;
          break;
        case 'hook':
          result = `1. "Before you start ${p}, check this workflow."\n2. "The fastest way to organize ${p}."\n3. "3 things I learned working on ${p}."`;
          break;
        case 'translate':
          result = `Source: "${p}"\n[ES]: "${p}"\n[FR]: "${p}"\n[DE]: "${p}"`;
          break;
        case 'summary':
          result = `Summary:\n• Topic: ${p.slice(0, 80)}\n• Status: Ready to publish.`;
          break;
        case 'thumb_prompt':
          result = `Ultra sharp 16:9 studio thumbnail for "${p}", dark obsidian background with cyan rim lighting, high contrast typography.`;
          break;
        case 'image_prompt':
          result = `Clean editorial photograph representing "${p}", dark slate environment, subtle cyan neon accents, sharp focus.`;
          break;
        case 'video_prompt':
          result = `Smooth 60fps 4K camera pan showcasing "${p}", dark studio lighting, crisp cyan highlights.`;
          break;
        case 'planner':
          result = `7-Day Plan for "${p}":\nMon: Announcement\nTue: Asset Drop\nWed: Behind the Scenes\nThu: Poll\nFri: Video Release\nSat: Q&A\nSun: Recap`;
          break;
        case 'grammar':
          result = `Corrected:\n"${p.charAt(0).toUpperCase() + p.slice(1).trim()}${/[.!?]$/.test(p.trim()) ? '' : '.'}"`;
          break;
        case 'code_explainer':
          result = `Code Analysis for "${p.slice(0, 60)}":\nVerify types, error boundaries, and state persistence before deployment.`;
          break;
        default:
          result = `Output for: "${p}"`;
      }
      setAiOutputResult(result);
      setIsAiLoading(false);
      addAuditLog(`Executed AI Engine (${aiEngine})`, 'ai', 'SUCCESS');
      showToast('AI output generated!');
    }, 350);
  };

  const exportThumbnailToVault = async () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const palettes: Record<typeof thumbTheme, [string, string, string]> = {
        cyan: ['#030712', '#082f49', '#0e7490'],
        gold: ['#030712', '#451a03', '#b45309'],
        crimson: ['#030712', '#4c0519', '#be123c'],
        purple: ['#030712', '#2e1065', '#7e22ce'],
        emerald: ['#030712', '#022c22', '#047857'],
      };
      const [c1, c2, c3] = palettes[thumbTheme];
      const grad = ctx.createLinearGradient(0, 720, 1280, 0);
      grad.addColorStop(0, c1);
      grad.addColorStop(0.5, c2);
      grad.addColorStop(1, c3);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      ctx.fillStyle = '#67e8f9';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('AURA VIP STUDIO', 72, 92);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 64px sans-serif';
      ctx.fillText((thumbHeadline || 'HEADLINE').slice(0, 32), 72, 540);

      ctx.fillStyle = '#a5f3fc';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText((thumbSubtitle || 'SUBTITLE').slice(0, 48), 72, 610);

      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const id = `f-${Date.now()}-thumb`;
        const fileName = `Thumbnail_${Date.now()}.png`;
        await idbSet(`vault_blob_${id}`, blob);
        const item: VaultFile = {
          id,
          name: fileName,
          category: 'image',
          mimeType: 'image/png',
          sizeBytes: blob.size,
          sizeFormatted: formatBytes(blob.size),
          uploadedAt: 'Just now',
          timestamp: Date.now(),
          url: URL.createObjectURL(blob),
          isStarred: false,
          isDeleted: false,
          folder: 'Media',
          downloadCount: 0,
        };
        const updated = [item, ...vaultFiles];
        setVaultFiles(updated);
        saveAllToStorage(undefined, updated);
        addAuditLog(`Exported thumbnail "${fileName}" to Vault`, 'upload', 'SUCCESS');
        showToast('Thumbnail saved to Vault!');
      }, 'image/png');
    } catch {
      showToast('Could not export thumbnail.');
    }
  };

  const renderMarkdown = (text: string) => {
    const spoilerRegex = /\|\|(.*?)\|\|/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = spoilerRegex.exec(text)) !== null) {
      const before = text.substring(lastIndex, match.index);
      const spoilerContent = match[1];
      const key = `${match.index}-${spoilerContent}`;
      if (before) parts.push(before);
      parts.push(
        <span
          key={key}
          onClick={() => setRevealedSpoilers((prev) => ({ ...prev, [key]: !prev[key] }))}
          className={`cursor-pointer px-2 py-0.5 rounded transition-all duration-200 select-none ${
            revealedSpoilers[key]
              ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/40'
              : 'bg-slate-800 text-transparent hover:bg-slate-700/80 hover:text-slate-400'
          }`}
          title="Click to reveal spoiler"
        >
          {spoilerContent}
        </span>
      );
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) parts.push(text.substring(lastIndex));

    return (
      <div className="whitespace-pre-line leading-relaxed text-slate-200 text-sm md:text-base">
        {parts.map((p, i) => (typeof p === 'string' ? <span key={i}>{p}</span> : p))}
      </div>
    );
  };

  const exportDatabaseJSON = () => {
    const backupData = {
      version: '6.0',
      exportedAt: new Date().toISOString(),
      profile,
      vaultFiles: vaultFiles.map((f) => ({
        ...f,
        url: f.url.startsWith('blob:') ? f.remoteUrl || '' : f.url,
      })),
      posts,
      downloadHistory,
      auditLogs,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Aura_VIP_Backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Complete JSON Backup Exported!');
  };

  const handleImportDatabaseJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.profile) {
        const mergedProfile = { ...DEFAULT_PROFILE, ...data.profile, isOwner: true };
        setProfile(mergedProfile);
        setEditProfileForm(mergedProfile);
        saveAllToStorage(mergedProfile);
      }
      if (Array.isArray(data.vaultFiles)) {
        setVaultFiles(data.vaultFiles);
        saveAllToStorage(undefined, data.vaultFiles);
      }
      if (Array.isArray(data.posts)) {
        setPosts(data.posts);
        saveAllToStorage(undefined, undefined, data.posts);
      }
      if (Array.isArray(data.downloadHistory)) {
        setDownloadHistory(data.downloadHistory);
        saveAllToStorage(undefined, undefined, undefined, data.downloadHistory);
      }
      addAuditLog('Restored database from JSON backup', 'system', 'SUCCESS');
      showToast('Backup restored successfully!');
    } catch {
      showToast('Invalid JSON backup file.');
    }
  };

  const studioVideos = useMemo(
    () => activeVaultFiles.filter((f) => f.category === 'video'),
    [activeVaultFiles]
  );

  const activeStudioVideo = useMemo(
    () =>
      studioVideos.find((v) => v.id === selectedStudioVideoId) ||
      studioVideos[0] ||
      null,
    [studioVideos, selectedStudioVideoId]
  );

  const aiEnginesList = [
    { id: 'caption', label: 'Caption' },
    { id: 'hashtags', label: 'Hashtags' },
    { id: 'seo_title', label: 'SEO Title' },
    { id: 'description', label: 'Description' },
    { id: 'script', label: 'Script' },
    { id: 'blog', label: 'Blog' },
    { id: 'rewrite', label: 'Rewrite' },
    { id: 'hook', label: 'Hook' },
    { id: 'translate', label: 'Translate' },
    { id: 'summary', label: 'Summarizer' },
    { id: 'thumb_prompt', label: 'Thumb Prompt' },
    { id: 'image_prompt', label: 'Image Prompt' },
    { id: 'video_prompt', label: 'Video Prompt' },
    { id: 'planner', label: 'Planner' },
    { id: 'grammar', label: 'Grammar' },
    { id: 'code_explainer', label: 'Code Explainer' },
  ];

  const bottomNavItems: { id: NavTab; label: string; icon: string }[] = [
    { id: 'feed', label: 'Feed', icon: '📡' },
    { id: 'vault', label: 'Vault', icon: '🗄️' },
    { id: 'video_studio', label: 'Studio', icon: '🎬' },
    { id: 'ai_studio', label: 'AI', icon: '🧠' },
    { id: 'downloads', label: 'Downloads', icon: '⚡' },
    { id: 'analytics', label: 'Stats', icon: '📊' },
    { id: 'security', label: 'Security', icon: '🛡️' },
    { id: 'profile', label: 'Profile', icon: '👑' },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black antialiased overflow-x-hidden">
      {/* Hidden Real Upload Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleLocalFileUpload(e)}
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={(e) => handleLocalFileUpload(e, 'Media')}
        accept="image/*,video/*"
        capture="environment"
        className="hidden"
      />
      <input
        type="file"
        ref={videoInputRef}
        onChange={(e) => handleLocalFileUpload(e, 'Media')}
        accept="video/*"
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={audioInputRef}
        onChange={(e) => handleLocalFileUpload(e, 'Media')}
        accept="audio/*"
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={pdfInputRef}
        onChange={(e) => handleLocalFileUpload(e, 'Documents')}
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={zipInputRef}
        onChange={(e) => handleLocalFileUpload(e, 'Archives')}
        accept=".zip,.rar,.7z,.tar,.gz,application/zip"
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={docInputRef}
        onChange={(e) => handleLocalFileUpload(e, 'Documents')}
        accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.ppt,.pptx,.md,.json"
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={avatarInputRef}
        onChange={(e) => handleProfileImageUpload(e, 'avatar')}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={coverInputRef}
        onChange={(e) => handleProfileImageUpload(e, 'cover')}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={postMediaInputRef}
        onChange={handlePostMediaUpload}
        accept="image/*,video/*,audio/*"
        className="hidden"
      />
      <input
        type="file"
        ref={jsonImportInputRef}
        onChange={handleImportDatabaseJSON}
        accept="application/json,.json"
        className="hidden"
      />

      {/* TOP HEADER (NO DUPLICATE NAVIGATION) */}
      <header className="sticky top-0 z-40 bg-[#030712]/90 backdrop-blur-xl border-b border-cyan-900/30 px-4 md:px-8 py-3 flex items-center justify-between gap-3 shadow-2xl shadow-cyan-950/20">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className="flex items-center space-x-2.5 text-left min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-cyan-400 to-blue-600 p-0.5 shadow-lg shadow-cyan-500/20 flex-shrink-0">
            <div className="w-full h-full bg-[#030712] rounded-[10px] flex items-center justify-center font-black text-cyan-400 text-base">
              ⚡
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-400 text-sm md:text-base tracking-wide uppercase truncate">
                Aura VIP
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-800/50">
                v7.0
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium truncate">
              Secret Lounge CMS
            </p>
          </div>
        </button>

        <div className="hidden md:flex items-center flex-1 max-w-md mx-4 relative">
          <input
            type="text"
            placeholder="Search broadcasts, vault files, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0a1122]/90 border border-cyan-900/40 rounded-xl py-1.5 pl-9 pr-8 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
          />
          <span className="absolute left-3 text-slate-500 text-xs">🔍</span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 text-slate-500 hover:text-slate-300 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => setIsGlobalSearchOpen(true)}
            title="Global Search"
            className="p-2 rounded-xl bg-[#0a1122] border border-cyan-900/40 text-slate-300 hover:text-cyan-400 transition text-xs"
          >
            🔎
          </button>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            title="Enterprise Auth & 2FA"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0a1122] border border-cyan-900/40 text-xs font-bold text-cyan-300 hover:border-cyan-400 transition"
          >
            <span>{authState.isAuthenticated ? '🛡️' : '🔒'}</span>
            <span>{authState.currentUser.role}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            aria-label="Notifications"
            className="relative p-2 rounded-xl bg-[#0a1122] border border-cyan-900/40 text-slate-300 hover:text-cyan-400 transition"
          >
            🔔
            {notifications.some((n) => !n.isRead) && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition"
          >
            <span>+</span>
            <span>Upload</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="relative flex items-center space-x-2 pl-1.5 border-l border-cyan-900/30"
          >
            <div className="relative w-8 h-8 flex-shrink-0">
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-8 h-8 rounded-full object-cover aspect-square border border-cyan-400/60"
              />
              <span
                title={isOnline ? 'Online' : 'Offline'}
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#030712] ${
                  isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              />
            </div>
            <div className="hidden xl:block text-left">
              <p className="text-xs font-bold text-slate-200 leading-tight flex items-center gap-1">
                <span>{profile.displayName}</span>
                {renderOwnerBadges(profile.isOwner !== false, true)}
              </p>
              <p className="text-[10px] text-cyan-400/80 font-mono leading-tight">
                {profile.handle}
              </p>
            </div>
          </button>
        </div>
      </header>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pt-3">
        <div className="relative">
          <input
            type="text"
            placeholder="Search broadcasts & vault files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0a1122]/90 border border-cyan-900/40 rounded-xl py-2 pl-9 pr-8 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-400"
          />
          <span className="absolute left-3 top-2.5 text-slate-500 text-xs">🔍</span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2 text-slate-400 text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* NOTIFICATION DRAWER */}
      {isNotifOpen && (
        <div className="fixed top-16 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] bg-[#0a1122]/95 backdrop-blur-2xl border border-cyan-900/60 rounded-2xl shadow-2xl p-4">
          <div className="flex items-center justify-between pb-3 border-b border-cyan-900/40">
            <h3 className="text-sm font-bold text-cyan-300">🔔 Activity Alerts</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  if (typeof window !== 'undefined' && 'Notification' in window) {
                    const perm = await Notification.requestPermission();
                    showToast(perm === 'granted' ? 'Push notifications enabled!' : 'Push permission: ' + perm);
                  }
                }}
                className="text-[10px] text-cyan-400 hover:underline"
              >
                Enable Push
              </button>
              <button
                type="button"
                onClick={() => {
                  setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                  showToast('Notifications cleared');
                }}
                className="text-[10px] text-slate-400 hover:text-cyan-400"
              >
                Mark all read
              </button>
            </div>
          </div>
          <div className="mt-3 space-y-2 max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No recent activity alerts.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-2.5 rounded-xl bg-[#030712]/80 border border-cyan-900/30 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{n.title}</span>
                    <span className="text-[10px] text-slate-500">{n.time}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] mt-1">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MAIN WORKSPACE */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 pt-5 pb-28 space-y-6">
        {/* TAB 1: BROADCAST FEED */}
        {activeTab === 'feed' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              {/* Composer */}
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 md:p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    Broadcast Composer
                  </h2>
                  <button
                    type="button"
                    onClick={() => postMediaInputRef.current?.click()}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-[#030712] border border-cyan-900/40 text-cyan-300 hover:border-cyan-400"
                  >
                    📎 Attach Media
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Broadcast headline..."
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
                <textarea
                  rows={3}
                  placeholder="Write your update... Use ||spoiler|| for hidden VIP text."
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl p-3 text-xs text-slate-100"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Tags (comma separated)"
                    value={newPostTags}
                    onChange={(e) => setNewPostTags(e.target.value)}
                    className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                  <input
                    type="text"
                    placeholder="Media URL (optional)"
                    value={newPostMediaUrl}
                    onChange={(e) => setNewPostMediaUrl(e.target.value)}
                    className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                {isPollCreatorOpen && (
                  <div className="p-3 rounded-xl bg-[#030712] border border-cyan-800/40 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-cyan-300">Poll / Quiz Creator</span>
                      <label className="flex items-center gap-1.5 text-slate-300">
                        <input
                          type="checkbox"
                          checked={pollIsQuiz}
                          onChange={(e) => setPollIsQuiz(e.target.checked)}
                        />
                        <span>Quiz Mode</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      placeholder="Poll question..."
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                      className="w-full bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Option 1"
                        value={pollOption1}
                        onChange={(e) => setPollOption1(e.target.value)}
                        className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Option 2"
                        value={pollOption2}
                        onChange={(e) => setPollOption2(e.target.value)}
                        className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Option 3 (optional)"
                        value={pollOption3}
                        onChange={(e) => setPollOption3(e.target.value)}
                        className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Option 4 (optional)"
                        value={pollOption4}
                        onChange={(e) => setPollOption4(e.target.value)}
                        className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5"
                      />
                    </div>
                    {pollIsQuiz && (
                      <select
                        value={pollCorrectIndex}
                        onChange={(e) => setPollCorrectIndex(Number(e.target.value))}
                        className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5"
                      >
                        <option value={0}>Correct: Option 1</option>
                        <option value={1}>Correct: Option 2</option>
                        <option value={2}>Correct: Option 3</option>
                        <option value={3}>Correct: Option 4</option>
                      </select>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPollCreatorOpen(!isPollCreatorOpen)}
                      className="px-3 py-1.5 rounded-xl bg-[#030712] border border-cyan-900/40 text-xs text-slate-300 hover:border-cyan-400"
                    >
                      📊 {isPollCreatorOpen ? 'Hide Poll' : 'Add Poll / Quiz'}
                    </button>
                    <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#030712] border border-cyan-900/40 text-xs text-amber-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPostVipOnly}
                        onChange={(e) => setNewPostVipOnly(e.target.checked)}
                        className="accent-amber-400"
                      />
                      <span>VIP Only</span>
                    </label>
                    <input
                      type="datetime-local"
                      value={newPostScheduledAt}
                      onChange={(e) => setNewPostScheduledAt(e.target.value)}
                      title="Schedule Post (optional)"
                      className="bg-[#030712] border border-cyan-900/40 rounded-xl px-2 py-1 text-[11px] text-slate-300"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => handleCreatePost(true)}
                      className="px-3 py-1.5 rounded-xl bg-[#030712] border border-cyan-900/40 text-xs text-slate-300 hover:text-cyan-300"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreatePost(false)}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs"
                    >
                      Publish Broadcast 🚀
                    </button>
                  </div>
                </div>
              </div>

              {/* Feed Filters */}
              <div className="flex items-center space-x-2 border-b border-cyan-900/30 pb-2 text-xs font-semibold overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: 'All Broadcasts' },
                  { id: 'trending', label: '🔥 Trending' },
                  { id: 'following', label: '👑 Founder Feed' },
                  { id: 'saved', label: '🔖 Bookmarks' },
                  { id: 'drafts', label: '📝 Drafts' },
                ].map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    onClick={() => setFeedFilter(f.id as FeedSubFilter)}
                    className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition ${
                      feedFilter === f.id
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Posts List */}
              <div className="space-y-5">
                {displayedPosts.length === 0 ? (
                  <div className="p-10 text-center bg-[#0a1122]/60 rounded-2xl border border-cyan-900/30 space-y-2">
                    <p className="text-slate-300 text-sm font-semibold">No broadcasts yet</p>
                    <p className="text-slate-500 text-xs">
                      Publish your first real broadcast using the composer above.
                    </p>
                  </div>
                ) : (
                  displayedPosts.map((post) => (
                    <article
                      key={post.id}
                      className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center space-x-3 min-w-0">
                          <img
                            src={post.authorAvatar}
                            alt={post.author}
                            className="w-10 h-10 rounded-full object-cover aspect-square border border-cyan-400/50 flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-slate-100 text-sm">{post.author}</span>
                              {renderOwnerBadges(post.isOwner !== false, true)}
                            </div>
                            <p className="text-[11px] text-slate-400 font-mono truncate">
                              {post.authorHandle} • {post.createdAt}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(post.id)}
                            className={`p-1.5 rounded-lg border text-xs transition ${
                              post.isBookmarked
                                ? 'bg-cyan-950 text-cyan-300 border-cyan-400'
                                : 'bg-[#030712] text-slate-400 border-cyan-900/40 hover:text-cyan-300'
                            }`}
                          >
                            🔖
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePost(post.id)}
                            title="Delete Broadcast"
                            className="p-1.5 rounded-lg border bg-[#030712] text-rose-400 border-cyan-900/40 hover:border-rose-500/60 text-xs"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-base md:text-lg font-bold text-cyan-100">{post.title}</h3>
                        {renderMarkdown(post.contentMarkdown)}
                      </div>

                      {post.mediaUrl && (
                        <div className="rounded-xl overflow-hidden border border-cyan-900/40 bg-black flex items-center justify-center">
                          {post.mediaType === 'video' ? (
                            <video src={post.mediaUrl} controls className="w-full max-h-96 object-contain" />
                          ) : post.mediaType === 'audio' ? (
                            <audio src={post.mediaUrl} controls className="w-full p-3" />
                          ) : (
                            <img src={post.mediaUrl} alt="Broadcast Media" className="w-full max-h-96 object-cover" />
                          )}
                        </div>
                      )}

                      {post.poll && (
                        <div className="p-4 rounded-xl bg-[#030712]/90 border border-cyan-800/40 space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-cyan-300">📊 {post.poll.question}</span>
                            {post.poll.isQuiz && (
                              <span className="text-[10px] text-amber-400 font-mono bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                                QUIZ
                              </span>
                            )}
                          </div>
                          <div className="space-y-2">
                            {post.poll.options.map((opt, idx) => {
                              const isVoted = post.poll?.userVotedIndex === idx;
                              const isCorrect =
                                post.poll?.isQuiz && post.poll.correctOptionIndex === idx;
                              const hasVoted = post.poll?.userVotedIndex !== undefined;
                              return (
                                <button
                                  type="button"
                                  key={idx}
                                  onClick={() => handleVotePoll(post.id, idx)}
                                  disabled={hasVoted}
                                  className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between transition ${
                                    isVoted
                                      ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
                                      : 'bg-[#0a1122] border-cyan-900/40 text-slate-300 hover:border-cyan-700'
                                  }`}
                                >
                                  <span>{opt.text}</span>
                                  <span className="font-mono text-cyan-400">
                                    {hasVoted && isCorrect ? '✓ ' : ''}
                                    {opt.votes}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#030712] text-cyan-400/80 border border-cyan-900/30"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between pt-3 border-t border-cyan-900/30 text-xs gap-2">
                        <div className="flex items-center space-x-1.5">
                          {[
                            { key: 'rocket', icon: '🚀', count: post.reactions.rocket },
                            { key: 'like', icon: '👍', count: post.reactions.like },
                            { key: 'heart', icon: '❤️', count: post.reactions.heart },
                            { key: 'fire', icon: '🔥', count: post.reactions.fire },
                          ].map((r) => (
                            <button
                              type="button"
                              key={r.key}
                              onClick={() => handleToggleReaction(post.id, r.key as any)}
                              className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg border text-xs transition ${
                                post.userReaction === r.key
                                  ? 'bg-cyan-950 text-cyan-300 border-cyan-400'
                                  : 'bg-[#030712] border-cyan-900/40 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <span>{r.icon}</span>
                              <span className="font-mono text-[11px]">{r.count}</span>
                            </button>
                          ))}
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">
                          💬 {post.comments.length} comments
                        </span>
                      </div>

                      {/* Comments */}
                      <div className="pt-1 space-y-2.5">
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            placeholder="Write a comment..."
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                            }
                            onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                            className="flex-1 bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-1.5 text-xs text-slate-200"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddComment(post.id)}
                            className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs"
                          >
                            Send
                          </button>
                        </div>
                        {post.comments.map((c) => (
                          <div
                            key={c.id}
                            className="p-3 rounded-xl bg-[#030712]/80 border border-cyan-900/20 space-y-2"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center space-x-2">
                                <img
                                  src={c.avatar}
                                  alt={c.author}
                                  className="w-5 h-5 rounded-full object-cover aspect-square"
                                />
                                <span className="font-bold text-slate-200">{c.author}</span>
                              </div>
                              <span className="text-[10px] text-slate-500">{c.timestamp}</span>
                            </div>
                            <p className="text-xs text-slate-300 pl-7">{c.content}</p>
                            {c.replies && c.replies.length > 0 && (
                              <div className="pl-7 space-y-1.5">
                                {c.replies.map((r) => (
                                  <div
                                    key={r.id}
                                    className="p-2 rounded-lg bg-[#0a1122]/90 border border-cyan-900/30 text-xs"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-cyan-300 text-[11px]">
                                        {r.author}
                                      </span>
                                      <span className="text-[9px] text-slate-500">{r.timestamp}</span>
                                    </div>
                                    <p className="text-[11px] text-slate-300 mt-0.5">{r.content}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="pl-7">
                              {activeReplyBox === c.id ? (
                                <div className="flex items-center space-x-2">
                                  <input
                                    type="text"
                                    placeholder="Reply..."
                                    value={replyInputs[c.id] || ''}
                                    onChange={(e) =>
                                      setReplyInputs({ ...replyInputs, [c.id]: e.target.value })
                                    }
                                    className="flex-1 bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleAddReply(post.id, c.id)}
                                    className="px-2.5 py-1 rounded-lg bg-cyan-500 text-black font-bold text-xs"
                                  >
                                    Reply
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setActiveReplyBox(null)}
                                    className="text-xs text-slate-400"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setActiveReplyBox(c.id)}
                                  className="text-[11px] text-cyan-400 hover:underline"
                                >
                                  ↩ Reply
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>

            {/* Sidebar: Real Profile & Real Counters */}
            <div className="space-y-6">
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="relative h-24 rounded-xl overflow-hidden border border-cyan-900/30">
                  <img src={profile.coverUrl} alt="Cover" className="w-full h-full object-cover" />
                </div>
                <div className="flex items-start space-x-3 -mt-9 px-2 relative">
                  <div className="relative flex-shrink-0">
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      className="w-16 h-16 rounded-full object-cover aspect-square border-2 border-cyan-400 shadow-lg bg-[#030712]"
                    />
                    <span
                      className={`absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#0a1122] ${
                        isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                      }`}
                    />
                  </div>
                  <div className="pt-6 min-w-0">
                    <h3 className="font-extrabold text-sm text-slate-100 truncate">
                      {profile.displayName}
                    </h3>
                    <p className="text-xs font-mono text-cyan-400 truncate">{profile.handle}</p>
                  </div>
                </div>
                <div className="px-2">{renderOwnerBadges(profile.isOwner !== false, false)}</div>
                <p className="text-xs text-slate-400 leading-relaxed px-2">{profile.bio}</p>
                <div className="grid grid-cols-2 gap-2 pt-1 text-center text-xs">
                  <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30">
                    <p className="text-[10px] text-slate-400 uppercase">Vault Files</p>
                    <p className="text-sm font-bold text-cyan-300">{activeVaultFiles.length}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30">
                    <p className="text-[10px] text-slate-400 uppercase">Downloads</p>
                    <p className="text-sm font-bold text-emerald-400">{totalDownloadsCount}</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    🧠 Quick AI Studio
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ai_studio')}
                    className="text-[10px] text-cyan-400 hover:underline"
                  >
                    All 16 Engines →
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Enter topic..."
                  value={aiInputPrompt}
                  onChange={(e) => setAiInputPrompt(e.target.value)}
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl p-2.5 text-xs text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    setAiEngine('hook');
                    runAiEngine();
                  }}
                  disabled={isAiLoading}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-bold text-xs"
                >
                  {isAiLoading ? 'Generating...' : 'Generate Hook ⚡'}
                </button>
                {aiOutputResult && (
                  <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-800/40 text-[11px] text-slate-300 whitespace-pre-line max-h-32 overflow-y-auto">
                    {aiOutputResult}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FILE VAULT (REAL UPLOAD + ALL FILE OPERATIONS) */}
        {activeTab === 'vault' && (
          <div className="space-y-5">
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                    Cloud File Vault
                  </h2>
                  <p className="text-xs text-slate-400">
                    Active Files: {activeVaultFiles.length} • Trash: {trashedVaultFiles.length} • Used:{' '}
                    {formatBytes(totalVaultBytes)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/20"
                  >
                    + Real Upload Center
                  </button>
                  {vaultCategory === 'trash' && trashedVaultFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={emptyTrash}
                      className="px-3 py-2 rounded-xl bg-rose-950 border border-rose-700/60 text-rose-300 text-xs font-bold"
                    >
                      Empty Trash
                    </button>
                  )}
                </div>
              </div>

              {/* V7 Multi-Cloud Chunked Upload Engine (2GB-10GB+) */}
              <CloudUploadPanel
                cloudConfig={cloudConfig}
                setCloudConfig={setCloudConfig}
                currentFolder={selectedFolder}
                onFileCompleted={(newFile) => {
                  const updated = [newFile as VaultFile, ...vaultFiles];
                  setVaultFiles(updated);
                  saveAllToStorage(undefined, updated);
                  pushNotification('Upload Complete', `${newFile.name} vaulted via ${newFile.provider || 'local'}`, 'upload');
                }}
                onToast={showToast}
                onAudit={addAuditLog}
              />

              {/* Direct Quick Upload Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
                >
                  🖼️ Gallery/Any
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="p-2 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
                >
                  📷 Camera
                </button>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="p-2 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
                >
                  🎬 Video
                </button>
                <button
                  type="button"
                  onClick={() => audioInputRef.current?.click()}
                  className="p-2 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
                >
                  🎵 Audio
                </button>
                <button
                  type="button"
                  onClick={() => pdfInputRef.current?.click()}
                  className="p-2 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
                >
                  📕 PDF
                </button>
                <button
                  type="button"
                  onClick={() => zipInputRef.current?.click()}
                  className="p-2 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
                >
                  📦 ZIP
                </button>
                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  className="p-2 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
                >
                  📄 Documents
                </button>
              </div>
            </div>

            {/* Category & Folder Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-1 text-xs font-semibold max-w-full">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'recent', label: '🕒 Recents (48h)' },
                  { id: 'favorites', label: '⭐ Starred' },
                  { id: 'video', label: '🎬 Video' },
                  { id: 'audio', label: '🎵 Audio' },
                  { id: 'image', label: '🖼️ Image' },
                  { id: 'document', label: '📄 Docs/PDF' },
                  { id: 'archive', label: '📦 ZIP' },
                  { id: 'code', label: '💻 Code' },
                  { id: 'trash', label: `🗑️ Trash (${trashedVaultFiles.length})` },
                ].map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setVaultCategory(c.id as VaultCategory)}
                    className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition ${
                      vaultCategory === c.id
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                        : 'bg-[#0a1122]/80 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <select
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
                className="bg-[#0a1122] border border-cyan-900/40 rounded-xl px-3 py-1.5 text-xs text-slate-200"
              >
                <option value="all">All Folders</option>
                {vaultFolders.map((fld) => (
                  <option key={fld} value={fld}>
                    📁 {fld}
                  </option>
                ))}
              </select>
            </div>

            {/* V7 File Manager Bulk, Sort, Nested Folder & Tag Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0a1122]/80 border border-cyan-900/40 rounded-xl p-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedVaultIds.length === displayedVaultFiles.length) {
                      setSelectedVaultIds([]);
                    } else {
                      setSelectedVaultIds(displayedVaultFiles.map((f) => f.id));
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#030712] border border-cyan-900/40 text-cyan-300 font-bold"
                >
                  {selectedVaultIds.length > 0 && selectedVaultIds.length === displayedVaultFiles.length
                    ? 'Deselect All'
                    : `Select All (${displayedVaultFiles.length})`}
                </button>
                {selectedVaultIds.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleBulkDownload}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500 text-black font-bold"
                    >
                      Download ({selectedVaultIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkMove}
                      className="px-2.5 py-1 rounded-lg bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold"
                    >
                      Bulk Move
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkDelete}
                      className="px-2.5 py-1 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-300 font-bold"
                    >
                      Bulk Delete
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={vaultSortBy}
                  onChange={(e) => setVaultSortBy(e.target.value as typeof vaultSortBy)}
                  className="bg-[#030712] border border-cyan-900/40 rounded-lg px-2.5 py-1 text-slate-200"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="oldest">Sort: Oldest</option>
                  <option value="name">Sort: Name A-Z</option>
                  <option value="size">Sort: Largest</option>
                  <option value="downloads">Sort: Most Downloaded</option>
                </select>
                <input
                  type="text"
                  placeholder="Filter tag..."
                  value={vaultTagFilter === 'all' ? '' : vaultTagFilter}
                  onChange={(e) => setVaultTagFilter(e.target.value.trim() || 'all')}
                  className="w-28 bg-[#030712] border border-cyan-900/40 rounded-lg px-2 py-1 text-slate-200"
                />
              </div>
            </div>

            {/* Vault Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedVaultFiles.length === 0 ? (
                <div className="col-span-full p-12 text-center bg-[#0a1122]/60 rounded-2xl border border-cyan-900/30 space-y-2">
                  <p className="text-slate-300 text-sm font-semibold">
                    {vaultCategory === 'trash' ? 'Trash is empty' : 'No files uploaded yet'}
                  </p>
                  <p className="text-slate-500 text-xs">
                    Upload real images, videos, audio, PDFs, ZIPs, or documents using the buttons above.
                  </p>
                </div>
              ) : (
                displayedVaultFiles.map((file) => (
                  <div
                    key={file.id}
                    className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl space-y-3"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedVaultIds.includes(file.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedVaultIds([...selectedVaultIds, file.id]);
                            else setSelectedVaultIds(selectedVaultIds.filter((id) => id !== file.id));
                          }}
                          className="accent-cyan-400"
                        />
                        <span>Select</span>
                      </label>
                      <span className="font-mono text-cyan-400/80">
                        {file.provider || 'local'} {file.tags?.length ? `• #${file.tags.join(' #')}` : ''}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openPreviewModal(file)}
                        className="flex items-center space-x-2.5 text-left min-w-0 flex-1"
                      >
                        <div className="w-10 h-10 rounded-xl bg-[#030712] border border-cyan-900/40 flex items-center justify-center text-lg flex-shrink-0">
                          {file.category === 'video' && '🎬'}
                          {file.category === 'audio' && '🎵'}
                          {file.category === 'image' && '🖼️'}
                          {file.category === 'document' && '📄'}
                          {file.category === 'code' && '💻'}
                          {file.category === 'archive' && '📦'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-200 truncate">{file.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono truncate">
                            {file.sizeFormatted} • 📁 {file.folder || 'Direct Uploads'}
                          </p>
                          <p className="text-[10px] text-cyan-400/80 font-mono">
                            {file.downloadCount} downloads • {file.uploadedAt}
                          </p>
                        </div>
                      </button>

                      {!file.isDeleted && (
                        <button
                          type="button"
                          onClick={() => toggleStarFile(file.id)}
                          className={`text-base flex-shrink-0 ${
                            file.isStarred ? 'text-amber-400' : 'text-slate-600 hover:text-amber-400'
                          }`}
                        >
                          ★
                        </button>
                      )}
                    </div>

                    {file.notes && (
                      <p className="text-[11px] text-slate-400 bg-[#030712] px-2.5 py-1.5 rounded-lg border border-cyan-900/20 truncate">
                        {file.notes}
                      </p>
                    )}

                    {/* Preview / Download / Share / QR Row */}
                    {!file.isDeleted && (
                      <div className="grid grid-cols-4 gap-1.5 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => openPreviewModal(file)}
                          className="py-1.5 rounded-lg bg-[#030712] border border-cyan-900/40 text-cyan-300 hover:border-cyan-400"
                        >
                          👁️ Open
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDirectDownload(file)}
                          className="py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25"
                        >
                          ⬇ Save
                        </button>
                        <button
                          type="button"
                          onClick={() => shareVaultFile(file)}
                          className="py-1.5 rounded-lg bg-[#030712] border border-cyan-900/40 text-slate-300 hover:text-cyan-300"
                        >
                          🔗 Share
                        </button>
                        <button
                          type="button"
                          onClick={() => openQrModal(file)}
                          className="py-1.5 rounded-lg bg-[#030712] border border-cyan-900/40 text-slate-300 hover:text-cyan-300"
                        >
                          📱 QR
                        </button>
                      </div>
                    )}

                    {/* Full File Operations: Rename, Edit, Duplicate, Move, Copy, Delete/Restore */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-cyan-900/30 text-[11px]">
                      {file.isDeleted ? (
                        <div className="flex items-center justify-between w-full gap-2">
                          <button
                            type="button"
                            onClick={() => restoreFromTrash(file.id)}
                            className="flex-1 py-1.5 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-800/40 font-bold"
                          >
                            ♻️ Restore
                          </button>
                          <button
                            type="button"
                            onClick={() => purgePermanently(file.id)}
                            className="flex-1 py-1.5 rounded-lg bg-rose-950 text-rose-300 border border-rose-800/40 font-bold"
                          >
                            💥 Delete Forever
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-1">
                            <button
                              type="button"
                              onClick={() => openFileAction('rename', file)}
                              className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/30 text-slate-300 hover:text-cyan-300"
                            >
                              Rename
                            </button>
                            <button
                              type="button"
                              onClick={() => openFileAction('edit', file)}
                              className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/30 text-slate-300 hover:text-cyan-300"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateVaultFile(file)}
                              className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/30 text-slate-300 hover:text-cyan-300"
                            >
                              Duplicate
                            </button>
                            <button
                              type="button"
                              onClick={() => openFileAction('move', file)}
                              className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/30 text-slate-300 hover:text-cyan-300"
                            >
                              Move
                            </button>
                            <button
                              type="button"
                              onClick={() => openFileAction('copy', file)}
                              className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/30 text-slate-300 hover:text-cyan-300"
                            >
                              Copy
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => moveToTrash(file.id)}
                            className="px-2 py-1 rounded bg-rose-950/60 border border-rose-800/40 text-rose-300 hover:bg-rose-950"
                          >
                            Trash
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PRO VIDEO & THUMBNAIL STUDIO */}
        {activeTab === 'video_studio' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-cyan-900/30">
                <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                  Pro Video Player
                </h3>
                <span className="text-xs font-mono text-cyan-400">{videoPlaybackRate}x</span>
              </div>

              {studioVideos.length > 0 ? (
                <>
                  <select
                    value={activeStudioVideo?.id || ''}
                    onChange={(e) => setSelectedStudioVideoId(e.target.value)}
                    className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-xs text-slate-200"
                  >
                    {studioVideos.map((v) => (
                      <option key={v.id} value={v.id}>
                        🎬 {v.name} ({v.sizeFormatted})
                      </option>
                    ))}
                  </select>
                  <div className="rounded-xl overflow-hidden bg-black border border-cyan-900/40 aspect-video flex items-center justify-center">
                    <video
                      key={activeStudioVideo?.url}
                      ref={proVideoRef}
                      src={activeStudioVideo?.url}
                      controls
                      className="w-full h-full object-contain"
                    />
                  </div>
                </>
              ) : (
                <div className="rounded-xl bg-[#030712] border border-cyan-900/40 aspect-video flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <p className="text-xs text-slate-400">
                    Upload a real video to your Vault to play it here with speed controls.
                  </p>
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-bold text-xs"
                  >
                    + Upload Video
                  </button>
                </div>
              )}

              <div className="flex items-center space-x-2">
                {[0.5, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                  <button
                    type="button"
                    key={rate}
                    onClick={() => setVideoPlaybackRate(rate)}
                    className={`flex-1 py-1.5 rounded-xl border text-xs font-mono font-bold transition ${
                      videoPlaybackRate === rate
                        ? 'bg-cyan-950 text-cyan-300 border-cyan-400'
                        : 'bg-[#030712] border-cyan-900/40 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            {/* Thumbnail Studio */}
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-cyan-900/30">
                <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                  Thumbnail Studio
                </h3>
                <button
                  type="button"
                  onClick={exportThumbnailToVault}
                  className="px-3 py-1 rounded-lg bg-cyan-500 text-black font-bold text-xs"
                >
                  Save PNG to Vault
                </button>
              </div>

              <div
                className={`rounded-xl aspect-video p-6 flex flex-col justify-between border ${
                  thumbTheme === 'cyan'
                    ? 'bg-gradient-to-tr from-[#030712] via-[#082f49] to-[#0e7490] border-cyan-500/50'
                    : thumbTheme === 'gold'
                    ? 'bg-gradient-to-tr from-[#030712] via-[#451a03] to-[#b45309] border-amber-500/50'
                    : thumbTheme === 'crimson'
                    ? 'bg-gradient-to-tr from-[#030712] via-[#4c0519] to-[#be123c] border-rose-500/50'
                    : thumbTheme === 'purple'
                    ? 'bg-gradient-to-tr from-[#030712] via-[#2e1065] to-[#7e22ce] border-purple-500/50'
                    : 'bg-gradient-to-tr from-[#030712] via-[#022c22] to-[#047857] border-emerald-500/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black/80 text-cyan-300 border border-cyan-400/40">
                    AURA VIP STUDIO
                  </span>
                  <span className="text-xl">⚡</span>
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg md:text-xl font-black text-white uppercase tracking-tight">
                    {thumbHeadline || 'HEADLINE'}
                  </h2>
                  <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    {thumbSubtitle || 'SUBTITLE'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  value={thumbHeadline}
                  onChange={(e) => setThumbHeadline(e.target.value)}
                  placeholder="Headline"
                  className="bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                />
                <input
                  type="text"
                  value={thumbSubtitle}
                  onChange={(e) => setThumbSubtitle(e.target.value)}
                  placeholder="Subtitle"
                  className="bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                />
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                {(['cyan', 'gold', 'crimson', 'purple', 'emerald'] as const).map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setThumbTheme(t)}
                    className={`px-3 py-1 rounded-lg border capitalize ${
                      thumbTheme === t
                        ? 'bg-cyan-950 text-cyan-300 border-cyan-400'
                        : 'bg-[#030712] text-slate-400 border-cyan-900/40'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <CreatorStudioPro
              onSaveToVault={(newFile) => {
                const updated = [newFile as VaultFile, ...vaultFiles];
                setVaultFiles(updated);
                saveAllToStorage(undefined, updated);
              }}
              onToast={showToast}
              onAudit={addAuditLog}
            />
          </div>
        )}

        {/* TAB 4: 23 AI ENGINES (V7.0) */}
        {activeTab === 'ai_studio' && (
          <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-cyan-900/30">
              <div>
                <h2 className="text-base font-bold text-cyan-300 uppercase tracking-wider">
                  AI Production Studio ({AI_ENGINES_V7.length} Engines)
                </h2>
                <p className="text-xs text-slate-400">Chat, Prompts, Code, Web, SEO, OCR, Vision, Reasoning & Formatters</p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {['All', 'Core', 'Media', 'Code & Web', 'Writing', 'Utilities'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAiCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      aiCategoryFilter === cat
                        ? 'bg-cyan-500 text-black'
                        : 'bg-[#030712] border border-cyan-900/40 text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {AI_ENGINES_V7.filter((e) => aiCategoryFilter === 'All' || e.category === aiCategoryFilter).map((eng) => (
                <button
                  type="button"
                  key={eng.id}
                  onClick={() => setAiEngine(eng.id)}
                  className={`p-2.5 rounded-xl border text-left font-semibold transition ${
                    aiEngine === eng.id
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-400'
                      : 'bg-[#030712] border-cyan-900/40 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div>{eng.label}</div>
                  <div className="text-[10px] text-slate-500">{eng.category}</div>
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              placeholder={AI_ENGINES_V7.find((e) => e.id === aiEngine)?.placeholder || 'Enter prompt for selected AI engine...'}
              value={aiInputPrompt}
              onChange={(e) => setAiInputPrompt(e.target.value)}
              className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl p-3 text-xs text-slate-100"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={runAiEngineV7}
                disabled={isAiLoading}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs"
              >
                {isAiLoading ? 'Running...' : 'Run Engine ⚡'}
              </button>
              {aiOutputResult && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(aiOutputResult);
                    showToast('AI output copied!');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#030712] border border-cyan-900/40 text-xs text-cyan-300"
                >
                  Copy Result
                </button>
              )}
            </div>

            {aiOutputResult && (
              <div className="p-4 rounded-xl bg-[#030712] border border-cyan-800/40 text-xs text-slate-200 whitespace-pre-line">
                {aiOutputResult}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: DOWNLOAD CENTER (LINK, COUNTER, HISTORY, SHARE, COPY, QR) */}
        {activeTab === 'downloads' && (
          <div className="space-y-6">
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 md:p-6 shadow-xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-cyan-900/30">
                <div>
                  <h2 className="text-base font-bold text-cyan-300 uppercase tracking-wider">
                    Download & Share Center
                  </h2>
                  <p className="text-xs text-slate-400">
                    Total Downloads: {totalDownloadsCount} • Shareable Links & QR Codes
                  </p>
                </div>
              </div>

              {activeVaultFiles.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  No active files in Vault. Upload files to generate download links and QR codes.
                </p>
              ) : (
                <div className="space-y-3">
                  {activeVaultFiles.map((f) => (
                    <div
                      key={f.id}
                      className="p-3.5 rounded-xl bg-[#030712]/90 border border-cyan-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-200 truncate">{f.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {f.sizeFormatted} • {f.downloadCount} downloads
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => copyFileLink(f)}
                          className="px-2.5 py-1 rounded-lg bg-[#0a1122] border border-cyan-900/40 text-slate-300 hover:text-cyan-300"
                        >
                          Copy Link
                        </button>
                        <button
                          type="button"
                          onClick={() => shareVaultFile(f)}
                          className="px-2.5 py-1 rounded-lg bg-[#0a1122] border border-cyan-900/40 text-slate-300 hover:text-cyan-300"
                        >
                          Share
                        </button>
                        <button
                          type="button"
                          onClick={() => openQrModal(f)}
                          className="px-2.5 py-1 rounded-lg bg-[#0a1122] border border-cyan-900/40 text-cyan-300 hover:border-cyan-400"
                        >
                          QR Code
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const pw = prompt('Optional link password (leave blank to remove):', shareSecurityMap[f.id]?.password || '');
                            const exp = prompt('Optional expiration date (YYYY-MM-DD, blank for none):', shareSecurityMap[f.id]?.expiresAt || '');
                            setShareSecurityMap({
                              ...shareSecurityMap,
                              [f.id]: { password: pw || undefined, expiresAt: exp || undefined },
                            });
                            showToast('Secure link policy updated!');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#0a1122] border border-amber-500/40 text-amber-300"
                        >
                          {shareSecurityMap[f.id]?.password || shareSecurityMap[f.id]?.expiresAt ? '🔒 Protected' : 'Set Expiry/PW'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const sec = shareSecurityMap[f.id];
                            if (sec?.expiresAt && new Date(sec.expiresAt).getTime() < Date.now()) {
                              showToast('This protected link has expired.');
                              return;
                            }
                            if (sec?.password) {
                              const entered = prompt('Enter password to unlock download:');
                              if (entered !== sec.password) {
                                showToast('Incorrect link password.');
                                return;
                              }
                            }
                            handleDirectDownload(f);
                          }}
                          className="px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold"
                        >
                          Download
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Download Telemetry: Bandwidth, Countries, Cities, Devices, OS, Browsers */}
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                Download Telemetry (Bandwidth, Geo, Device, OS & Browser)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <div className="text-[10px] text-slate-400">BANDWIDTH SERVED</div>
                  <div className="font-bold text-cyan-300 mt-1">
                    {formatBytes(downloadHistory.reduce((s, d) => s + (d.bytesTransferred || 0), 0))}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <div className="text-[10px] text-slate-400">TOP REGION / CITY</div>
                  <div className="font-bold text-slate-100 mt-1">
                    {downloadHistory[0]?.city ? `${downloadHistory[0].city}, ${downloadHistory[0].country}` : detectClientEnv().city}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <div className="text-[10px] text-slate-400">DEVICE & OS</div>
                  <div className="font-bold text-emerald-400 mt-1">
                    {downloadHistory[0]?.os || detectClientEnv().os} • {downloadHistory[0]?.device || detectClientEnv().deviceName}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <div className="text-[10px] text-slate-400">ACTIVE BROWSER</div>
                  <div className="font-bold text-blue-300 mt-1">
                    {downloadHistory[0]?.browser || detectClientEnv().browser}
                  </div>
                </div>
              </div>
            </div>

            {/* Download History */}
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 md:p-6 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                Download & Share History
              </h3>
              {downloadHistory.length === 0 ? (
                <p className="text-xs text-slate-400">No download activity recorded yet.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {downloadHistory.map((h) => (
                    <div
                      key={h.id}
                      className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30 flex items-center justify-between text-xs gap-2"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-200 truncate block">{h.fileName}</span>
                        <span className="text-[10px] text-cyan-400 uppercase font-mono">
                          {h.action} • {h.sizeFormatted}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono flex-shrink-0">
                        {h.timeLabel}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: REAL ANALYTICS (ZERO FAKE NUMBERS) */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Active Files
                </p>
                <p className="text-xl font-black text-cyan-300 mt-1">{activeVaultFiles.length}</p>
              </div>
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Total Downloads
                </p>
                <p className="text-xl font-black text-emerald-400 mt-1">{totalDownloadsCount}</p>
              </div>
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Broadcasts
                </p>
                <p className="text-xl font-black text-blue-400 mt-1">
                  {posts.length} ({totalPostViews} views)
                </p>
              </div>
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Vault Storage
                </p>
                <p className="text-xl font-black text-purple-400 mt-1">
                  {formatBytes(totalVaultBytes)}
                </p>
              </div>
            </div>

            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                  Real Activity ({analyticsTimeframe.toUpperCase()}) — Uploads, Posts & Downloads
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setAnalyticsTimeframe(tf)}
                      className={`px-2.5 py-1 rounded-lg capitalize font-bold ${
                        analyticsTimeframe === tf ? 'bg-cyan-500 text-black' : 'bg-[#030712] border border-cyan-900/40 text-slate-300'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const rows = [
                        ['Metric', 'Value'],
                        ['ActiveFiles', String(activeVaultFiles.length)],
                        ['TotalDownloads', String(totalDownloadsCount)],
                        ['Broadcasts', String(posts.length)],
                        ['BroadcastViews', String(totalPostViews)],
                        ['StorageBytes', String(totalVaultBytes)],
                        ['BandwidthBytes', String(downloadHistory.reduce((s, d) => s + (d.bytesTransferred || 0), 0))],
                      ];
                      const csv = rows.map((r) => r.join(',')).join('\n');
                      const blob = new Blob([csv], { type: 'text/csv' });
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(blob);
                      a.download = `aura-analytics-${Date.now()}.csv`;
                      a.click();
                      showToast('Analytics CSV exported!');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold"
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const payload = {
                        timeframe: analyticsTimeframe,
                        activeFiles: activeVaultFiles.length,
                        totalDownloads: totalDownloadsCount,
                        broadcasts: posts.length,
                        views: totalPostViews,
                        storageBytes: totalVaultBytes,
                        recentDownloads: downloadHistory.slice(0, 50),
                      };
                      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(blob);
                      a.download = `aura-analytics-${Date.now()}.json`;
                      a.click();
                      showToast('Analytics JSON exported!');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold"
                  >
                    Export JSON
                  </button>
                </div>
              </div>
              <div className="h-44 w-full flex items-end justify-between gap-2 pt-6 px-2">
                {weeklyActivityBars.map((bar, idx) => (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="text-[10px] font-mono text-cyan-400">{bar.count}</span>
                    <div
                      style={{ height: `${bar.pct}%` }}
                      className="w-full max-w-[42px] bg-gradient-to-t from-cyan-600 to-cyan-300 rounded-t-lg transition-all duration-300"
                    />
                    <span className="text-[10px] text-slate-400 font-mono">{bar.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: SECURITY & BACKUP */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cyan-900/30">
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                    Database Backup & Restore
                  </h3>
                  <p className="text-xs text-slate-400">
                    Export or restore your profile, vault metadata, broadcasts & logs
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => jsonImportInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-[#030712] border border-cyan-900/50 text-cyan-300 font-bold text-xs"
                  >
                    Import JSON Backup
                  </button>
                  <button
                    type="button"
                    onClick={exportDatabaseJSON}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs"
                  >
                    Export JSON Backup 💾
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <p className="text-slate-400 text-[10px] uppercase">Account Role</p>
                  <p className="text-cyan-300 font-bold mt-1">{profile.roleBadge}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <p className="text-slate-400 text-[10px] uppercase">Storage Engine</p>
                  <p className="text-emerald-400 font-bold mt-1">IndexedDB (aura_v5_store)</p>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <p className="text-slate-400 text-[10px] uppercase">Connection</p>
                  <p className="text-blue-400 font-bold mt-1">
                    {isOnline ? 'Online (Active)' : 'Offline Mode'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-6 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                Activity Audit Logs
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30 flex items-center justify-between text-xs gap-2"
                  >
                    <div className="flex items-center space-x-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          log.status === 'SUCCESS'
                            ? 'bg-emerald-400'
                            : log.status === 'WARNING'
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                        }`}
                      />
                      <span className="text-slate-200 truncate">{log.action}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono flex-shrink-0">
                      {log.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <AuthSecurityModals
              authState={authState}
              setAuthState={setAuthState}
              isLoginModalOpen={isAuthModalOpen}
              onCloseLoginModal={() => setIsAuthModalOpen(false)}
              onToast={showToast}
              onAudit={addAuditLog}
              mode="security_panel"
            />
            <AdminSecurityCenter
              authState={authState}
              setAuthState={setAuthState}
              vaultFiles={vaultFiles}
              postsCount={posts.length}
              auditLogsCount={auditLogs.length}
              onCreateSnapshot={createRestoreSnapshot}
              onRestoreSnapshot={restoreFromSnapshot}
              restorePoints={restorePoints}
              onToast={showToast}
              onAudit={addAuditLog}
            />
          </div>
        )}

        {/* TAB 8: CREATOR PROFILE (CIRCULAR AVATAR, REAL UPLOADS, 4 OWNER BADGES, ONLINE STATUS) */}
        {activeTab === 'profile' && (
          <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 md:p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-900/30">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                  Owner Profile
                </h2>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    isOnline
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  ● {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isEditingProfile) {
                    const updated = { ...editProfileForm, isOwner: true };
                    setProfile(updated);
                    saveAllToStorage(updated);
                    addAuditLog('Updated Owner Profile', 'edit', 'SUCCESS');
                    showToast('Profile saved!');
                  }
                  setIsEditingProfile(!isEditingProfile);
                }}
                className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs"
              >
                {isEditingProfile ? 'Save Profile' : 'Edit Profile'}
              </button>
            </div>

            {isEditingProfile ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="p-3 rounded-xl bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold"
                  >
                    📷 Upload Profile Picture
                  </button>
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="p-3 rounded-xl bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold"
                  >
                    🖼️ Upload Cover Photo
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400">Display Name</label>
                    <input
                      type="text"
                      value={editProfileForm.displayName}
                      onChange={(e) =>
                        setEditProfileForm({ ...editProfileForm, displayName: e.target.value })
                      }
                      className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">Username / Handle</label>
                    <input
                      type="text"
                      value={editProfileForm.handle}
                      onChange={(e) =>
                        setEditProfileForm({ ...editProfileForm, handle: e.target.value })
                      }
                      className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-slate-400">Bio</label>
                    <textarea
                      rows={3}
                      value={editProfileForm.bio}
                      onChange={(e) =>
                        setEditProfileForm({ ...editProfileForm, bio: e.target.value })
                      }
                      className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl p-3 text-slate-100"
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-slate-400">Role / Verification Title</label>
                    <input
                      type="text"
                      value={editProfileForm.roleBadge}
                      onChange={(e) =>
                        setEditProfileForm({ ...editProfileForm, roleBadge: e.target.value })
                      }
                      className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                    />
                  </div>
                  <div className="md:col-span-2 pt-2 border-t border-cyan-900/30 space-y-2">
                    <label className="text-cyan-300 font-bold uppercase tracking-wider block">
                      9 Connected Social Links
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.entries(editProfileForm.socials).map(([network, link]) => (
                        <div key={network} className="space-y-1">
                          <label className="text-[11px] text-slate-400">{network}</label>
                          <input
                            type="url"
                            value={link}
                            placeholder={`https://...`}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                socials: {
                                  ...editProfileForm.socials,
                                  [network]: e.target.value,
                                },
                              })
                            }
                            className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-36 md:h-44 rounded-2xl overflow-hidden border border-cyan-900/30 relative">
                  <img
                    src={profile.coverUrl}
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/70 border border-cyan-500/40 text-[11px] text-cyan-300 font-semibold"
                  >
                    📷 Change Cover
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 px-3 relative">
                  <div className="relative w-24 h-24 flex-shrink-0">
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      className="w-24 h-24 rounded-full object-cover aspect-square border-4 border-[#030712] ring-2 ring-cyan-400 shadow-xl bg-[#030712]"
                    />
                    <span className="absolute bottom-1 right-1 flex h-4 w-4">
                      {isOnline && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      )}
                      <span
                        className={`relative inline-flex rounded-full h-4 w-4 border-2 border-[#030712] ${
                          isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                        }`}
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      title="Change Profile Picture"
                      className="absolute -bottom-1 left-0 px-2 py-0.5 rounded-full bg-cyan-500 text-black text-[10px] font-bold"
                    >
                      📷
                    </button>
                  </div>

                  <div className="pt-2 space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-extrabold text-slate-100">
                        {profile.displayName}
                      </h3>
                      {renderOwnerBadges(profile.isOwner !== false, false)}
                    </div>
                    <p className="text-xs font-mono text-cyan-400">
                      {profile.handle} • {profile.roleBadge}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed px-3">{profile.bio}</p>

                {/* V7 Profile Completion, Achievements & Creator Stats */}
                <div className="px-3 space-y-3">
                  {(() => {
                    const checks = [
                      Boolean(profile.displayName.trim()),
                      Boolean(profile.bio.trim()),
                      !profile.avatarUrl.startsWith('data:image/svg+xml'),
                      !profile.coverUrl.startsWith('data:image/svg+xml'),
                      Object.values(profile.socials).some((s) => s.startsWith('http')),
                      authState.currentUser.twoFactorEnabled,
                    ];
                    const completion = Math.round((checks.filter(Boolean).length / checks.length) * 100);
                    return (
                      <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/40 space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <span className="font-bold text-cyan-300">Profile & Security Completion</span>
                          <span className="font-mono text-cyan-400">{completion}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500" style={{ width: `${completion}%` }} />
                        </div>
                      </div>
                    );
                  })()}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30">
                      <div className="text-[10px] text-slate-400">VAULT ASSETS</div>
                      <div className="font-black text-cyan-300">{activeVaultFiles.length}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30">
                      <div className="text-[10px] text-slate-400">BROADCASTS</div>
                      <div className="font-black text-slate-100">{posts.length}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30">
                      <div className="text-[10px] text-slate-400">FOLLOWERS</div>
                      <div className="font-black text-emerald-400">{profile.followersCount ?? 1}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30">
                      <div className="text-[10px] text-slate-400">FOLLOWING</div>
                      <div className="font-black text-blue-300">{profile.followingCount ?? 0}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold">👑 Founder Crown</span>
                    {activeVaultFiles.length > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-bold">☁️ Cloud Pioneer</span>
                    )}
                    {posts.length > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-blue-500/15 border border-blue-400/40 text-blue-300 font-bold">📡 Voice Broadcaster</span>
                    )}
                    {authState.currentUser.twoFactorEnabled && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold">🛡️ 2FA Guardian</span>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-cyan-900/30 px-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Connected Networks
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    {Object.entries(profile.socials).map(([net, url]) => (
                      <a
                        key={net}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-[#030712] border border-cyan-900/30 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 capitalize flex items-center justify-between"
                      >
                        <span>{net}</span>
                        <span className="text-[10px] text-cyan-400">↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* V7 Global Search & Auth Modals */}
      <GlobalSearchModal
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
        files={vaultFiles}
        posts={posts}
        users={authState.usersDirectory}
        downloads={downloadHistory}
        onSelectFile={(fileId) => {
          const found = vaultFiles.find((f) => f.id === fileId);
          setActiveTab('vault');
          if (found) openPreviewModal(found);
        }}
        onSelectPostTab={() => setActiveTab('feed')}
        onSelectDownloadsTab={() => setActiveTab('downloads')}
        onSelectProfileTab={() => setActiveTab('profile')}
      />
      <AuthSecurityModals
        authState={authState}
        setAuthState={setAuthState}
        isLoginModalOpen={isAuthModalOpen}
        onCloseLoginModal={() => setIsAuthModalOpen(false)}
        onToast={showToast}
        onAudit={addAuditLog}
        mode="modal_only"
      />

      {/* FIXED BOTTOM NAVIGATION BAR (SINGLE NAVIGATION, ALWAYS AT BOTTOM) */}
      <nav
        aria-label="Primary Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-50 bg-[#030712]/95 backdrop-blur-2xl border-t border-cyan-900/40 safe-bottom"
      >
        <div className="max-w-4xl mx-auto px-2 py-1.5 flex items-center justify-between overflow-x-auto no-scrollbar gap-1">
          {bottomNavItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[60px] flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition ${
                  isActive
                    ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-base leading-none">{tab.icon}</span>
                <span className="text-[10px] font-bold mt-1 truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* TOAST */}
      {toastMessage && (
        <div className="fixed bottom-20 right-4 z-50 px-4 py-2.5 rounded-xl bg-cyan-950/95 border border-cyan-400/80 text-cyan-200 text-xs font-bold shadow-2xl">
          {toastMessage}
        </div>
      )}

      {/* REAL UPLOAD CENTER MODAL */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a1122] border border-cyan-900/60 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-900/40">
              <h3 className="text-sm font-bold text-cyan-300">Real File Upload Center</h3>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300">
              {isUploading
                ? 'Saving files into Vault storage...'
                : 'Choose a source to upload real files:'}
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-3 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
              >
                📁 Device Gallery / Files
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="p-3 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
              >
                📷 Camera Capture
              </button>
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="p-3 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
              >
                🎬 Video Files
              </button>
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="p-3 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
              >
                🎵 Audio Tracks
              </button>
              <button
                type="button"
                onClick={() => pdfInputRef.current?.click()}
                className="p-3 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
              >
                📕 PDF Documents
              </button>
              <button
                type="button"
                onClick={() => zipInputRef.current?.click()}
                className="p-3 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
              >
                📦 ZIP / Archives
              </button>
              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                className="col-span-2 p-3 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200"
              >
                📄 Office & Text Documents
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REAL MEDIA & PDF PREVIEW MODAL */}
      {previewFile && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a1122] border border-cyan-900/60 rounded-2xl max-w-3xl w-full p-5 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-900/40 gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-cyan-300 truncate">{previewFile.name}</h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  {previewFile.sizeFormatted} • {previewFile.mimeType || previewFile.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="px-2.5 py-1 rounded-lg bg-[#030712] text-slate-300 text-xs"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex-1 overflow-auto rounded-xl bg-[#030712] border border-cyan-900/30 p-2 flex items-center justify-center min-h-[220px]">
              {previewFile.category === 'image' && previewFile.url && (
                <img
                  src={previewFile.url}
                  alt={previewFile.name}
                  className="max-h-[62vh] w-auto object-contain rounded-lg"
                />
              )}
              {previewFile.category === 'video' && previewFile.url && (
                <video
                  src={previewFile.url}
                  controls
                  autoPlay
                  className="max-h-[62vh] w-full rounded-lg"
                />
              )}
              {previewFile.category === 'audio' && previewFile.url && (
                <div className="w-full p-6 space-y-3 text-center">
                  <p className="text-xs font-bold text-cyan-300">🎵 {previewFile.name}</p>
                  <audio src={previewFile.url} controls autoPlay className="w-full" />
                </div>
              )}
              {(previewFile.name.toLowerCase().endsWith('.pdf') ||
                previewFile.mimeType === 'application/pdf') &&
                previewFile.url && (
                  <div className="space-y-3 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0a1122] border border-cyan-900/40 rounded-xl p-2.5">
                    <span className="text-xs text-slate-300">PDF Document Preview</span>
                    <div className="flex items-center gap-2">
                      <a
                        href={previewFile.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black font-bold text-xs"
                      >
                        Open PDF in New Tab
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDirectDownload(previewFile)}
                        className="px-3 py-1.5 rounded-lg bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold text-xs"
                      >
                        Download PDF
                      </button>
                    </div>
                  </div>
                  <iframe
                    src={previewFile.url}
                    title={previewFile.name}
                    className="w-full h-[60vh] rounded-lg bg-white"
                  />
                </div>
                )}
              {previewTextContent && (
                <pre className="w-full max-h-[60vh] overflow-auto text-[11px] text-cyan-100 p-3 font-mono whitespace-pre-wrap">
                  {previewTextContent}
                </pre>
              )}
              {previewFile.category !== 'image' &&
                previewFile.category !== 'video' &&
                previewFile.category !== 'audio' &&
                !previewFile.name.toLowerCase().endsWith('.pdf') &&
                previewFile.mimeType !== 'application/pdf' &&
                !previewTextContent && (
                  <div className="p-8 text-center space-y-3">
                    <p className="text-xs text-slate-300">
                      Ready to download or open ({previewFile.sizeFormatted}).
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDirectDownload(previewFile)}
                      className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-bold text-xs"
                    >
                      ⬇ Download File
                    </button>
                  </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 text-xs">
              {previewFile.url && (
                <a
                  href={previewFile.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#030712] border border-cyan-900/40 text-slate-300"
                >
                  Open in New Tab
                </a>
              )}
              <button
                type="button"
                onClick={() => handleDirectDownload(previewFile)}
                className="px-4 py-1.5 rounded-xl bg-cyan-500 text-black font-bold"
              >
                ⬇ Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR CODE MODAL */}
      {qrModalData && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a1122] border border-cyan-900/60 rounded-2xl max-w-sm w-full p-5 space-y-4 text-center shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-900/40">
              <h3 className="text-sm font-bold text-cyan-300">File QR Code</h3>
              <button
                type="button"
                onClick={() => setQrModalData(null)}
                className="text-slate-400 text-sm"
              >
                ✕
              </button>
            </div>
            <p className="text-xs font-bold text-slate-200 truncate">{qrModalData.file.name}</p>
            <img
              src={qrModalData.dataUrl}
              alt="QR Code"
              className="mx-auto w-56 h-56 rounded-xl border border-cyan-500/40"
            />
            <p className="text-[10px] text-slate-400 font-mono break-all bg-[#030712] p-2 rounded-lg">
              {qrModalData.shareUrl}
            </p>
            <div className="flex gap-2 text-xs">
              <button
                type="button"
                onClick={() => copyFileLink(qrModalData.file)}
                className="flex-1 py-2 rounded-xl bg-[#030712] border border-cyan-900/40 text-cyan-300 font-bold"
              >
                Copy Link
              </button>
              <a
                href={qrModalData.dataUrl}
                download={`QR_${qrModalData.file.name}.png`}
                className="flex-1 py-2 rounded-xl bg-cyan-500 text-black font-bold"
              >
                Save QR
              </a>
            </div>
          </div>
        </div>
      )}

      {/* RENAME / EDIT / MOVE / COPY MODAL */}
      {fileActionModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a1122] border border-cyan-900/60 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-900/40">
              <h3 className="text-sm font-bold text-cyan-300 capitalize">
                {fileActionModal.mode} File
              </h3>
              <button
                type="button"
                onClick={() => setFileActionModal(null)}
                className="text-slate-400 text-sm"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-slate-400 block mb-1">File Name</label>
                <input
                  type="text"
                  value={fileActionModal.name}
                  onChange={(e) =>
                    setFileActionModal({ ...fileActionModal, name: e.target.value })
                  }
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Folder</label>
                <input
                  type="text"
                  value={fileActionModal.folder}
                  onChange={(e) =>
                    setFileActionModal({ ...fileActionModal, folder: e.target.value })
                  }
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={fileActionModal.notes}
                  onChange={(e) =>
                    setFileActionModal({ ...fileActionModal, notes: e.target.value })
                  }
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl p-2.5 text-slate-100"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFileActionModal(null)}
                className="px-4 py-2 rounded-xl bg-[#030712] text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitFileAction}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-bold capitalize"
              >
                Apply {fileActionModal.mode}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
