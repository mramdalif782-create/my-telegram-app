"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Paperclip,
  Send,
  Download,
  Share2,
  Heart,
  Flame,
  ThumbsUp,
  FileText,
  Play,
  Pause,
  Trash2,
  Eye,
  CheckCircle2,
  Sparkles,
  Image as ImageIcon,
  Video as VideoIcon,
  Music,
  FileUp,
  X,
  Link as LinkIcon,
  Maximize2,
  MessageCircle,
  Mic,
  BarChart2,
  Settings,
  User,
  Shield,
  Bot,
  Palette,
  Bell,
  Clock,
  HelpCircle,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Bookmark,
  Camera,
  Check,
  Sliders,
  ChevronRight,
  Globe,
  Wand2,
  ListChecks,
  Search
} from "lucide-react";

// --- INDEXED DB PERMANENT STORAGE ENGINE ---
const DB_NAME = "TelegramMasterDB_v6";
const STORE_NAME = "channel_posts";

function openAppDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return;
    const req = indexedDB.open(DB_NAME, 1);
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

async function getStoredPosts(): Promise<{ posts: Post[]; initialized: boolean }> {
  try {
    const db = await openAppDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const postsReq = store.get("posts_data");
      const initReq = store.get("is_initialized");

      tx.oncomplete = () => {
        resolve({
          posts: postsReq.result ? postsReq.result.value : [],
          initialized: initReq.result ? initReq.result.value : false
        });
      };
      tx.onerror = () => resolve({ posts: [], initialized: false });
    });
  } catch (e) {
    return { posts: [], initialized: false };
  }
}

async function saveAllPostsToDB(posts: Post[]) {
  try {
    const db = await openAppDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put({ key: "posts_data", value: posts });
    store.put({ key: "is_initialized", value: true });
  } catch (e) {
    console.error("DB Save Failed", e);
  }
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
  });
};

interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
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
    name: string;
    size: string;
    type: "pdf" | "image" | "video" | "audio" | "cloud_video" | "file";
    dataUrl: string;
  };
  poll?: PollData;
  likes: number;
  loves: number;
  fires: number;
  userReaction?: string;
  comments: Comment[];
  isPinned?: boolean;
  isBookmarked?: boolean;
  scheduledTime?: string;
  aiSummary?: string;
  translatedText?: string;
}

