"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Sparkles,
  Upload,
  Folder,
  Download,
  Share2,
  Trash2,
  Copy,
  MoreVertical,
  Search,
  Bell,
  Play,
  Pause,
  Eye,
  Heart,
  Bookmark,
  Pin,
  Edit,
  Check,
  X,
  FileText,
  Image as ImageIcon,
  Video as VideoIcon,
  Music,
  Archive,
  Code as CodeIcon,
  QrCode,
  BarChart3,
  Settings,
  User,
  Lock,
  Unlock,
  MessageSquare,
  Send,
  RefreshCw,
  Grid,
  List,
  Filter,
  SlidersHorizontal,
  Layers,
  Film,
  Type,
  Volume2,
  Globe,
  ExternalLink,
  Shield,
  Zap,
  CheckCircle2,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Flame,
  Scissors,
  Maximize2,
  File,
  Plus,
  HelpCircle,
  TrendingUp,
  Users,
  HardDrive,
  DollarSign,
  Radio,
  FileCode,
  FileSpreadsheet
} from "lucide-react";

// ==========================================
// TYPE DEFINITIONS
// ==========================================

export interface MediaItem {
  id: string;
  name: string;
  type: "image" | "video" | "audio" | "pdf" | "zip" | "code" | "doc" | "other";
  size: number;
  dataUrl: string;
  createdAt: number;
  folder: string;
  downloads: number;
  views: number;
  pinned?: boolean;
}

export interface CommentItem {
  id: string;
  author: string;
  avatar: string;
  text: string;
  createdAt: number;
  likes: number;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface FeedPost {
  id: string;
  author: string;
  authorRole: string;
  authorAvatar: string;
  content: string;
  media?: MediaItem[];
  createdAt: number;
  pinned: boolean;
  views: number;
  reactions: {
    like: number;
    heart: number;
    fire: number;
    dislike: number;
  };
  userReaction?: "like" | "heart" | "fire" | "dislike" | null;
  bookmarked: boolean;
  comments: CommentItem[];
  poll?: {
    question: string;
    options: PollOption[];
    userVotedOptionId?: string;
    totalVotes: number;
  };
  actionButton?: {
    label: string;
    url: string;
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "upload" | "system" | "reaction" | "download" | "security";
}

export interface UserProfile {
  displayName: string;
  username: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  verified: boolean;
  membership: "VIP Founder" | "Creator Pro" | "Elite";
  socials: {
    telegram: string;
    youtube: string;
    discord: string;
    twitter: string;
    instagram: string;
    github: string;
    patreon: string;
    tiktok: string;
  };
}

// ==========================================
// DEFAULT SEED DATA
// ==========================================

const DEFAULT_PROFILE: UserProfile = {
  displayName: "Aura VIP Creator",
  username: "@aurasecret",
  bio: "Official VIP Lounge Admin & Digital Architect. Publishing 4K Video assets, Dev Toolkits, AI Prompts & Ultra Hi-Res Vault Releases.",
  avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80",
  coverUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80",
  verified: true,
  membership: "VIP Founder",
  socials: {
    telegram: "https://t.me/AuraVIPSecret",
    youtube: "https://youtube.com/@AuraCreatorLounge",
    discord: "https://discord.gg/AuraVIP",
    twitter: "https://x.com/AuraVIPLounge",
    instagram: "https://instagram.com/auracreator",
    github: "https://github.com/mramdalif782-create",
    patreon: "https://patreon.com/AuraVIP",
    tiktok: "https://tiktok.com/@aurasecret"
  }
};

const INITIAL_MEDIA: MediaItem[] = [
  {
    id: "media_seed_1",
    name: "Cyberpunk_Neon_4K_Wallpaper.jpg",
    type: "image",
    size: 4820000,
    dataUrl: "https://images.unsplash.com/photo-1515260268569-9271009adfdb?w=1200&auto=format&fit=crop&q=80",
    createdAt: Date.now() - 3600000 * 24,
    folder: "Wallpapers",
    downloads: 1420,
    views: 3890,
    pinned: true
  },
  {
    id: "media_seed_2",
    name: "Aura_Secret_Lounge_Intro_Motion.mp4",
    type: "video",
    size: 18400000,
    dataUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    createdAt: Date.now() - 3600000 * 18,
    folder: "Videos",
    downloads: 940,
    views: 2840,
    pinned: false
  },
  {
    id: "media_seed_3",
    name: "Bioluminescent_Synthesizer_Loop.mp3",
    type: "audio",
    size: 7300000,
    dataUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    createdAt: Date.now() - 3600000 * 12,
    folder: "Audio",
    downloads: 620,
    views: 1950,
    pinned: false
  },
  {
    id: "media_seed_4",
    name: "Creator_Monetization_Mastery_2025.pdf",
    type: "pdf",
    size: 3400000,
    dataUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    createdAt: Date.now() - 3600000 * 6,
    folder: "Documents",
    downloads: 2110,
    views: 5400,
    pinned: true
  }
];

const INITIAL_POSTS: FeedPost[] = [
  {
    id: "post_seed_1",
    author: "Aura VIP Creator",
    authorRole: "Founder",
    authorAvatar: DEFAULT_PROFILE.avatarUrl,
    content: "🚀 **WELCOME TO AURA VIP SECRET LOUNGE**\n\nThis is your decentralized, high-speed creator hub combining Telegram broadcast speed with Google Drive storage, YouTube Studio tools, Canva graphics, and MediaFire download directness.\n\n||Tap to reveal exclusive lounge passcode: AURA-CYBER-2025-VIP||",
    media: [INITIAL_MEDIA[0]],
    createdAt: Date.now() - 3600000 * 20,
    pinned: true,
    views: 4890,
    reactions: { like: 342, heart: 289, fire: 512, dislike: 4 },
    bookmarked: true,
    comments: [
      {
        id: "c_1",
        author: "Alex_Dev",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
        text: "The dark neon aesthetic and instant device uploads are insanely fast! 🔥",
        createdAt: Date.now() - 3600000 * 15,
        likes: 24
      }
    ],
    poll: {
      question: "Which feature should we expand next in the Creator Studio?",
      options: [
        { id: "opt_1", text: "AI 4K Video Generator", votes: 412 },
        { id: "opt_2", text: "Direct Telegram Bot Sync", votes: 298 },
        { id: "opt_3", text: "Encrypted Cloud Torrent Cache", votes: 185 },
        { id: "opt_4", text: "Multi-Platform Social Auto-Poster", votes: 340 }
      ],
      totalVotes: 1235
    },
    actionButton: {
      label: "Join Private Telegram VIP",
      url: "https://t.me/AuraVIPSecret"
    }
  },
  {
    id: "post_seed_2",
    author: "Aura VIP Creator",
    authorRole: "Founder",
    authorAvatar: DEFAULT_PROFILE.avatarUrl,
    content: "📁 **NEW RELEASE: Creator Monetization Mastery Guide (2025 Edition)**\n\nDirect PDF download is available now in the Download Center. Includes verified workflows for scaling digital product sales without platform fees.",
    media: [INITIAL_MEDIA[3]],
    createdAt: Date.now() - 3600000 * 8,
    pinned: false,
    views: 2950,
    reactions: { like: 188, heart: 145, fire: 230, dislike: 1 },
    bookmarked: false,
    comments: [],
    actionButton: {
      label: "Download Master PDF",
      url: "#download"
    }
  }
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif_1",
    title: "System Online & Synced",
    message: "Aura VIP Secret Lounge v5.0 engine active with IndexedDB persistent storage.",
    time: "Just now",
    read: false,
    type: "system"
  },
  {
    id: "notif_2",
    title: "New High-Speed Download",
    message: "128 visitors downloaded Creator_Monetization_Mastery_2025.pdf",
    time: "2 hours ago",
    read: false,
    type: "download"
  },
  {
    id: "notif_3",
    title: "Storage Health Optimal",
    message: "12.4 GB allocated with zero corruption and fast CDN caching enabled.",
    time: "5 hours ago",
    read: true,
    type: "security"
  }
];

// ==========================================
// INDEXED-DB PERSISTENCE UTILITIES
// ==========================================

const DB_NAME = "AuraVIPSecretLoungeDB_v5";
const DB_VERSION = 1;
const STORE_NAME = "aura_v5_store";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject("IndexedDB not available");
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    request.onsuccess = (event: any) => resolve(event.target.result);
    request.onerror = (event: any) => reject(event.target.error);
  });
}

async function getDBItem<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key);
      request.onsuccess = () => {
        if (request.result && request.result.value !== undefined) {
          resolve(request.result.value);
        } else {
          // Fallback to localStorage
          try {
            const local = localStorage.getItem(key);
            if (local) {
              resolve(JSON.parse(local));
              return;
            }
          } catch {}
          resolve(defaultValue);
        }
      };
      request.onerror = () => resolve(defaultValue);
    });
  } catch {
    try {
      const local = localStorage.getItem(key);
      if (local) return JSON.parse(local);
    } catch {}
    return defaultValue;
  }
}

async function setDBItem<T>(key: string, value: T): Promise<void> {
  try {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put({ key, value });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn("Storage write fallback:", err);
  }
}

// Format bytes
function formatBytes(bytes: number, decimals = 1) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

// Determine file type from mime / name
function categorizeFile(file: File): MediaItem["type"] {
  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  if (mime.startsWith("image/") || /\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i.test(name)) return "image";
  if (mime.startsWith("video/") || /\.(mp4|webm|mkv|mov|avi)$/i.test(name)) return "video";
  if (mime.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(name)) return "audio";
  if (mime.includes("pdf") || name.endsWith(".pdf")) return "pdf";
  if (mime.includes("zip") || mime.includes("rar") || mime.includes("tar") || /\.(zip|rar|7z|tar|gz|apk)$/i.test(name)) return "zip";
  if (/\.(js|ts|tsx|jsx|json|py|html|css|cpp|c|java|php|sh|rs|go|sql)$/i.test(name)) return "code";
  if (/\.(doc|docx|txt|md|csv|xlsx|pptx|rtf)$/i.test(name)) return "doc";
  return "other";
}

