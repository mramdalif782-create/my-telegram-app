"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Paperclip, Send, Download, Share2, Heart, Flame, ThumbsUp,
  FileText, Play, Pause, Trash2, Eye, CheckCircle2, Sparkles,
  Image as ImageIcon, Video as VideoIcon, Music, FileUp, X,
  Link as LinkIcon, Maximize2, MessageCircle, Mic, BarChart2,
  Settings, User, Shield, Bot, Palette, Bell, Clock, Bookmark,
  Camera, Check, ChevronRight, Globe, Wand2, ListChecks, Search,
  ZoomIn, ZoomOut, RotateCw, Reply, Forward, Edit3, Pin, Star,
  Compass, TrendingUp, Volume2, VolumeX, Copy, ExternalLink,
  ChevronDown, ChevronUp, Filter, Calendar, Layers, Award,
  Zap, Moon, Sun, Type, Grid, Eye as EyeIcon, Hash,
  ArrowUp, ArrowDown, RefreshCw, Upload, Save, Lock, Unlock,
  Users, Crown, Diamond, Gem, Monitor, Smartphone, Tablet,
  Globe2, Flame as FlameIcon, BookOpen, Headphones, Radio,
  Terminal, Code, Cpu, HardDrive, Wifi, WifiOff
} from "lucide-react";

// ==================== INDEXED DB ENGINE ====================
const DB_NAME = "TelegramUltraDB_v10";
const STORE_NAME = "ultra_data";

function openAppDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return;
    const req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbGet(key: string): Promise<any> {
  try {
    const db = await openAppDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : null);
      req.onerror = () => resolve(null);
    });
  } catch { return null; }
}

async function dbSet(key: string, value: any): Promise<void> {
  try {
    const db = await openAppDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put({ key, value });
  } catch (e) { console.error("DB Save Error", e); }
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
};

// ==================== SAFE URL DETECTOR ====================
const URL_REGEX = /(https?:\/\/[^\s<>"']+)/gi;

function detectUrls(text: string): { type: "text" | "link"; value: string; url?: string }[] {
  const parts: { type: "text" | "link"; value: string; url?: string }[] = [];
  let lastIndex = 0;
  let match;
  const regex = new RegExp(URL_REGEX);
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    const url = match[0];
    let safeUrl = url;
    if (!safeUrl.startsWith("https://") && !safeUrl.startsWith("http://")) {
      safeUrl = "https://" + safeUrl;
    }
    if (!safeUrl.match(/^(https?:\/\/)/i)) continue;
    if (safeUrl.match(/^(javascript:|data:|vbscript:)/i)) continue;
    parts.push({ type: "link", value: url, url: safeUrl });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ type: "text", value: text.slice(lastIndex) });
  }
  return parts;
}

function getLinkPreview(url: string): { icon: string; label: string; color: string } {
  const u = url.toLowerCase();
  if (u.includes("youtube.com") || u.includes("youtu.be")) return { icon: "🎬", label: "YouTube Video", color: "#FF0000" };
  if (u.includes("drive.google.com")) return { icon: "☁️", label: "Google Drive File", color: "#4285F4" };
  if (u.includes("github.com")) return { icon: "💻", label: "GitHub Repository", color: "#333" };
  if (u.includes("facebook.com")) return { icon: "👥", label: "Facebook Post", color: "#1877F2" };
  if (u.includes("instagram.com")) return { icon: "📷", label: "Instagram Post", color: "#E4405F" };
  if (u.includes("twitter.com") || u.includes("x.com")) return { icon: "🐦", label: "X (Twitter) Post", color: "#000" };
  if (u.includes("telegram.org") || u.includes("t.me")) return { icon: "✈️", label: "Telegram Link", color: "#2AABEE" };
  if (u.includes("dropbox.com")) return { icon: "📦", label: "Dropbox File", color: "#0061FF" };
  return { icon: "🔗", label: "External Link", color: "#5288C1" };
}