export default function TelegramUltraMasterApp() {
  // Navigation & Theme State
  const [activeTab, setActiveTab] = useState<"channel" | "search" | "analytics" | "ai" | "saved" | "profile" | "settings">("channel");
  const [currentTheme, setCurrentTheme] = useState<"dark" | "amoled" | "blue" | "purple" | "green" | "red">("dark");
  const [fontSize, setFontSize] = useState<"small" | "medium" | "large">("medium");

  // Posts & Filtering State
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputText, setInputText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>(["Midnight Chronicles", "Horror PDF", "20h Series"]);

  // File Uploads
  const [selectedFile, setSelectedFile] = useState<{
    file: File;
    name: string;
    sizeFormatted: string;
    type: "pdf" | "image" | "video" | "audio" | "file";
  } | null>(null);

  // Cloud Link Modal (20h Video / Drive)
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [cloudUrl, setCloudUrl] = useState("");
  const [cloudTitle, setCloudTitle] = useState("");
  const [cloudType, setCloudType] = useState<"cloud_video" | "pdf">("cloud_video");

  // Poll Creator Modal
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [quizAnswerIdx, setQuizAnswerIdx] = useState(0);

  // Voice Note Recorder Simulator
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceTimer, setVoiceTimer] = useState(0);

  // User Profile State
  const [userProfile, setUserProfile] = useState({
    displayName: "Aura Queen",
    username: "@aura_vip",
    bio: "👑 Creator of Folklore, Horror Stories & 20-Hour Mega Audio Dramas. Exclusive VIP Lounge.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800",
    isOnline: true,
    lastSeen: "Just now",
    twoFactor: true,
    activeDevices: ["Android Chrome (Current Session)", "Codespaces Workspace", "Windows Desktop"]
  });

  // Channel Info State
  const [channelInfo, setChannelInfo] = useState({
    name: "Aura VIP Secret Lounge",
    subscribers: "128,450",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800",
    description: "Official VIP channel for exclusive horror stories, folklore archives, PDFs and 20-hour video series. Download freely or copy public links for YouTube pinned comments.",
    rules: "1. Respect all community members.\n2. Do not re-upload VIP scripts without credits.\n3. Enjoy the midnight folklore experience!"
  });

  // Media Player States
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [videoPlaybackSpeed, setVideoPlaybackSpeed] = useState<number>(1);
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState("");

  // Lightbox Zoom & Rotate
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [imageZoom, setImageZoom] = useState(1);
  const [imageRotation, setImageRotation] = useState(0);

  // AI Assistant States
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // 1. Initial Load & Hydrate
  useEffect(() => {
    const init = async () => {
      const data = await getStoredPosts();
      if (data.initialized && data.posts.length > 0) {
        setPosts(data.posts);
      } else {
        const welcomeSeed: Post[] = [
          {
            id: "post-welcome",
            author: channelInfo.name,
            avatar: channelInfo.avatar,
            time: "10:00 AM",
            views: "24.5K",
            content: "🌸 VIP ULTRA COMMUNITY HUB\n\nWelcome to our master channel! Upload your horror scripts, PDFs, voice recordings, and 20-hour mega videos. Everything is permanently saved. Copy post share links directly into your YouTube video pinned comments!",
            likes: 420,
            loves: 1250,
            fires: 890,
            comments: [
              {
                id: "c1",
                author: "Natasha",
                avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150",
                text: "The new UI is absolutely breathtaking! Love the 20h video player! 🔥",
                time: "10:15 AM"
              }
            ],
            isPinned: true
          },
          {
            id: "post-demo-pdf",
            author: channelInfo.name,
            avatar: channelInfo.avatar,
            time: "11:30 AM",
            views: "18.2K",
            content: "📑 EXCLUSIVE MASTER SCRIPT (PDF):\n'The Midnight Shrine & Bloodline Possession - Vol 1'\n\nDirect PDF document attached below. Click download to read offline!",
            file: {
              name: "Midnight_Possession_Vol1.pdf",
              size: "5.8 MB",
              type: "pdf",
              dataUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
            },
            likes: 310,
            loves: 590,
            fires: 240,
            comments: []
          },
          {
            id: "post-demo-20h-video",
            author: channelInfo.name,
            avatar: channelInfo.avatar,
            time: "01:00 PM",
            views: "34.8K",
            content: "🎬 20-HOUR ULTIMATE HORROR & FOLKLORE MARATHON\n\nDirect high-speed cloud streaming link with multi-speed video player attached:",
            file: {
              name: "20_Hours_Folklore_Marathon_Master.mp4",
              size: "16.4 GB (High Speed)",
              type: "cloud_video",
              dataUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            },
            likes: 850,
            loves: 1920,
            fires: 1420,
            comments: []
          }
        ];
        setPosts(welcomeSeed);
        await saveAllPostsToDB(welcomeSeed);
      }

      // Load Profile & Theme Preferences
      const savedTheme = localStorage.getItem("tg_theme") as any;
      if (savedTheme) setCurrentTheme(savedTheme);

      const savedProfile = localStorage.getItem("tg_profile");
      if (savedProfile) {
        try {
          setUserProfile(JSON.parse(savedProfile));
        } catch (e) {}
      }

      setIsLoaded(true);
    };
    init();
  }, []);

  const updatePosts = (newPosts: Post[]) => {
    setPosts(newPosts);
    saveAllPostsToDB(newPosts);
  };

  const updateProfile = (newProf: typeof userProfile) => {
    setUserProfile(newProf);
    localStorage.setItem("tg_profile", JSON.stringify(newProf));
  };

  // 2. File Attachment from Device (Base64 + IndexedDB)
  const handlePhoneFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 40 * 1024 * 1024) {
      alert("Notice: For files over 40MB (like huge 20-hour video series), please use the 🔗 20h Video / Drive Link button for unlimited size streaming!");
      return;
    }

    let type: "pdf" | "image" | "video" | "audio" | "file" = "file";
    if (file.type.startsWith("image/")) type = "image";
    else if (file.type.startsWith("video/")) type = "video";
    else if (file.type.startsWith("audio/")) type = "audio";
    else if (file.type.includes("pdf")) type = "pdf";

    const sizeFormatted = (file.size / (1024 * 1024)).toFixed(1) + " MB";
    setSelectedFile({ file, name: file.name, sizeFormatted, type });
  };

  // 3. Publish Broadcast
  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    let fileData = undefined;
    if (selectedFile) {
      try {
        const base64 = await fileToBase64(selectedFile.file);
        fileData = {
          name: selectedFile.name,
          size: selectedFile.sizeFormatted,
          type: selectedFile.type,
          dataUrl: base64
        };
      } catch (err) {}
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newPost: Post = {
      id: "post-" + Date.now(),
      author: channelInfo.name,
      avatar: channelInfo.avatar,
      time: timeStr,
      views: "1",
      content: inputText.trim(),
      file: fileData,
      likes: 1,
      loves: 1,
      fires: 1,
      comments: []
    };

    updatePosts([newPost, ...posts]);
    setInputText("");
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 4. Publish 20-Hour Video / Cloud File Link
  const handleCloudSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudUrl.trim()) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newPost: Post = {
      id: "post-cloud-" + Date.now(),
      author: channelInfo.name,
      avatar: channelInfo.avatar,
      time: timeStr,
      views: "1",
      content: inputText.trim() || `🎬 ${cloudTitle || "20-Hour Exclusive Video Series"}`,
      file: {
        name: cloudTitle || (cloudType === "cloud_video" ? "20_Hour_Exclusive_Series.mp4" : "VIP_Document.pdf"),
        size: "Ultra Fast Cloud Stream",
        type: cloudType,
        dataUrl: cloudUrl.trim()
      },
      likes: 1,
      loves: 1,
      fires: 1,
      comments: []
    };

    updatePosts([newPost, ...posts]);
    setCloudUrl("");
    setCloudTitle("");
    setInputText("");
    setIsCloudModalOpen(false);
  };

  // 5. Create Live Poll / Quiz
  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollQuestion.trim() || pollOptions.filter(o => o.trim()).length < 2) return;

    const validOptions = pollOptions.filter(o => o.trim()).map(text => ({ text, votes: 0 }));
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newPost: Post = {
      id: "post-poll-" + Date.now(),
      author: channelInfo.name,
      avatar: channelInfo.avatar,
      time: timeStr,
      views: "1",
      content: isQuizMode ? "🎯 VIP COMMUNITY QUIZ" : "📊 LIVE COMMUNITY POLL",
      poll: {
        question: pollQuestion.trim(),
        options: validOptions,
        totalVotes: 0,
        isQuiz: isQuizMode,
        correctOption: isQuizMode ? quizAnswerIdx : undefined
      },
      likes: 1,
      loves: 1,
      fires: 1,
      comments: []
    };

    updatePosts([newPost, ...posts]);
    setPollQuestion("");
    setPollOptions(["", ""]);
    setIsPollModalOpen(false);
  };

  const handleVotePoll = (postId: string, optIdx: number) => {
    const updated = posts.map(p => {
      if (p.id !== postId || !p.poll || p.poll.userVoted !== undefined) return p;
      const newOpts = p.poll.options.map((opt, idx) =>
        idx === optIdx ? { ...opt, votes: opt.votes + 1 } : opt
      );
      return {
        ...p,
        poll: {
          ...p.poll,
          options: newOpts,
          totalVotes: p.poll.totalVotes + 1,
          userVoted: optIdx
        }
      };
    });
    updatePosts(updated);
  };

  // 6. Voice Recording Simulator
  const handleToggleVoiceRecord = () => {
    if (!isRecordingVoice) {
      setIsRecordingVoice(true);
      setVoiceTimer(0);
      const interval = setInterval(() => {
        setVoiceTimer(t => {
          if (t >= 15) {
            clearInterval(interval);
            return 15;
          }
          return t + 1;
        });
      }, 1000);
    } else {
      setIsRecordingVoice(false);
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      const newPost: Post = {
        id: "post-voice-" + Date.now(),
        author: channelInfo.name,
        avatar: channelInfo.avatar,
        time: timeStr,
        views: "1",
        content: `🎙️ Exclusive Voice Note (${voiceTimer}s)`,
        file: {
          name: `VIP_Voice_Diary_${timeStr.replace(/[: ]/g, "_")}.mp3`,
          size: "1.4 MB",
          type: "audio",
          dataUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
        },
        likes: 1,
        loves: 1,
        fires: 1,
        comments: []
      };
      updatePosts([newPost, ...posts]);
    }
  };

  // 7. AI Assistant Offline Simulator
  const handleRunAi = (action: "summarize" | "translate" | "caption" | "hashtags" | "custom", targetText?: string) => {
    setIsAiLoading(true);
    setTimeout(() => {
      let output = "";
      const text = targetText || aiPrompt || inputText;

      if (action === "summarize") {
        output = `🔮 AI Summary:\n• Key Highlight: Mysterious cursed entity revealed in deep forest.\n• Atmosphere: High-tension psychological and folklore horror.\n• Audience Retention: Ideal for 20h midnight audio drama.`;
      } else if (action === "translate") {
        output = `🌐 AI Bengali Translation:\n"স্বাগতম আমাদের ভিআইপি চ্যানেলে! সব এক্সক্লুসিভ হরর চিত্রনাট্য এবং ২০ ঘণ্টার মেগা ভিডিও সরাসরি ডাউনলোডের জন্য প্রস্তুত।"`;
      } else if (action === "caption") {
        output = `🔥 Viral Horror Caption:\n"The shadows don't just follow you—they breathe your name. Enter the midnight archive if you dare! 🌑💀 #HorrorTales #Folklore #VIPAudio"`;
      } else if (action === "hashtags") {
        output = `#HorrorStories #JapaneseFolklore #BengaliHorror #Gumiho #SkinwalkerHunting #VipChannel #AudioDrama`;
      } else {
        output = `✨ AI Smart Response to "${text}":\nOur folklore universe expands tonight with high-definition audio and exclusive character reveals!`;
      }

      setAiResult(output);
      setIsAiLoading(false);
    }, 700);
  };

  // Reactions & Bookmarking
  const handleReaction = (postId: string, reaction: "like" | "love" | "fire") => {
    const updated = posts.map((p) => {
      if (p.id !== postId) return p;
      let { likes, loves, fires, userReaction } = p;
      if (userReaction === "like") likes--;
      if (userReaction === "love") loves--;
      if (userReaction === "fire") fires--;

      if (userReaction === reaction) {
        return { ...p, likes, loves, fires, userReaction: undefined };
      } else {
        if (reaction === "like") likes++;
        if (reaction === "love") loves++;
        if (reaction === "fire") fires++;
        return { ...p, likes, loves, fires, userReaction: reaction };
      }
    });
    updatePosts(updated);
  };

  const handleToggleBookmark = (postId: string) => {
    const updated = posts.map(p => p.id === postId ? { ...p, isBookmarked: !p.isBookmarked } : p);
    updatePosts(updated);
  };

  const handleDeletePost = (id: string) => {
    if (confirm("Delete this broadcast permanently?")) {
      updatePosts(posts.filter((p) => p.id !== id));
    }
  };

  const handleCopyLink = (postId: string) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/#${postId}`;
    navigator.clipboard?.writeText(url);
    setCopiedPostId(postId);
    setTimeout(() => setCopiedPostId(null), 2500);
  };

  const handleAddComment = (postId: string) => {
    if (!commentInput.trim()) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newComment: Comment = {
      id: "c-" + Date.now(),
      author: userProfile.displayName,
      avatar: userProfile.avatar,
      text: commentInput.trim(),
      time: timeStr
    };

    const updated = posts.map((p) =>
      p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
    );
    updatePosts(updated);
    setCommentInput("");
  };

  // Theme Styling Map
  const themeClasses = {
    dark: "bg-[#0E1621] text-[#E4ECF2]",
    amoled: "bg-[#000000] text-[#FFFFFF]",
    blue: "bg-[#0B141F] text-[#E1EAF5]",
    purple: "bg-[#120B1D] text-[#EFE4FD]",
    green: "bg-[#0B1A14] text-[#E1F7EC]",
    red: "bg-[#1A0B0E] text-[#FDE4E7]"
  }[currentTheme];

  const cardBg = {
    dark: "bg-[#182533] border-[#223242]",
    amoled: "bg-[#121212] border-[#262626]",
    blue: "bg-[#132235] border-[#1D3552]",
    purple: "bg-[#1E1130] border-[#341D52]",
    green: "bg-[#11291E] border-[#1C4231]",
    red: "bg-[#2A1015] border-[#441922]"
  }[currentTheme];

  const accentColor = {
    dark: "#5288C1",
    amoled: "#3888E8",
    blue: "#2B82E4",
    purple: "#9E5CF2",
    green: "#2ECC71",
    red: "#E74C3C"
  }[currentTheme];

  // Filtering & Search
  const filteredPosts = posts.filter((p) => {
    if (activeTab === "saved") return p.isBookmarked;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return p.content.toLowerCase().includes(q) || p.file?.name.toLowerCase().includes(q);
    }
    if (activeFilter === "pdf") return p.file?.type === "pdf";
    if (activeFilter === "media") return p.file?.type === "image" || p.file?.type === "video" || p.file?.type === "cloud_video";
    if (activeFilter === "audio") return p.file?.type === "audio";
    if (activeFilter === "poll") return !!p.poll;
    return true;
  });

  return (
    <div className={`min-h-screen ${themeClasses} font-sans antialiased flex flex-col justify-between pb-28 text-${fontSize === "small" ? "xs" : fontSize === "large" ? "base" : "sm"}`}>
      {/* 1. TOP TELEGRAM HEADER */}
      <header className="sticky top-0 z-40 bg-[#17212B]/95 backdrop-blur-xl border-b border-[#242F3D] px-4 py-2.5 flex items-center justify-between shadow-xl">
        <div
          onClick={() => setActiveTab("profile")}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative">
            <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-[#2B5278] group-hover:ring-[#5288C1] transition">
              <img src={channelInfo.avatar} alt="Channel Avatar" className="w-full h-full object-cover" />
            </div>
            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#17212B] ${userProfile.isOnline ? "bg-[#4EBE73]" : "bg-gray-500"}`} />
          </div>

          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-bold text-base text-white tracking-tight group-hover:text-[#6AB2F2] transition">
                {channelInfo.name}
              </h1>
              <span className="w-4 h-4 bg-[#2AABEE] text-white rounded-full flex items-center justify-center text-[10px] font-black">
                ✓
              </span>
            </div>
            <p className="text-xs text-[#7F91A4]">{channelInfo.subscribers} subscribers • VIP Ultra Hub</p>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setActiveTab(activeTab === "search" ? "channel" : "search")}
            className="p-2 text-[#7F91A4] hover:text-white rounded-full hover:bg-[#223242] transition"
            title="Global Search"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsCloudModalOpen(true)}
            className="flex items-center space-x-1 bg-[#2B5278] hover:bg-[#34618E] text-[#6AB2F2] hover:text-white px-3 py-1.5 rounded-full text-xs font-semibold transition shadow"
            title="Attach 20-Hour Video or Drive Link"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">20h Video / Drive</span>
          </button>
        </div>
      </header>

      {/* 2. QUICK FILTER PILLS */}
      {activeTab === "channel" && (
        <div className="bg-[#17212B]/70 backdrop-blur-md border-b border-[#242F3D] px-4 py-2 flex items-center space-x-2 overflow-x-auto no-scrollbar">
          {[
            { id: "all", label: "🌟 All Broadcasts" },
            { id: "media", label: "🎬 20h Video & Photos" },
            { id: "pdf", label: "📑 PDFs & Scripts" },
            { id: "audio", label: "🎙️ Voice Notes" },
            { id: "poll", label: "📊 Polls & Quizzes" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition whitespace-nowrap ${
                activeFilter === tab.id
                  ? "bg-[#5288C1] text-white shadow"
                  : "bg-[#242F3D]/80 text-[#8293A6] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* 3. MAIN CONTENT ROUTER */}
      <div className="max-w-2xl w-full mx-auto px-3 sm:px-4 py-4 flex-1">
        {/* --- TAB: GLOBAL SEARCH --- */}
        {activeTab === "search" && (
          <div className="space-y-4 mb-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[#7F91A4]" />
              <input
                type="text"
                placeholder="Search messages, horror PDFs, 20h video series..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#182533] border border-[#2B3E52] rounded-2xl pl-10 pr-4 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3.5 top-2.5 text-[#7F91A4]">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar text-[11px]">
              <span className="text-[#7F91A4]">Recent:</span>
              {recentSearches.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setSearchQuery(s)}
                  className="bg-[#242F3D] hover:bg-[#2B3E52] text-[#6AB2F2] px-2.5 py-0.5 rounded-full whitespace-nowrap"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* --- TAB: CHANNEL ANALYTICS DASHBOARD --- */}
        {activeTab === "analytics" && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`${cardBg} rounded-2xl p-4 border shadow-xl`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <BarChart2 className="w-5 h-5 text-[#5288C1]" />
                  <h2 className="font-bold text-sm text-white">Channel Growth & Reach Analytics</h2>
                </div>
                <span className="text-[10px] bg-[#4EBE73]/20 text-[#4EBE73] font-bold px-2 py-0.5 rounded-full">
                  +18.4% This Week
                </span>
              </div>

              {/* SVG Growth Graph */}
              <div className="h-32 w-full bg-[#0E1621]/80 rounded-xl p-2 relative flex items-end">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 100" preserveAspectRatio="none">
                  <path
                    d="M 0 80 Q 50 70 100 45 T 200 30 T 300 10"
                    fill="none"
                    stroke="#5288C1"
                    strokeWidth="3"
                  />
                  <path
                    d="M 0 80 Q 50 70 100 45 T 200 30 T 300 10 L 300 100 L 0 100 Z"
                    fill="url(#gradient)"
                    opacity="0.2"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5288C1" />
                      <stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="bg-[#17212B] p-2.5 rounded-xl border border-[#242F3D]">
                  <p className="text-[11px] text-[#7F91A4]">Total Subscribers</p>
                  <p className="text-sm font-bold text-white mt-0.5">{channelInfo.subscribers}</p>
                </div>
                <div className="bg-[#17212B] p-2.5 rounded-xl border border-[#242F3D]">
                  <p className="text-[11px] text-[#7F91A4]">Monthly Reach</p>
                  <p className="text-sm font-bold text-[#4EBE73] mt-0.5">842.1K Views</p>
                </div>
                <div className="bg-[#17212B] p-2.5 rounded-xl border border-[#242F3D]">
                  <p className="text-[11px] text-[#7F91A4]">Files Downloaded</p>
                  <p className="text-sm font-bold text-[#6AB2F2] mt-0.5">48,290</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB: AI STUDIO --- */}
        {activeTab === "ai" && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`${cardBg} rounded-2xl p-4 border shadow-xl`}>
              <div className="flex items-center space-x-2 mb-3">
                <Bot className="w-5 h-5 text-[#9E5CF2]" />
                <h2 className="font-bold text-sm text-white">AI Content Assistant & Scriptwriter</h2>
              </div>
              <p className="text-xs text-[#8293A6] mb-3">
                Use built-in AI to summarize long horror scripts, translate to Bengali, or generate viral video captions.
              </p>

              <textarea
                rows={3}
                placeholder="Paste story text, script or idea here..."
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
                className="w-full bg-[#17212B] border border-[#2B3E52] rounded-xl p-2.5 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#9E5CF2]"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
                <button
                  onClick={() => handleRunAi("summarize")}
                  className="bg-[#242F3D] hover:bg-[#34244D] text-[#9E5CF2] p-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1 transition"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>AI Summary</span>
                </button>
                <button
                  onClick={() => handleRunAi("translate")}
                  className="bg-[#242F3D] hover:bg-[#1D3552] text-[#6AB2F2] p-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1 transition"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>AI Translate</span>
                </button>
                <button
                  onClick={() => handleRunAi("caption")}
                  className="bg-[#242F3D] hover:bg-[#3B291A] text-[#F2A241] p-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Caption</span>
                </button>
                <button
                  onClick={() => handleRunAi("hashtags")}
                  className="bg-[#242F3D] hover:bg-[#11291E] text-[#2ECC71] p-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1 transition"
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>AI Hashtags</span>
                </button>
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
                  <button
                    onClick={() => {
                      setInputText(aiResult);
                      setActiveTab("channel");
                    }}
                    className="mt-2 text-[11px] bg-[#9E5CF2] hover:bg-[#8344D9] text-white px-3 py-1 rounded-lg font-semibold"
                  >
                    Use in Channel Broadcast ➔
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- TAB: PROFILE & SECURITY SETTINGS --- */}
        {activeTab === "profile" && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`${cardBg} rounded-2xl overflow-hidden border shadow-xl`}>
              {/* Profile Banner */}
              <div className="h-28 bg-gradient-to-r from-[#2B5278] to-[#17212B] relative">
                <img src={userProfile.banner} alt="Banner" className="w-full h-full object-cover opacity-60" />
                <button
                  onClick={() => bannerInputRef.current?.click()}
                  className="absolute top-2 right-2 bg-black/60 p-1.5 rounded-full text-white text-xs hover:bg-black"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Avatar + Info */}
              <div className="px-4 pb-4 relative pt-12">
                <div className="absolute -top-10 left-4">
                  <div className="relative">
                    <img
                      src={userProfile.avatar}
                      alt="Avatar"
                      className="w-20 h-20 rounded-full border-4 border-[#182533] object-cover ring-2 ring-[#5288C1]"
                    />
                    <button
                      onClick={() => avatarInputRef.current?.click()}
                      className="absolute bottom-0 right-0 bg-[#5288C1] p-1.5 rounded-full text-white hover:bg-[#34618E]"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="file"
                  ref={avatarInputRef}
                  accept="image/*"
                  onChange={async e => {
                    if (e.target.files?.[0]) {
                      const b64 = await fileToBase64(e.target.files[0]);
                      updateProfile({ ...userProfile, avatar: b64 });
                    }
                  }}
                  className="hidden"
                />

                <input
                  type="file"
                  ref={bannerInputRef}
                  accept="image/*"
                  onChange={async e => {
                    if (e.target.files?.[0]) {
                      const b64 = await fileToBase64(e.target.files[0]);
                      updateProfile({ ...userProfile, banner: b64 });
                    }
                  }}
                  className="hidden"
                />

                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-bold text-base text-white">{userProfile.displayName}</h2>
                    <p className="text-xs text-[#5288C1] font-semibold">{userProfile.username}</p>
                  </div>
                  <span className="text-[10px] bg-[#4EBE73]/20 text-[#4EBE73] font-bold px-2 py-0.5 rounded-full">
                    VIP Verified Host
                  </span>
                </div>

                <p className="text-xs text-[#C4D1DE] mt-2 leading-relaxed">{userProfile.bio}</p>

                {/* Account & Security Section */}
                <div className="mt-4 pt-4 border-t border-[#242F3D] space-y-3">
                  <h3 className="text-xs font-bold text-white flex items-center space-x-1.5">
                    <Shield className="w-4 h-4 text-[#4EBE73]" />
                    <span>Account Security & Devices</span>
                  </h3>

                  <div className="bg-[#17212B] p-2.5 rounded-xl border border-[#242F3D] space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-[#8293A6]">Two-Factor Authentication (2FA)</span>
                      <span className="text-[#4EBE73] font-semibold">Enabled (Active)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#8293A6]">Online Visibility</span>
                      <button
                        onClick={() => updateProfile({ ...userProfile, isOnline: !userProfile.isOnline })}
                        className="text-[#6AB2F2] font-semibold"
                      >
                        {userProfile.isOnline ? "🟢 Online" : "⚪ Invisible"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB: SETTINGS & THEME PICKER --- */}
        {activeTab === "settings" && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`${cardBg} rounded-2xl p-4 border shadow-xl space-y-4`}>
              <div className="flex items-center space-x-2">
                <Palette className="w-5 h-5 text-[#5288C1]" />
                <h2 className="font-bold text-sm text-white">Appearance & Color Themes</h2>
              </div>

              {/* Theme Grid */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "dark", label: "Telegram Dark", color: "#17212B" },
                  { id: "amoled", label: "AMOLED Black", color: "#000000" },
                  { id: "blue", label: "Midnight Blue", color: "#0B141F" },
                  { id: "purple", label: "Cyber Purple", color: "#120B1D" },
                  { id: "green", label: "Neon Green", color: "#0B1A14" },
                  { id: "red", label: "Crimson Red", color: "#1A0B0E" }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setCurrentTheme(t.id as any);
                      localStorage.setItem("tg_theme", t.id);
                    }}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center space-y-1.5 transition ${
                      currentTheme === t.id ? "border-[#5288C1] ring-2 ring-[#5288C1]/30" : "border-[#242F3D]"
                    }`}
                    style={{ backgroundColor: t.color }}
                  >
                    <div className="w-4 h-4 rounded-full border border-white/20" />
                    <span className="text-white">{t.label}</span>
                  </button>
                ))}
              </div>

              {/* Font Size Control */}
              <div className="pt-3 border-t border-[#242F3D]">
                <label className="text-xs text-[#8293A6] block mb-2">Message Font Scale</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["small", "medium", "large"] as const).map(s => (
                    <button
                      key={s}
                      onClick={() => setFontSize(s)}
                      className={`py-1.5 rounded-xl text-xs font-semibold border ${
                        fontSize === s ? "bg-[#5288C1] text-white border-[#5288C1]" : "bg-[#17212B] text-[#8293A6] border-[#242F3D]"
                      }`}
                    >
                      {s.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- MAIN STREAM OF MESSAGES (Channel & Saved Tabs) --- */}
        {(activeTab === "channel" || activeTab === "saved" || activeTab === "search") && (
          <div className="space-y-4">
            {!isLoaded ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-2 border-[#5288C1] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-16 text-[#708499] space-y-2">
                <p className="text-sm font-medium">No broadcasts match your query.</p>
                <p className="text-xs">Use the bottom bar to publish your next horror story or 20-hour video!</p>
              </div>
            ) : (
              filteredPosts.map((post) => (
                <div
                  key={post.id}
                  id={post.id}
                  className={`rounded-2xl transition-all shadow-md overflow-hidden ${
                    post.isPinned ? "bg-[#182533] border border-[#2B5278]" : cardBg
                  }`}
                >
                  {/* Pinned Broadcast Ribbon */}
                  {post.isPinned && (
                    <div className="bg-[#243447] px-4 py-1.5 flex items-center justify-between text-xs text-[#6AB2F2] font-semibold border-b border-[#2B5278]/50">
                      <span className="flex items-center space-x-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>PINNED BROADCAST</span>
                      </span>
                    </div>
                  )}

                  <div className="p-4">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center space-x-2.5">
                        <img src={post.avatar} alt={post.author} className="w-9 h-9 rounded-full object-cover" />
                        <div>
                          <div className="flex items-center space-x-1">
                            <span className="font-semibold text-sm text-[#6AB2F2]">{post.author}</span>
                            <span className="w-3.5 h-3.5 bg-[#2AABEE] text-white rounded-full flex items-center justify-center text-[8px] font-black">
                              ✓
                            </span>
                          </div>
                          <span className="text-[11px] text-[#708499]">{post.time}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleToggleBookmark(post.id)}
                          title="Save Message"
                          className={`p-1.5 rounded-lg transition ${
                            post.isBookmarked ? "text-[#F2A241] bg-[#F2A241]/20" : "text-[#708499] hover:text-white"
                          }`}
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                        <button
                          onClick={() => handleCopyLink(post.id)}
                          title="Copy Link for YouTube Pin Comment"
                          className="p-1.5 text-[#708499] hover:text-[#6AB2F2] hover:bg-[#243447] rounded-lg transition"
                        >
                          {copiedPostId === post.id ? <CheckCircle2 className="w-4 h-4 text-[#4EBE73]" /> : <Share2 className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          title="Delete message"
                          className="p-1.5 text-[#708499] hover:text-[#E17076] hover:bg-[#243447] rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Content Text */}
                    {post.content && (
                      <p className="text-sm text-[#F5F5F5] leading-relaxed mb-3 whitespace-pre-line select-text font-normal">
                        {post.content}
                      </p>
                    )}

                    {/* MEDIA: PHOTO (Permanent Base64) */}
                    {post.file?.type === "image" && (
                      <div
                        onClick={() => {
                          setLightboxImage(post.file!.dataUrl);
                          setImageZoom(1);
                          setImageRotation(0);
                        }}
                        className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/40 cursor-pointer group relative"
                      >
                        <img src={post.file.dataUrl} alt="Uploaded Media" className="w-full max-h-96 object-contain" />
                        <div className="absolute bottom-2 right-2 bg-black/60 p-1.5 rounded-lg text-white opacity-0 group-hover:opacity-100 transition">
                          <Maximize2 className="w-4 h-4" />
                        </div>
                      </div>
                    )}

                    {/* MEDIA: 20-HOUR VIDEO / CLOUD VIDEO PLAYER WITH SPEED CONTROLS */}
                    {(post.file?.type === "video" || post.file?.type === "cloud_video") && (
                      <div className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/60">
                        <video
                          src={post.file.dataUrl}
                          controls
                          preload="metadata"
                          className="w-full max-h-96 object-contain"
                        />
                        <div className="bg-[#243447] px-3 py-2 flex items-center justify-between">
                          <span className="text-xs text-[#D1DBE5] font-medium truncate pr-2">
                            🎬 {post.file.name} ({post.file.size})
                          </span>
                          <a
                            href={post.file.dataUrl}
                            target="_blank"
                            rel="noreferrer"
                            download={post.file.name}
                            className="flex items-center space-x-1 bg-[#2B5278] hover:bg-[#5288C1] text-white text-xs px-2.5 py-1 rounded-lg transition flex-shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </a>
                        </div>
                      </div>
                    )}

                    {/* MEDIA: PDF / SCRIPT DOCUMENT CARD */}
                    {(post.file?.type === "pdf" || post.file?.type === "file") && (
                      <div className="bg-[#243447] rounded-xl p-3.5 flex items-center justify-between mb-3 border border-[#2B5278]/60 hover:border-[#5288C1] transition">
                        <div className="flex items-center space-x-3 overflow-hidden pr-2">
                          <div className="w-11 h-11 rounded-lg bg-[#E17076]/20 text-[#E17076] flex items-center justify-center flex-shrink-0 font-bold">
                            <FileText className="w-6 h-6" />
                          </div>
                          <div className="truncate">
                            <p className="font-medium text-sm text-white truncate">{post.file.name}</p>
                            <p className="text-xs text-[#8293A6]">{post.file.size} • Direct PDF Script</p>
                          </div>
                        </div>

                        <a
                          href={post.file.dataUrl}
                          download={post.file.name}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center space-x-1.5 bg-[#2B5278] hover:bg-[#5288C1] text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex-shrink-0 transition shadow"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download</span>
                        </a>
                      </div>
                    )}

                    {/* MEDIA: AUDIO VOICE PLAYER WITH LIVE WAVEFORM */}
                    {post.file?.type === "audio" && (
                      <div className="bg-[#243447] rounded-xl p-3 flex items-center space-x-3 mb-3 border border-[#2B5278]/60">
                        <button
                          onClick={() => setPlayingAudioId(playingAudioId === post.id ? null : post.id)}
                          className="w-10 h-10 rounded-full bg-[#5288C1] flex items-center justify-center text-white flex-shrink-0 shadow hover:bg-[#34618E] transition"
                        >
                          {playingAudioId === post.id ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                        </button>
                        <div className="flex-1 overflow-hidden">
                          <p className="text-xs font-semibold text-white truncate">{post.file.name}</p>
                          <div className="w-full bg-[#182533] h-2 rounded-full overflow-hidden mt-1.5">
                            <div
                              className={`h-full bg-[#5288C1] rounded-full transition-all duration-300 ${
                                playingAudioId === post.id ? "w-2/3 animate-pulse" : "w-1/4"
                              }`}
                            />
                          </div>
                        </div>
                        <a href={post.file.dataUrl} download={post.file.name} className="text-[#8293A6] hover:text-white p-1">
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    )}

                    {/* POLL / QUIZ INTERACTIVE CARD */}
                    {post.poll && (
                      <div className="bg-[#243447] rounded-xl p-3.5 mb-3 border border-[#2B5278]/60 space-y-2">
                        <p className="text-xs font-bold text-white mb-2">{post.poll.question}</p>
                        <div className="space-y-1.5">
                          {post.poll.options.map((opt, idx) => {
                            const pct = post.poll!.totalVotes > 0 ? Math.round((opt.votes / post.poll!.totalVotes) * 100) : 0;
                            const isVoted = post.poll!.userVoted === idx;
                            return (
                              <button
                                key={idx}
                                onClick={() => handleVotePoll(post.id, idx)}
                                className={`w-full text-left p-2.5 rounded-lg text-xs relative overflow-hidden transition border ${
                                  isVoted ? "border-[#5288C1] bg-[#5288C1]/20 font-bold" : "border-[#2B3E52] bg-[#182533] hover:border-[#5288C1]/50"
                                }`}
                              >
                                <div className="absolute left-0 top-0 bottom-0 bg-[#5288C1]/20 transition-all duration-500" style={{ width: `${pct}%` }} />
                                <div className="relative flex justify-between items-center z-10">
                                  <span className="text-white">{opt.text} {isVoted && "✓"}</span>
                                  <span className="text-[#8293A6] font-semibold">{pct}%</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-[10px] text-[#708499] text-right mt-1">{post.poll.totalVotes} votes</p>
                      </div>
                    )}

                    {/* Reactions & Telegram Stats */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#242F3D]">
                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => handleReaction(post.id, "love")}
                          className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition ${
                            post.userReaction === "love" ? "bg-[#E17076]/20 text-[#E17076] border border-[#E17076]/40" : "bg-[#242F3D] text-[#8293A6] hover:text-white"
                          }`}
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" />
                          <span>{post.loves}</span>
                        </button>

                        <button
                          onClick={() => handleReaction(post.id, "fire")}
                          className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition ${
                            post.userReaction === "fire" ? "bg-[#F2A241]/20 text-[#F2A241] border border-[#F2A241]/40" : "bg-[#242F3D] text-[#8293A6] hover:text-white"
                          }`}
                        >
                          <Flame className="w-3.5 h-3.5 fill-current" />
                          <span>{post.fires}</span>
                        </button>

                        <button
                          onClick={() => handleReaction(post.id, "like")}
                          className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition ${
                            post.userReaction === "like" ? "bg-[#5288C1]/20 text-[#6AB2F2] border border-[#5288C1]/40" : "bg-[#242F3D] text-[#8293A6] hover:text-white"
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5 fill-current" />
                          <span>{post.likes}</span>
                        </button>
                      </div>

                      <div className="flex items-center space-x-3 text-[11px] text-[#708499]">
                        <button
                          onClick={() => setActiveCommentsPostId(activeCommentsPostId === post.id ? null : post.id)}
                          className="flex items-center space-x-1 hover:text-[#6AB2F2] transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>{post.comments.length}</span>
                        </button>
                        <span className="flex items-center space-x-1">
                          <Eye className="w-3.5 h-3.5" />
                          <span>{post.views}</span>
                        </span>
                        <span>{post.time}</span>
                      </div>
                    </div>

                    {/* Comments Drawer */}
                    {activeCommentsPostId === post.id && (
                      <div className="mt-3 pt-3 border-t border-[#223242] space-y-2">
                        <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                          {post.comments.length === 0 ? (
                            <p className="text-xs text-[#708499] text-center py-2">No comments yet. Leave a thought!</p>
                          ) : (
                            post.comments.map((c) => (
                              <div key={c.id} className="flex space-x-2 bg-[#223242] p-2 rounded-xl text-xs">
                                <img src={c.avatar} alt={c.author} className="w-6 h-6 rounded-full object-cover" />
                                <div className="flex-1">
                                  <div className="flex justify-between items-center">
                                    <span className="font-semibold text-white">{c.author}</span>
                                    <span className="text-[10px] text-[#708499]">{c.time}</span>
                                  </div>
                                  <p className="text-[#D1DBE5] mt-0.5">{c.text}</p>
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="flex items-center space-x-2 pt-1">
                          <input
                            type="text"
                            placeholder="Write a comment..."
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleAddComment(post.id)}
                            className="flex-1 bg-[#223242] border border-[#2B3E52] rounded-full px-3 py-1.5 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            className="w-7 h-7 rounded-full bg-[#5288C1] flex items-center justify-center text-white hover:bg-[#34618E]"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 4. BOTTOM INPUT BROADCASTING BAR */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-[#17212B]/95 backdrop-blur-xl border-t border-[#242F3D] p-2 sm:p-2.5 shadow-2xl">
        <div className="max-w-2xl mx-auto space-y-2">
          {/* Selected File Chip */}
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
              <button onClick={() => setSelectedFile(null)} className="text-[#8293A6] hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Typing + Actions Bar */}
          <form onSubmit={handlePublish} className="flex items-center space-x-1.5">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhoneFileSelect}
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach File / Photo from Phone"
              className="p-2 text-[#708499] hover:text-[#6AB2F2] hover:bg-[#223242] rounded-full transition flex-shrink-0"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsPollModalOpen(true)}
              title="Create Poll / Quiz"
              className="p-2 text-[#708499] hover:text-[#2ECC71] hover:bg-[#223242] rounded-full transition flex-shrink-0"
            >
              <ListChecks className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleToggleVoiceRecord}
              title="Record Voice Note"
              className={`p-2 rounded-full transition flex-shrink-0 ${
                isRecordingVoice ? "bg-red-500 text-white animate-pulse" : "text-[#708499] hover:text-[#E17076] hover:bg-[#223242]"
              }`}
            >
              <Mic className="w-5 h-5" />
            </button>

            <input
              type="text"
              placeholder={isRecordingVoice ? `🎙️ Recording (${voiceTimer}s) - Tap mic to send` : "Broadcast to subscribers..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-[#223242] border border-[#2B3E52] rounded-full px-4 py-2 text-xs sm:text-sm text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
            />

            <button
              type="submit"
              disabled={!inputText.trim() && !selectedFile}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition flex-shrink-0 ${
                inputText.trim() || selectedFile
                  ? "bg-[#5288C1] text-white hover:bg-[#34618E] shadow"
                  : "bg-[#223242] text-[#708499] cursor-not-allowed"
              }`}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </form>

          {/* Bottom Navigation Tabs */}
          <div className="flex justify-around items-center pt-1.5 border-t border-[#242F3D]/80 text-[#7F91A4] text-[10px]">
            <button
              onClick={() => setActiveTab("channel")}
              className={`flex flex-col items-center space-y-0.5 ${activeTab === "channel" ? "text-[#5288C1] font-bold" : "hover:text-white"}`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Channel</span>
            </button>

            <button
              onClick={() => setActiveTab("ai")}
              className={`flex flex-col items-center space-y-0.5 ${activeTab === "ai" ? "text-[#9E5CF2] font-bold" : "hover:text-white"}`}
            >
              <Bot className="w-4 h-4" />
              <span>AI Studio</span>
            </button>

            <button
              onClick={() => setActiveTab("analytics")}
              className={`flex flex-col items-center space-y-0.5 ${activeTab === "analytics" ? "text-[#2ECC71] font-bold" : "hover:text-white"}`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab("saved")}
              className={`flex flex-col items-center space-y-0.5 ${activeTab === "saved" ? "text-[#F2A241] font-bold" : "hover:text-white"}`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Saved</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`flex flex-col items-center space-y-0.5 ${activeTab === "profile" ? "text-[#5288C1] font-bold" : "hover:text-white"}`}
            >
              <User className="w-4 h-4" />
              <span>Profile</span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`flex flex-col items-center space-y-0.5 ${activeTab === "settings" ? "text-[#5288C1] font-bold" : "hover:text-white"}`}
            >
              <Settings className="w-4 h-4" />
              <span>Themes</span>
            </button>
          </div>
        </div>
      </footer>

      {/* 5. MODAL: 20-HOUR VIDEO / CLOUD FILE LINK */}
      {isCloudModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#17212B] border border-[#242F3D] rounded-2xl max-w-md w-full p-4 shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center space-x-1.5">
                <VideoIcon className="w-4 h-4 text-[#2AABEE]" />
                <h2 className="font-bold text-sm text-white">Attach 20h Video / Google Drive</h2>
              </div>
              <button onClick={() => setIsCloudModalOpen(false)} className="text-[#8293A6] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCloudSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-[#8293A6] block mb-1">Series / Episode Title</label>
                <input
                  type="text"
                  placeholder="e.g. 20-Hour Ultimate Folklore & Horror Collection"
                  value={cloudTitle}
                  onChange={(e) => setCloudTitle(e.target.value)}
                  className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
                />
              </div>

              <div>
                <label className="text-xs text-[#8293A6] block mb-1">Google Drive / Mega / Direct Video URL</label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/... or direct MP4 link"
                  value={cloudUrl}
                  onChange={(e) => setCloudUrl(e.target.value)}
                  className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCloudModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#242F3D] text-[#8293A6] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#5288C1] hover:bg-[#34618E] text-white text-xs font-semibold transition"
                >
                  Publish Video Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MODAL: LIVE POLL / QUIZ CREATOR */}
      {isPollModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#17212B] border border-[#242F3D] rounded-2xl max-w-md w-full p-4 shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center space-x-1.5">
                <ListChecks className="w-4 h-4 text-[#2ECC71]" />
                <h2 className="font-bold text-sm text-white">Create Community Poll or Quiz</h2>
              </div>
              <button onClick={() => setIsPollModalOpen(false)} className="text-[#8293A6] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePoll} className="space-y-3">
              <input
                type="text"
                placeholder="Ask a question..."
                value={pollQuestion}
                onChange={e => setPollQuestion(e.target.value)}
                className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#2ECC71]"
                required
              />

              <div className="space-y-2">
                {pollOptions.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    placeholder={`Option ${idx + 1}`}
                    value={opt}
                    onChange={e => {
                      const newOpts = [...pollOptions];
                      newOpts[idx] = e.target.value;
                      setPollOptions(newOpts);
                    }}
                    className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#2ECC71]"
                  />
                ))}
              </div>

              {pollOptions.length < 4 && (
                <button
                  type="button"
                  onClick={() => setPollOptions([...pollOptions, ""])}
                  className="text-xs text-[#2ECC71] font-semibold"
                >
                  + Add another option
                </button>
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPollModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#242F3D] text-[#8293A6] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#2ECC71] hover:bg-[#27AE60] text-white text-xs font-semibold transition"
                >
                  Create Live Poll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. FULLSCREEN ZOOMABLE IMAGE LIGHTBOX */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-3 backdrop-blur-md animate-fadeIn">
          <div className="flex justify-between items-center text-white">
            <span className="text-xs font-medium">Image Preview & Inspector</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setImageZoom(z => Math.min(z + 0.3, 3))}
                className="p-1.5 bg-white/10 rounded-full hover:bg-white/20"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setImageZoom(z => Math.max(z - 0.3, 0.5))}
                className="p-1.5 bg-white/10 rounded-full hover:bg-white/20"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => setImageRotation(r => r + 90)}
                className="p-1.5 bg-white/10 rounded-full hover:bg-white/20"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLightboxImage(null)}
                className="p-1.5 bg-red-500/80 rounded-full hover:bg-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <img
              src={lightboxImage}
              alt="Fullscreen Preview"
              style={{
                transform: `scale(${imageZoom}) rotate(${imageRotation}deg)`,
                transition: "transform 0.2s ease-in-out"
              }}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
