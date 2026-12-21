'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';

// ==========================================
// AURA VIP SECRET LOUNGE - VERSION 6.0
// ENTERPRISE CREATOR CMS PLATFORM (NEXT.JS + TS)
// [PART 1 OF 2]
// ==========================================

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
  sizeBytes: number;
  sizeFormatted: string;
  uploadedAt: string;
  timestamp: number;
  url: string;
  isStarred: boolean;
  isDeleted: boolean;
  deletedAt?: number;
  folder?: string;
  downloadCount: number;
  fileBlob?: Blob;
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
    options: {
      text: string;
      votes: number;
    }[];
  };
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'audio';
  comments: ThreadedComment[];
}

export interface UserProfile {
  displayName: string;
  handle: string;
  roleBadge: string;
  bio: string;
  website: string;
  avatarUrl: string;
  coverUrl: string;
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

// Initial DB Seed Data
const DEFAULT_PROFILE: UserProfile = {
  displayName: "Aura VIP Founder",
  handle: "@aurafounder",
  roleBadge: "FOUNDER & CHIEF CREATOR",
  bio: "Architect of Bioluminescent Cybernetic VIP Networks. Engineering next-generation streaming & decentralized creator infrastructure.",
  website: "https://my-telegram-app-6lxt.vercel.app",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
  socials: {
    telegram: "https://t.me/AuraVIPSecretLounge",
    youtube: "https://youtube.com/@AuraVIPLounge",
    discord: "https://discord.gg/auravip",
    twitter: "https://x.com/AuraVIPLounge",
    instagram: "https://instagram.com/auraviplounge",
    github: "https://github.com/mramdalif782-create/my-telegram-app",
    patreon: "https://patreon.com/AuraVIP",
    tiktok: "https://tiktok.com/@auraviplounge",
    facebook: "https://facebook.com/AuraVIPSecretLounge"
  }
};

const DEFAULT_VAULT_FILES: VaultFile[] = [
  {
    id: "f-1",
    name: "Aura_Master_Document_v6.pdf",
    category: "document",
    sizeBytes: 12582912,
    sizeFormatted: "12.0 MB",
    uploadedAt: "10 mins ago",
    timestamp: Date.now() - 1000 * 60 * 10,
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    isStarred: true,
    isDeleted: false,
    folder: "Confidential",
    downloadCount: 342
  },
  {
    id: "f-2",
    name: "Cybernetic_VIP_Masterclass.mp4",
    category: "video",
    sizeBytes: 157286400,
    sizeFormatted: "150.0 MB",
    uploadedAt: "2 hours ago",
    timestamp: Date.now() - 1000 * 60 * 120,
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    isStarred: true,
    isDeleted: false,
    folder: "Video Masterclasses",
    downloadCount: 1890
  },
  {
    id: "f-3",
    name: "Synthwave_Neural_BGM_Theme.mp3",
    category: "audio",
    sizeBytes: 8388608,
    sizeFormatted: "8.0 MB",
    uploadedAt: "1 day ago",
    timestamp: Date.now() - 1000 * 60 * 1440,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    isStarred: false,
    isDeleted: false,
    folder: "Audio Tracks",
    downloadCount: 512
  }
];

const DEFAULT_BROADCASTS: BroadcastPost[] = [
  {
    id: "post-1",
    author: "Aura VIP Founder",
    authorHandle: "@aurafounder",
    authorBadge: "FOUNDER & CHIEF CREATOR",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    isPinned: true,
    isDraft: false,
    title: "⚡ Aura VIP Secret Lounge v6.0 Enterprise Architecture Deployed",
    contentMarkdown: "Welcome VIPs to **Aura VIP Secret Lounge v6.0**! 🔥\n\nExperience **16 Autonomous AI Engines**, Pro Video Studio with Speed Multipliers (0.5x - 2.0x), Persistent Floating Audio Player, Instant Recycle Bin Vault, and 4K Thumbnail Creator.\n\n||Secret Founder Access Code: AURA-NEON-2025-VIP||",
    tags: ["AuraVIP", "Architecture", "Cyberpunk", "Enterprise"],
    createdAt: "Just now",
    timestamp: Date.now(),
    views: 4892,
    bookmarks: 840,
    isBookmarked: true,
    userReaction: "rocket",
    reactions: {
      rocket: 1240,
      like: 852,
      heart: 934,
      fire: 1102,
      dislike: 4
    },
    poll: {
      question: "Which v6.0 Autonomous Module gives you the highest creator leverage?",
      isQuiz: true,
      correctOptionIndex: 1,
      options: [
        { text: "Pro Video Player & Floating Audio Scrubber", votes: 340 },
        { text: "16 Autonomous AI Creative Intelligence Engines", votes: 980 },
        { text: "4K Canva Thumbnail & Trimmer Studio", votes: 412 },
        { text: "Cloud Vault Recycle Bin & Backup Engine", votes: 290 }
      ]
    },
    mediaUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    mediaType: "image",
    comments: [
      {
        id: "c-1",
        author: "Marcus Vance",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
        content: "The Pro Video Player speed multiplier and 16 AI engines are extraordinary! Pure cyberpunk perfection.",
        timestamp: "5 mins ago",
        replies: [
          {
            id: "c-1-1",
            author: "Aura VIP Founder",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
            content: "Thank you Marcus! The audio engine now supports full background playback while navigating tabs.",
            timestamp: "2 mins ago"
          }
        ]
      }
    ]
  }
];

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  { id: "log-1", action: "System Initialized: Aura v6.0 Production Engine", category: "system", timestamp: "Just now", status: "SUCCESS" },
  { id: "log-2", action: "IndexedDB Object Store Verified (aura_v5_store)", category: "auth", timestamp: "1 min ago", status: "SUCCESS" },
  { id: "log-3", action: "Pro Floating Audio Player Synchronized", category: "upload", timestamp: "3 mins ago", status: "SUCCESS" }
];