// ==================== EMOJI PICKER DATA ====================
const EMOJI_CATEGORIES = [
  { name: "Smileys", emojis: ["😀","😂","😍","🥰","😎","🤔","😱","🥺","😇","🤗","🔥","💀","👻","🎃","👁️","⚰️","🩸","🌙","⭐","✨"] },
  { name: "Horror", emojis: ["👻","💀","🦇","🕷️","🕸️","⚰️","🪦","🎃","👹","👺","🤡","😱","🩸","🔪","🏚️","🌑","🌫️","🕯️","📿","🪬"] },
  { name: "Nature", emojis: ["🌸","🌿","🍂","🍁","🌊","🌄","🌅","🏔️","🌲","🌺","🌙","⛈️","⚡","🌈","🔥","❄️","💧","🌟","✨","💫"] },
  { name: "Objects", emojis: ["📚","📖","📝","✏️","🎙️","🎧","🎬","📺","📱","💻","💾","📀","💿","🔮","⌚","🎮","📻","📷","🎥","📽️"] },
  { name: "Hearts", emojis: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💕","💖","💗","💓","💘","💝","💞","💟","♥️","💌","💒"] }
];

// ==================== DISCOVER CHANNELS ====================
const DISCOVER_CHANNELS = [
  { id: "d1", name: "Horror Nights HQ", avatar: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=150", subs: "2.4M", category: "Horror", verified: true },
  { id: "d2", name: "Japanese Folklore Archive", avatar: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=150", subs: "1.8M", category: "AI", verified: true },
  { id: "d3", name: "Midnight Audio Dramas", avatar: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=150", subs: "980K", category: "Music", verified: true },
  { id: "d4", name: "PDF Script Masters", avatar: "https://images.unsplash.com/photo-1516414447565-b14be0adf13e?w=150", subs: "1.2M", category: "PDF", verified: false },
  { id: "d5", name: "Cursed Cinema Club", avatar: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=150", subs: "3.1M", category: "Movie", verified: true },
  { id: "d6", name: "Deep Woods Hunters", avatar: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=150", subs: "670K", category: "Horror", verified: false },
  { id: "d7", name: "Bengali Shakchunni Tales", avatar: "https://images.unsplash.com/photo-1596727147705-61a532a659bd?w=150", subs: "540K", category: "Popular", verified: true },
  { id: "d8", name: "K-Drama Horror Series", avatar: "https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=150", subs: "2.2M", category: "Trending", verified: true },
  { id: "d9", name: "Alien Parasite Archives", avatar: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=150", subs: "890K", category: "AI", verified: false },
  { id: "d10", name: "Royal Creator Hub", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150", subs: "4.5M", category: "New", verified: true }
];

// ==================== TYPES ====================
interface Comment {
  id: string; author: string; avatar: string; text: string; time: string;
}

interface PollData {
  question: string;
  options: { text: string; votes: number }[];
  totalVotes: number;
  userVoted?: number;
  isQuiz?: boolean;
  correctOption?: number;
}

interface Post {
  id: string;
  author: string;
  avatar: string;
  time: string;
  views: string;
  content: string;
  file?: {
    name: string; size: string;
    type: "pdf" | "image" | "video" | "audio" | "cloud_video" | "file";
    dataUrl: string;
  };
  poll?: PollData;
  likes: number; loves: number; fires: number;
  userReaction?: string;
  comments: Comment[];
  isPinned?: boolean;
  isBookmarked?: boolean;
  replyTo?: { author: string; content: string };
  edited?: boolean;
  editHistory?: string[];
  forwarded?: boolean;
  tags?: string[];
  premiumLevel?: "gold" | "diamond" | "platinum" | "vip" | "creator";
}

interface UserProfile {
  displayName: string;
  username: string;
  bio: string;
  avatar: string;
  banner: string;
  isOnline: boolean;
  lastSeen: string;
  twoFactor: boolean;
  premiumLevel: "gold" | "diamond" | "platinum" | "vip" | "creator";
  activeDevices: string[];
}

// ==================== MAIN APP ====================
export default function TelegramUltraMaster() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"channel"|"search"|"analytics"|"ai"|"saved"|"profile"|"settings"|"discover">("channel");

  // Theme & Appearance
  const [currentTheme, setCurrentTheme] = useState<"dark"|"amoled"|"blue"|"purple"|"green"|"red">("dark");
  const [fontSize, setFontSize] = useState<"small"|"medium"|"large">("medium");
  const [fontFamily, setFontFamily] = useState<"sans"|"serif"|"mono"|"display">("sans");
  const [glassMode, setGlassMode] = useState(true);

  // Posts
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputText, setInputText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>(["Midnight Chronicles", "Horror PDF", "20h Series", "Folklore"]);

  // File Upload
  const [selectedFile, setSelectedFile] = useState<{
    file: File; name: string; sizeFormatted: string;
    type: "pdf"|"image"|"video"|"audio"|"file";
  } | null>(null);

  // Modals
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [cloudUrl, setCloudUrl] = useState("");
  const [cloudTitle, setCloudTitle] = useState("");
  const [cloudType, setCloudType] = useState<"cloud_video"|"pdf">("cloud_video");

  const [isPollModalOpen, setIsPollModalOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["",""]);
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [quizAnswerIdx, setQuizAnswerIdx] = useState(0);

  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [isContextMenuOpen, setIsContextMenuOpen] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ id: string; author: string; content: string } | null>(null);

  // Voice
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceTimer, setVoiceTimer] = useState(0);

  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>({
    displayName: "Aura Queen", username: "@aura_vip",
    bio: "👑 Creator of Folklore, Horror Stories & 20-Hour Mega Audio Dramas.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800",
    isOnline: true, lastSeen: "Just now", twoFactor: true,
    premiumLevel: "creator",
    activeDevices: ["Android Chrome (Current)", "Codespaces Workspace"]
  });

  // Channel Info
  const [channelInfo, setChannelInfo] = useState({
    name: "Aura VIP Secret Lounge", subscribers: "128,450",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800",
    description: "Official VIP channel for exclusive horror stories, folklore archives, PDFs and 20-hour video series.",
    rules: "1. Respect all community members.\n2. Do not re-upload VIP scripts without credits.\n3. Enjoy the midnight folklore experience!",
    inviteLink: "https://my-telegram-app-6lxt.vercel.app"
  });

  // Media
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [videoSpeed, setVideoSpeed] = useState(1);
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState("");
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [imageZoom, setImageZoom] = useState(1);
  const [imageRotation, setImageRotation] = useState(0);

  // AI
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Drag & Drop
  const [isDragOver, setIsDragOver] = useState(false);

  // Voice Search
  const [isVoiceSearchActive, setIsVoiceSearchActive] = useState(false);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // ==================== INIT ====================
  useEffect(() => {
    const init = async () => {
      const savedPosts = await dbGet("posts");
      const initialized = await dbGet("initialized");

      if (initialized && savedPosts !== null) {
        setPosts(savedPosts);
      } else {
        const welcome: Post[] = [{
          id: "post-welcome", author: "Aura Secret Lounge",
          avatar: channelInfo.avatar, time: "10:00 AM", views: "24.5K",
          content: "🌸 VIP ULTRA COMMUNITY HUB\n\nWelcome to our premium platform! Upload scripts, PDFs, voice recordings & 20-hour mega videos. Everything is permanently saved. Copy share links directly into YouTube pinned comments!\n\n🔗 https://my-telegram-app-6lxt.vercel.app",
          likes: 420, loves: 1250, fires: 890, isPinned: true,
          premiumLevel: "creator", tags: ["welcome", "vip"],
          comments: [{ id: "c1", author: "Natasha", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150", text: "This platform is absolutely incredible! 🔥", time: "10:15 AM" }]
        }, {
          id: "post-pdf-demo", author: "Aura Secret Lounge",
          avatar: channelInfo.avatar, time: "11:30 AM", views: "18.2K",
          content: "📑 EXCLUSIVE MASTER SCRIPT:\n'The Midnight Shrine & Bloodline Possession - Vol 1'\n\nDirect PDF attached below. Click to download!",
          file: { name: "Midnight_Possession_Vol1.pdf", size: "5.8 MB", type: "pdf", dataUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
          likes: 310, loves: 590, fires: 240, comments: [], tags: ["pdf", "horror"]
        }, {
          id: "post-video-demo", author: "Aura Secret Lounge",
          avatar: channelInfo.avatar, time: "01:00 PM", views: "34.8K",
          content: "🎬 20-HOUR ULTIMATE HORROR MARATHON\n\nHigh-speed cloud streaming link:\n🔗 https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
          file: { name: "20h_Horror_Marathon.mp4", size: "16.4 GB", type: "cloud_video", dataUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" },
          likes: 850, loves: 1920, fires: 1420, comments: [], tags: ["video", "20h", "horror"]
        }];
        setPosts(welcome);
        await dbSet("posts", welcome);
        await dbSet("initialized", true);
      }

      const savedTheme = await dbGet("theme");
      if (savedTheme) setCurrentTheme(savedTheme);
      const savedProfile = await dbGet("profile");
      if (savedProfile) setUserProfile(savedProfile);
      const savedFont = await dbGet("fontFamily");
      if (savedFont) setFontFamily(savedFont);
      const savedGlass = await dbGet("glassMode");
      if (savedGlass !== null) setGlassMode(savedGlass);

      setIsLoaded(true);
    };
    init();
  }, []);

  const updatePosts = useCallback((newPosts: Post[]) => {
    setPosts(newPosts);
    dbSet("posts", newPosts);
  }, []);

  const updateProfile = useCallback((p: UserProfile) => {
    setUserProfile(p);
    dbSet("profile", p);
  }, []);

  // ==================== KEYBOARD SHORTCUTS ====================
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "k") { e.preventDefault(); setActiveTab("search"); }
      if (e.ctrlKey && e.key === "n") { e.preventDefault(); setIsCloudModalOpen(true); }
      if (e.ctrlKey && e.key === "p") { e.preventDefault(); setIsPollModalOpen(true); }
      if (e.key === "Escape") { setIsEmojiPickerOpen(false); setIsContextMenuOpen(null); setLightboxImage(null); setIsEditModalOpen(null); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // ==================== FILE HANDLING ====================
  const handlePhoneFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) {
      alert("For files over 40MB, use the 🔗 Cloud / Drive Link button for unlimited streaming!");
      return;
    }
    let type: "pdf"|"image"|"video"|"audio"|"file" = "file";
    if (file.type.startsWith("image/")) type = "image";
    else if (file.type.startsWith("video/")) type = "video";
    else if (file.type.startsWith("audio/")) type = "audio";
    else if (file.type.includes("pdf")) type = "pdf";
    setSelectedFile({ file, name: file.name, sizeFormatted: (file.size/(1024*1024)).toFixed(1)+" MB", type });
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) { alert("File too large! Use Cloud/Drive link."); return; }
    let type: "pdf"|"image"|"video"|"audio"|"file" = "file";
    if (file.type.startsWith("image/")) type = "image";
    else if (file.type.startsWith("video/")) type = "video";
    else if (file.type.startsWith("audio/")) type = "audio";
    else if (file.type.includes("pdf")) type = "pdf";
    setSelectedFile({ file, name: file.name, sizeFormatted: (file.size/(1024*1024)).toFixed(1)+" MB", type });
  }, []);

  // ==================== PUBLISH ====================
  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    let fileData;
    if (selectedFile) {
      try {
        const b64 = await fileToBase64(selectedFile.file);
        fileData = { name: selectedFile.name, size: selectedFile.sizeFormatted, type: selectedFile.type, dataUrl: b64 };
      } catch {}
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const tags = (inputText.match(/#\w+/g) || []).map(t => t.slice(1));

    const newPost: Post = {
      id: "post-" + Date.now(), author: userProfile.displayName,
      avatar: userProfile.avatar, time: timeStr, views: "1",
      content: inputText.trim(), file: fileData,
      likes: 1, loves: 1, fires: 1, comments: [],
      replyTo: replyingTo ? { author: replyingTo.author, content: replyingTo.content } : undefined,
      tags: tags.length ? tags : undefined,
      premiumLevel: userProfile.premiumLevel
    };

    updatePosts([newPost, ...posts]);
    setInputText(""); setSelectedFile(null); setReplyingTo(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCloudSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudUrl.trim()) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newPost: Post = {
      id: "post-cloud-" + Date.now(), author: userProfile.displayName,
      avatar: userProfile.avatar, time: timeStr, views: "1",
      content: inputText.trim() || `🎬 ${cloudTitle || "20-Hour Exclusive Series"}`,
      file: { name: cloudTitle || "20h_Series.mp4", size: "Cloud Stream", type: cloudType, dataUrl: cloudUrl.trim() },
      likes: 1, loves: 1, fires: 1, comments: [], premiumLevel: userProfile.premiumLevel
    };
    updatePosts([newPost, ...posts]);
    setCloudUrl(""); setCloudTitle(""); setInputText(""); setIsCloudModalOpen(false);
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollQuestion.trim() || pollOptions.filter(o => o.trim()).length < 2) return;
    const validOptions = pollOptions.filter(o => o.trim()).map(text => ({ text, votes: 0 }));
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newPost: Post = {
      id: "post-poll-" + Date.now(), author: userProfile.displayName,
      avatar: userProfile.avatar, time: timeStr, views: "1",
      content: isQuizMode ? "🎯 COMMUNITY QUIZ" : "📊 LIVE COMMUNITY POLL",
      poll: { question: pollQuestion.trim(), options: validOptions, totalVotes: 0, isQuiz: isQuizMode, correctOption: isQuizMode ? quizAnswerIdx : undefined },
      likes: 1, loves: 1, fires: 1, comments: [], premiumLevel: userProfile.premiumLevel
    };
    updatePosts([newPost, ...posts]);
    setPollQuestion(""); setPollOptions(["",""]); setIsPollModalOpen(false);
  };

  const handleVotePoll = (postId: string, optIdx: number) => {
    const updated = posts.map(p => {
      if (p.id !== postId || !p.poll || p.poll.userVoted !== undefined) return p;
      const newOpts = p.poll.options.map((opt, idx) => idx === optIdx ? { ...opt, votes: opt.votes + 1 } : opt);
      return { ...p, poll: { ...p.poll, options: newOpts, totalVotes: p.poll.totalVotes + 1, userVoted: optIdx } };
    });
    updatePosts(updated);
  };

  // ==================== VOICE ====================
  const handleToggleVoiceRecord = () => {
    if (!isRecordingVoice) {
      setIsRecordingVoice(true); setVoiceTimer(0);
      const iv = setInterval(() => {
        setVoiceTimer(t => { if (t >= 30) { clearInterval(iv); return 30; } return t + 1; });
      }, 1000);
    } else {
      setIsRecordingVoice(false);
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const newPost: Post = {
        id: "post-voice-" + Date.now(), author: userProfile.displayName,
        avatar: userProfile.avatar, time: timeStr, views: "1",
        content: `🎙️ Voice Note (${voiceTimer}s)`,
        file: { name: `Voice_${timeStr.replace(/[: ]/g,"_")}.mp3`, size: "1.4 MB", type: "audio", dataUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
        likes: 1, loves: 1, fires: 1, comments: [], premiumLevel: userProfile.premiumLevel
      };
      updatePosts([newPost, ...posts]);
    }
  };

  // ==================== AI ====================
  const handleRunAi = (action: "summarize"|"translate"|"caption"|"hashtags"|"custom") => {
    setIsAiLoading(true);
    setTimeout(() => {
      let output = "";
      if (action === "summarize") output = `🔮 AI Summary:\n• Key: Mysterious cursed entity in deep forest.\n• Atmosphere: High-tension folklore horror.\n• Retention: Perfect for 20h midnight drama.`;
      else if (action === "translate") output = `🌐 Bengali Translation:\n"স্বাগতম আমাদের ভিআইপি চ্যানেলে! সব এক্সক্লুসিভ হরর চিত্রনাট্য এবং ২০ ঘণ্টার মেগা ভিডিও ডাউনলোডের জন্য প্রস্তুত।"`;
      else if (action === "caption") output = `🔥 Viral Caption:\n"The shadows breathe your name. Enter the midnight archive if you dare! 🌑💀 #HorrorTales #Folklore #VIPAudio"`;
      else if (action === "hashtags") output = `#HorrorStories #JapaneseFolklore #BengaliHorror #Gumiho #SkinwalkerHunting #VipChannel #AudioDrama #MidnightTales`;
      else output = `✨ AI Response: Our folklore universe expands tonight with HD audio and exclusive reveals!`;
      setAiResult(output); setIsAiLoading(false);
    }, 800);
  };

  // ==================== POST ACTIONS ====================
  const handleReaction = (postId: string, reaction: "like"|"love"|"fire") => {
    const updated = posts.map(p => {
      if (p.id !== postId) return p;
      let { likes, loves, fires, userReaction } = p;
      if (userReaction === "like") likes--;
      if (userReaction === "love") loves--;
      if (userReaction === "fire") fires--;
      if (userReaction === reaction) return { ...p, likes, loves, fires, userReaction: undefined };
      if (reaction === "like") likes++;
      if (reaction === "love") loves++;
      if (reaction === "fire") fires++;
      return { ...p, likes, loves, fires, userReaction: reaction };
    });
    updatePosts(updated);
  };

  const handleToggleBookmark = (postId: string) => {
    updatePosts(posts.map(p => p.id === postId ? { ...p, isBookmarked: !p.isBookmarked } : p));
  };

  const handleDeletePost = (id: string) => {
    if (confirm("Delete permanently?")) updatePosts(posts.filter(p => p.id !== id));
  };

  const handleCopyLink = (postId: string) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/#${postId}`;
    navigator.clipboard?.writeText(url);
    setCopiedPostId(postId);
    setTimeout(() => setCopiedPostId(null), 2500);
  };

  const handleEditPost = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    setEditText(post.content);
    setIsEditModalOpen(postId);
  };

  const handleSaveEdit = () => {
    if (!isEditModalOpen || !editText.trim()) return;
    updatePosts(posts.map(p => p.id === isEditModalOpen ? {
      ...p, content: editText.trim(), edited: true,
      editHistory: [...(p.editHistory || []), p.content]
    } : p));
    setIsEditModalOpen(null); setEditText("");
  };

  const handleForwardPost = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newPost: Post = {
      ...post, id: "post-fwd-" + Date.now(), time: timeStr,
      forwarded: true, likes: 1, loves: 1, fires: 1,
      userReaction: undefined, comments: [], isPinned: false, isBookmarked: false
    };
    updatePosts([newPost, ...posts]);
  };

  const handleReplyToPost = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    setReplyingTo({ id: post.id, author: post.author, content: post.content.slice(0, 80) + "..." });
  };

  const handleAddComment = (postId: string) => {
    if (!commentInput.trim()) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newC: Comment = { id: "c-" + Date.now(), author: userProfile.displayName, avatar: userProfile.avatar, text: commentInput.trim(), time: timeStr };
    updatePosts(posts.map(p => p.id === postId ? { ...p, comments: [...p.comments, newC] } : p));
    setCommentInput("");
  };

  // ==================== EXPORT/IMPORT ====================
  const handleExportData = () => {
    const data = JSON.stringify({ posts, userProfile, channelInfo }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "telegram-ultra-backup.json"; a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (data.posts) updatePosts(data.posts);
        if (data.userProfile) updateProfile(data.userProfile);
        alert("Data imported successfully!");
      } catch { alert("Invalid backup file."); }
    };
    reader.readAsText(file);
  };

  // ==================== VOICE SEARCH ====================
  const handleVoiceSearch = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) { alert("Voice search not supported in this browser."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      setActiveTab("search");
    };
    setIsVoiceSearchActive(true);
    recognition.onend = () => setIsVoiceSearchActive(false);
    recognition.start();
  };

  // ==================== THEME STYLING ====================
  const themeMap = {
    dark: "bg-[#0E1621] text-[#E4ECF2]",
    amoled: "bg-black text-white",
    blue: "bg-[#0B141F] text-[#E1EAF5]",
    purple: "bg-[#120B1D] text-[#EFE4FD]",
    green: "bg-[#0B1A14] text-[#E1F7EC]",
    red: "bg-[#1A0B0E] text-[#FDE4E7]"
  };

  const cardMap = {
    dark: "bg-[#182533] border-[#223242]",
    amoled: "bg-[#121212] border-[#262626]",
    blue: "bg-[#132235] border-[#1D3552]",
    purple: "bg-[#1E1130] border-[#341D52]",
    green: "bg-[#11291E] border-[#1C4231]",
    red: "bg-[#2A1015] border-[#441922]"
  };

  const fontMap = {
    sans: "font-sans", serif: "font-serif", mono: "font-mono", display: "font-sans tracking-wide"
  };

  const accentMap = {
    dark: "#5288C1", amoled: "#3888E8", blue: "#2B82E4",
    purple: "#9E5CF2", green: "#2ECC71", red: "#E74C3C"
  };

  const glassClass = glassMode ? "backdrop-blur-xl bg-opacity-80" : "";

  // ==================== FILTERING ====================
  const filteredPosts = useMemo(() => {
    return posts.filter(p => {
      if (activeTab === "saved") return p.isBookmarked;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return p.content.toLowerCase().includes(q) ||
          p.file?.name.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q) ||
          p.tags?.some(t => t.includes(q));
      }
      if (activeFilter === "pdf") return p.file?.type === "pdf";
      if (activeFilter === "media") return p.file?.type === "image" || p.file?.type === "video" || p.file?.type === "cloud_video";
      if (activeFilter === "audio") return p.file?.type === "audio";
      if (activeFilter === "poll") return !!p.poll;
      return true;
    });
  }, [posts, activeTab, searchQuery, activeFilter]);

  // ==================== RENDER HELPERS ====================
  const renderRichText = (text: string) => {
    const parts = detectUrls(text);
    return parts.map((part, idx) => {
      if (part.type === "link" && part.url) {
        const preview = getLinkPreview(part.url);
        return (
          <span key={idx}>
            <a href={part.url} target="_blank" rel="noopener noreferrer" className="text-[#6AB2F2] underline hover:text-[#5288C1] transition inline-flex items-center">
              {part.value} <ExternalLink className="w-3 h-3 ml-0.5 inline" />
            </a>
          </span>
        );
      }
      return <span key={idx}>{part.value}</span>;
    });
  };

  const renderLinkPreviews = (text: string) => {
    const urls = text.match(URL_REGEX) || [];
    return urls.slice(0, 2).map((url, idx) => {
      const preview = getLinkPreview(url);
      return (
        <a key={idx} href={url} target="_blank" rel="noopener noreferrer"
          className="flex items-center space-x-2 bg-[#223242] rounded-xl p-2.5 mb-2 border border-[#2B3E52] hover:border-[#5288C1] transition group">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: preview.color + "20" }}>
            {preview.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{url.slice(0, 50)}...</p>
            <p className="text-[10px] text-[#8293A6]">{preview.label}</p>
          </div>
          <ExternalLink className="w-4 h-4 text-[#8293A6] group-hover:text-[#5288C1]" />
        </a>
      );
    });
  };

  const getPremiumBadge = (level?: string) => {
    switch (level) {
      case "creator": return { icon: "👑", label: "Creator", color: "#F2A241" };
      case "vip": return { icon: "💎", label: "VIP", color: "#9E5CF2" };
      case "platinum": return { icon: "🏆", label: "Platinum", color: "#E5E5E5" };
      case "diamond": return { icon: "💎", label: "Diamond", color: "#6AB2F2" };
      case "gold": return { icon: "🥇", label: "Gold", color: "#FFD700" };
      default: return null;
    }
  };

  // ==================== MAIN RENDER ====================
  return (
    <div
      className={`min-h-screen ${themeMap[currentTheme]} ${fontMap[fontFamily]} antialiased flex flex-col justify-between pb-28 ${fontSize === "small" ? "text-xs" : fontSize === "large" ? "text-base" : "text-sm"}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      {/* DRAG & DROP OVERLAY */}
      {isDragOver && (
        <div className="fixed inset-0 z-[100] bg-[#5288C1]/20 backdrop-blur-md flex items-center justify-center pointer-events-none">
          <div className="bg-[#17212B] border-2 border-dashed border-[#5288C1] rounded-3xl p-12 text-center shadow-2xl">
            <Upload className="w-16 h-16 text-[#5288C1] mx-auto mb-4 animate-bounce" />
            <p className="text-white font-bold text-lg">Drop file here to upload!</p>
            <p className="text-[#8293A6] text-sm mt-1">Images, PDFs, Videos, Audio supported</p>
          </div>
        </div>
      )}

      {/* 1. HEADER */}
      <header className={`sticky top-0 z-40 bg-[#17212B]/95 ${glassClass} border-b border-[#242F3D] px-4 py-2.5 flex items-center justify-between shadow-xl`}>
        <div onClick={() => setActiveTab("profile")} className="flex items-center space-x-3 cursor-pointer group">
          <div className="relative">
            <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-[#2B5278] group-hover:ring-[#5288C1] transition">
              <img src={channelInfo.avatar} alt="Channel" className="w-full h-full object-cover" />
            </div>
            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#17212B] ${userProfile.isOnline ? "bg-[#4EBE73]" : "bg-gray-500"}`} />
            {userProfile.premiumLevel && (
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[8px]"
                style={{ backgroundColor: getPremiumBadge(userProfile.premiumLevel)?.color || "#FFD700" }}>
                {getPremiumBadge(userProfile.premiumLevel)?.icon}
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-bold text-base text-white group-hover:text-[#6AB2F2] transition">{channelInfo.name}</h1>
              <span className="w-4 h-4 bg-[#2AABEE] text-white rounded-full flex items-center justify-center text-[10px] font-black">✓</span>
            </div>
            <p className="text-xs text-[#7F91A4]">{channelInfo.subscribers} subscribers • Ultra Hub</p>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button onClick={() => setActiveTab(activeTab === "search" ? "channel" : "search")} className="p-2 text-[#7F91A4] hover:text-white rounded-full hover:bg-[#223242] transition">
            <Search className="w-5 h-5" />
          </button>
          <button onClick={() => setActiveTab("discover")} className="p-2 text-[#7F91A4] hover:text-white rounded-full hover:bg-[#223242] transition" title="Discover Channels">
            <Compass className="w-5 h-5" />
          </button>
          <button onClick={() => setIsCloudModalOpen(true)} className="flex items-center space-x-1 bg-[#2B5278] hover:bg-[#34618E] text-[#6AB2F2] hover:text-white px-3 py-1.5 rounded-full text-xs font-semibold transition shadow">
            <LinkIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">20h Video / Drive</span>
          </button>
        </div>
      </header>

      {/* 2. FILTER PILLS */}
      {(activeTab === "channel" || activeTab === "saved") && (
        <div className="bg-[#17212B]/70 backdrop-blur-md border-b border-[#242F3D] px-4 py-2 flex items-center space-x-2 overflow-x-auto no-scrollbar">
          {[
            { id: "all", label: "🌟 All" }, { id: "media", label: "🎬 Video & Photos" },
            { id: "pdf", label: "📑 PDFs" }, { id: "audio", label: "🎙️ Voice" },
            { id: "poll", label: "📊 Polls" }
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition whitespace-nowrap ${activeFilter === tab.id ? "bg-[#5288C1] text-white shadow" : "bg-[#242F3D]/80 text-[#8293A6] hover:text-white"}`}>
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* 3. MAIN CONTENT */}
      <div className="max-w-2xl w-full mx-auto px-3 sm:px-4 py-4 flex-1">

        {/* DISCOVER TAB */}
        {activeTab === "discover" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex items-center space-x-2 mb-4">
              <Compass className="w-6 h-6 text-[#5288C1]" />
              <h2 className="font-bold text-lg text-white">Discover Premium Channels</h2>
            </div>
            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar mb-4">
              {["All","Trending","Horror","AI","Movie","Music","PDF","New","Popular"].map((cat,i) => (
                <button key={i} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${i===0 ? "bg-[#5288C1] text-white" : "bg-[#242F3D] text-[#8293A6] hover:text-white"}`}>{cat}</button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DISCOVER_CHANNELS.map(ch => (
                <div key={ch.id} className="flex items-center space-x-3 bg-[#182533] border border-[#223242] rounded-2xl p-3 hover:border-[#5288C1] transition cursor-pointer group">
                  <img src={ch.avatar} alt={ch.name} className="w-14 h-14 rounded-full object-cover ring-2 ring-[#2B5278]" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1">
                      <h3 className="font-semibold text-sm text-white truncate">{ch.name}</h3>
                      {ch.verified && <span className="w-3.5 h-3.5 bg-[#2AABEE] text-white rounded-full flex items-center justify-center text-[8px] font-black">✓</span>}
                    </div>
                    <p className="text-xs text-[#7F91A4]">{ch.subs} subscribers • {ch.category}</p>
                  </div>
                  <button className="bg-[#5288C1] hover:bg-[#34618E] text-white text-xs px-3 py-1.5 rounded-full font-semibold transition">Join</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SEARCH TAB */}
        {activeTab === "search" && (
          <div className="space-y-4 mb-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[#7F91A4]" />
              <input type="text" placeholder="Search messages, PDFs, videos, users, hashtags..."
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#182533] border border-[#2B3E52] rounded-2xl pl-10 pr-20 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]" />
              <div className="absolute right-2 top-1.5 flex space-x-1">
                <button onClick={handleVoiceSearch} className={`p-1.5 rounded-full ${isVoiceSearchActive ? "bg-red-500 text-white animate-pulse" : "bg-[#242F3D] text-[#8293A6] hover:text-white"}`}>
                  <Mic className="w-3.5 h-3.5" />
                </button>
                {searchQuery && <button onClick={() => setSearchQuery("")} className="p-1.5 text-[#7F91A4]"><X className="w-3.5 h-3.5" /></button>}
              </div>
            </div>
            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar text-[11px]">
              <span className="text-[#7F91A4]">Recent:</span>
              {recentSearches.map((s, i) => (
                <button key={i} onClick={() => setSearchQuery(s)} className="bg-[#242F3D] hover:bg-[#2B3E52] text-[#6AB2F2] px-2.5 py-0.5 rounded-full whitespace-nowrap">{s}</button>
              ))}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === "analytics" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="bg-[#182533] border border-[#223242] rounded-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2"><BarChart2 className="w-5 h-5 text-[#5288C1]" /><h2 className="font-bold text-sm text-white">Growth & Engagement Analytics</h2></div>
                <span className="text-[10px] bg-[#4EBE73]/20 text-[#4EBE73] font-bold px-2 py-0.5 rounded-full">+18.4%</span>
              </div>
              <div className="h-36 w-full bg-[#0E1621]/80 rounded-xl p-2">
                <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5288C1" /><stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                  </defs>
                  <path d="M 0 85 Q 30 75 60 60 T 120 40 T 180 25 T 240 15 T 300 5" fill="none" stroke="#5288C1" strokeWidth="2.5" />
                  <path d="M 0 85 Q 30 75 60 60 T 120 40 T 180 25 T 240 15 T 300 5 L 300 100 L 0 100 Z" fill="url(#ag)" opacity="0.3" />
                  <path d="M 0 90 Q 50 85 100 70 T 200 55 T 300 45" fill="none" stroke="#4EBE73" strokeWidth="1.5" strokeDasharray="4" />
                </svg>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
                {[
                  { label: "Subscribers", value: "128,450", color: "#6AB2F2", icon: "👥" },
                  { label: "Daily Active", value: "42.8K", color: "#4EBE73", icon: "🟢" },
                  { label: "Files Downloaded", value: "48,290", color: "#F2A241", icon: "📥" },
                  { label: "Engagement Rate", value: "87.4%", color: "#E17076", icon: "📈" }
                ].map((s, i) => (
                  <div key={i} className="bg-[#17212B] p-2.5 rounded-xl border border-[#242F3D] text-center">
                    <p className="text-sm">{s.icon}</p>
                    <p className="text-[10px] text-[#7F91A4]">{s.label}</p>
                    <p className="text-sm font-bold mt-0.5" style={{ color: s.color }}>{s.value}</p>
                  </div>
                ))}
              </div>
              {/* Device Analytics */}
              <div className="mt-4 pt-3 border-t border-[#242F3D]">
                <h3 className="text-xs font-bold text-white mb-2">📱 Device Breakdown</h3>
                <div className="space-y-2">
                  {[{ name: "Android", pct: 62, color: "#4EBE73" }, { name: "iOS", pct: 24, color: "#6AB2F2" }, { name: "Desktop", pct: 14, color: "#F2A241" }].map((d, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      <span className="text-xs text-[#8293A6] w-16">{d.name}</span>
                      <div className="flex-1 h-2 bg-[#242F3D] rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${d.pct}%`, backgroundColor: d.color }} />
                      </div>
                      <span className="text-xs font-semibold text-white">{d.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI STUDIO TAB */}
        {activeTab === "ai" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="bg-[#182533] border border-[#223242] rounded-2xl p-4 shadow-xl">
              <div className="flex items-center space-x-2 mb-3"><Bot className="w-5 h-5 text-[#9E5CF2]" /><h2 className="font-bold text-sm text-white">AI Content Assistant</h2></div>
              <p className="text-xs text-[#8293A6] mb-3">Summarize horror scripts, translate to Bengali, or generate viral captions & hashtags.</p>
              <textarea rows={3} placeholder="Paste story text, script or idea here..." value={aiPrompt} onChange={e => setAiPrompt(e.target.value)}
                className="w-full bg-[#17212B] border border-[#2B3E52] rounded-xl p-2.5 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#9E5CF2]" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
                {[
                  { action: "summarize" as const, label: "AI Summary", icon: <Wand2 className="w-3.5 h-3.5" />, color: "#9E5CF2" },
                  { action: "translate" as const, label: "AI Translate", icon: <Globe className="w-3.5 h-3.5" />, color: "#6AB2F2" },
                  { action: "caption" as const, label: "AI Caption", icon: <Sparkles className="w-3.5 h-3.5" />, color: "#F2A241" },
                  { action: "hashtags" as const, label: "AI Hashtags", icon: <Hash className="w-3.5 h-3.5" />, color: "#2ECC71" }
                ].map(b => (
                  <button key={b.action} onClick={() => handleRunAi(b.action)}
                    className="bg-[#242F3D] hover:bg-[#2B3E52] p-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1 transition"
                    style={{ color: b.color }}>
                    {b.icon}<span>{b.label}</span>
                  </button>
                ))}
              </div>
              {isAiLoading && (
                <div className="flex items-center justify-center space-x-2 py-4 text-xs text-[#9E5CF2]">
                  <div className="w-4 h-4 border-2 border-[#9E5CF2] border-t-transparent rounded-full animate-spin" />
                  <span>Generating AI response...</span>
                </div>
              )}
              {aiResult && !isAiLoading && (
                <div className="mt-4 p-3 bg-[#17212B] rounded-xl border border-[#2B3E52]">
                  <p className="text-xs text-[#E1EAF5] whitespace-pre-line">{aiResult}</p>
                  <div className="flex space-x-2 mt-2">
                    <button onClick={() => { setInputText(aiResult); setActiveTab("channel"); }} className="text-[11px] bg-[#9E5CF2] hover:bg-[#8344D9] text-white px-3 py-1 rounded-lg font-semibold">Use in Broadcast ➔</button>
                    <button onClick={() => navigator.clipboard?.writeText(aiResult)} className="text-[11px] bg-[#242F3D] text-[#8293A6] px-3 py-1 rounded-lg font-semibold hover:text-white">Copy</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="bg-[#182533] border border-[#223242] rounded-2xl overflow-hidden shadow-xl">
              <div className="h-28 relative">
                <img src={userProfile.banner} alt="Banner" className="w-full h-full object-cover opacity-60" />
                <button onClick={() => bannerInputRef.current?.click()} className="absolute top-2 right-2 bg-black/60 p-1.5 rounded-full text-white hover:bg-black"><Camera className="w-4 h-4" /></button>
              </div>
              <div className="px-4 pb-4 relative pt-12">
                <div className="absolute -top-10 left-4">
                  <div className="relative">
                    <img src={userProfile.avatar} alt="Avatar" className="w-20 h-20 rounded-full border-4 border-[#182533] object-cover ring-2 ring-[#5288C1]" />
                    <button onClick={() => avatarInputRef.current?.click()} className="absolute bottom-0 right-0 bg-[#5288C1] p-1.5 rounded-full text-white hover:bg-[#34618E]"><Camera className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <input type="file" ref={avatarInputRef} accept="image/*" className="hidden"
                  onChange={async e => { if (e.target.files?.[0]) { const b64 = await fileToBase64(e.target.files[0]); updateProfile({ ...userProfile, avatar: b64 }); } }} />
                <input type="file" ref={bannerInputRef} accept="image/*" className="hidden"
                  onChange={async e => { if (e.target.files?.[0]) { const b64 = await fileToBase64(e.target.files[0]); updateProfile({ ...userProfile, banner: b64 }); } }} />

                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-bold text-base text-white">{userProfile.displayName}</h2>
                    <p className="text-xs text-[#5288C1] font-semibold">{userProfile.username}</p>
                  </div>
                  {(() => { const badge = getPremiumBadge(userProfile.premiumLevel); return badge ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: badge.color + "20", color: badge.color }}>
                      {badge.icon} {badge.label}
                    </span>
                  ) : null; })()}
                </div>
                <p className="text-xs text-[#C4D1DE] mt-2 leading-relaxed">{userProfile.bio}</p>

                <div className="mt-4 pt-4 border-t border-[#242F3D] space-y-3">
                  <h3 className="text-xs font-bold text-white flex items-center space-x-1.5"><Shield className="w-4 h-4 text-[#4EBE73]" /><span>Security & Devices</span></h3>
                  <div className="bg-[#17212B] p-2.5 rounded-xl border border-[#242F3D] space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-[#8293A6]">Two-Factor Auth</span><span className="text-[#4EBE73] font-semibold">✓ Enabled</span></div>
                    <div className="flex justify-between"><span className="text-[#8293A6]">Online Status</span>
                      <button onClick={() => updateProfile({ ...userProfile, isOnline: !userProfile.isOnline })} className="text-[#6AB2F2] font-semibold">
                        {userProfile.isOnline ? "🟢 Online" : "⚪ Invisible"}
                      </button>
                    </div>
                    <div className="flex justify-between"><span className="text-[#8293A6]">Active Devices</span><span className="text-white">{userProfile.activeDevices.length}</span></div>
                  </div>

                  {/* DATA MANAGEMENT */}
                  <h3 className="text-xs font-bold text-white flex items-center space-x-1.5"><HardDrive className="w-4 h-4 text-[#F2A241]" /><span>Backup & Data</span></h3>
                  <div className="flex space-x-2">
                    <button onClick={handleExportData} className="flex-1 bg-[#17212B] border border-[#242F3D] rounded-xl p-2 text-xs font-semibold text-[#6AB2F2] hover:bg-[#223242] transition flex items-center justify-center space-x-1">
                      <Download className="w-3.5 h-3.5" /><span>Export Backup</span>
                    </button>
                    <label className="flex-1 bg-[#17212B] border border-[#242F3D] rounded-xl p-2 text-xs font-semibold text-[#2ECC71] hover:bg-[#223242] transition flex items-center justify-center space-x-1 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /><span>Import Backup</span>
                      <input type="file" accept=".json" className="hidden" onChange={handleImportData} />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === "settings" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="bg-[#182533] border border-[#223242] rounded-2xl p-4 shadow-xl space-y-4">
              <div className="flex items-center space-x-2"><Palette className="w-5 h-5 text-[#5288C1]" /><h2 className="font-bold text-sm text-white">Appearance & Personalization</h2></div>

              <div>
                <label className="text-xs text-[#8293A6] block mb-2">🎨 Color Theme</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "dark", label: "Telegram Dark", color: "#17212B" },
                    { id: "amoled", label: "AMOLED Black", color: "#000000" },
                    { id: "blue", label: "Midnight Blue", color: "#0B141F" },
                    { id: "purple", label: "Cyber Purple", color: "#120B1D" },
                    { id: "green", label: "Neon Green", color: "#0B1A14" },
                    { id: "red", label: "Crimson Red", color: "#1A0B0E" }
                  ].map(t => (
                    <button key={t.id}
                      onClick={() => { setCurrentTheme(t.id as any); dbSet("theme", t.id); }}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center space-y-1.5 transition ${currentTheme === t.id ? "border-[#5288C1] ring-2 ring-[#5288C1]/30" : "border-[#242F3D]"}`}
                      style={{ backgroundColor: t.color }}>
                      <div className="w-4 h-4 rounded-full border border-white/20" />
                      <span className="text-white">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-[#8293A6] block mb-2">🔤 Font Family</label>
                <div className="grid grid-cols-4 gap-2">
                  {(["sans","serif","mono","display"] as const).map(f => (
                    <button key={f} onClick={() => { setFontFamily(f); dbSet("fontFamily", f); }}
                      className={`py-1.5 rounded-xl text-xs font-semibold border ${fontFamily === f ? "bg-[#5288C1] text-white border-[#5288C1]" : "bg-[#17212B] text-[#8293A6] border-[#242F3D]"}`}>
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-[#8293A6] block mb-2">📏 Font Size</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["small","medium","large"] as const).map(s => (
                    <button key={s} onClick={() => setFontSize(s)}
                      className={`py-1.5 rounded-xl text-xs font-semibold border ${fontSize === s ? "bg-[#5288C1] text-white border-[#5288C1]" : "bg-[#17212B] text-[#8293A6] border-[#242F3D]"}`}>
                      {s.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-[#8293A6] block mb-2">✨ Glassmorphism Effect</label>
                <button onClick={() => { setGlassMode(!glassMode); dbSet("glassMode", !glassMode); }}
                  className={`w-full py-2 rounded-xl text-xs font-semibold border transition ${glassMode ? "bg-[#5288C1] text-white border-[#5288C1]" : "bg-[#17212B] text-[#8293A6] border-[#242F3D]"}`}>
                  {glassMode ? "✨ Glass Mode ON" : "Disable Glass Effect"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MESSAGE STREAM */}
        {(activeTab === "channel" || activeTab === "saved" || activeTab === "search") && (
          <div className="space-y-4" ref={chatContainerRef}>
            {!isLoaded ? (
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="bg-[#182533] border border-[#223242] rounded-2xl p-4 animate-pulse">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-9 h-9 bg-[#242F3D] rounded-full" />
                      <div className="flex-1"><div className="h-3 bg-[#242F3D] rounded w-32 mb-1" /><div className="h-2 bg-[#242F3D] rounded w-20" /></div>
                    </div>
                    <div className="space-y-2"><div className="h-3 bg-[#242F3D] rounded" /><div className="h-3 bg-[#242F3D] rounded w-3/4" /></div>
                  </div>
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-16 text-[#708499] space-y-2">
                <p className="text-sm font-medium">No broadcasts found.</p>
                <p className="text-xs">Use the bottom bar to publish your first message!</p>
              </div>
            ) : (
              filteredPosts.map(post => {
                const badge = getPremiumBadge(post.premiumLevel);
                return (
                  <div key={post.id} id={post.id}
                    onContextMenu={(e) => { e.preventDefault(); setIsContextMenuOpen(isContextMenuOpen === post.id ? null : post.id); }}
                    className={`rounded-2xl transition-all shadow-md overflow-hidden ${post.isPinned ? "bg-[#182533] border border-[#2B5278]" : "bg-[#182533] border border-[#223242]"}`}>

                    {post.isPinned && (
                      <div className="bg-[#243447] px-4 py-1.5 flex items-center text-xs text-[#6AB2F2] font-semibold border-b border-[#2B5278]/50">
                        <Sparkles className="w-3.5 h-3.5 mr-1.5" /><span>PINNED BROADCAST</span>
                      </div>
                    )}
                    {post.forwarded && (
                      <div className="bg-[#242F3D]/50 px-4 py-1 text-[10px] text-[#8293A6] flex items-center"><Forward className="w-3 h-3 mr-1" />Forwarded</div>
                    )}

                    <div className="p-4">
                      {/* Reply Quote */}
                      {post.replyTo && (
                        <div className="bg-[#223242] border-l-2 border-[#5288C1] rounded-r-lg px-3 py-1.5 mb-2">
                          <p className="text-[10px] text-[#6AB2F2] font-semibold">{post.replyTo.author}</p>
                          <p className="text-[10px] text-[#8293A6] truncate">{post.replyTo.content}</p>
                        </div>
                      )}

                      {/* Header */}
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center space-x-2.5">
                          <img src={post.avatar} alt={post.author} className="w-9 h-9 rounded-full object-cover" />
                          <div>
                            <div className="flex items-center space-x-1">
                              <span className="font-semibold text-sm text-[#6AB2F2]">{post.author}</span>
                              <span className="w-3.5 h-3.5 bg-[#2AABEE] text-white rounded-full flex items-center justify-center text-[8px] font-black">✓</span>
                              {badge && <span className="text-[8px] px-1 py-0.5 rounded-full font-bold" style={{ backgroundColor: badge.color + "20", color: badge.color }}>{badge.icon}</span>}
                            </div>
                            <div className="flex items-center space-x-1">
                              <span className="text-[11px] text-[#708499]">{post.time}</span>
                              {post.edited && <span className="text-[10px] text-[#708499] italic">(edited)</span>}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1">
                          <button onClick={() => handleToggleBookmark(post.id)}
                            className={`p-1.5 rounded-lg transition ${post.isBookmarked ? "text-[#F2A241] bg-[#F2A241]/20" : "text-[#708499] hover:text-white"}`}>
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>
                          <button onClick={() => handleCopyLink(post.id)} className="p-1.5 text-[#708499] hover:text-[#6AB2F2] rounded-lg transition">
                            {copiedPostId === post.id ? <CheckCircle2 className="w-4 h-4 text-[#4EBE73]" /> : <Share2 className="w-4 h-4" />}
                          </button>
                          <button onClick={() => setIsContextMenuOpen(isContextMenuOpen === post.id ? null : post.id)} className="p-1.5 text-[#708499] hover:text-white rounded-lg transition">
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Context Menu */}
                      {isContextMenuOpen === post.id && (
                        <div className="bg-[#223242] border border-[#2B3E52] rounded-xl p-2 mb-2 space-y-1 animate-fadeIn">
                          {[
                            { icon: <Reply className="w-3.5 h-3.5" />, label: "Reply", action: () => handleReplyToPost(post.id) },
                            { icon: <Forward className="w-3.5 h-3.5" />, label: "Forward", action: () => handleForwardPost(post.id) },
                            { icon: <Edit3 className="w-3.5 h-3.5" />, label: "Edit", action: () => handleEditPost(post.id) },
                            { icon: <Copy className="w-3.5 h-3.5" />, label: "Copy Text", action: () => navigator.clipboard?.writeText(post.content) },
                            { icon: <Pin className="w-3.5 h-3.5" />, label: "Pin / Unpin", action: () => updatePosts(posts.map(p => p.id === post.id ? { ...p, isPinned: !p.isPinned } : p)) },
                            { icon: <Trash2 className="w-3.5 h-3.5" />, label: "Delete", action: () => handleDeletePost(post.id), danger: true }
                          ].map((item, idx) => (
                            <button key={idx} onClick={() => { item.action(); setIsContextMenuOpen(null); }}
                              className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${item.danger ? "text-[#E17076] hover:bg-[#E17076]/10" : "text-[#D1DBE5] hover:bg-[#2B3E52]"}`}>
                              {item.icon}<span>{item.label}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Content */}
                      {post.content && (
                        <div className="text-sm text-[#F5F5F5] leading-relaxed mb-3 whitespace-pre-line select-text">
                          {renderRichText(post.content)}
                        </div>
                      )}

                      {/* Link Previews */}
                      {post.content && (post.content.match(URL_REGEX) || []).length > 0 && (
                        <div className="mb-2">{renderLinkPreviews(post.content)}</div>
                      )}

                      {/* Tags */}
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {post.tags.map((tag, i) => (
                            <button key={i} onClick={() => { setSearchQuery(tag); setActiveTab("search"); }}
                              className="bg-[#2B5278]/40 text-[#6AB2F2] text-[10px] px-2 py-0.5 rounded-full hover:bg-[#2B5278] transition">
                              #{tag}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* PHOTO */}
                      {post.file?.type === "image" && (
                        <div onClick={() => { setLightboxImage(post.file!.dataUrl); setImageZoom(1); setImageRotation(0); }}
                          className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/40 cursor-pointer group relative">
                          <img src={post.file.dataUrl} alt="" className="w-full max-h-96 object-contain" loading="lazy" />
                          <div className="absolute bottom-2 right-2 bg-black/60 p-1.5 rounded-lg text-white opacity-0 group-hover:opacity-100 transition">
                            <Maximize2 className="w-4 h-4" />
                          </div>
                        </div>
                      )}

                      {/* VIDEO */}
                      {(post.file?.type === "video" || post.file?.type === "cloud_video") && (
                        <div className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/60">
                          <video src={post.file.dataUrl} controls preload="metadata" className="w-full max-h-96 object-contain"
                            ref={el => { if (el) el.playbackRate = videoSpeed; }} />
                          <div className="bg-[#243447] px-3 py-2 flex items-center justify-between">
                            <span className="text-xs text-[#D1DBE5] font-medium truncate pr-2">🎬 {post.file.name} ({post.file.size})</span>
                            <div className="flex items-center space-x-1">
                              <select value={videoSpeed} onChange={e => setVideoSpeed(parseFloat(e.target.value))}
                                className="bg-[#182533] text-[#8293A6] text-[10px] rounded px-1 py-0.5 border border-[#2B3E52]">
                                {[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => <option key={s} value={s}>{s}x</option>)}
                              </select>
                              <a href={post.file.dataUrl} target="_blank" rel="noreferrer" download={post.file.name}
                                className="flex items-center space-x-1 bg-[#2B5278] hover:bg-[#5288C1] text-white text-xs px-2.5 py-1 rounded-lg transition">
                                <Download className="w-3.5 h-3.5" /><span>Download</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* PDF */}
                      {(post.file?.type === "pdf" || post.file?.type === "file") && (
                        <div className="bg-[#243447] rounded-xl p-3.5 flex items-center justify-between mb-3 border border-[#2B5278]/60 hover:border-[#5288C1] transition">
                          <div className="flex items-center space-x-3 overflow-hidden pr-2">
                            <div className="w-11 h-11 rounded-lg bg-[#E17076]/20 text-[#E17076] flex items-center justify-center flex-shrink-0"><FileText className="w-6 h-6" /></div>
                            <div className="truncate">
                              <p className="font-medium text-sm text-white truncate">{post.file.name}</p>
                              <p className="text-xs text-[#8293A6]">{post.file.size} • Document</p>
                            </div>
                          </div>
                          <a href={post.file.dataUrl} download={post.file.name} target="_blank" rel="noreferrer"
                            className="flex items-center space-x-1.5 bg-[#2B5278] hover:bg-[#5288C1] text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex-shrink-0 transition shadow">
                            <Download className="w-4 h-4" /><span>Download</span>
                          </a>
                        </div>
                      )}

                      {/* AUDIO */}
                      {post.file?.type === "audio" && (
                        <div className="bg-[#243447] rounded-xl p-3 flex items-center space-x-3 mb-3 border border-[#2B5278]/60">
                          <button onClick={() => setPlayingAudioId(playingAudioId === post.id ? null : post.id)}
                            className="w-10 h-10 rounded-full bg-[#5288C1] flex items-center justify-center text-white flex-shrink-0 shadow hover:bg-[#34618E]">
                            {playingAudioId === post.id ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                          </button>
                          <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-semibold text-white truncate">{post.file.name}</p>
                            <div className="w-full bg-[#182533] h-2 rounded-full overflow-hidden mt-1.5">
                              <div className={`h-full bg-[#5288C1] rounded-full transition-all duration-300 ${playingAudioId === post.id ? "w-2/3 animate-pulse" : "w-1/4"}`} />
                            </div>
                          </div>
                          <a href={post.file.dataUrl} download={post.file.name} className="text-[#8293A6] hover:text-white p-1"><Download className="w-4 h-4" /></a>
                        </div>
                      )}

                      {/* POLL */}
                      {post.poll && (
                        <div className="bg-[#243447] rounded-xl p-3.5 mb-3 border border-[#2B5278]/60 space-y-2">
                          <p className="text-xs font-bold text-white mb-2">{post.poll.question}</p>
                          <div className="space-y-1.5">
                            {post.poll.options.map((opt, idx) => {
                              const pct = post.poll!.totalVotes > 0 ? Math.round((opt.votes / post.poll!.totalVotes) * 100) : 0;
                              const isVoted = post.poll!.userVoted === idx;
                              return (
                                <button key={idx} onClick={() => handleVotePoll(post.id, idx)}
                                  className={`w-full text-left p-2.5 rounded-lg text-xs relative overflow-hidden transition border ${isVoted ? "border-[#5288C1] bg-[#5288C1]/20 font-bold" : "border-[#2B3E52] bg-[#182533] hover:border-[#5288C1]/50"}`}>
                                  <div className="absolute left-0 top-0 bottom-0 bg-[#5288C1]/20 transition-all duration-500" style={{ width: `${pct}%` }} />
                                  <div className="relative flex justify-between items-center z-10">
                                    <span className="text-white">{opt.text} {isVoted && "✓"}</span>
                                    <span className="text-[#8293A6] font-semibold">{pct}%</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[10px] text-[#708499] text-right">{post.poll.totalVotes} votes</p>
                        </div>
                      )}

                      {/* Reactions & Stats */}
                      <div className="flex items-center justify-between pt-2 border-t border-[#242F3D]">
                        <div className="flex items-center space-x-1.5">
                          {(["love","fire","like"] as const).map(r => {
                            const config = {
                              love: { icon: <Heart className="w-3.5 h-3.5 fill-current" />, count: post.loves, color: "#E17076" },
                              fire: { icon: <Flame className="w-3.5 h-3.5 fill-current" />, count: post.fires, color: "#F2A241" },
                              like: { icon: <ThumbsUp className="w-3.5 h-3.5 fill-current" />, count: post.likes, color: "#5288C1" }
                            }[r];
                            return (
                              <button key={r} onClick={() => handleReaction(post.id, r)}
                                className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition ${post.userReaction === r ? `border` : "bg-[#242F3D] text-[#8293A6] hover:text-white"}`}
                                style={post.userReaction === r ? { backgroundColor: config.color + "20", color: config.color, borderColor: config.color + "40" } : undefined}>
                                {config.icon}<span>{config.count}</span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex items-center space-x-3 text-[11px] text-[#708499]">
                          <button onClick={() => setActiveCommentsPostId(activeCommentsPostId === post.id ? null : post.id)}
                            className="flex items-center space-x-1 hover:text-[#6AB2F2] transition">
                            <MessageCircle className="w-3.5 h-3.5" /><span>{post.comments.length}</span>
                          </button>
                          <span className="flex items-center space-x-1"><Eye className="w-3.5 h-3.5" /><span>{post.views}</span></span>
                          <span>{post.time}</span>
                        </div>
                      </div>

                      {/* Comments */}
                      {activeCommentsPostId === post.id && (
                        <div className="mt-3 pt-3 border-t border-[#223242] space-y-2">
                          <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                            {post.comments.length === 0 ? (
                              <p className="text-xs text-[#708499] text-center py-2">No comments yet.</p>
                            ) : (
                              post.comments.map(c => (
                                <div key={c.id} className="flex space-x-2 bg-[#223242] p-2 rounded-xl text-xs">
                                  <img src={c.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                                  <div className="flex-1">
                                    <div className="flex justify-between"><span className="font-semibold text-white">{c.author}</span><span className="text-[10px] text-[#708499]">{c.time}</span></div>
                                    <p className="text-[#D1DBE5] mt-0.5">{c.text}</p>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                          <div className="flex items-center space-x-2 pt-1">
                            <input type="text" placeholder="Write a comment..." value={commentInput}
                              onChange={e => setCommentInput(e.target.value)}
                              onKeyDown={e => e.key === "Enter" && handleAddComment(post.id)}
                              className="flex-1 bg-[#223242] border border-[#2B3E52] rounded-full px-3 py-1.5 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]" />
                            <button onClick={() => handleAddComment(post.id)} className="w-7 h-7 rounded-full bg-[#5288C1] flex items-center justify-center text-white hover:bg-[#34618E]">
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* 4. BOTTOM BAR */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-[#17212B]/95 backdrop-blur-xl border-t border-[#242F3D] p-2 shadow-2xl">
        <div className="max-w-2xl mx-auto space-y-2">
          {/* Reply Indicator */}
          {replyingTo && (
            <div className="bg-[#223242] border-l-2 border-[#5288C1] rounded-r-lg px-3 py-1.5 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-[#6AB2F2] font-semibold">Replying to {replyingTo.author}</p>
                <p className="text-[10px] text-[#8293A6] truncate">{replyingTo.content}</p>
              </div>
              <button onClick={() => setReplyingTo(null)} className="text-[#8293A6] hover:text-white"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}

          {/* Selected File */}
          {selectedFile && (
            <div className="bg-[#223242] rounded-xl px-3 py-1.5 flex items-center justify-between border border-[#2B5278]">
              <div className="flex items-center space-x-2 truncate">
                {selectedFile.type === "pdf" && <FileText className="w-4 h-4 text-[#E17076]" />}
                {selectedFile.type === "image" && <ImageIcon className="w-4 h-4 text-[#4EBE73]" />}
                {selectedFile.type === "video" && <VideoIcon className="w-4 h-4 text-[#2AABEE]" />}
                {selectedFile.type === "audio" && <Music className="w-4 h-4 text-[#F2A241]" />}
                <span className="text-xs text-white font-medium truncate">{selectedFile.name}</span>
                <span className="text-[10px] text-[#708499]">({selectedFile.sizeFormatted})</span>
              </div>
              <button onClick={() => setSelectedFile(null)} className="text-[#8293A6] hover:text-white p-1"><X className="w-4 h-4" /></button>
            </div>
          )}

          {/* Emoji Picker */}
          {isEmojiPickerOpen && (
            <div className="bg-[#223242] rounded-xl p-2 border border-[#2B3E52] max-h-48 overflow-y-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-[#8293A6] font-semibold">Emoji Picker</span>
                <button onClick={() => setIsEmojiPickerOpen(false)} className="text-[#8293A6]"><X className="w-3 h-3" /></button>
              </div>
              {EMOJI_CATEGORIES.map((cat, ci) => (
                <div key={ci} className="mb-2">
                  <p className="text-[10px] text-[#708499] mb-1">{cat.name}</p>
                  <div className="flex flex-wrap gap-1">
                    {cat.emojis.map((em, ei) => (
                      <button key={ei} onClick={() => setInputText(prev => prev + em)}
                        className="w-8 h-8 rounded-lg hover:bg-[#2B3E52] flex items-center justify-center text-lg transition">
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form onSubmit={handlePublish} className="flex items-center space-x-1.5">
            <input type="file" ref={fileInputRef} onChange={handlePhoneFileSelect} accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt" className="hidden" />

            <button type="button" onClick={() => fileInputRef.current?.click()} title="Attach File"
              className="p-2 text-[#708499] hover:text-[#6AB2F2] hover:bg-[#223242] rounded-full transition flex-shrink-0">
              <Paperclip className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => setIsPollModalOpen(true)} title="Create Poll"
              className="p-2 text-[#708499] hover:text-[#2ECC71] hover:bg-[#223242] rounded-full transition flex-shrink-0">
              <ListChecks className="w-5 h-5" />
            </button>
            <button type="button" onClick={handleToggleVoiceRecord} title="Voice Note"
              className={`p-2 rounded-full transition flex-shrink-0 ${isRecordingVoice ? "bg-red-500 text-white animate-pulse" : "text-[#708499] hover:text-[#E17076] hover:bg-[#223242]"}`}>
              <Mic className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)} title="Emoji Picker"
              className={`p-2 rounded-full transition flex-shrink-0 ${isEmojiPickerOpen ? "bg-[#5288C1] text-white" : "text-[#708499] hover:text-[#F2A241] hover:bg-[#223242]"}`}>
              <span className="text-lg">😊</span>
            </button>

            <input type="text"
              placeholder={isRecordingVoice ? `🎙️ Recording (${voiceTimer}s)` : "Broadcast to subscribers..."}
              value={inputText} onChange={e => setInputText(e.target.value)}
              className="flex-1 bg-[#223242] border border-[#2B3E52] rounded-full px-4 py-2 text-xs sm:text-sm text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]" />

            <button type="submit" disabled={!inputText.trim() && !selectedFile}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition flex-shrink-0 ${inputText.trim() || selectedFile ? "bg-[#5288C1] text-white hover:bg-[#34618E] shadow" : "bg-[#223242] text-[#708499] cursor-not-allowed"}`}>
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </form>

          {/* Bottom Navigation */}
          <div className="flex justify-around items-center pt-1 border-t border-[#242F3D]/80 text-[#7F91A4] text-[9px]">
            {[
              { id: "channel" as const, icon: <MessageCircle className="w-4 h-4" />, label: "Channel", color: "#5288C1" },
              { id: "discover" as const, icon: <Compass className="w-4 h-4" />, label: "Discover", color: "#2ECC71" },
              { id: "ai" as const, icon: <Bot className="w-4 h-4" />, label: "AI Studio", color: "#9E5CF2" },
              { id: "analytics" as const, icon: <BarChart2 className="w-4 h-4" />, label: "Analytics", color: "#2ECC71" },
              { id: "saved" as const, icon: <Bookmark className="w-4 h-4" />, label: "Saved", color: "#F2A241" },
              { id: "profile" as const, icon: <User className="w-4 h-4" />, label: "Profile", color: "#5288C1" },
              { id: "settings" as const, icon: <Settings className="w-4 h-4" />, label: "Settings", color: "#8293A6" }
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center space-y-0.5 ${activeTab === tab.id ? "font-bold" : "hover:text-white"}`}
                style={activeTab === tab.id ? { color: tab.color } : undefined}>
                {tab.icon}<span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* 5. CLOUD MODAL */}
      {isCloudModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#17212B] border border-[#242F3D] rounded-2xl max-w-md w-full p-4 shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center space-x-1.5"><VideoIcon className="w-4 h-4 text-[#2AABEE]" /><h2 className="font-bold text-sm text-white">Attach 20h Video / Drive Link</h2></div>
              <button onClick={() => setIsCloudModalOpen(false)} className="text-[#8293A6] hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCloudSubmit} className="space-y-3">
              <input type="text" placeholder="Series / Episode Title" value={cloudTitle} onChange={e => setCloudTitle(e.target.value)}
                className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]" />
              <input type="url" required placeholder="https://drive.google.com/... or direct MP4 link" value={cloudUrl} onChange={e => setCloudUrl(e.target.value)}
                className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]" />
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setCloudType("cloud_video")}
                  className={`py-1.5 rounded-lg text-xs font-semibold border ${cloudType === "cloud_video" ? "bg-[#5288C1] text-white border-[#5288C1]" : "bg-[#223242] text-[#8293A6] border-[#2B3E52]"}`}>🎬 Video Player</button>
                <button type="button" onClick={() => setCloudType("pdf")}
                  className={`py-1.5 rounded-lg text-xs font-semibold border ${cloudType === "pdf" ? "bg-[#5288C1] text-white border-[#5288C1]" : "bg-[#223242] text-[#8293A6] border-[#2B3E52]"}`}>📑 Document</button>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setIsCloudModalOpen(false)} className="px-3.5 py-1.5 rounded-xl bg-[#242F3D] text-[#8293A6] text-xs font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-[#5288C1] hover:bg-[#34618E] text-white text-xs font-semibold transition">Publish</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. POLL MODAL */}
      {isPollModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#17212B] border border-[#242F3D] rounded-2xl max-w-md w-full p-4 shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center space-x-1.5"><ListChecks className="w-4 h-4 text-[#2ECC71]" /><h2 className="font-bold text-sm text-white">Create Poll / Quiz</h2></div>
              <button onClick={() => setIsPollModalOpen(false)} className="text-[#8293A6] hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreatePoll} className="space-y-3">
              <input type="text" placeholder="Ask a question..." value={pollQuestion} onChange={e => setPollQuestion(e.target.value)} required
                className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#2ECC71]" />
              {pollOptions.map((opt, idx) => (
                <input key={idx} type="text" placeholder={`Option ${idx + 1}`} value={opt}
                  onChange={e => { const n = [...pollOptions]; n[idx] = e.target.value; setPollOptions(n); }}
                  className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#2ECC71]" />
              ))}
              {pollOptions.length < 6 && (
                <button type="button" onClick={() => setPollOptions([...pollOptions, ""])} className="text-xs text-[#2ECC71] font-semibold">+ Add option</button>
              )}
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setIsPollModalOpen(false)} className="px-3.5 py-1.5 rounded-xl bg-[#242F3D] text-[#8293A6] text-xs font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-[#2ECC71] hover:bg-[#27AE60] text-white text-xs font-semibold transition">Create Poll</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. EDIT MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#17212B] border border-[#242F3D] rounded-2xl max-w-md w-full p-4 shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center space-x-1.5"><Edit3 className="w-4 h-4 text-[#5288C1]" /><h2 className="font-bold text-sm text-white">Edit Message</h2></div>
              <button onClick={() => setIsEditModalOpen(null)} className="text-[#8293A6] hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <textarea rows={5} value={editText} onChange={e => setEditText(e.target.value)}
              className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl p-3 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]" />
            <div className="flex justify-end space-x-2 pt-2">
              <button onClick={() => setIsEditModalOpen(null)} className="px-3.5 py-1.5 rounded-xl bg-[#242F3D] text-[#8293A6] text-xs font-semibold">Cancel</button>
              <button onClick={handleSaveEdit} className="px-4 py-1.5 rounded-xl bg-[#5288C1] hover:bg-[#34618E] text-white text-xs font-semibold transition">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* 8. FULLSCREEN LIGHTBOX */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-3 backdrop-blur-md">
          <div className="flex justify-between items-center text-white">
            <span className="text-xs font-medium">Image Viewer</span>
            <div className="flex items-center space-x-2">
              <button onClick={() => setImageZoom(z => Math.min(z + 0.3, 3))} className="p-1.5 bg-white/10 rounded-full hover:bg-white/20"><ZoomIn className="w-4 h-4" /></button>
              <button onClick={() => setImageZoom(z => Math.max(z - 0.3, 0.5))} className="p-1.5 bg-white/10 rounded-full hover:bg-white/20"><ZoomOut className="w-4 h-4" /></button>
              <button onClick={() => setImageRotation(r => r + 90)} className="p-1.5 bg-white/10 rounded-full hover:bg-white/20"><RotateCw className="w-4 h-4" /></button>
              <button onClick={() => setLightboxImage(null)} className="p-1.5 bg-red-500/80 rounded-full hover:bg-red-500"><X className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <img src={lightboxImage} alt="" style={{ transform: `scale(${imageZoom}) rotate(${imageRotation}deg)`, transition: "transform 0.2s ease-in-out" }}
              className="max-w-full max-h-[85vh] object-contain rounded-lg" />
          </div>
          <div className="flex justify-center space-x-2 text-white text-xs">
            <span>Zoom: {Math.round(imageZoom * 100)}%</span>
            <span>•</span>
            <span>Rotation: {imageRotation}°</span>
          </div>
        </div>
      )}
    </div>
  );
}