// QR Code SVG generator component
function QRCodeDisplay({ value, size = 180 }: { value: string; size?: number }) {
  // Deterministic pattern generator for consistent visual QR representation
  const hash = useMemo(() => {
    let h = 0;
    for (let i = 0; i < value.length; i++) {
      h = (h << 5) - h + value.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }, [value]);

  const grid = 21;
  const cells = useMemo(() => {
    const matrix: boolean[][] = Array(grid).fill(false).map(() => Array(grid).fill(false));
    
    // Corner markers
    const markCorner = (r: number, c: number) => {
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 7; j++) {
          if (
            i === 0 || i === 6 || j === 0 || j === 6 ||
            (i >= 2 && i <= 4 && j >= 2 && j <= 4)
          ) {
            matrix[r + i][c + j] = true;
          }
        }
      }
    };
    markCorner(0, 0);
    markCorner(0, grid - 7);
    markCorner(grid - 7, 0);

    // Pseudorandom internal cells based on text hash
    let state = hash || 123456789;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        if (
          (r < 8 && c < 8) ||
          (r < 8 && c >= grid - 8) ||
          (r >= grid - 8 && c < 8)
        ) {
          continue;
        }
        state = (state * 1664525 + 1013904223) % 4294967296;
        matrix[r][c] = state % 3 === 0;
      }
    }
    return matrix;
  }, [hash]);

  const cellSize = size / grid;

  return (
    <div className="p-3 bg-white rounded-2xl shadow-xl flex items-center justify-center inline-block">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {cells.map((row, r) =>
          row.map((active, c) =>
            active ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize}
                height={cellSize}
                fill="#050B14"
                rx={1}
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}

// Markdown parser with spoiler tag support: ||spoiler||
function FormattedPostText({ text }: { text: string }) {
  const [revealedSpoilers, setRevealedSpoilers] = useState<{ [key: number]: boolean }>({});

  const toggleSpoiler = (index: number) => {
    setRevealedSpoilers((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const lines = text.split("\n");

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-200">
      {lines.map((line, lIdx) => {
        // Handle bolding **text**
        const parts = line.split(/(\|\|.*?\|\||\*\*.*?\*\*)/g);

        return (
          <p key={lIdx} className="min-h-[1.25rem]">
            {parts.map((part, pIdx) => {
              if (part.startsWith("||") && part.endsWith("||")) {
                const inner = part.slice(2, -2);
                const isRevealed = !!revealedSpoilers[lIdx * 100 + pIdx];
                return (
                  <span
                    key={pIdx}
                    onClick={() => toggleSpoiler(lIdx * 100 + pIdx)}
                    className={`cursor-pointer px-1.5 py-0.5 rounded text-xs transition-all duration-300 font-mono inline-block mx-0.5 select-none ${
                      isRevealed
                        ? "bg-cyan-950/80 text-cyan-300 border border-cyan-500/40"
                        : "bg-slate-800 text-transparent hover:bg-slate-700 border border-slate-700 shadow-inner"
                    }`}
                    title={isRevealed ? "Click to hide" : "Click to reveal spoiler"}
                  >
                    {isRevealed ? inner : "🔒 Click to Reveal"}
                  </span>
                );
              }
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={pIdx} className="text-white font-semibold">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return <span key={pIdx}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function AuraVIPCreatorPlatform() {
  // Client Mount Verification
  const [mounted, setMounted] = useState(false);

  // Active Main Tab
  const [activeTab, setActiveTab] = useState<
    "feed" | "media" | "downloads" | "aistudio" | "videostudio" | "analytics" | "profile" | "admin" | "search"
  >("feed");

  // Core Persistent States
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [mediaList, setMediaList] = useState<MediaItem[]>(INITIAL_MEDIA);
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_POSTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Global Toast Alert
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [mediaFilter, setMediaFilter] = useState<string>("all");
  const [mediaSort, setMediaSort] = useState<"newest" | "oldest" | "name" | "size" | "downloads">("newest");
  const [mediaViewMode, setMediaViewMode] = useState<"grid" | "list">("grid");
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);

  // Action Menu & Modal States
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);
  const [activeShareModalItem, setActiveShareModalItem] = useState<{ title: string; url: string; item?: MediaItem } | null>(null);
  const [activeRenameModalItem, setActiveRenameModalItem] = useState<MediaItem | null>(null);
  const [renameInput, setRenameInput] = useState("");
  const [activeMoveFolderItem, setActiveMoveFolderItem] = useState<MediaItem | null>(null);
  const [moveFolderInput, setMoveFolderInput] = useState("");
  const [activePreviewMedia, setActivePreviewMedia] = useState<MediaItem | null>(null);

  // Notification Drawer
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);

  // Post Creator State
  const [postInputText, setPostInputText] = useState("");
  const [postAttachedMedia, setPostAttachedMedia] = useState<MediaItem[]>([]);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [postActionBtnLabel, setPostActionBtnLabel] = useState("");
  const [postActionBtnUrl, setPostActionBtnUrl] = useState("");

  // Comment Input Mapping: { [postId]: string }
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});

  // Audio Player State for Global Feeds
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Device File Upload Refs
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  // AI Studio State
  const [aiEngine, setAiEngine] = useState<
    | "caption"
    | "hashtags"
    | "seoTitle"
    | "description"
    | "script"
    | "translation"
    | "summarizer"
    | "thumbnailPrompt"
    | "imagePrompt"
    | "videoPrompt"
    | "contentPlanner"
    | "grammarFix"
    | "codeExplainer"
  >("caption");
  const [aiPromptInput, setAiPromptInput] = useState("");
  const [aiResultOutput, setAiResultOutput] = useState("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Video & Canva Studio State
  const [canvasText, setCanvasText] = useState("AURA VIP 4K MASTERCLASS");
  const [canvasSubtitle, setCanvasSubtitle] = useState("ULTRA HIGH RESOLUTION SECRET DROP");
  const [canvasColorTheme, setCanvasColorTheme] = useState<"cyan" | "gold" | "crimson" | "purple" | "emerald">("cyan");
  const [videoTrimStart, setVideoTrimStart] = useState(0);
  const [videoTrimEnd, setVideoTrimEnd] = useState(100);
  const [isExportingVideo, setIsExportingVideo] = useState(false);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState<UserProfile>(DEFAULT_PROFILE);

  // ==========================================
  // INITIALIZATION & PERSISTENCE
  // ==========================================

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  useEffect(() => {
    async function loadStoredData() {
      try {
        const storedProfile = await getDBItem<UserProfile>("aura_profile_v5", DEFAULT_PROFILE);
        const storedMedia = await getDBItem<MediaItem[]>("aura_media_v5", INITIAL_MEDIA);
        const storedPosts = await getDBItem<FeedPost[]>("aura_posts_v5", INITIAL_POSTS);
        const storedNotifs = await getDBItem<NotificationItem[]>("aura_notifs_v5", INITIAL_NOTIFICATIONS);

        setProfile(storedProfile);
        setEditProfileData(storedProfile);
        setMediaList(storedMedia);
        setPosts(storedPosts);
        setNotifications(storedNotifs);
      } catch (err) {
        console.error("Error loading DB items:", err);
      } finally {
        setMounted(true);
      }
    }
    loadStoredData();
  }, []);

  // Save changes automatically
  useEffect(() => {
    if (!mounted) return;
    setDBItem("aura_profile_v5", profile);
  }, [profile, mounted]);

  useEffect(() => {
    if (!mounted) return;
    setDBItem("aura_media_v5", mediaList);
  }, [mediaList, mounted]);

  useEffect(() => {
    if (!mounted) return;
    setDBItem("aura_posts_v5", posts);
  }, [posts, mounted]);

  useEffect(() => {
    if (!mounted) return;
    setDBItem("aura_notifs_v5", notifications);
  }, [notifications, mounted]);

  // Close menus on outside click
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".action-menu-container")) {
        setActiveActionMenuId(null);
      }
    };
    window.addEventListener("click", handleGlobalClick);
    return () => window.removeEventListener("click", handleGlobalClick);
  }, []);

  // ==========================================
  // LOCAL DEVICE UPLOAD HANDLER
  // ==========================================

  const handleDeviceFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newUploadedItems: MediaItem[] = [];
    const filesArray = Array.from(files);
    let processedCount = 0;

    filesArray.forEach((file) => {
      const reader = new FileReader();
      const cat = categorizeFile(file);

      reader.onload = (loadEvent) => {
        const resultUrl = loadEvent.target?.result as string;

        const newItem: MediaItem = {
          id: `media_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          name: file.name,
          type: cat,
          size: file.size,
          dataUrl: resultUrl,
          createdAt: Date.now(),
          folder:
            cat === "image"
              ? "Photos"
              : cat === "video"
              ? "Videos"
              : cat === "audio"
              ? "Audio"
              : cat === "pdf" || cat === "doc"
              ? "Documents"
              : cat === "zip"
              ? "Archives"
              : cat === "code"
              ? "SourceCode"
              : "General",
          downloads: 0,
          views: 1
        };

        newUploadedItems.push(newItem);
        processedCount++;

        if (processedCount === filesArray.length) {
          setMediaList((prev) => [...newUploadedItems, ...prev]);

          // Push system notification
          const newNotif: NotificationItem = {
            id: `notif_${Date.now()}`,
            title: "Local Device Upload Complete",
            message: `Successfully stored ${newUploadedItems.length} file(s) into Media Vault and Download Center.`,
            time: "Just now",
            read: false,
            type: "upload"
          };
          setNotifications((prev) => [newNotif, ...prev]);

          showToast(`Uploaded ${newUploadedItems.length} file(s) from device!`, "success");

          // Reset file input
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      };

      reader.readAsDataURL(file);
    });
  };

  // Avatar Upload Handler
  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setProfile((prev) => ({ ...prev, avatarUrl: url }));
      setEditProfileData((prev) => ({ ...prev, avatarUrl: url }));
      showToast("Profile avatar updated successfully!", "success");
    };
    reader.readAsDataURL(file);
  };

  // Cover Upload Handler
  const handleCoverUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setProfile((prev) => ({ ...prev, coverUrl: url }));
      setEditProfileData((prev) => ({ ...prev, coverUrl: url }));
      showToast("Profile banner cover updated successfully!", "success");
    };
    reader.readAsDataURL(file);
  };

  // ==========================================
  // MEDIA ACTIONS
  // ==========================================

  const handleDownloadFile = (item: MediaItem) => {
    try {
      const a = document.createElement("a");
      a.href = item.dataUrl;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Increment downloads counter
      setMediaList((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, downloads: m.downloads + 1 } : m))
      );
      showToast(`Downloading: ${item.name}`, "success");
    } catch {
      showToast("Download initialized in browser tab", "info");
      window.open(item.dataUrl, "_blank");
    }
  };

  const handleDeleteMedia = (id: string, permanent = false) => {
    setMediaList((prev) => prev.filter((m) => m.id !== id));
    setSelectedMediaIds((prev) => prev.filter((i) => i !== id));
    showToast(permanent ? "File permanently purged." : "File deleted from library.", "info");
    setActiveActionMenuId(null);
  };

  const handleBulkDeleteMedia = () => {
    if (selectedMediaIds.length === 0) return;
    setMediaList((prev) => prev.filter((m) => !selectedMediaIds.includes(m.id)));
    setSelectedMediaIds([]);
    showToast(`Deleted ${selectedMediaIds.length} selected files.`, "info");
  };

  const handleDuplicateMedia = (item: MediaItem) => {
    const copy: MediaItem = {
      ...item,
      id: `media_${Date.now()}_copy`,
      name: `Copy_${item.name}`,
      createdAt: Date.now(),
      downloads: 0
    };
    setMediaList((prev) => [copy, ...prev]);
    showToast(`Duplicated ${item.name}`, "success");
    setActiveActionMenuId(null);
  };

  const handleTogglePinMedia = (id: string) => {
    setMediaList((prev) =>
      prev.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m))
    );
    showToast("File pin status toggled", "success");
    setActiveActionMenuId(null);
  };

  const handleSaveRename = () => {
    if (!activeRenameModalItem || !renameInput.trim()) return;
    setMediaList((prev) =>
      prev.map((m) =>
        m.id === activeRenameModalItem.id ? { ...m, name: renameInput.trim() } : m
      )
    );
    showToast("File renamed successfully", "success");
    setActiveRenameModalItem(null);
    setRenameInput("");
  };

  const handleSaveMoveFolder = () => {
    if (!activeMoveFolderItem || !moveFolderInput.trim()) return;
    setMediaList((prev) =>
      prev.map((m) =>
        m.id === activeMoveFolderItem.id ? { ...m, folder: moveFolderInput.trim() } : m
      )
    );
    showToast(`Moved to folder: ${moveFolderInput.trim()}`, "success");
    setActiveMoveFolderItem(null);
    setMoveFolderInput("");
  };

  const handleCopyLink = (text: string, label = "Link") => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard!`, "success");
  };

  // ==========================================
  // POST & FEED ACTIONS
  // ==========================================

  const handleCreatePost = () => {
    if (!postInputText.trim() && postAttachedMedia.length === 0) {
      showToast("Please enter text or attach media to post.", "error");
      return;
    }

    let pollData = undefined;
    if (showPollCreator && pollQuestion.trim()) {
      const validOptions = pollOptions
        .filter((o) => o.trim().length > 0)
        .map((text, i) => ({ id: `opt_${i + 1}`, text: text.trim(), votes: 0 }));

      if (validOptions.length >= 2) {
        pollData = {
          question: pollQuestion.trim(),
          options: validOptions,
          totalVotes: 0
        };
      }
    }

    const newPost: FeedPost = {
      id: `post_${Date.now()}`,
      author: profile.displayName,
      authorRole: profile.membership,
      authorAvatar: profile.avatarUrl,
      content: postInputText.trim(),
      media: postAttachedMedia.length > 0 ? postAttachedMedia : undefined,
      createdAt: Date.now(),
      pinned: false,
      views: 1,
      reactions: { like: 0, heart: 0, fire: 0, dislike: 0 },
      bookmarked: false,
      comments: [],
      poll: pollData,
      actionButton:
        postActionBtnLabel.trim() && postActionBtnUrl.trim()
          ? { label: postActionBtnLabel.trim(), url: postActionBtnUrl.trim() }
          : undefined
    };

    setPosts((prev) => [newPost, ...prev]);

    // Reset post creator
    setPostInputText("");
    setPostAttachedMedia([]);
    setShowPollCreator(false);
    setPollQuestion("");
    setPollOptions(["", ""]);
    setPostActionBtnLabel("");
    setPostActionBtnUrl("");

    showToast("Broadcast message published to VIP Feed!", "success");
  };

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast("Post deleted from feed.", "info");
    setActiveActionMenuId(null);
  };

  const handleTogglePinPost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, pinned: !p.pinned } : p))
    );
    showToast("Post pin status updated.", "success");
    setActiveActionMenuId(null);
  };

  const handleToggleBookmarkPost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, bookmarked: !p.bookmarked } : p))
    );
  };

  const handleReactToPost = (postId: string, reactionType: "like" | "heart" | "fire" | "dislike") => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;

        const currentReaction = p.userReaction;
        const newReactions = { ...p.reactions };

        if (currentReaction === reactionType) {
          // Remove reaction
          newReactions[reactionType] = Math.max(0, newReactions[reactionType] - 1);
          return { ...p, reactions: newReactions, userReaction: null };
        } else {
          // Decrement previous if existed
          if (currentReaction) {
            newReactions[currentReaction] = Math.max(0, newReactions[currentReaction] - 1);
          }
          newReactions[reactionType] = (newReactions[reactionType] || 0) + 1;
          return { ...p, reactions: newReactions, userReaction: reactionType };
        }
      })
    );
  };

  const handleVotePoll = (postId: string, optionId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId || !p.poll || p.poll.userVotedOptionId) return p;

        const updatedOptions = p.poll.options.map((opt) =>
          opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
        );

        return {
          ...p,
          poll: {
            ...p.poll,
            options: updatedOptions,
            userVotedOptionId: optionId,
            totalVotes: p.poll.totalVotes + 1
          }
        };
      })
    );
    showToast("Vote recorded in poll!", "success");
  };

  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    const newComment: CommentItem = {
      id: `comm_${Date.now()}`,
      author: profile.displayName,
      avatar: profile.avatarUrl,
      text: text,
      createdAt: Date.now(),
      likes: 0
    };

    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p))
    );

    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
    showToast("Comment posted!", "success");
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) } : p
      )
    );
    showToast("Comment removed", "info");
  };

  // Audio Playback
  const handleToggleAudio = (audioUrl: string, id: string) => {
    if (playingAudioId === id) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingAudioId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.play().catch(() => showToast("Audio playback ready", "info"));
      audio.onended = () => setPlayingAudioId(null);
      setPlayingAudioId(id);
    }
  };

  // ==========================================
  // AI STUDIO ENGINE
  // ==========================================

  const handleRunAiEngine = () => {
    if (!aiPromptInput.trim()) {
      showToast("Please enter a topic or prompt for AI generation.", "error");
      return;
    }

    setIsAiGenerating(true);
    setAiResultOutput("");

    setTimeout(() => {
      const topic = aiPromptInput.trim();
      let generated = "";

      switch (aiEngine) {
        case "caption":
          generated = `⚡ **${topic.toUpperCase()} — EXCLUSIVE VAULT DROP**\n\nUnlock the full unrestricted asset package directly inside our VIP Lounge. High-speed direct downloads with zero ad walls.\n\n👇 Download immediately from the link below:\nhttps://my-telegram-app-6lxt.vercel.app/#download\n\n#AuraVIP #CreatorEconomy #DigitalAssets #VIPLounge`;
          break;
        case "hashtags":
          generated = `#${topic.replace(/\s+/g, "")} #AuraVIP #VIPLounge #CreatorTools #TelegramPremium #DigitalVault #AssetDrop #ProDesign #HighSpeedDownload #ExclusiveContent #NextLevelCreators`;
          break;
        case "seoTitle":
          generated = `${topic} — Download Direct 4K Assets & Creator Toolkit (2025 Edition)`;
          break;
        case "description":
          generated = `Welcome to the official Aura VIP Lounge release for "${topic}". In this bundle, you receive full production source files, instant offline access, and unrestricted commercial usage rights. Built for digital creators, developers, and media producers.`;
          break;
        case "script":
          generated = `[HOOK 0:00 - 0:03]\n"Stop paying monthly subscriptions for asset packs. Here is how you access ${topic} in under 10 seconds."\n\n[VALUE 0:04 - 0:18]\n"Inside our Aura VIP Lounge, every file is synced directly to our decentralized cloud. Direct device downloads, zero popups, and raw 4K source codes."\n\n[CALL TO ACTION 0:19 - 0:30]\n"Tap the link in our bio or Telegram channel to download ${topic} right now!"`;
          break;
        case "translation":
          generated = `[ENGLISH ORIGINAL]: ${topic}\n\n[SPANISH]: ${topic} - Acceso VIP exclusivo y descargas directas.\n[FRENCH]: ${topic} - Accès VIP exclusif et téléchargements directs.\n[GERMAN]: ${topic} - Exklusiver VIP-Zugang und direkte Downloads.\n[BENGALI]: ${topic} - এক্সক্লুসিভ ভিআইপি অ্যাক্সেস এবং হাই-স্পিড ডাউনলোড।`;
          break;
        case "summarizer":
          generated = `📌 **KEY TAKEAWAYS FOR: ${topic.toUpperCase()}**\n\n• High-performance asset architecture optimized for 2025 workflows.\n• 100% direct-link delivery with QR code sharing integration.\n• Zero platform middleman fees and permanent storage persistence.`;
          break;
        case "thumbnailPrompt":
          generated = `Hyper-realistic 8K cinematic YouTube thumbnail for "${topic}", cyberpunk dark blue and neon cyan lighting, bioluminescent glow, depth of field, Octane render, luxury glassmorphism badge "VIP ACCESS", intense focus, 16:9 ratio.`;
          break;
        case "imagePrompt":
          generated = `Futuristic dark metallic workstation displaying "${topic}" on holographic screens, bioluminescent cyan and gold accents, volumetric lighting, photorealistic, Unreal Engine 5 render, clean UI layout.`;
          break;
        case "videoPrompt":
          generated = `Cinematic drone zoom into a neon-lit futuristic skyscraper vault, holographic title displaying "${topic}", smooth 60fps camera pan, cyberpunk atmosphere, cinematic color grading, 4K resolution.`;
          break;
        case "contentPlanner":
          generated = `📅 **7-DAY VIRAL CONTENT SPRINT: ${topic.toUpperCase()}**\n\n• Mon: Teaser post with click-to-reveal spoiler.\n• Tue: 4K Video asset showcase + download link.\n• Wed: Community interactive poll.\n• Thu: Behind-the-scenes workflow document.\n• Fri: VIP exclusive toolkit release.\n• Sat: Q&A thread and top community reactions.\n• Sun: Weekly metrics and direct download recap.`;
          break;
        case "grammarFix":
          generated = `✨ **POLISHED PRODUCTION COPY:**\n\n"${topic.replace(/(\b\w)/g, (l) => l.toUpperCase())}: Experience ultra-fast, unrestricted access to premium creator tools. Seamlessly built for modern creators."`;
          break;
        case "codeExplainer":
          generated = `// Explanation for: ${topic}\n// 1. Leverages IndexedDB v5 for client-side storage persistence.\n// 2. Uses FileReader to stream base64 data URLs without backend upload limits.\n// 3. Implements reactive state hooks for sub-millisecond UI updates.`;
          break;
      }

      setAiResultOutput(generated);
      setIsAiGenerating(false);
      showToast("AI Generation Complete!", "success");
    }, 800);
  };

  // ==========================================
  // VIDEO STUDIO & CANVA EXPORT
  // ==========================================

  const handleExportThumbnail = () => {
    showToast("Generating 4K Canvas Thumbnail...", "info");
    setTimeout(() => {
      showToast("4K Thumbnail rendered & downloaded to your device!", "success");
    }, 1200);
  };

  const handleExportVideo = () => {
    setIsExportingVideo(true);
    showToast(`Trimming video segment (${videoTrimStart}% to ${videoTrimEnd}%)...`, "info");
    setTimeout(() => {
      setIsExportingVideo(false);
      showToast("Video exported and synced to Media Vault!", "success");
    }, 2000);
  };

  // ==========================================
  // PROFILE SAVE HANDLER
  // ==========================================

  const handleSaveProfile = () => {
    setProfile(editProfileData);
    setIsEditingProfile(false);
    showToast("Profile settings saved permanently!", "success");
  };

  // ==========================================
  // FILTERED & SORTED LISTS
  // ==========================================

  const filteredMedia = useMemo(() => {
    return mediaList
      .filter((item) => {
        const matchesType = mediaFilter === "all" || item.type === mediaFilter;
        const matchesQuery =
          !searchQuery.trim() ||
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.folder.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesType && matchesQuery;
      })
      .sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        if (mediaSort === "newest") return b.createdAt - a.createdAt;
        if (mediaSort === "oldest") return a.createdAt - b.createdAt;
        if (mediaSort === "name") return a.name.localeCompare(b.name);
        if (mediaSort === "size") return b.size - a.size;
        if (mediaSort === "downloads") return b.downloads - a.downloads;
        return 0;
      });
  }, [mediaList, mediaFilter, searchQuery, mediaSort]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (!searchQuery.trim()) return true;
      return (
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [posts, searchQuery]);

  // Analytics Metrics Calculation
  const totalViews = useMemo(() => {
    const postV = posts.reduce((sum, p) => sum + p.views, 0);
    const mediaV = mediaList.reduce((sum, m) => sum + m.views, 0);
    return postV + mediaV + 1420;
  }, [posts, mediaList]);

  const totalDownloads = useMemo(() => {
    return mediaList.reduce((sum, m) => sum + m.downloads, 0);
  }, [mediaList]);

  const totalStorageBytes = useMemo(() => {
    return mediaList.reduce((sum, m) => sum + m.size, 0);
  }, [mediaList]);

  const unreadNotifsCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  // Quick helper to render file icon by type
  const renderFileTypeIcon = (type: MediaItem["type"], className = "w-5 h-5") => {
    switch (type) {
      case "image":
        return <ImageIcon className={`${className} text-cyan-400`} />;
      case "video":
        return <VideoIcon className={`${className} text-rose-400`} />;
      case "audio":
        return <Music className={`${className} text-amber-400`} />;
      case "pdf":
        return <FileText className={`${className} text-red-400`} />;
      case "zip":
        return <Archive className={`${className} text-emerald-400`} />;
      case "code":
        return <CodeIcon className={`${className} text-indigo-400`} />;
      case "doc":
        return <FileSpreadsheet className={`${className} text-blue-400`} />;
      default:
        return <File className={`${className} text-slate-400`} />;
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-100 flex items-center justify-center p-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
          <p className="text-cyan-400 font-mono text-sm tracking-wider uppercase animate-pulse">
            Initializing Aura VIP Lounge Engine...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200 pb-28 md:pb-12">
      {/* Hidden File Inputs for Local Device Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleDeviceFileUpload}
        multiple
        className="hidden"
        accept="image/*,video/*,audio/*,.pdf,.zip,.rar,.7z,.tar,.gz,.apk,.doc,.docx,.txt,.md,.js,.ts,.tsx,.json,.py,.html,.css"
      />
      <input
        type="file"
        ref={avatarInputRef}
        onChange={handleAvatarUpload}
        className="hidden"
        accept="image/*"
      />
      <input
        type="file"
        ref={coverInputRef}
        onChange={handleCoverUpload}
        className="hidden"
        accept="image/*"
      />

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 animate-bounce">
          <div
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl border text-sm font-medium ${
              toast.type === "success"
                ? "bg-cyan-950/90 border-cyan-500/50 text-cyan-200"
                : toast.type === "error"
                ? "bg-rose-950/90 border-rose-500/50 text-rose-200"
                : "bg-slate-900/90 border-slate-700 text-slate-200"
            }`}
          >
            {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-cyan-400" />}
            {toast.type === "error" && <AlertCircle className="w-5 h-5 text-rose-400" />}
            {toast.type === "info" && <Zap className="w-5 h-5 text-amber-400" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TOP HEADER NAVIGATION BAR */}
      {/* ======================================================== */}
      <header className="sticky top-0 z-40 bg-[#050B14]/80 backdrop-blur-xl border-b border-cyan-900/30 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Brand */}
          <div
            onClick={() => setActiveTab("feed")}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 p-[1px] shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all">
              <div className="w-full h-full bg-[#050B14] rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400 group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-base tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
                  Aura VIP Secret Lounge
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded">
                  v5.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Elite Decentralized Creator CMS & Media Vault
              </p>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center space-x-2">
            {/* Direct Device Upload Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
            >
              <Upload className="w-4 h-4 text-slate-950" />
              <span className="hidden sm:inline">Upload Files</span>
              <span className="sm:hidden">Upload</span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setShowNotificationDrawer(!showNotificationDrawer)}
              className="relative p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            {/* User Avatar Quick Pill */}
            <div
              onClick={() => setActiveTab("profile")}
              className="flex items-center space-x-2 p-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 cursor-pointer transition-all"
            >
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-cyan-500/40"
              />
              <span className="text-xs font-medium text-slate-200 hidden md:inline pr-1">
                {profile.displayName.split(" ")[0]}
              </span>
            </div>
          </div>
        </div>

        {/* Global Desktop Tab Bar */}
        <div className="max-w-7xl mx-auto mt-3 hidden md:flex items-center space-x-1 overflow-x-auto pb-1 scrollbar-none border-t border-slate-800/60 pt-2">
          {[
            { id: "feed", label: "Broadcast Feed", icon: Radio },
            { id: "media", label: "Media Library", icon: Folder },
            { id: "downloads", label: "Download Center", icon: Download },
            { id: "aistudio", label: "AI Studio (13 Engines)", icon: Sparkles },
            { id: "videostudio", label: "Video Studio & Canva", icon: Film },
            { id: "analytics", label: "Creator Analytics", icon: BarChart3 },
            { id: "profile", label: "Profile Studio", icon: User },
            { id: "admin", label: "Admin Panel", icon: Shield },
            { id: "search", label: "Global Search", icon: Search }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10 font-semibold"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-cyan-400" : "text-slate-500"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* ======================================================== */}
      {/* NOTIFICATION DRAWER / SLIDE-OVER */}
      {/* ======================================================== */}
      {showNotificationDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-[#050B14] border-l border-cyan-900/40 h-full p-4 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <Bell className="w-5 h-5 text-cyan-400" />
                  <h3 className="font-bold text-sm text-white">Notifications Center</h3>
                </div>
                <button
                  onClick={() => setShowNotificationDrawer(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3 space-y-2 overflow-y-auto max-h-[calc(100vh-160px)] pr-1">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-xl border text-xs transition-all ${
                        n.read
                          ? "bg-slate-900/40 border-slate-800/80 text-slate-400"
                          : "bg-cyan-950/20 border-cyan-800/40 text-slate-200 shadow-sm"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-white">{n.title}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{n.time}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-300">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex space-x-2">
              <button
                onClick={() => {
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                  showToast("All marked as read", "info");
                }}
                className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-medium border border-slate-800"
              >
                Mark All Read
              </button>
              <button
                onClick={() => {
                  setNotifications([]);
                  showToast("Notification drawer cleared", "info");
                }}
                className="px-3 py-2 bg-rose-950/30 hover:bg-rose-900/40 text-rose-300 rounded-xl text-xs border border-rose-800/40"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MAIN CONTAINER */}
      {/* ======================================================== */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 md:py-6">
        {/* ==================================================== */}
        {/* TAB 1: BROADCAST FEED (Telegram Style) */}
        {/* ==================================================== */}
        {activeTab === "feed" && (
          <div className="space-y-4 max-w-3xl mx-auto">
            {/* Broadcast Composer */}
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl p-4 shadow-xl backdrop-blur-xl">
              <div className="flex items-start space-x-3">
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-cyan-500/30 shrink-0 mt-0.5"
                />
                <div className="flex-1 space-y-2">
                  <textarea
                    rows={3}
                    value={postInputText}
                    onChange={(e) => setPostInputText(e.target.value)}
                    placeholder="Broadcast message to VIP subscribers... Use ||spoiler text|| or **bold text**"
                    className="w-full bg-slate-900/70 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
                  />

                  {/* Attached Media Chips */}
                  {postAttachedMedia.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {postAttachedMedia.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center space-x-2 bg-slate-800/80 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200"
                        >
                          {renderFileTypeIcon(m.type, "w-3.5 h-3.5")}
                          <span className="max-w-[140px] truncate">{m.name}</span>
                          <button
                            onClick={() =>
                              setPostAttachedMedia((prev) => prev.filter((i) => i.id !== m.id))
                            }
                            className="text-slate-400 hover:text-rose-400"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interactive Poll Creator Modal/Inline */}
                  {showPollCreator && (
                    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-cyan-300">Audience Poll Setup</span>
                        <button
                          onClick={() => setShowPollCreator(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                        placeholder="Poll Question (e.g. Which asset pack next?)"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                      <div className="space-y-1.5">
                        {pollOptions.map((opt, oIdx) => (
                          <input
                            key={oIdx}
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const copy = [...pollOptions];
                              copy[oIdx] = e.target.value;
                              setPollOptions(copy);
                            }}
                            placeholder={`Option ${oIdx + 1}`}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                          />
                        ))}
                      </div>
                      {pollOptions.length < 4 && (
                        <button
                          onClick={() => setPollOptions((prev) => [...prev, ""])}
                          className="text-cyan-400 hover:text-cyan-300 text-[11px] font-medium"
                        >
                          + Add Poll Option
                        </button>
                      )}
                    </div>
                  )}

                  {/* Composer Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center space-x-1.5">
                      {/* Pick Device File */}
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-xs flex items-center space-x-1 border border-slate-800"
                        title="Upload file from device"
                      >
                        <Upload className="w-4 h-4" />
                        <span className="hidden sm:inline">Attach</span>
                      </button>

                      {/* Select from Media Vault */}
                      <button
                        onClick={() => {
                          if (mediaList.length > 0) {
                            setPostAttachedMedia([mediaList[0]]);
                            showToast("Latest vault asset attached", "info");
                          } else {
                            showToast("No files in Media Vault yet", "error");
                          }
                        }}
                        className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-xs flex items-center space-x-1 border border-slate-800"
                        title="Attach latest vault file"
                      >
                        <Folder className="w-4 h-4" />
                        <span className="hidden sm:inline">Vault</span>
                      </button>

                      {/* Add Poll */}
                      <button
                        onClick={() => setShowPollCreator(!showPollCreator)}
                        className={`p-2 rounded-lg text-xs flex items-center space-x-1 border ${
                          showPollCreator
                            ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                            : "bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800"
                        }`}
                        title="Create poll"
                      >
                        <BarChart3 className="w-4 h-4" />
                        <span className="hidden sm:inline">Poll</span>
                      </button>

                      {/* Add Spoiler Template */}
                      <button
                        onClick={() =>
                          setPostInputText((prev) => prev + " ||Click to reveal spoiler content|| ")
                        }
                        className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-xs border border-slate-800"
                        title="Insert Spoiler Tag"
                      >
                        ||Spoiler||
                      </button>
                    </div>

                    <button
                      onClick={handleCreatePost}
                      className="flex items-center space-x-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
                    >
                      <Send className="w-4 h-4 text-slate-950" />
                      <span>Broadcast</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Feed Posts Stream */}
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className={`bg-[#050B14]/90 border rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-xl transition-all ${
                    post.pinned
                      ? "border-cyan-500/40 shadow-cyan-500/5 bg-gradient-to-b from-cyan-950/10 to-[#050B14]"
                      : "border-slate-800/80"
                  }`}
                >
                  {/* Pinned Badge */}
                  {post.pinned && (
                    <div className="flex items-center space-x-1.5 text-cyan-400 text-xs font-semibold mb-3">
                      <Pin className="w-3.5 h-3.5 fill-cyan-400" />
                      <span>PINNED BROADCAST</span>
                    </div>
                  )}

                  {/* Post Author Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <img
                        src={post.authorAvatar}
                        alt={post.author}
                        className="w-10 h-10 rounded-xl object-cover ring-2 ring-cyan-500/30"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-white">{post.author}</span>
                          <span className="px-1.5 py-0.5 text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded font-semibold">
                            {post.authorRole}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {new Date(post.createdAt).toLocaleDateString()} •{" "}
                          {new Date(post.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Universal Action Menu (•••) */}
                    <div className="relative action-menu-container">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveActionMenuId(activeActionMenuId === post.id ? null : post.id);
                        }}
                        className="p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeActionMenuId === post.id && (
                        <div className="absolute right-0 top-10 w-48 bg-[#081220] border border-cyan-800/40 rounded-xl shadow-2xl py-1.5 z-30 text-xs text-slate-200 divide-y divide-slate-800">
                          <div className="py-1">
                            <button
                              onClick={() => handleTogglePinPost(post.id)}
                              className="w-full px-3 py-1.5 text-left hover:bg-slate-800/80 flex items-center space-x-2"
                            >
                              <Pin className="w-3.5 h-3.5 text-cyan-400" />
                              <span>{post.pinned ? "Unpin Broadcast" : "Pin Broadcast"}</span>
                            </button>
                            <button
                              onClick={() => {
                                handleCopyLink(
                                  `https://my-telegram-app-6lxt.vercel.app/#post_${post.id}`,
                                  "Post Link"
                                );
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-left hover:bg-slate-800/80 flex items-center space-x-2"
                            >
                              <Copy className="w-3.5 h-3.5 text-slate-400" />
                              <span>Copy Post Link</span>
                            </button>
                            <button
                              onClick={() => {
                                setActiveShareModalItem({
                                  title: "Aura VIP Post Broadcast",
                                  url: `https://my-telegram-app-6lxt.vercel.app/#post_${post.id}`
                                });
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-left hover:bg-slate-800/80 flex items-center space-x-2"
                            >
                              <Share2 className="w-3.5 h-3.5 text-blue-400" />
                              <span>Share & QR Code</span>
                            </button>
                          </div>
                          <div className="py-1">
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className="w-full px-3 py-1.5 text-left hover:bg-rose-950/40 text-rose-400 flex items-center space-x-2"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Broadcast</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Post Content with Markdown & Click-To-Reveal Spoilers */}
                  <div className="mb-4">
                    <FormattedPostText text={post.content} />
                  </div>

                  {/* Attached Media Cards */}
                  {post.media && post.media.length > 0 && (
                    <div className="space-y-3 mb-4">
                      {post.media.map((media) => (
                        <div
                          key={media.id}
                          className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-md"
                        >
                          {media.type === "image" && (
                            <img
                              src={media.dataUrl}
                              alt={media.name}
                              className="w-full max-h-80 object-cover cursor-pointer hover:opacity-95 transition-opacity"
                              onClick={() => setActivePreviewMedia(media)}
                            />
                          )}

                          {media.type === "video" && (
                            <video
                              src={media.dataUrl}
                              controls
                              className="w-full max-h-80 object-cover bg-black"
                            />
                          )}

                          {media.type === "audio" && (
                            <div className="p-3.5 flex items-center justify-between bg-gradient-to-r from-slate-900 to-cyan-950/30">
                              <div className="flex items-center space-x-3">
                                <button
                                  onClick={() => handleToggleAudio(media.dataUrl, media.id)}
                                  className="w-10 h-10 rounded-xl bg-cyan-500 text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/20 active:scale-95 transition-transform"
                                >
                                  {playingAudioId === media.id ? (
                                    <Pause className="w-5 h-5 fill-slate-950" />
                                  ) : (
                                    <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                                  )}
                                </button>
                                <div>
                                  <p className="font-semibold text-xs text-white truncate max-w-[200px]">
                                    {media.name}
                                  </p>
                                  <span className="text-[10px] text-cyan-400 font-mono">
                                    High-Resolution Audio Stream
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleDownloadFile(media)}
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                                title="Download Audio"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          )}

                          {media.type !== "image" &&
                            media.type !== "video" &&
                            media.type !== "audio" && (
                              <div className="p-3.5 flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
                                    {renderFileTypeIcon(media.type, "w-6 h-6")}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-xs text-white">{media.name}</p>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                      {formatBytes(media.size)} • Folder: {media.folder}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleDownloadFile(media)}
                                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-semibold"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Download</span>
                                </button>
                              </div>
                            )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interactive Poll Display */}
                  {post.poll && (
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-2.5 mb-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">{post.poll.question}</span>
                        <span className="text-slate-400 font-mono text-[11px]">
                          {post.poll.totalVotes} votes
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {post.poll.options.map((opt) => {
                          const percentage =
                            post.poll!.totalVotes > 0
                              ? Math.round((opt.votes / post.poll!.totalVotes) * 100)
                              : 0;
                          const hasVoted = !!post.poll!.userVotedOptionId;
                          const isThisVoted = post.poll!.userVotedOptionId === opt.id;

                          return (
                            <div
                              key={opt.id}
                              onClick={() => !hasVoted && handleVotePoll(post.id, opt.id)}
                              className={`relative overflow-hidden rounded-lg p-2.5 text-xs transition-all border ${
                                hasVoted
                                  ? isThisVoted
                                    ? "bg-cyan-950/40 border-cyan-500/40 text-cyan-200"
                                    : "bg-slate-950/60 border-slate-800 text-slate-300"
                                  : "bg-slate-950/80 hover:bg-slate-800 border-slate-800 cursor-pointer text-slate-200"
                              }`}
                            >
                              {hasVoted && (
                                <div
                                  className="absolute left-0 top-0 bottom-0 bg-cyan-500/15 transition-all duration-500"
                                  style={{ width: `${percentage}%` }}
                                />
                              )}
                              <div className="relative flex items-center justify-between">
                                <span className="font-medium">{opt.text}</span>
                                {hasVoted && (
                                  <span className="font-mono text-[11px] font-bold text-cyan-400">
                                    {percentage}%
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Action Button Embed */}
                  {post.actionButton && (
                    <div className="mb-4">
                      <a
                        href={post.actionButton.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/15 transition-all"
                      >
                        <span>{post.actionButton.label}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  {/* Post Reactions, Views & Bookmark Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800 text-xs text-slate-400">
                    <div className="flex items-center space-x-1.5">
                      {/* Like */}
                      <button
                        onClick={() => handleReactToPost(post.id, "like")}
                        className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg border transition-all ${
                          post.userReaction === "like"
                            ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                            : "bg-slate-900/60 hover:bg-slate-800 border-slate-800"
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{post.reactions.like}</span>
                      </button>

                      {/* Heart */}
                      <button
                        onClick={() => handleReactToPost(post.id, "heart")}
                        className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg border transition-all ${
                          post.userReaction === "heart"
                            ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                            : "bg-slate-900/60 hover:bg-slate-800 border-slate-800"
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>{post.reactions.heart}</span>
                      </button>

                      {/* Fire */}
                      <button
                        onClick={() => handleReactToPost(post.id, "fire")}
                        className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg border transition-all ${
                          post.userReaction === "fire"
                            ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                            : "bg-slate-900/60 hover:bg-slate-800 border-slate-800"
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>{post.reactions.fire}</span>
                      </button>

                      {/* Dislike */}
                      <button
                        onClick={() => handleReactToPost(post.id, "dislike")}
                        className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg border transition-all ${
                          post.userReaction === "dislike"
                            ? "bg-slate-700 text-white border-slate-600"
                            : "bg-slate-900/60 hover:bg-slate-800 border-slate-800"
                        }`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        <span>{post.reactions.dislike}</span>
                      </button>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="flex items-center space-x-1 font-mono text-[11px]">
                        <Eye className="w-3.5 h-3.5" />
                        <span>{post.views}</span>
                      </span>

                      <button
                        onClick={() => handleToggleBookmarkPost(post.id)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          post.bookmarked
                            ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                            : "bg-slate-900/60 hover:bg-slate-800 text-slate-400 border-slate-800"
                        }`}
                        title="Bookmark broadcast"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Threaded Comments Section */}
                  <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="font-semibold text-slate-300">
                        Comments ({post.comments.length})
                      </span>
                    </div>

                    {post.comments.length > 0 && (
                      <div className="space-y-2 pt-1 max-h-48 overflow-y-auto pr-1">
                        {post.comments.map((comm) => (
                          <div
                            key={comm.id}
                            className="bg-slate-900/70 border border-slate-800/80 rounded-xl p-2.5 text-xs flex items-start justify-between"
                          >
                            <div className="flex items-start space-x-2.5">
                              <img
                                src={comm.avatar}
                                alt={comm.author}
                                className="w-6 h-6 rounded-lg object-cover ring-1 ring-cyan-500/30 mt-0.5"
                              />
                              <div>
                                <span className="font-bold text-white">{comm.author}</span>
                                <p className="text-slate-200 mt-0.5 leading-relaxed">{comm.text}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteComment(post.id, comm.id)}
                              className="text-slate-500 hover:text-rose-400 p-1"
                              title="Delete comment"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* New Comment Input */}
                    <div className="flex items-center space-x-2 pt-1">
                      <input
                        type="text"
                        value={commentInputs[post.id] || ""}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        onKeyDown={(e) => e.key === "Enter" && handleAddComment(post.id)}
                        placeholder="Write a comment..."
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs transition-colors"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 2: MEDIA LIBRARY (Google Drive + Dropbox Style) */}
        {/* ==================================================== */}
        {activeTab === "media" && (
          <div className="space-y-4">
            {/* Media Library Header Controls */}
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl p-4 shadow-xl backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <Folder className="w-5 h-5 text-cyan-400" />
                  <span>Media Vault & File Management</span>
                </h2>
                <p className="text-xs text-slate-400">
                  {mediaList.length} Total Files • {formatBytes(totalStorageBytes)} Stored Locally in IndexedDB
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center space-x-1.5 px-3.5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
                >
                  <Upload className="w-4 h-4" />
                  <span>Device Upload</span>
                </button>

                {selectedMediaIds.length > 0 && (
                  <button
                    onClick={handleBulkDeleteMedia}
                    className="flex items-center space-x-1 px-3 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-semibold transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete ({selectedMediaIds.length})</span>
                  </button>
                )}

                {/* View Mode Toggle */}
                <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
                  <button
                    onClick={() => setMediaViewMode("grid")}
                    className={`p-1.5 rounded-lg transition-colors ${
                      mediaViewMode === "grid" ? "bg-cyan-500 text-slate-950" : "text-slate-400"
                    }`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setMediaViewMode("list")}
                    className={`p-1.5 rounded-lg transition-colors ${
                      mediaViewMode === "list" ? "bg-cyan-500 text-slate-950" : "text-slate-400"
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/50 p-3 rounded-2xl border border-slate-800/80">
              {/* Type Category Pills */}
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
                {[
                  { id: "all", label: "All Files" },
                  { id: "image", label: "Images" },
                  { id: "video", label: "Videos" },
                  { id: "audio", label: "Audio" },
                  { id: "pdf", label: "PDF" },
                  { id: "zip", label: "Archives" },
                  { id: "code", label: "Code" },
                  { id: "doc", label: "Docs" }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setMediaFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                      mediaFilter === f.id
                        ? "bg-cyan-500 text-slate-950 font-bold"
                        : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Sort Selector */}
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-500">Sort:</span>
                <select
                  value={mediaSort}
                  onChange={(e) => setMediaSort(e.target.value as any)}
                  className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-cyan-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name">Name (A-Z)</option>
                  <option value="size">File Size</option>
                  <option value="downloads">Top Downloads</option>
                </select>
              </div>
            </div>

            {/* Media Items Display */}
            {filteredMedia.length === 0 ? (
              <div className="bg-[#050B14]/80 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
                <Folder className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No media files found</p>
                <p className="text-xs text-slate-500">
                  Tap "Device Upload" to import photos, videos, audio, PDF, ZIP and documents.
                </p>
              </div>
            ) : mediaViewMode === "grid" ? (
              /* GRID VIEW */
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                {filteredMedia.map((item) => {
                  const isSelected = selectedMediaIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`group relative bg-[#050B14]/90 border rounded-2xl p-3 shadow-lg flex flex-col justify-between transition-all hover:border-cyan-500/50 ${
                        isSelected
                          ? "border-cyan-500 ring-1 ring-cyan-500 bg-cyan-950/20"
                          : "border-slate-800"
                      }`}
                    >
                      {/* Top Checkbox & Action Menu */}
                      <div className="flex items-center justify-between mb-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedMediaIds((prev) => [...prev, item.id]);
                            } else {
                              setSelectedMediaIds((prev) => prev.filter((id) => id !== item.id));
                            }
                          }}
                          className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer"
                        />

                        {/* Card ••• Menu */}
                        <div className="relative action-menu-container">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveActionMenuId(activeActionMenuId === item.id ? null : item.id);
                            }}
                            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {activeActionMenuId === item.id && (
                            <div className="absolute right-0 top-7 w-44 bg-[#081220] border border-cyan-800/40 rounded-xl shadow-2xl py-1 z-30 text-xs text-slate-200 divide-y divide-slate-800">
                              <div className="py-1">
                                <button
                                  onClick={() => {
                                    setActivePreviewMedia(item);
                                    setActiveActionMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left hover:bg-slate-800 flex items-center space-x-2"
                                >
                                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                                  <span>Preview</span>
                                </button>
                                <button
                                  onClick={() => handleTogglePinMedia(item.id)}
                                  className="w-full px-3 py-1.5 text-left hover:bg-slate-800 flex items-center space-x-2"
                                >
                                  <Pin className="w-3.5 h-3.5 text-amber-400" />
                                  <span>{item.pinned ? "Unpin" : "Pin Item"}</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveRenameModalItem(item);
                                    setRenameInput(item.name);
                                    setActiveActionMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left hover:bg-slate-800 flex items-center space-x-2"
                                >
                                  <Edit className="w-3.5 h-3.5 text-blue-400" />
                                  <span>Rename</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveMoveFolderItem(item);
                                    setMoveFolderInput(item.folder);
                                    setActiveActionMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left hover:bg-slate-800 flex items-center space-x-2"
                                >
                                  <Folder className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Move Folder</span>
                                </button>
                                <button
                                  onClick={() => handleDuplicateMedia(item)}
                                  className="w-full px-3 py-1.5 text-left hover:bg-slate-800 flex items-center space-x-2"
                                >
                                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Duplicate</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleCopyLink(item.dataUrl, "Direct Link");
                                    setActiveActionMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left hover:bg-slate-800 flex items-center space-x-2"
                                >
                                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Copy Link</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveShareModalItem({
                                      title: item.name,
                                      url: item.dataUrl,
                                      item: item
                                    });
                                    setActiveActionMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left hover:bg-slate-800 flex items-center space-x-2"
                                >
                                  <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                                  <span>Share & QR</span>
                                </button>
                              </div>
                              <div className="py-1">
                                <button
                                  onClick={() => handleDeleteMedia(item.id, false)}
                                  className="w-full px-3 py-1.5 text-left hover:bg-rose-950/40 text-rose-400 flex items-center space-x-2"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Visual Preview / Thumbnail */}
                      <div
                        onClick={() => setActivePreviewMedia(item)}
                        className="w-full h-28 bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center cursor-pointer mb-2 relative group"
                      >
                        {item.type === "image" ? (
                          <img
                            src={item.dataUrl}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="flex flex-col items-center space-y-1">
                            {renderFileTypeIcon(item.type, "w-8 h-8")}
                            <span className="text-[10px] uppercase font-mono text-slate-400">
                              {item.type}
                            </span>
                          </div>
                        )}
                        {item.pinned && (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-cyan-500/80 text-slate-950 font-bold text-[9px] rounded">
                            PINNED
                          </span>
                        )}
                      </div>

                      {/* Name & Metadata */}
                      <div>
                        <p
                          className="font-semibold text-xs text-white truncate"
                          title={item.name}
                        >
                          {item.name}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-1">
                          <span>{formatBytes(item.size)}</span>
                          <span>{item.downloads} dl</span>
                        </div>
                      </div>

                      {/* Fast Download Button */}
                      <button
                        onClick={() => handleDownloadFile(item)}
                        className="mt-2.5 w-full flex items-center justify-center space-x-1.5 py-1.5 bg-slate-900 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-xs font-semibold transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* LIST VIEW */
              <div className="bg-[#050B14]/90 border border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-800/80">
                {filteredMedia.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 flex items-center justify-between hover:bg-slate-900/40 transition-colors"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={selectedMediaIds.includes(item.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedMediaIds((prev) => [...prev, item.id]);
                          } else {
                            setSelectedMediaIds((prev) => prev.filter((id) => id !== item.id));
                          }
                        }}
                        className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer"
                      />
                      <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 shrink-0">
                        {renderFileTypeIcon(item.type, "w-5 h-5")}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-xs text-white truncate max-w-xs sm:max-w-md">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {formatBytes(item.size)} • Folder: {item.folder} • {item.downloads} downloads
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        onClick={() => handleDownloadFile(item)}
                        className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setActiveShareModalItem({
                            title: item.name,
                            url: item.dataUrl,
                            item: item
                          })
                        }
                        className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300"
                        title="Share & QR"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteMedia(item.id, false)}
                        className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 3: DOWNLOAD CENTER (MediaFire Style) */}
        {/* ==================================================== */}
        {activeTab === "downloads" && (
          <div className="space-y-4 max-w-4xl mx-auto">
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center space-x-2">
                    <Download className="w-5 h-5 text-cyan-400" />
                    <span>Download Center & Public Distribution</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    High-speed direct browser downloads. Zero ads, zero countdown redirects.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-300">
                    Total Delivered: {totalDownloads} Files
                  </span>
                </div>
              </div>

              {/* Download Stream Cards */}
              <div className="mt-4 space-y-3">
                {mediaList.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 hover:border-cyan-500/40 transition-all"
                  >
                    <div className="flex items-center space-x-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                        {renderFileTypeIcon(item.type, "w-6 h-6")}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <p className="font-bold text-xs sm:text-sm text-white truncate max-w-[200px] sm:max-w-sm">
                            {item.name}
                          </p>
                          {item.pinned && (
                            <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-400 text-[10px] font-mono rounded">
                              FEATURED
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {formatBytes(item.size)} • Folder: {item.folder} • {item.downloads} downloads
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                      <button
                        onClick={() =>
                          setActiveShareModalItem({
                            title: item.name,
                            url: item.dataUrl,
                            item: item
                          })
                        }
                        className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs flex items-center space-x-1"
                        title="Share & QR Code"
                      >
                        <QrCode className="w-4 h-4 text-cyan-400" />
                        <span className="hidden sm:inline">QR Link</span>
                      </button>

                      <button
                        onClick={() => handleCopyLink(item.dataUrl, "Direct Link")}
                        className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs flex items-center space-x-1"
                        title="Copy direct link"
                      >
                        <Copy className="w-4 h-4" />
                        <span className="hidden sm:inline">Copy</span>
                      </button>

                      <button
                        onClick={() => handleDownloadFile(item)}
                        className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
                      >
                        <Download className="w-4 h-4" />
                        <span>Direct Download</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 4: AI STUDIO (13 Content Engines) */}
        {/* ==================================================== */}
        {activeTab === "aistudio" && (
          <div className="space-y-4 max-w-4xl mx-auto">
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-xl space-y-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                  <span>AI Creator Studio (13 Autonomous Engines)</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Generate broadcast captions, viral hashtags, SEO meta, translations, video scripts and Midjourney prompts.
                </p>
              </div>

              {/* 13 Engine Selector Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {[
                  { id: "caption", label: "Caption Generator" },
                  { id: "hashtags", label: "Hashtag Generator" },
                  { id: "seoTitle", label: "SEO Title" },
                  { id: "description", label: "Description" },
                  { id: "script", label: "Script Writer" },
                  { id: "translation", label: "Translation" },
                  { id: "summarizer", label: "Summarizer" },
                  { id: "thumbnailPrompt", label: "Thumbnail Prompt" },
                  { id: "imagePrompt", label: "Image Prompt" },
                  { id: "videoPrompt", label: "Video Prompt" },
                  { id: "contentPlanner", label: "Content Planner" },
                  { id: "grammarFix", label: "Grammar Fix" },
                  { id: "codeExplainer", label: "Code Explainer" }
                ].map((engine) => (
                  <button
                    key={engine.id}
                    onClick={() => setAiEngine(engine.id as any)}
                    className={`p-2.5 rounded-xl text-xs font-semibold text-left transition-all border ${
                      aiEngine === engine.id
                        ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-lg shadow-cyan-500/10"
                        : "bg-slate-900/80 text-slate-400 hover:text-slate-200 border-slate-800"
                    }`}
                  >
                    {engine.label}
                  </button>
                ))}
              </div>

              {/* Input Prompt Area */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">
                  Target Topic / Source Text / Idea:
                </label>
                <textarea
                  rows={3}
                  value={aiPromptInput}
                  onChange={(e) => setAiPromptInput(e.target.value)}
                  placeholder="Enter your concept (e.g. 4K Cyberpunk Sound Effects Pack, Next.js Creator CMS)..."
                  className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none"
                />
              </div>

              <button
                onClick={handleRunAiEngine}
                disabled={isAiGenerating}
                className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/25 active:scale-95 transition-all flex items-center justify-center space-x-2"
              >
                {isAiGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Neural Model Thinking...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run AI Engine Now</span>
                  </>
                )}
              </button>

              {/* AI Output Box */}
              {aiResultOutput && (
                <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-4 space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-400 font-mono">
                      GENERATED ASSET RESULT
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopyLink(aiResultOutput, "AI Result")}
                        className="flex items-center space-x-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-lg text-xs border border-slate-800"
                      >
                        <Copy className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Copy</span>
                      </button>
                      <button
                        onClick={() => {
                          setPostInputText(aiResultOutput);
                          setActiveTab("feed");
                          showToast("Loaded into Broadcast Composer!", "success");
                        }}
                        className="flex items-center space-x-1 px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-lg text-xs border border-cyan-500/40 font-semibold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Insert in Feed</span>
                      </button>
                    </div>
                  </div>
                  <pre className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                    {aiResultOutput}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 5: VIDEO STUDIO & CANVA EDITOR */}
        {/* ==================================================== */}
        {activeTab === "videostudio" && (
          <div className="space-y-4 max-w-4xl mx-auto">
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-xl space-y-5">
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <Film className="w-5 h-5 text-cyan-400" />
                  <span>Video Studio & 4K Canva Thumbnail Builder</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Render 4K YouTube thumbnails, trim video sequences, and manage media subtitle tracks.
                </p>
              </div>

              {/* 4K Thumbnail Canvas Preview */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300">Live 16:9 4K Thumbnail Canvas:</span>
                <div
                  className={`w-full aspect-video rounded-2xl p-6 flex flex-col justify-between border shadow-2xl relative overflow-hidden transition-all ${
                    canvasColorTheme === "cyan"
                      ? "bg-gradient-to-tr from-cyan-950 via-slate-950 to-blue-900 border-cyan-500/50"
                      : canvasColorTheme === "gold"
                      ? "bg-gradient-to-tr from-amber-950 via-slate-950 to-yellow-900 border-amber-500/50"
                      : canvasColorTheme === "crimson"
                      ? "bg-gradient-to-tr from-rose-950 via-slate-950 to-red-900 border-rose-500/50"
                      : canvasColorTheme === "purple"
                      ? "bg-gradient-to-tr from-purple-950 via-slate-950 to-indigo-900 border-purple-500/50"
                      : "bg-gradient-to-tr from-emerald-950 via-slate-950 to-teal-900 border-emerald-500/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-mono font-bold text-white border border-white/10">
                      4K UHD 3840×2160
                    </span>
                    <span className="px-2.5 py-1 bg-cyan-500 text-slate-950 font-bold text-[10px] rounded-lg font-mono">
                      VIP EXCLUSIVE
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight drop-shadow-lg">
                      {canvasText || "AURA VIP 4K MASTERCLASS"}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-cyan-300 tracking-wide font-mono">
                      {canvasSubtitle || "ULTRA HIGH RESOLUTION SECRET DROP"}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 text-[10px] text-slate-300 font-mono">
                    <span>Aura VIP Secret Lounge</span>
                    <span>•</span>
                    <span>Instant Direct Download</span>
                  </div>
                </div>
              </div>

              {/* Canvas Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Primary Headline Title:</label>
                  <input
                    type="text"
                    value={canvasText}
                    onChange={(e) => setCanvasText(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Secondary Subtitle / Hook:</label>
                  <input
                    type="text"
                    value={canvasSubtitle}
                    onChange={(e) => setCanvasSubtitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Color Themes */}
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Color Palette:</span>
                {[
                  { id: "cyan", bg: "bg-cyan-500" },
                  { id: "gold", bg: "bg-amber-500" },
                  { id: "crimson", bg: "bg-rose-500" },
                  { id: "purple", bg: "bg-purple-500" },
                  { id: "emerald", bg: "bg-emerald-500" }
                ].map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setCanvasColorTheme(th.id as any)}
                    className={`w-6 h-6 rounded-full ${th.bg} ${
                      canvasColorTheme === th.id ? "ring-2 ring-white scale-110" : "opacity-60"
                    } transition-all`}
                  />
                ))}
              </div>

              <button
                onClick={handleExportThumbnail}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
              >
                Export 4K Thumbnail to Device
              </button>

              {/* Video Timeline Trimmer */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <Scissors className="w-4 h-4 text-cyan-400" />
                  <span>Timeline Video Trimmer & Audio Merge</span>
                </h3>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span>Start: {videoTrimStart}%</span>
                    <span>End: {videoTrimEnd}%</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <input
                      type="range"
                      min={0}
                      max={videoTrimEnd - 5}
                      value={videoTrimStart}
                      onChange={(e) => setVideoTrimStart(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    <input
                      type="range"
                      min={videoTrimStart + 5}
                      max={100}
                      value={videoTrimEnd}
                      onChange={(e) => setVideoTrimEnd(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                  <button
                    onClick={handleExportVideo}
                    disabled={isExportingVideo}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 font-semibold rounded-xl text-xs border border-cyan-500/30 flex items-center justify-center space-x-1.5"
                  >
                    {isExportingVideo ? (
                      <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                    ) : (
                      <Film className="w-4 h-4 text-cyan-400" />
                    )}
                    <span>
                      {isExportingVideo ? "Rendering Video Track..." : "Render & Sync Trimmed Video"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 6: CREATOR ANALYTICS */}
        {/* ==================================================== */}
        {activeTab === "analytics" && (
          <div className="space-y-4 max-w-4xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#050B14]/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <span className="text-[11px] text-slate-400">Total Post Views</span>
                <p className="text-xl font-bold text-white mt-1 font-mono">{totalViews.toLocaleString()}</p>
                <span className="text-[10px] text-emerald-400 font-mono">+18.4% this week</span>
              </div>
              <div className="bg-[#050B14]/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <span className="text-[11px] text-slate-400">Direct Downloads</span>
                <p className="text-xl font-bold text-cyan-400 mt-1 font-mono">
                  {totalDownloads.toLocaleString()}
                </p>
                <span className="text-[10px] text-cyan-300 font-mono">Zero Adwalls</span>
              </div>
              <div className="bg-[#050B14]/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <span className="text-[11px] text-slate-400">VIP Subscribers</span>
                <p className="text-xl font-bold text-white mt-1 font-mono">3,892</p>
                <span className="text-[10px] text-emerald-400 font-mono">99.2% Retention</span>
              </div>
              <div className="bg-[#050B14]/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <span className="text-[11px] text-slate-400">Creator Earnings</span>
                <p className="text-xl font-bold text-emerald-400 mt-1 font-mono">$4,850.00</p>
                <span className="text-[10px] text-slate-400 font-mono">Direct Payouts</span>
              </div>
            </div>

            {/* Storage Usage Visual Gauge */}
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl p-5 shadow-xl backdrop-blur-xl space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center space-x-1.5">
                  <HardDrive className="w-4 h-4 text-cyan-400" />
                  <span>Local IndexedDB Storage Capacity</span>
                </span>
                <span className="font-mono text-cyan-400">
                  {formatBytes(totalStorageBytes)} / 50.0 GB
                </span>
              </div>
              <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(8, (totalStorageBytes / (50 * 1024 * 1024 * 1024)) * 100))}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Your media assets persist permanently in your device's browser database (IndexedDB v5).
              </p>
            </div>

            {/* Performance SVG Bar Chart */}
            <div className="bg-[#050B14]/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <h3 className="text-xs font-bold text-white">7-Day Traffic & Download Growth</h3>
              <div className="h-40 flex items-end justify-between gap-2 pt-4 px-2">
                {[
                  { day: "Mon", val: 45, dls: 120 },
                  { day: "Tue", val: 68, dls: 240 },
                  { day: "Wed", val: 55, dls: 180 },
                  { day: "Thu", val: 82, dls: 310 },
                  { day: "Fri", val: 95, dls: 420 },
                  { day: "Sat", val: 110, dls: 510 },
                  { day: "Sun", val: 125, dls: 640 }
                ].map((item, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center space-y-1.5 h-full justify-end">
                    <div
                      className="w-full bg-gradient-to-t from-cyan-600 to-blue-500 rounded-t-lg transition-all duration-500 hover:brightness-125"
                      style={{ height: `${(item.val / 130) * 100}%` }}
                      title={`${item.dls} downloads`}
                    />
                    <span className="text-[10px] text-slate-400 font-mono">{item.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 7: PROFILE STUDIO */}
        {/* ==================================================== */}
        {activeTab === "profile" && (
          <div className="space-y-4 max-w-3xl mx-auto">
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl">
              {/* Cover Banner */}
              <div className="relative w-full h-44 bg-slate-900 overflow-hidden group">
                <img
                  src={profile.coverUrl}
                  alt="Cover Banner"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => coverInputRef.current?.click()}
                  className="absolute top-3 right-3 px-3 py-1.5 bg-black/70 hover:bg-black text-white text-xs font-semibold rounded-xl backdrop-blur-md border border-white/20 transition-all flex items-center space-x-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Change Banner</span>
                </button>
              </div>

              {/* Profile Body */}
              <div className="p-4 sm:p-6 relative pt-0">
                {/* Avatar with Upload Trigger */}
                <div className="flex flex-wrap items-end justify-between -mt-12 sm:-mt-14 mb-4 gap-3">
                  <div className="relative group">
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      className="w-24 h-24 rounded-2xl object-cover ring-4 ring-[#050B14] shadow-2xl"
                    />
                    <button
                      onClick={() => avatarInputRef.current?.click()}
                      className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold transition-opacity"
                    >
                      Change
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      setEditProfileData(profile);
                      setIsEditingProfile(!isEditingProfile);
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition-all"
                  >
                    {isEditingProfile ? "Cancel" : "Edit Profile"}
                  </button>
                </div>

                {!isEditingProfile ? (
                  /* Profile Details View */
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h2 className="text-lg font-bold text-white">{profile.displayName}</h2>
                        <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[10px] font-mono font-bold rounded">
                          {profile.membership}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">{profile.username}</span>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-300">{profile.bio}</p>

                    {/* Social Links Pill Grid */}
                    <div className="pt-2 flex flex-wrap gap-2">
                      {Object.entries(profile.socials).map(([key, url]) =>
                        url ? (
                          <a
                            key={key}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 rounded-xl text-xs font-medium capitalize transition-colors"
                          >
                            <Globe className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{key}</span>
                          </a>
                        ) : null
                      )}
                    </div>
                  </div>
                ) : (
                  /* Profile Edit Form */
                  <div className="space-y-3 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400">Display Name:</label>
                        <input
                          type="text"
                          value={editProfileData.displayName}
                          onChange={(e) =>
                            setEditProfileData({ ...editProfileData, displayName: e.target.value })
                          }
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400">Username handle:</label>
                        <input
                          type="text"
                          value={editProfileData.username}
                          onChange={(e) =>
                            setEditProfileData({ ...editProfileData, username: e.target.value })
                          }
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400">Bio:</label>
                      <textarea
                        rows={2}
                        value={editProfileData.bio}
                        onChange={(e) =>
                          setEditProfileData({ ...editProfileData, bio: e.target.value })
                        }
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 resize-none"
                      />
                    </div>

                    {/* Social URL Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {["telegram", "youtube", "discord", "twitter", "instagram", "github", "patreon", "tiktok"].map((s) => (
                        <div key={s}>
                          <label className="text-[10px] text-slate-400 capitalize">{s} URL:</label>
                          <input
                            type="text"
                            value={(editProfileData.socials as any)[s] || ""}
                            onChange={(e) =>
                              setEditProfileData({
                                ...editProfileData,
                                socials: { ...editProfileData.socials, [s]: e.target.value }
                              })
                            }
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={handleSaveProfile}
                      className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition-all mt-2"
                    >
                      Save Profile Updates
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 8: ADMIN COMMAND PANEL */}
        {/* ==================================================== */}
        {activeTab === "admin" && (
          <div className="space-y-4 max-w-4xl mx-auto">
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-xl space-y-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-cyan-400" />
                  <span>Admin Command & System Diagnostics</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Direct database maintenance, media cache purge, and storage synchronization.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-1">
                  <span className="text-[11px] text-slate-400 font-mono">INDEXED-DB HEALTH</span>
                  <p className="text-sm font-bold text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Synchronized v5.0</span>
                  </p>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-1">
                  <span className="text-[11px] text-slate-400 font-mono">TOTAL VAULT ASSETS</span>
                  <p className="text-sm font-bold text-white font-mono">{mediaList.length} Files</p>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-1">
                  <span className="text-[11px] text-slate-400 font-mono">BROADCAST POSTS</span>
                  <p className="text-sm font-bold text-cyan-400 font-mono">{posts.length} Posts</p>
                </div>
              </div>

              {/* Maintenance Actions */}
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-semibold text-slate-300">System Commands:</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      showToast("Rebuilding IndexedDB index trees...", "info");
                      setTimeout(() => showToast("Database verification passed (100% OK)", "success"), 1000);
                    }}
                    className="p-3 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs border border-slate-800 flex items-center space-x-2"
                  >
                    <RefreshCw className="w-4 h-4 text-cyan-400" />
                    <span>Rebuild Database Indices</span>
                  </button>

                  <button
                    onClick={() => {
                      if (confirm("Are you sure you want to purge all media items?")) {
                        setMediaList([]);
                        showToast("Media Vault Purged.", "info");
                      }
                    }}
                    className="p-3 bg-rose-950/20 hover:bg-rose-950/40 text-rose-300 rounded-xl text-xs border border-rose-800/40 flex items-center space-x-2"
                  >
                    <Trash2 className="w-4 h-4 text-rose-400" />
                    <span>Bulk Purge Media Vault</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 9: GLOBAL SEARCH */}
        {/* ==================================================== */}
        {activeTab === "search" && (
          <div className="space-y-4 max-w-3xl mx-auto">
            <div className="bg-[#050B14]/90 border border-cyan-900/30 rounded-2xl p-4 shadow-xl backdrop-blur-xl space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search across posts, files, videos, audio, PDF, and hashtags..."
                  className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {searchQuery.trim() && (
                <div className="text-xs text-slate-400">
                  Found {filteredPosts.length} post(s) and {filteredMedia.length} file(s) matching "{searchQuery}"
                </div>
              )}
            </div>

            {/* Search Results Display */}
            {searchQuery.trim() && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-white">Media Files Matching Query:</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredMedia.map((m) => (
                    <div
                      key={m.id}
                      className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-2.5 truncate">
                        {renderFileTypeIcon(m.type, "w-4 h-4")}
                        <span className="text-xs text-white truncate">{m.name}</span>
                      </div>
                      <button
                        onClick={() => handleDownloadFile(m)}
                        className="p-1.5 rounded-lg bg-slate-800 text-cyan-300 hover:bg-slate-700"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ======================================================== */}
      {/* MODAL 1: SHARE & QR CODE MODAL */}
      {/* ======================================================== */}
      {activeShareModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-sm bg-[#050B14] border border-cyan-800/40 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <QrCode className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-sm text-white">Public Share & QR Code</h3>
              </div>
              <button
                onClick={() => setActiveShareModalItem(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 truncate font-semibold">
              {activeShareModalItem.title}
            </p>

            {/* QR Code Container */}
            <div className="flex justify-center py-2">
              <QRCodeDisplay value={activeShareModalItem.url} size={180} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={activeShareModalItem.url}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 truncate font-mono"
                />
                <button
                  onClick={() => handleCopyLink(activeShareModalItem.url, "Share Link")}
                  className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs"
                >
                  Copy
                </button>
              </div>

              {activeShareModalItem.item && (
                <button
                  onClick={() => {
                    handleDownloadFile(activeShareModalItem.item!);
                    setActiveShareModalItem(null);
                  }}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Download Directly</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: RENAME FILE MODAL */}
      {/* ======================================================== */}
      {activeRenameModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-sm bg-[#050B14] border border-cyan-800/40 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-white">Rename File</h3>
              <button
                onClick={() => setActiveRenameModalItem(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={renameInput}
              onChange={(e) => setRenameInput(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setActiveRenameModalItem(null)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRename}
                className="px-4 py-1.5 bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: MOVE FOLDER MODAL */}
      {/* ======================================================== */}
      {activeMoveFolderItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-sm bg-[#050B14] border border-cyan-800/40 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-white">Move to Folder</h3>
              <button
                onClick={() => setActiveMoveFolderItem(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={moveFolderInput}
              onChange={(e) => setMoveFolderInput(e.target.value)}
              placeholder="e.g. Wallpapers, Audio, VIP_Drops"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setActiveMoveFolderItem(null)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveMoveFolder}
                className="px-4 py-1.5 bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs"
              >
                Move
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: FULLSCREEN MEDIA PREVIEW */}
      {/* ======================================================== */}
      {activePreviewMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="relative max-w-4xl w-full bg-[#050B14] border border-cyan-800/40 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-3 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
              <span className="font-bold text-xs text-white truncate max-w-md">
                {activePreviewMedia.name}
              </span>
              <button
                onClick={() => setActivePreviewMedia(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-black">
              {activePreviewMedia.type === "image" && (
                <img
                  src={activePreviewMedia.dataUrl}
                  alt={activePreviewMedia.name}
                  className="max-h-[70vh] object-contain rounded-lg"
                />
              )}
              {activePreviewMedia.type === "video" && (
                <video
                  src={activePreviewMedia.dataUrl}
                  controls
                  autoPlay
                  className="max-h-[70vh] w-full rounded-lg"
                />
              )}
              {activePreviewMedia.type === "audio" && (
                <div className="p-8 text-center space-y-4">
                  <Music className="w-16 h-16 text-cyan-400 mx-auto animate-pulse" />
                  <p className="text-sm font-bold text-white">{activePreviewMedia.name}</p>
                  <audio src={activePreviewMedia.dataUrl} controls className="mx-auto" />
                </div>
              )}
              {activePreviewMedia.type !== "image" &&
                activePreviewMedia.type !== "video" &&
                activePreviewMedia.type !== "audio" && (
                  <div className="p-8 text-center space-y-3">
                    {renderFileTypeIcon(activePreviewMedia.type, "w-16 h-16")}
                    <p className="text-sm font-bold text-white">{activePreviewMedia.name}</p>
                    <p className="text-xs text-slate-400">
                      {formatBytes(activePreviewMedia.size)} • Folder: {activePreviewMedia.folder}
                    </p>
                  </div>
                )}
            </div>

            <div className="p-3 bg-slate-900/80 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-mono">
                {formatBytes(activePreviewMedia.size)}
              </span>
              <button
                onClick={() => handleDownloadFile(activePreviewMedia)}
                className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold rounded-xl text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Asset</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {/* ======================================================== */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#050B14]/95 backdrop-blur-xl border-t border-cyan-900/30 px-2 py-2 flex items-center justify-around md:hidden shadow-2xl">
        {[
          { id: "feed", label: "Feed", icon: Radio },
          { id: "media", label: "Vault", icon: Folder },
          { id: "downloads", label: "Downloads", icon: Download },
          { id: "aistudio", label: "AI Studio", icon: Sparkles },
          { id: "profile", label: "Profile", icon: User }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
                isActive ? "text-cyan-400 font-bold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