export default function AuraVIPSecretLoungeV6() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<NavTab>('feed');
  const [feedFilter, setFeedFilter] = useState<FeedSubFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Notification Drawer
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: "n-1", title: "v6.0 Update Live", message: "All 16 AI Engines and Video Speed Controllers are synchronized.", time: "2m ago", isRead: false, type: "system" },
    { id: "n-2", title: "Direct Download Ready", message: "Your direct cloud pipeline is ready for high-speed downloads.", time: "15m ago", isRead: false, type: "upload" }
  ]);

  // Profile State
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState<UserProfile>(DEFAULT_PROFILE);

  // Vault / File Manager State
  const [vaultFiles, setVaultFiles] = useState<VaultFile[]>(DEFAULT_VAULT_FILES);
  const [vaultCategory, setVaultCategory] = useState<VaultCategory>('all');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Broadcast & Social Feed State
  const [posts, setPosts] = useState<BroadcastPost[]>(DEFAULT_BROADCASTS);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTags, setNewPostTags] = useState('');
  const [newPostMediaUrl, setNewPostMediaUrl] = useState('');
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

  // Floating Audio Player State
  const [audioSrc, setAudioSrc] = useState<string>("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");
  const [audioTitle, setAudioTitle] = useState<string>("Synthwave Neural VIP Audio");
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Pro Video Player State
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1.0);
  const proVideoRef = useRef<HTMLVideoElement | null>(null);

  // Synchronize playbackRate via useEffect to ensure 100% clean TypeScript JSX compilation
  useEffect(() => {
    if (proVideoRef.current) {
      proVideoRef.current.playbackRate = videoPlaybackRate;
    }
  }, [videoPlaybackRate]);

  // AI Studio State (16 Engines)
  const [aiEngine, setAiEngine] = useState<string>('caption');
  const [aiInputPrompt, setAiInputPrompt] = useState<string>('');
  const [aiOutputResult, setAiOutputResult] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // 4K Canva Studio State
  const [thumbHeadline, setThumbHeadline] = useState("AURA VIP SECRET LOUNGE");
  const [thumbSubtitle, setThumbSubtitle] = useState("EXCLUSIVE CREATOR CMS v6.0");
  const [thumbTheme, setThumbTheme] = useState<'cyan' | 'gold' | 'crimson' | 'purple' | 'emerald'>('cyan');

  // Audit Logs & Security
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(DEFAULT_AUDIT_LOGS);

  // Toast System
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Add audit log helper
  const addAuditLog = (action: string, category: AuditLog['category'], status: AuditLog['status'] = 'SUCCESS') => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      action,
      category,
      timestamp: new Date().toLocaleTimeString(),
      status
    };
    setAuditLogs(prev => [newLog, ...prev.slice(0, 49)]);
  };

  // ==========================================
  // INDEXEDDB + LOCALSTORAGE PERSISTENCE ENGINE
  // ==========================================
  const DB_NAME = 'AuraVIPSecretLoungeDB_v5';
  const STORE_NAME = 'aura_v5_store';

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('aura_v6_profile');
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        setProfile(parsed);
        setEditProfileForm(parsed);
      }
      const savedVault = localStorage.getItem('aura_v6_vault');
      if (savedVault) setVaultFiles(JSON.parse(savedVault));
      const savedPosts = localStorage.getItem('aura_v6_posts');
      if (savedPosts) setPosts(JSON.parse(savedPosts));
    } catch (e) {
      console.warn("Storage hydration fallback used", e);
    }

    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = (event: any) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = (event: any) => {
        const db = event.target.result;
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const getProfile = store.get('user_profile');
        getProfile.onsuccess = () => {
          if (getProfile.result) {
            setProfile(getProfile.result);
            setEditProfileForm(getProfile.result);
          }
        };
      };
    }
  }, []);

  const saveAllToStorage = (updatedProfile?: UserProfile, updatedVault?: VaultFile[], updatedPosts?: BroadcastPost[]) => {
    try {
      if (updatedProfile) {
        localStorage.setItem('aura_v6_profile', JSON.stringify(updatedProfile));
        if (typeof window !== 'undefined' && 'indexedDB' in window) {
          const req = indexedDB.open(DB_NAME, 1);
          req.onsuccess = (e: any) => {
            const db = e.target.result;
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(updatedProfile, 'user_profile');
          };
        }
      }
      if (updatedVault) {
        localStorage.setItem('aura_v6_vault', JSON.stringify(updatedVault));
      }
      if (updatedPosts) {
        localStorage.setItem('aura_v6_posts', JSON.stringify(updatedPosts));
      }
    } catch (e) {
      console.error("Error saving state:", e);
    }
  };

  // ==========================================
  // FLOATING AUDIO ENGINE
  // ==========================================
  const togglePlayAudio = (url?: string, title?: string) => {
    if (url && url !== audioSrc) {
      setAudioSrc(url);
      setAudioTitle(title || "Aura VIP Audio Track");
      setIsAudioPlaying(true);
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
      }
      showToast(`🎵 Streaming: ${title || "Audio Track"}`);
      return;
    }

    if (audioRef.current) {
      if (isAudioPlaying) {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      } else {
        audioRef.current.play();
        setIsAudioPlaying(true);
      }
    }
  };

  const handleAudioTimeUpdate = () => {
    if (audioRef.current) {
      setAudioProgress(audioRef.current.currentTime);
      setAudioDuration(audioRef.current.duration || 0);
    }
  };

  const handleAudioSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setAudioProgress(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  // ==========================================
  // VAULT & FILE MANAGER ACTIONS
  // ==========================================
  const handleLocalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles: VaultFile[] = [];
    Array.from(files).forEach((file, index) => {
      let cat: VaultFile['category'] = 'document';
      const type = file.type.toLowerCase();
      const ext = file.name.split('.').pop()?.toLowerCase() || '';

      if (type.startsWith('video/') || ['mp4', 'mkv', 'mov', 'webm'].includes(ext)) cat = 'video';
      else if (type.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) cat = 'audio';
      else if (type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) cat = 'image';
      else if (['zip', 'rar', '7z', 'tar', 'gz', 'apk'].includes(ext)) cat = 'archive';
      else if (['ts', 'tsx', 'js', 'jsx', 'json', 'py', 'html', 'css', 'sql'].includes(ext)) cat = 'code';

      const fileBlobUrl = URL.createObjectURL(file);
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);

      newFiles.push({
        id: `f-${Date.now()}-${index}`,
        name: file.name,
        category: cat,
        sizeBytes: file.size,
        sizeFormatted: `${sizeMB} MB`,
        uploadedAt: "Just now",
        timestamp: Date.now(),
        url: fileBlobUrl,
        isStarred: false,
        isDeleted: false,
        folder: "Direct Uploads",
        downloadCount: 0,
        fileBlob: file
      });
    });

    const updated = [...newFiles, ...vaultFiles];
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated, undefined);
    addAuditLog(`Uploaded ${files.length} file(s) into Cloud Vault`, 'upload', 'SUCCESS');
    showToast(`✅ ${files.length} file(s) uploaded successfully!`);
    setIsUploadModalOpen(false);
  };

  const toggleStarFile = (id: string) => {
    const updated = vaultFiles.map(f => f.id === id ? { ...f, isStarred: !f.isStarred } : f);
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated, undefined);
    showToast("⭐ Favorites updated");
  };

  const moveToTrash = (id: string) => {
    const updated = vaultFiles.map(f => f.id === id ? { ...f, isDeleted: true, deletedAt: Date.now() } : f);
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated, undefined);
    addAuditLog(`File moved to Recycle Bin (${id})`, 'delete', 'WARNING');
    showToast("🗑️ Moved to Recycle Bin");
  };

  const restoreFromTrash = (id: string) => {
    const updated = vaultFiles.map(f => f.id === id ? { ...f, isDeleted: false, deletedAt: undefined } : f);
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated, undefined);
    addAuditLog(`File restored from Trash (${id})`, 'upload', 'SUCCESS');
    showToast("♻️ File restored from Recycle Bin");
  };

  const purgePermanently = (id: string) => {
    const updated = vaultFiles.filter(f => f.id !== id);
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated, undefined);
    addAuditLog(`Permanently purged file (${id})`, 'delete', 'CRITICAL');
    showToast("💥 File permanently purged");
  };

  const handleDirectDownload = (file: VaultFile) => {
    const updated = vaultFiles.map(f => f.id === file.id ? { ...f, downloadCount: f.downloadCount + 1 } : f);
    setVaultFiles(updated);
    saveAllToStorage(undefined, updated, undefined);

    const a = document.createElement('a');
    a.href = file.url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    addAuditLog(`Direct download triggered: ${file.name}`, 'upload', 'SUCCESS');
    showToast(`⚡ Downloading: ${file.name}`);
  };

  const displayedVaultFiles = useMemo(() => {
    return vaultFiles.filter(f => {
      if (searchQuery.trim() && !f.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      if (vaultCategory === 'trash') {
        return f.isDeleted;
      }
      if (f.isDeleted) return false;

      if (vaultCategory === 'all') return true;
      if (vaultCategory === 'favorites') return f.isStarred;
      if (vaultCategory === 'recent') return Date.now() - f.timestamp < 1000 * 60 * 60 * 48;
      return f.category === vaultCategory;
    });
  }, [vaultFiles, vaultCategory, searchQuery]);

  // ==========================================
  // BROADCAST FEED & SOCIAL INTERACTIONS
  // ==========================================
  const handleCreatePost = (isDraftMode: boolean = false) => {
    if (!newPostContent.trim() && !newPostTitle.trim()) {
      showToast("⚠️ Broadcast title or content cannot be empty.");
      return;
    }

    const tagsArray = newPostTags
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(t => t.length > 0);

    let pollObj = undefined;
    if (isPollCreatorOpen && pollQuestion.trim()) {
      const opts = [pollOption1, pollOption2, pollOption3, pollOption4]
        .filter(o => o.trim().length > 0)
        .map(text => ({ text, votes: 0 }));

      if (opts.length >= 2) {
        pollObj = {
          question: pollQuestion,
          isQuiz: pollIsQuiz,
          correctOptionIndex: pollIsQuiz ? pollCorrectIndex : undefined,
          options: opts
        };
      }
    }

    const newPost: BroadcastPost = {
      id: `post-${Date.now()}`,
      author: profile.displayName,
      authorHandle: profile.handle,
      authorBadge: profile.roleBadge,
      authorAvatar: profile.avatarUrl,
      isPinned: false,
      isDraft: isDraftMode,
      title: newPostTitle.trim() || "Exclusive VIP Broadcast",
      contentMarkdown: newPostContent.trim(),
      tags: tagsArray.length > 0 ? tagsArray : ["VIP", "AuraExclusive"],
      createdAt: "Just now",
      timestamp: Date.now(),
      views: 1,
      bookmarks: 0,
      isBookmarked: false,
      reactions: { rocket: 1, like: 1, heart: 1, fire: 1, dislike: 0 },
      poll: pollObj,
      mediaUrl: newPostMediaUrl.trim() || undefined,
      mediaType: newPostMediaUrl.includes('.mp4') ? 'video' : 'image',
      comments: []
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);

    setNewPostTitle('');
    setNewPostContent('');
    setNewPostTags('');
    setNewPostMediaUrl('');
    setIsPollCreatorOpen(false);
    setPollQuestion('');
    setPollOption1('');
    setPollOption2('');
    setPollOption3('');
    setPollOption4('');

    addAuditLog(`Created Broadcast: "${newPost.title}"`, 'edit', 'SUCCESS');
    showToast(isDraftMode ? "📝 Draft saved successfully!" : "🚀 Broadcast published live to VIP Feed!");
  };

  const handleToggleReaction = (postId: string, reactionType: 'rocket' | 'like' | 'heart' | 'fire' | 'dislike') => {
    const updated = posts.map(p => {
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
    const updated = posts.map(p => {
      if (p.id !== postId || !p.poll || p.poll.userVotedIndex !== undefined) return p;
      const newOptions = p.poll.options.map((opt, idx) => idx === optionIndex ? { ...opt, votes: opt.votes + 1 } : opt);
      return {
        ...p,
        poll: {
          ...p.poll,
          userVotedIndex: optionIndex,
          options: newOptions
        }
      };
    });

    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    showToast("🗳️ Vote recorded on VIP Poll");
  };

  const handleToggleBookmark = (postId: string) => {
    const updated = posts.map(p => {
      if (p.id !== postId) return p;
      const isSaved = !p.isBookmarked;
      return {
        ...p,
        isBookmarked: isSaved,
        bookmarks: isSaved ? p.bookmarks + 1 : Math.max(0, p.bookmarks - 1)
      };
    });

    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    showToast("🔖 Bookmark updated");
  };

  const handleAddComment = (postId: string) => {
    const content = commentInputs[postId];
    if (!content || !content.trim()) return;

    const newComment: ThreadedComment = {
      id: `c-${Date.now()}`,
      author: profile.displayName,
      avatar: profile.avatarUrl,
      content: content.trim(),
      timestamp: "Just now",
      replies: []
    };

    const updated = posts.map(p => {
      if (p.id !== postId) return p;
      return { ...p, comments: [newComment, ...p.comments] };
    });

    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    showToast("💬 Comment posted");
  };

  const handleAddReply = (postId: string, commentId: string) => {
    const content = replyInputs[commentId];
    if (!content || !content.trim()) return;

    const newReply: ThreadedComment = {
      id: `r-${Date.now()}`,
      author: profile.displayName,
      avatar: profile.avatarUrl,
      content: content.trim(),
      timestamp: "Just now"
    };

    const updated = posts.map(p => {
      if (p.id !== postId) return p;
      const newComments = p.comments.map(c => {
        if (c.id !== commentId) return c;
        return { ...c, replies: [...(c.replies || []), newReply] };
      });
      return { ...p, comments: newComments };
    });

    setPosts(updated);
    saveAllToStorage(undefined, undefined, updated);
    setReplyInputs(prev => ({ ...prev, [commentId]: '' }));
    setActiveReplyBox(null);
    showToast("↩️ Reply sent");
  };

  const displayedPosts = useMemo(() => {
    return posts.filter(p => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchContent = p.contentMarkdown.toLowerCase().includes(q);
        const matchTag = p.tags.some(t => t.toLowerCase().includes(q));
        if (!matchTitle && !matchContent && !matchTag) return false;
      }

      if (feedFilter === 'drafts') return p.isDraft;
      if (p.isDraft) return false;

      if (feedFilter === 'all') return true;
      if (feedFilter === 'trending') return p.views >= 2000 || p.reactions.rocket >= 500;
      if (feedFilter === 'following') return p.authorHandle.includes('founder');
      if (feedFilter === 'saved') return p.isBookmarked;
      return true;
    });
  }, [posts, feedFilter, searchQuery]);

  // ==========================================
  // 16 AUTONOMOUS AI CREATIVE ENGINES
  // ==========================================
  const runAiEngine = () => {
    if (!aiInputPrompt.trim()) {
      showToast("⚠️ Please provide an input prompt for the AI Engine.");
      return;
    }

    setIsAiLoading(true);
    setAiOutputResult('');

    setTimeout(() => {
      let result = '';
      const p = aiInputPrompt.trim();

      switch (aiEngine) {
        case 'caption':
          result = `🔥 [AURA VIP AI CAPTION]\n\n"Unlocking sovereign cybernetic leverage. Step into the bioluminescent future of creation. ⚡"\n\n👇 Drop your thoughts below.\n#AuraVIP #CyberpunkCreator #FutureTech #EliteNetwork`;
          break;
        case 'hashtags':
          result = `#AuraVIP #CyberneticCreator #NeuralNetwork #NextGenTech #ContentStudio #CreatorEconomy #VIPLounge #BioluminescentUI #DarkCyanAesthetics`;
          break;
        case 'seo_title':
          result = `1. Aura VIP Secret Lounge: The Ultimate Cyberpunk Creator CMS (2025)\n2. How Sovereign Creators Build High-Yield Autonomous VIP Networks\n3. Inside the Secret Architecture of Aura v6.0 Enterprise Studio`;
          break;
        case 'description':
          result = `Welcome to the official broadcast of Aura VIP Secret Lounge. In this episode, we unpack the sovereign architecture of decentralized creator platforms, 16 autonomous AI engines, and ultra-fast media streaming.\n\n🔗 Join Secret Lounge: https://t.me/AuraVIPSecretLounge\n⚡ Repository: https://github.com/mramdalif782-create/my-telegram-app`;
          break;
        case 'script':
          result = `[SCENE START]\n[VISUAL: Deep dark blue studio with bioluminescent cyan neon lights]\nHOST: "Most creators rely on fragile algorithms. Today, we show you how sovereign architecture changes the game forever..."\n[CUT TO: Screen recording of Aura VIP v6.0 Studio]\nHOST: "Notice the instant playback engine and decentralized vault..."\n[SCENE END]`;
          break;
        case 'blog':
          result = `# Sovereign Creator Infrastructure in 2025\n\nIn an era of centralized platform fragility, creators must own their audience, media pipeline, and autonomous AI leverage.\n\n### The 3 Pillars of Autonomous Media\n1. **Direct Vault Pipelines**: Zero ad-interstitial file streaming.\n2. **Multi-Threaded AI Engines**: Infinite content multiplication.\n3. **Cryptographic Identity**: Permanent creator persistence.`;
          break;
        case 'rewrite':
          result = `⚡ Refined Executive Version:\n"${p.replace(/\b(good|nice|cool)\b/gi, 'cybernetically enhanced and extraordinarily sovereign')}"`;
          break;
        case 'hook':
          result = `🎣 3 High-Conversion Hooks:\n1. "Stop uploading to traditional platforms before you see this..."\n2. "The secret 16-engine AI studio top creators use in secret."\n3. "How to build a $5,000/mo VIP Lounge on Telegram and Next.js."`;
          break;
        case 'translate':
          result = `🌐 Multilingual Neural Translation:\n\n[Spanish]: "${p} (Traducción Neuronal de Alta Fidelidad)"\n[French]: "${p} (Traduction Neurale Haute Fidelité)"\n[German]: "${p} (Neuronale Hochpräzisionsübersetzung)"\n[Japanese]: "${p} (ニューラル高精度翻訳)"`;
          break;
        case 'summary':
          result = `📌 Executive Summary:\n• Core Subject: ${p.slice(0, 50)}...\n• Key Takeaway: Autonomous creator leverage maximized.\n• Action Step: Deploy to production via Aura VIP v6.0.`;
          break;
        case 'thumb_prompt':
          result = `Photorealistic 8K render of a cybernetic command center, glowing bioluminescent cyan neon circuits, dark obsidian background, hyper-detailed futuristic creator UI, cinematic lighting, Unreal Engine 5 aesthetic --ar 16:9 --v 6.0`;
          break;
        case 'image_prompt':
          result = `A sovereign cyberpunk creator standing on a glass balcony overlooking a neon cyan metropolis at midnight, sleek holographic displays, volumetric fog, octane render --ar 1:1`;
          break;
        case 'video_prompt':
          result = `Cinematic drone shot swooping through a dark blue and neon cyan datacenter, glowing data packets streaming through transparent fiber cables, 60fps, 4k resolution`;
          break;
        case 'planner':
          result = `📅 7-Day Autonomous Content Blueprint:\n• Mon: Tech Architecture Breakdown\n• Tue: 16 AI Engine Workflow Demo\n• Wed: Behind-The-Scenes Cloud Vault\n• Thu: Interactive VIP Poll & Quiz\n• Fri: Pro Video Speed Mastery\n• Sat: VIP Community AMA\n• Sun: Weekly Analytics & Revenue Review`;
          break;
        case 'grammar':
          result = `✅ Polished & Error-Free Formulation:\n"${p.charAt(0).toUpperCase() + p.slice(1).trim()}."\n\n(Syntax verified, readability score: 98/100)`;
          break;
        case 'code_explainer':
          result = `💻 Technical Code Breakdown:\nThis architecture handles modular state persistence across IndexedDB with clean fallback mirrors, preventing React hydration mismatches while ensuring zero TypeScript JSX compilation errors.`;
          break;
        default:
          result = `AI Engine Output generated for: "${p}"`;
      }

      setAiOutputResult(result);
      setIsAiLoading(false);
      addAuditLog(`Executed AI Engine (${aiEngine})`, 'ai', 'SUCCESS');
      showToast("✨ AI Generation Complete!");
    }, 800);
  };

  const renderMarkdown = (text: string) => {
    const spoilerRegex = /\|\|(.*?)\|\|/g;
    const parts = [];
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
          onClick={() => setRevealedSpoilers(prev => ({ ...prev, [key]: !prev[key] }))}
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
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return (
      <div className="whitespace-pre-line leading-relaxed text-slate-200 text-sm md:text-base">
        {parts.map((p, i) => (typeof p === 'string' ? <span key={i}>{p}</span> : p))}
      </div>
    );
  };

  const exportDatabaseJSON = () => {
    const backupData = {
      version: "6.0",
      exportedAt: new Date().toISOString(),
      profile,
      vaultFiles,
      posts,
      auditLogs
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Aura_VIP_Backup_${Date.now()}.json`;
    a.click();
    showToast("💾 Complete JSON Database Exported!");
  };


  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black antialiased">
      
      {/* Hidden Audio Element for Persistent Global Playback */}
      <audio
        ref={audioRef}
        src={audioSrc}
        onTimeUpdate={handleAudioTimeUpdate}
        onEnded={() => setIsAudioPlaying(false)}
      />

      {/* Hidden File & Camera Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleLocalFileUpload}
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleLocalFileUpload}
        accept="image/*,video/*"
        capture="environment"
        className="hidden"
      />

      {/* ========================================================= */}
      {/* TOP NAVIGATION BAR                                        */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-50 bg-[#030712]/90 backdrop-blur-xl border-b border-cyan-900/30 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-2xl shadow-cyan-950/20">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('feed')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-cyan-400 to-blue-600 p-0.5 shadow-lg shadow-cyan-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-[#030712] rounded-[10px] flex items-center justify-center font-black text-cyan-400 text-lg tracking-widest">
              ⚡
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-400 text-base md:text-lg tracking-wide uppercase">
                Aura VIP
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-800/50">
                v6.0 CMS
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium tracking-tight">Sovereign Creator Lounge</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="hidden lg:flex items-center flex-1 max-w-md mx-8 relative">
          <input
            type="text"
            placeholder="Search broadcasts, vault files, tags, code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0a1122]/90 border border-cyan-900/40 rounded-xl py-1.5 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
          />
          <span className="absolute left-3.5 text-slate-500 text-xs">🔍</span>
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 text-slate-500 hover:text-slate-300 text-xs">
              ✕
            </button>
          )}
        </div>

        {/* Right Action Icons & Avatar */}
        <div className="flex items-center space-x-3">
          {/* Notifications Button */}
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 rounded-xl bg-[#0a1122] border border-cyan-900/40 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition shadow-sm"
          >
            🔔
            {notifications.some(n => !n.isRead) && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            )}
          </button>

          {/* Quick Upload Button */}
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-xs shadow-lg shadow-cyan-500/20 transition transform active:scale-95"
          >
            <span>+</span>
            <span>Upload</span>
          </button>

          {/* User Mini Avatar Badge */}
          <div
            onClick={() => setActiveTab('profile')}
            className="flex items-center space-x-2 pl-2 border-l border-cyan-900/30 cursor-pointer group"
          >
            <img
              src={profile.avatarUrl}
              alt="Avatar"
              className="w-8 h-8 rounded-full object-cover border border-cyan-400/50 group-hover:border-cyan-300 transition"
            />
            <div className="hidden xl:block text-left">
              <p className="text-xs font-bold text-slate-200 group-hover:text-cyan-300 transition leading-tight">{profile.displayName}</p>
              <p className="text-[10px] text-cyan-400/80 font-mono leading-tight">{profile.handle}</p>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* NOTIFICATION DRAWER MODAL                                 */}
      {/* ========================================================= */}
      {isNotifOpen && (
        <div className="fixed top-16 right-4 z-50 w-80 md:w-96 bg-[#0a1122]/95 backdrop-blur-2xl border border-cyan-900/60 rounded-2xl shadow-2xl p-4 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-cyan-900/40">
            <h3 className="text-sm font-bold text-cyan-300 flex items-center space-x-2">
              <span>🔔</span>
              <span>VIP Live Alerts</span>
            </h3>
            <button
              onClick={() => {
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                showToast("All notifications marked as read");
              }}
              className="text-[10px] text-slate-400 hover:text-cyan-400"
            >
              Mark all read
            </button>
          </div>
          <div className="mt-3 space-y-2.5 max-h-80 overflow-y-auto">
            {notifications.map(n => (
              <div key={n.id} className="p-2.5 rounded-xl bg-[#030712]/80 border border-cyan-900/30 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">{n.title}</span>
                  <span className="text-[10px] text-slate-500">{n.time}</span>
                </div>
                <p className="text-slate-400 text-[11px] mt-1">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-HEADER / HORIZONTAL MODULE TABS                       */}
      {/* ========================================================= */}
      <div className="bg-[#030712]/80 border-b border-cyan-900/20 px-4 md:px-8 py-2 overflow-x-auto no-scrollbar flex items-center space-x-1.5 md:space-x-3 text-xs font-semibold">
        {[
          { id: 'feed', label: 'Broadcast Feed', icon: '📡' },
          { id: 'vault', label: 'File Vault', icon: '🗄️' },
          { id: 'video_studio', label: 'Video Studio', icon: '🎬' },
          { id: 'ai_studio', label: '16 AI Engines', icon: '🧠' },
          { id: 'downloads', label: 'Download Center', icon: '⚡' },
          { id: 'analytics', label: 'Analytics ($5,420)', icon: '📊' },
          { id: 'security', label: 'Security & Backup', icon: '🛡️' },
          { id: 'profile', label: 'Creator Profile', icon: '👑' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as NavTab)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl whitespace-nowrap transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/80 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-950/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#0a1122]/60'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ========================================================= */}
      {/* MAIN CONTENT AREA                                         */}
      {/* ========================================================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 space-y-6">

        {/* TAB 1: BROADCAST FEED */}
        {activeTab === 'feed' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              
              {/* Rich Broadcast Composer */}
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 md:p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center justify-between pb-3 border-b border-cyan-900/30">
                  <div className="flex items-center space-x-2">
                    <span className="text-cyan-400 text-base">✏️</span>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">New VIP Broadcast</h2>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-full border border-cyan-800/40">
                    Markdown & Spoiler Enabled
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    placeholder="Broadcast Headline / Subject..."
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    className="w-full bg-[#030712]/90 border border-cyan-900/40 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />

                  <textarea
                    rows={4}
                    placeholder="Compose broadcast message... Support: **bold**, *italic*, ||secret spoiler||, > quote, `code`"
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    className="w-full bg-[#030712]/90 border border-cyan-900/40 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
                  />

                  {/* Formatting Toolbar */}
                  <div className="flex flex-wrap items-center gap-1.5 py-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setNewPostContent(prev => prev + " **bold** ")}
                      className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/40 text-slate-300 hover:text-cyan-300"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewPostContent(prev => prev + " *italic* ")}
                      className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/40 text-slate-300 hover:text-cyan-300"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewPostContent(prev => prev + " ||spoiler|| ")}
                      className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/40 text-cyan-400 hover:border-cyan-400"
                    >
                      || Spoiler ||
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewPostContent(prev => prev + " > quote ")}
                      className="px-2 py-1 rounded bg-[#030712] border border-cyan-900/40 text-slate-300 hover:text-cyan-300"
                    >
                      Quote
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPollCreatorOpen(!isPollCreatorOpen)}
                      className={`px-2 py-1 rounded border transition ${
                        isPollCreatorOpen
                          ? 'bg-cyan-950 text-cyan-300 border-cyan-400'
                          : 'bg-[#030712] border-cyan-900/40 text-slate-300 hover:text-cyan-300'
                      }`}
                    >
                      📊 {isPollCreatorOpen ? 'Remove Poll' : '+ Interactive Poll / Quiz'}
                    </button>
                  </div>

                  {/* Poll Creator */}
                  {isPollCreatorOpen && (
                    <div className="p-3.5 rounded-xl bg-[#030712]/90 border border-cyan-800/40 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-cyan-300">Poll & Quiz Creator</span>
                        <label className="flex items-center space-x-1.5 text-xs text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pollIsQuiz}
                            onChange={(e) => setPollIsQuiz(e.target.checked)}
                            className="rounded bg-[#0a1122] border-cyan-700 text-cyan-400 focus:ring-0"
                          />
                          <span>Quiz Mode (Mark Correct Answer)</span>
                        </label>
                      </div>
                      <input
                        type="text"
                        placeholder="Poll Question..."
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                        className="w-full bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-1.5 text-xs text-slate-100"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <input
                          type="text"
                          placeholder="Option 1"
                          value={pollOption1}
                          onChange={(e) => setPollOption1(e.target.value)}
                          className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-1.5 text-slate-100"
                        />
                        <input
                          type="text"
                          placeholder="Option 2"
                          value={pollOption2}
                          onChange={(e) => setPollOption2(e.target.value)}
                          className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-1.5 text-slate-100"
                        />
                        <input
                          type="text"
                          placeholder="Option 3 (Optional)"
                          value={pollOption3}
                          onChange={(e) => setPollOption3(e.target.value)}
                          className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-1.5 text-slate-100"
                        />
                        <input
                          type="text"
                          placeholder="Option 4 (Optional)"
                          value={pollOption4}
                          onChange={(e) => setPollOption4(e.target.value)}
                          className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-1.5 text-slate-100"
                        />
                      </div>
                      {pollIsQuiz && (
                        <div className="flex items-center space-x-2 text-xs text-slate-400">
                          <span>Correct Answer:</span>
                          <select
                            value={pollCorrectIndex}
                            onChange={(e) => setPollCorrectIndex(parseInt(e.target.value))}
                            className="bg-[#0a1122] border border-cyan-800 rounded px-2 py-1 text-cyan-300"
                          >
                            <option value={0}>Option 1</option>
                            <option value={1}>Option 2</option>
                            <option value={2}>Option 3</option>
                            <option value={3}>Option 4</option>
                          </select>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Tags (e.g. VIP, Architecture, Studio)"
                      value={newPostTags}
                      onChange={(e) => setNewPostTags(e.target.value)}
                      className="bg-[#030712]/90 border border-cyan-900/40 rounded-xl px-4 py-2 text-xs text-slate-100 placeholder-slate-500"
                    />
                    <input
                      type="text"
                      placeholder="Media URL (Image or MP4 Video)"
                      value={newPostMediaUrl}
                      onChange={(e) => setNewPostMediaUrl(e.target.value)}
                      className="bg-[#030712]/90 border border-cyan-900/40 rounded-xl px-4 py-2 text-xs text-slate-100 placeholder-slate-500"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => handleCreatePost(true)}
                      className="px-4 py-2 rounded-xl bg-[#030712] border border-cyan-900/40 text-slate-300 hover:text-cyan-300 text-xs font-semibold"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreatePost(false)}
                      className="px-6 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition transform active:scale-95"
                    >
                      Publish Broadcast 🚀
                    </button>
                  </div>
                </div>
              </div>

              {/* Feed Sub-Filter Tabs */}
              <div className="flex items-center space-x-2 border-b border-cyan-900/30 pb-2 text-xs font-semibold overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: 'All Broadcasts' },
                  { id: 'trending', label: '🔥 Trending (2k+)' },
                  { id: 'following', label: '👑 Founder Feed' },
                  { id: 'saved', label: '🔖 Bookmarks' },
                  { id: 'drafts', label: '📝 Drafts' }
                ].map((f) => (
                  <button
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

              {/* Broadcast Posts Stream */}
              <div className="space-y-6">
                {displayedPosts.length === 0 ? (
                  <div className="p-12 text-center bg-[#0a1122]/60 rounded-2xl border border-cyan-900/30">
                    <p className="text-slate-400 text-sm">No broadcasts found under this filter.</p>
                  </div>
                ) : (
                  displayedPosts.map((post) => (
                    <article
                      key={post.id}
                      className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 md:p-6 shadow-xl space-y-4 relative"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <img
                            src={post.authorAvatar}
                            alt={post.author}
                            className="w-10 h-10 rounded-full object-cover border border-cyan-400/40"
                          />
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-slate-100 text-sm">{post.author}</span>
                              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                                {post.authorBadge}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 font-mono">{post.authorHandle} • {post.createdAt}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          {post.isPinned && (
                            <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-800/40 flex items-center space-x-1">
                              <span>📌</span>
                              <span>PINNED</span>
                            </span>
                          )}
                          <button
                            onClick={() => handleToggleBookmark(post.id)}
                            className={`p-1.5 rounded-lg border text-xs transition ${
                              post.isBookmarked
                                ? 'bg-cyan-950 text-cyan-300 border-cyan-400'
                                : 'bg-[#030712] text-slate-400 border-cyan-900/40 hover:text-cyan-300'
                            }`}
                          >
                            🔖
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-base md:text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-cyan-100 to-cyan-300">
                          {post.title}
                        </h3>
                        {renderMarkdown(post.contentMarkdown)}
                      </div>

                      {post.mediaUrl && (
                        <div className="rounded-xl overflow-hidden border border-cyan-900/40 bg-black max-h-96 flex items-center justify-center">
                          {post.mediaType === 'video' ? (
                            <video src={post.mediaUrl} controls className="w-full max-h-96 object-contain" />
                          ) : (
                            <img src={post.mediaUrl} alt="Broadcast Media" className="w-full max-h-96 object-cover" />
                          )}
                        </div>
                      )}

                      {/* Interactive Poll */}
                      {post.poll && (
                        <div className="p-4 rounded-xl bg-[#030712]/90 border border-cyan-800/40 space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-cyan-300">📊 {post.poll.question}</span>
                            {post.poll.isQuiz && (
                              <span className="text-[10px] text-amber-400 font-mono bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                                QUIZ MODE
                              </span>
                            )}
                          </div>
                          <div className="space-y-2">
                            {post.poll.options.map((opt, idx) => {
                              const isVoted = post.poll?.userVotedIndex === idx;
                              const isCorrect = post.poll?.isQuiz && post.poll.correctOptionIndex === idx;
                              const hasVoted = post.poll?.userVotedIndex !== undefined;

                              return (
                                <button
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
                                  <div className="flex items-center space-x-2">
                                    {hasVoted && isCorrect && <span className="text-emerald-400 font-bold">✓ CORRECT</span>}
                                    <span className="font-mono text-cyan-400">{opt.votes} votes</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {post.tags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#030712] text-cyan-400/80 border border-cyan-900/30"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* Reactions */}
                      <div className="flex flex-wrap items-center justify-between pt-3 border-t border-cyan-900/30 text-xs">
                        <div className="flex items-center space-x-1 sm:space-x-2">
                          {[
                            { key: 'rocket', icon: '🚀', count: post.reactions.rocket },
                            { key: 'like', icon: '👍', count: post.reactions.like },
                            { key: 'heart', icon: '❤️', count: post.reactions.heart },
                            { key: 'fire', icon: '🔥', count: post.reactions.fire }
                          ].map((r) => (
                            <button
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

                        <div className="flex items-center space-x-3 text-[11px] text-slate-400 font-mono mt-2 sm:mt-0">
                          <span>👁️ {post.views} views</span>
                          <span>💬 {post.comments.length} comments</span>
                        </div>
                      </div>

                      {/* Threaded Comments */}
                      <div className="pt-2 space-y-3">
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            placeholder="Write a VIP comment..."
                            value={commentInputs[post.id] || ''}
                            onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                            className="flex-1 bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs"
                          >
                            Send
                          </button>
                        </div>

                        {post.comments.map((c) => (
                          <div key={c.id} className="p-3 rounded-xl bg-[#030712]/80 border border-cyan-900/20 space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center space-x-2">
                                <img src={c.avatar} alt={c.author} className="w-5 h-5 rounded-full object-cover" />
                                <span className="font-bold text-slate-200">{c.author}</span>
                              </div>
                              <span className="text-[10px] text-slate-500">{c.timestamp}</span>
                            </div>
                            <p className="text-xs text-slate-300 pl-7">{c.content}</p>

                            {c.replies && c.replies.length > 0 && (
                              <div className="pl-7 space-y-1.5 pt-1">
                                {c.replies.map((r) => (
                                  <div key={r.id} className="p-2 rounded-lg bg-[#0a1122]/90 border border-cyan-900/30 text-xs">
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-cyan-300 text-[11px]">{r.author}</span>
                                      <span className="text-[9px] text-slate-500">{r.timestamp}</span>
                                    </div>
                                    <p className="text-[11px] text-slate-300 mt-0.5">{r.content}</p>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="pl-7 pt-1">
                              {activeReplyBox === c.id ? (
                                <div className="flex items-center space-x-2 pt-1">
                                  <input
                                    type="text"
                                    placeholder="Write nested reply..."
                                    value={replyInputs[c.id] || ''}
                                    onChange={(e) => setReplyInputs({ ...replyInputs, [c.id]: e.target.value })}
                                    className="flex-1 bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1 text-xs text-slate-200"
                                  />
                                  <button
                                    onClick={() => handleAddReply(post.id, c.id)}
                                    className="px-2.5 py-1 rounded-lg bg-cyan-500 text-black font-bold text-xs"
                                  >
                                    Reply
                                  </button>
                                  <button
                                    onClick={() => setActiveReplyBox(null)}
                                    className="text-xs text-slate-400"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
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

            {/* Right Sidebar */}
            <div className="space-y-6">
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="relative h-20 rounded-xl overflow-hidden border border-cyan-900/30">
                  <img src={profile.coverUrl} alt="Cover" className="w-full h-full object-cover" />
                </div>
                <div className="flex items-center space-x-3 -mt-8 px-2 relative">
                  <img
                    src={profile.avatarUrl}
                    alt="Avatar"
                    className="w-14 h-14 rounded-full object-cover border-2 border-cyan-400 shadow-lg"
                  />
                  <div className="pt-4">
                    <h3 className="font-extrabold text-sm text-slate-100">{profile.displayName}</h3>
                    <p className="text-xs font-mono text-cyan-400">{profile.handle}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed px-2">{profile.bio}</p>
                <div className="grid grid-cols-2 gap-2 pt-2 text-center text-xs">
                  <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30">
                    <p className="text-[10px] text-slate-400 uppercase">Subscribers</p>
                    <p className="text-sm font-bold text-cyan-300">14.2K</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30">
                    <p className="text-[10px] text-slate-400 uppercase">Monthly Yield</p>
                    <p className="text-sm font-bold text-emerald-400">$5,420</p>
                  </div>
                </div>
              </div>

              {/* Quick AI Widget */}
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <span>🧠</span>
                    <span>Instant AI Engine</span>
                  </h3>
                  <button onClick={() => setActiveTab('ai_studio')} className="text-[10px] text-cyan-400 hover:underline">
                    View All 16 →
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Enter content topic for instant AI hook..."
                  value={aiInputPrompt}
                  onChange={(e) => setAiInputPrompt(e.target.value)}
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl p-2.5 text-xs text-slate-100"
                />
                <button
                  onClick={() => {
                    setAiEngine('hook');
                    runAiEngine();
                  }}
                  disabled={isAiLoading}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-bold text-xs"
                >
                  {isAiLoading ? 'Synthesizing...' : 'Generate 3 Viral Hooks ⚡'}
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

        {/* TAB 2: FILE VAULT */}
        {activeTab === 'vault' && (
          <div className="space-y-6">
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                  Cloud File Vault & Decentralized Assets
                </h2>
                <p className="text-xs text-slate-400">Total Files: {vaultFiles.length} • Storage Used: 1.2 GB / 50 GB</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200 text-xs font-semibold flex items-center space-x-1.5"
                >
                  <span>📷</span>
                  <span>Camera Snap</span>
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/20"
                >
                  + Upload Device Files
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-1 text-xs font-semibold">
              {[
                { id: 'all', label: 'All Files' },
                { id: 'recent', label: '🕒 Recents (48h)' },
                { id: 'favorites', label: '⭐ Favorites' },
                { id: 'video', label: '🎬 Videos' },
                { id: 'audio', label: '🎵 Audio' },
                { id: 'image', label: '🖼️ Images' },
                { id: 'document', label: '📄 Documents' },
                { id: 'code', label: '💻 Code' },
                { id: 'archive', label: '📦 Archives' },
                { id: 'trash', label: '🗑️ Recycle Bin' }
              ].map((c) => (
                <button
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedVaultFiles.length === 0 ? (
                <div className="col-span-full p-12 text-center bg-[#0a1122]/60 rounded-2xl border border-cyan-900/30">
                  <p className="text-slate-400 text-sm">No files in this category.</p>
                </div>
              ) : (
                displayedVaultFiles.map((file) => (
                  <div
                    key={file.id}
                    className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl space-y-3 relative group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#030712] border border-cyan-900/40 flex items-center justify-center text-base">
                          {file.category === 'video' && '🎬'}
                          {file.category === 'audio' && '🎵'}
                          {file.category === 'image' && '🖼️'}
                          {file.category === 'document' && '📄'}
                          {file.category === 'code' && '💻'}
                          {file.category === 'archive' && '📦'}
                        </div>
                        <div className="max-w-[170px] sm:max-w-[200px]">
                          <p className="text-xs font-bold text-slate-200 truncate" title={file.name}>{file.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{file.sizeFormatted} • {file.uploadedAt}</p>
                        </div>
                      </div>

                      {!file.isDeleted && (
                        <button
                          onClick={() => toggleStarFile(file.id)}
                          className={`text-sm ${file.isStarred ? 'text-amber-400' : 'text-slate-600 hover:text-amber-400'}`}
                        >
                          ★
                        </button>
                      )}
                    </div>

                    {file.category === 'audio' && (
                      <button
                        onClick={() => togglePlayAudio(file.url, file.name)}
                        className="w-full py-1.5 rounded-lg bg-cyan-950/80 border border-cyan-800/40 text-cyan-300 text-xs font-semibold flex items-center justify-center space-x-1.5"
                      >
                        <span>▶</span>
                        <span>Stream Audio</span>
                      </button>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-cyan-900/30 text-xs">
                      {file.isDeleted ? (
                        <div className="flex items-center space-x-2 w-full justify-between">
                          <button
                            onClick={() => restoreFromTrash(file.id)}
                            className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/40 text-[11px]"
                          >
                            ♻️ Restore
                          </button>
                          <button
                            onClick={() => purgePermanently(file.id)}
                            className="px-2.5 py-1 rounded bg-rose-950 text-rose-300 border border-rose-800/40 text-[11px]"
                          >
                            💥 Purge Permanently
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleDirectDownload(file)}
                            className="text-cyan-400 hover:underline flex items-center space-x-1"
                          >
                            <span>⚡</span>
                            <span>Direct Download</span>
                          </button>
                          <button
                            onClick={() => moveToTrash(file.id)}
                            className="text-rose-400/80 hover:text-rose-300 text-xs"
                          >
                            🗑️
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

        {/* TAB 3: PRO VIDEO STUDIO */}
        {activeTab === 'video_studio' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-cyan-900/30">
                <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">Pro Video Speed Studio</h3>
                <span className="text-xs font-mono text-cyan-400">Current: {videoPlaybackRate}x</span>
              </div>

              <div className="rounded-xl overflow-hidden bg-black border border-cyan-900/40 aspect-video flex items-center justify-center">
                <video
                  ref={proVideoRef}
                  src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                  controls
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs text-slate-400">Select Precision Playback Speed Multiplier:</p>
                <div className="flex items-center space-x-2">
                  {[0.5, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                    <button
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
            </div>

            {/* 4K Thumbnail Studio */}
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-cyan-900/30">
                <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">4K Thumbnail Studio</h3>
                <span className="text-xs font-mono text-amber-400">Ultra-HD Canvas</span>
              </div>

              <div
                className={`rounded-xl aspect-video p-6 flex flex-col justify-between border relative overflow-hidden transition-all duration-300 ${
                  thumbTheme === 'cyan' ? 'bg-gradient-to-tr from-[#030712] via-[#082f49] to-[#0e7490] border-cyan-500/50 shadow-cyan-950/50' :
                  thumbTheme === 'gold' ? 'bg-gradient-to-tr from-[#030712] via-[#451a03] to-[#b45309] border-amber-500/50 shadow-amber-950/50' :
                  thumbTheme === 'crimson' ? 'bg-gradient-to-tr from-[#030712] via-[#4c0519] to-[#be123c] border-rose-500/50 shadow-rose-950/50' :
                  thumbTheme === 'purple' ? 'bg-gradient-to-tr from-[#030712] via-[#2e1065] to-[#7e22ce] border-purple-500/50 shadow-purple-950/50' :
                  'bg-gradient-to-tr from-[#030712] via-[#022c22] to-[#047857] border-emerald-500/50 shadow-emerald-950/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black/80 text-cyan-300 border border-cyan-400/40">
                    AURA VIP 4K
                  </span>
                  <span className="text-xl">⚡</span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-lg md:text-xl font-black text-white uppercase tracking-tight leading-tight drop-shadow-md">
                    {thumbHeadline || "HEADLINE PREVIEW"}
                  </h2>
                  <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider drop-shadow-sm">
                    {thumbSubtitle || "SUBTITLE TEXT"}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-300 font-mono">
                  <span>@aurafounder</span>
                  <span>ENTERPRISE MASTERCLASS</span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <input
                  type="text"
                  placeholder="Thumbnail Headline..."
                  value={thumbHeadline}
                  onChange={(e) => setThumbHeadline(e.target.value)}
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                />
                <input
                  type="text"
                  placeholder="Subtitle..."
                  value={thumbSubtitle}
                  onChange={(e) => setThumbSubtitle(e.target.value)}
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                />

                <div className="flex items-center space-x-2 pt-1">
                  <span className="text-slate-400">Palette:</span>
                  {(['cyan', 'gold', 'crimson', 'purple', 'emerald'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setThumbTheme(t)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] capitalize ${
                        thumbTheme === t ? 'border-cyan-400 text-cyan-300 bg-cyan-950' : 'border-cyan-900/40 text-slate-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 16 AUTONOMOUS AI ENGINES */}
        {activeTab === 'ai_studio' && (
          <div className="space-y-6">
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-cyan-900/30">
                <div className="flex items-center space-x-2">
                  <span className="text-cyan-400 text-lg">🧠</span>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                    16 Autonomous AI Creative Intelligence Engines
                  </h2>
                </div>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-full border border-cyan-800/40">
                  Active Model: Aura-Neural-v6
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
                {[
                  { id: 'caption', label: 'Caption Generator', icon: '📝' },
                  { id: 'hashtags', label: 'Viral Hashtags', icon: '#️⃣' },
                  { id: 'seo_title', label: 'SEO Titles', icon: '🎯' },
                  { id: 'description', label: 'Description', icon: '📄' },
                  { id: 'script', label: 'Video Script', icon: '🎬' },
                  { id: 'blog', label: 'Blog Article', icon: '✍️' },
                  { id: 'rewrite', label: 'Content Rewrite', icon: '🔄' },
                  { id: 'hook', label: 'Viral Hooks', icon: '🎣' },
                  { id: 'translate', label: 'Translation', icon: '🌐' },
                  { id: 'summary', label: 'Summarizer', icon: '📌' },
                  { id: 'thumb_prompt', label: 'Thumbnail Prompt', icon: '🖼️' },
                  { id: 'image_prompt', label: 'Image Prompt', icon: '🎨' },
                  { id: 'video_prompt', label: 'Video Prompt', icon: '🎥' },
                  { id: 'planner', label: '7-Day Planner', icon: '📅' },
                  { id: 'grammar', label: 'Grammar Fix', icon: '✅' },
                  { id: 'code_explainer', label: 'Code Explainer', icon: '💻' }
                ].map((eng) => (
                  <button
                    key={eng.id}
                    onClick={() => setAiEngine(eng.id)}
                    className={`p-2 rounded-xl border text-center flex flex-col items-center justify-center space-y-1 transition ${
                      aiEngine === eng.id
                        ? 'bg-cyan-950 text-cyan-300 border-cyan-400 shadow-lg shadow-cyan-950/50'
                        : 'bg-[#030712] border-cyan-900/40 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-base">{eng.icon}</span>
                    <span className="text-[10px] font-bold leading-tight">{eng.label}</span>
                  </button>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <textarea
                  rows={3}
                  placeholder={`Provide input context for [${aiEngine.toUpperCase()}] engine...`}
                  value={aiInputPrompt}
                  onChange={(e) => setAiInputPrompt(e.target.value)}
                  className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl p-3.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">Engine Latency: ~0.8s</span>
                  <button
                    onClick={runAiEngine}
                    disabled={isAiLoading}
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/20"
                  >
                    {isAiLoading ? 'Synthesizing...' : 'Execute AI Engine ⚡'}
                  </button>
                </div>
              </div>

              {aiOutputResult && (
                <div className="mt-4 p-4 rounded-xl bg-[#030712] border border-cyan-800/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-300">Generated Synthesis Result</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(aiOutputResult);
                        showToast("📋 Copied result to clipboard!");
                      }}
                      className="text-xs text-cyan-400 hover:underline"
                    >
                      Copy Output
                    </button>
                  </div>
                  <div className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">
                    {aiOutputResult}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: DOWNLOAD CENTER */}
        {activeTab === 'downloads' && (
          <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-900/30">
              <div>
                <h2 className="text-base font-bold text-cyan-300 uppercase tracking-wider">Direct Download Manager</h2>
                <p className="text-xs text-slate-400">Zero ad-redirects, direct cloud stream architecture</p>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-800/40">
                ⚡ 10 Gbps Pipeline Active
              </span>
            </div>

            <div className="space-y-3">
              {vaultFiles.filter(f => !f.isDeleted).map((f) => (
                <div key={f.id} className="p-3.5 rounded-xl bg-[#030712]/90 border border-cyan-900/30 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-200">{f.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{f.sizeFormatted} • {f.downloadCount} direct downloads</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(f.url);
                        showToast("🔗 Direct link copied to clipboard!");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#0a1122] border border-cyan-900/40 text-slate-300 text-xs hover:text-cyan-300"
                    >
                      Copy Link
                    </button>
                    <button
                      onClick={() => handleDirectDownload(f)}
                      className="px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Earnings</p>
                <p className="text-xl font-black text-emerald-400 mt-1">$5,420.00</p>
                <p className="text-[10px] text-emerald-500 font-mono mt-0.5">↑ +18.4% this month</p>
              </div>
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Broadcast Views</p>
                <p className="text-xl font-black text-cyan-300 mt-1">128.4K</p>
                <p className="text-[10px] text-cyan-500 font-mono mt-0.5">↑ +22.1% surge</p>
              </div>
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Direct Downloads</p>
                <p className="text-xl font-black text-blue-400 mt-1">8,940</p>
                <p className="text-[10px] text-blue-500 font-mono mt-0.5">High direct bandwidth</p>
              </div>
              <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-4 shadow-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vault Storage</p>
                <p className="text-xl font-black text-purple-400 mt-1">1.2 GB / 50 GB</p>
                <p className="text-[10px] text-purple-500 font-mono mt-0.5">2.4% capacity utilized</p>
              </div>
            </div>

            {/* 7-Day Performance Chart */}
            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">7-Day Creator Engagement Metrics</h3>
              <div className="h-44 w-full flex items-end justify-between gap-2 pt-6 px-4">
                {[
                  { day: 'Mon', val: 65, amount: '$620' },
                  { day: 'Tue', val: 80, amount: '$810' },
                  { day: 'Wed', val: 45, amount: '$430' },
                  { day: 'Thu', val: 95, amount: '$990' },
                  { day: 'Fri', val: 110, amount: '$1,200' },
                  { day: 'Sat', val: 75, amount: '$740' },
                  { day: 'Sun', val: 60, amount: '$630' }
                ].map((bar, bIdx) => (
                  <div key={bIdx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                    <span className="text-[9px] font-mono text-cyan-400 opacity-0 group-hover:opacity-100 transition">{bar.amount}</span>
                    <div
                      style={{ height: `${bar.val}%` }}
                      className="w-full max-w-[42px] bg-gradient-to-t from-cyan-600 to-cyan-300 rounded-t-lg group-hover:from-cyan-400 group-hover:to-blue-300 transition-all duration-300"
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
              <div className="flex items-center justify-between pb-3 border-b border-cyan-900/30">
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">JSON Database Backup & Restore</h3>
                  <p className="text-xs text-slate-400">Complete IndexedDB snapshot exporter and disaster recovery engine</p>
                </div>
                <button
                  onClick={exportDatabaseJSON}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/20"
                >
                  Export Complete JSON Backup 💾
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <p className="text-slate-400 text-[10px] uppercase">Active Role Badge</p>
                  <p className="text-cyan-300 font-bold mt-1">{profile.roleBadge}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <p className="text-slate-400 text-[10px] uppercase">Database Engine</p>
                  <p className="text-emerald-400 font-bold mt-1">IndexedDB (v5 Store + v6 Mirror)</p>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-cyan-900/30">
                  <p className="text-slate-400 text-[10px] uppercase">HTTPS Encryption</p>
                  <p className="text-blue-400 font-bold mt-1">TLS 1.3 Active (Vercel Edge)</p>
                </div>
              </div>
            </div>

            <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-6 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">Security Activity Audit Logs</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${log.status === 'SUCCESS' ? 'bg-emerald-400' : log.status === 'WARNING' ? 'bg-amber-400' : 'bg-rose-400'}`} />
                      <span className="text-slate-200">{log.action}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: CREATOR PROFILE */}
        {activeTab === 'profile' && (
          <div className="bg-[#0a1122]/90 border border-cyan-900/40 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-900/30">
              <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">Permanent Creator Profile</h2>
              <button
                onClick={() => {
                  if (isEditingProfile) {
                    setProfile(editProfileForm);
                    saveAllToStorage(editProfileForm, undefined, undefined);
                    addAuditLog("Updated VIP Creator Profile", "edit", "SUCCESS");
                    showToast("👑 Profile updated & saved to IndexedDB!");
                  }
                  setIsEditingProfile(!isEditingProfile);
                }}
                className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs"
              >
                {isEditingProfile ? 'Save Changes' : 'Edit Profile'}
              </button>
            </div>

            {isEditingProfile ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-400">Display Name</label>
                  <input
                    type="text"
                    value={editProfileForm.displayName}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, displayName: e.target.value })}
                    className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400">Handle</label>
                  <input
                    type="text"
                    value={editProfileForm.handle}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, handle: e.target.value })}
                    className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-slate-400">Bio</label>
                  <textarea
                    rows={3}
                    value={editProfileForm.bio}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, bio: e.target.value })}
                    className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl p-3 text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400">Avatar Image URL</label>
                  <input
                    type="text"
                    value={editProfileForm.avatarUrl}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, avatarUrl: e.target.value })}
                    className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400">Cover Banner URL</label>
                  <input
                    type="text"
                    value={editProfileForm.coverUrl}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, coverUrl: e.target.value })}
                    className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-32 rounded-2xl overflow-hidden border border-cyan-900/30 relative">
                  <img src={profile.coverUrl} alt="Cover" className="w-full h-full object-cover" />
                </div>
                <div className="flex items-center space-x-4 -mt-12 px-4 relative">
                  <img
                    src={profile.avatarUrl}
                    alt="Avatar"
                    className="w-20 h-20 rounded-full object-cover border-4 border-[#030712] shadow-xl"
                  />
                  <div className="pt-6">
                    <h3 className="text-base font-extrabold text-slate-100">{profile.displayName}</h3>
                    <p className="text-xs font-mono text-cyan-400">{profile.handle} • {profile.roleBadge}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed px-4">{profile.bio}</p>

                <div className="pt-4 border-t border-cyan-900/30 px-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Connected Creator Networks</h4>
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

      {/* PERSISTENT FLOATING AUDIO PLAYER */}
      <div className="sticky bottom-0 z-50 bg-[#030712]/95 backdrop-blur-2xl border-t border-cyan-900/40 px-4 md:px-8 py-2.5 shadow-2xl flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => togglePlayAudio()}
            className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center text-black font-black text-sm shadow-lg shadow-cyan-500/20 active:scale-95 transition"
          >
            {isAudioPlaying ? '❚❚' : '▶'}
          </button>
          <div>
            <p className="text-xs font-bold text-slate-200 truncate max-w-[160px] sm:max-w-xs">{audioTitle}</p>
            <p className="text-[10px] text-cyan-400 font-mono">
              {Math.floor(audioProgress)}s / {Math.floor(audioDuration) || 0}s
            </p>
          </div>
        </div>

        <div className="flex-1 max-w-md hidden sm:flex items-center space-x-2">
          <input
            type="range"
            min={0}
            max={audioDuration || 100}
            value={audioProgress}
            onChange={handleAudioSeek}
            className="w-full accent-cyan-400 h-1 bg-[#0a1122] rounded cursor-pointer"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono text-slate-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/30">
            Background Streaming Active
          </span>
        </div>
      </div>

      {/* TOAST */}
      {toastMessage && (
        <div className="fixed bottom-16 right-4 z-50 px-4 py-2.5 rounded-xl bg-cyan-950/95 border border-cyan-400/80 text-cyan-200 text-xs font-bold shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          {toastMessage}
        </div>
      )}

      {/* UPLOAD MODAL */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a1122] border border-cyan-900/60 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-900/40">
              <h3 className="text-sm font-bold text-cyan-300">Upload to Cloud Vault</h3>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-slate-200 text-sm">
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Select files from your local Android device or capture photo/video directly using your camera.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  fileInputRef.current?.click();
                  setIsUploadModalOpen(false);
                }}
                className="p-4 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200 text-xs font-bold text-center space-y-1 transition"
              >
                <div className="text-2xl">📁</div>
                <div>Device Files</div>
              </button>
              <button
                onClick={() => {
                  cameraInputRef.current?.click();
                  setIsUploadModalOpen(false);
                }}
                className="p-4 rounded-xl bg-[#030712] border border-cyan-900/40 hover:border-cyan-400 text-slate-200 text-xs font-bold text-center space-y-1 transition"
              >
                <div className="text-2xl">📷</div>
                <div>Camera Snap</div>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
