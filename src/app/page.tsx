"use client";

import React, { useState, useEffect, useRef } from "react";

// ==========================================
// TYPES & DATA STRUCTURES (AURA VIP v4.5 ULTIMATE)
// ==========================================
export interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  isVip?: boolean;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVotedId?: string;
  isClosed?: boolean;
}

export interface MediaAttachment {
  type: "video" | "audio" | "pdf" | "image" | "zip" | "document" | "link";
  url: string;
  title: string;
  fileSize?: string;
  duration?: string;
  thumbnail?: string;
  isProtected?: boolean;
  password?: string;
}

export interface Post {
  id: string;
  channelName: string;
  channelHandle: string;
  channelAvatar: string;
  isVerified: boolean;
  isVipBadge: boolean;
  category: "all" | "lounge" | "ai" | "cyber" | "horror" | "vault";
  timestamp: string;
  isPinned?: boolean;
  isBookmarked?: boolean;
  title?: string;
  content: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  quote?: {
    text: string;
    author: string;
  };
  media?: MediaAttachment;
  multiImages?: string[];
  poll?: Poll;
  tags: string[];
  reactions: {
    fire: number;
    shock: number;
    heart: number;
    clap: number;
    ghost: number;
    robot: number;
  };
  userReactions: { [key: string]: boolean };
  views: number;
  downloadsCount: number;
  comments: Comment[];
  isVipOnly?: boolean;
  isScheduled?: boolean;
}

export interface UserProfile {
  name: string;
  handle: string;
  bio: string;
  avatar: string;
  banner: string;
  isVipFounder: boolean;
  subscribers: number;
  totalViews: number;
  revenue: number;
  watchTimeHours: number;
  totalDownloads: number;
  onlineStatus: boolean;
  twoFactorEnabled: boolean;
  socials: {
    telegram: string;
    youtube: string;
    facebook: string;
    instagram: string;
    website: string;
  };
}

export interface DownloadItem {
  id: string;
  title: string;
  fileSize: string;
  progress: number;
  status: "downloading" | "paused" | "completed";
  url: string;
  type: string;
  timestamp: string;
}

// ==========================================
// INITIAL MOCK DATA
// ==========================================
const INITIAL_PROFILE: UserProfile = {
  name: "Aura VIP Secret Lounge",
  handle: "@AuraVIPLounge",
  bio: "Official VIP Broadcast Channel & Decentralized Syndicate. Elite AI models, private vault intelligence, master voice notes, and ultra-classified technical blueprints.",
  avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80",
  banner: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80",
  isVipFounder: true,
  subscribers: 142850,
  totalViews: 4892400,
  revenue: 4850.0,
  watchTimeHours: 18450,
  totalDownloads: 34920,
  onlineStatus: true,
  twoFactorEnabled: true,
  socials: {
    telegram: "https://t.me/AuraVIPLounge",
    youtube: "https://youtube.com",
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    website: "https://my-telegram-app-6lxt.vercel.app",
  },
};

const INITIAL_POSTS: Post[] = [
  {
    id: "aura-post-1",
    channelName: "Aura VIP Secret Lounge",
    channelHandle: "@AuraVIPLounge",
    channelAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
    isVerified: true,
    isVipBadge: true,
    category: "lounge",
    timestamp: "Just Now",
    isPinned: true,
    isBookmarked: false,
    title: "⚡ EXECUTIVE MEMORANDUM #409: THE QUANTUM CIPHER PROTOCOL",
    content: "Welcome to **Aura VIP Secret Lounge (Version 4.5 Ultimate)**. We have officially deployed sovereign biometric data sharding with ultra-low latency media streaming and autonomous AI integration.\n\n||RESTRICTED CLASSIFIED DIRECTIVE: The VIP sovereign key has been relocated to Decentralized Vault-Node 09. Click spoiler to reveal.|| Never share session credentials with untrusted devices.",
    codeSnippet: {
      language: "typescript",
      code: `// Quantum Sharding Key Generator v4.5\nexport async function generateAuraCipher(nodeId: string): Promise<string> {\n  const entropy = crypto.getRandomValues(new Uint8Array(32));\n  return \`AURA-VIP-\${nodeId}-\${Buffer.from(entropy).toString('hex').slice(0, 16).toUpperCase()}\`;\n}`,
    },
    quote: {
      text: "True sovereignty is engineered in the shadows before it dominates the spotlight.",
      author: "Supreme Commander Aura",
    },
    media: {
      type: "video",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      title: "VIP Executive Briefing 4.5 — Ultra HD Cinematic Stream",
      duration: "09:56",
      thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80",
    },
    tags: ["#AuraVIP", "#QuantumSecurity", "#ExecutiveBrief", "#Classified"],
    reactions: { fire: 5820, shock: 3940, heart: 4210, clap: 1890, ghost: 940, robot: 2150 },
    userReactions: {},
    views: 128450,
    downloadsCount: 1420,
    isVipOnly: true,
    comments: [
      {
        id: "c1",
        author: "CryptoSovereign",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80",
        content: "The v4.5 upgrade is flawless! The PiP mini-player, download engine and encrypted spoiler tags are ultra smooth.",
        timestamp: "5m ago",
        isVip: true,
      },
    ],
  },
  {
    id: "aura-post-2",
    channelName: "AI & Future Lab",
    channelHandle: "@AIFutureLab",
    channelAvatar: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=200&auto=format&fit=crop&q=80",
    isVerified: true,
    isVipBadge: true,
    category: "ai",
    timestamp: "28 minutes ago",
    isPinned: false,
    isBookmarked: false,
    title: "🎙️ VIP AUDIO DISPATCH: Autonomous Neural Swarm Models",
    content: "Listen to the exclusive 14-minute audio dispatch detailing how autonomous multi-agent reasoning models are outperforming centralized LLM pipelines in financial telemetry.",
    media: {
      type: "audio",
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      title: "VIP Master Audio Note — Autonomous Neural Swarms (HQ 320kbps)",
      duration: "06:12",
    },
    poll: {
      question: "Which AI architecture will dominate enterprise infrastructure by 2026?",
      options: [
        { id: "p1", text: "Autonomous Multi-Agent Swarms", votes: 4210 },
        { id: "p2", text: "Reasoning Hybrid Mixture-of-Experts (MoE)", votes: 3120 },
        { id: "p3", text: "Neuromorphic Edge Chips", votes: 1450 },
        { id: "p4", text: "Quantum Annealing Neural Nets", votes: 890 },
      ],
      totalVotes: 9670,
    },
    tags: ["#ArtificialIntelligence", "#NeuralSwarms", "#AudioNote", "#TechPoll"],
    reactions: { fire: 3410, shock: 2890, heart: 1980, clap: 1420, ghost: 410, robot: 3890 },
    userReactions: {},
    views: 89400,
    downloadsCount: 890,
    comments: [],
  },
  {
    id: "aura-post-3",
    channelName: "Cyber Intelligence Syndicate",
    channelHandle: "@CyberIntelHQ",
    channelAvatar: "https://images.unsplash.com/photo-1563089145-599997674d42?w=200&auto=format&fit=crop&q=80",
    isVerified: true,
    isVipBadge: false,
    category: "cyber",
    timestamp: "2 hours ago",
    isPinned: false,
    isBookmarked: false,
    title: "📑 WHITE PAPER RELEASE: Zero-Trust Cryptographic Resilience",
    content: "Download the complete 48-page executive whitepaper on mitigating quantum decryption threats across sovereign cloud networks.",
    media: {
      type: "pdf",
      url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      title: "Zero-Trust_Quantum_Resilience_WhitePaper_v4.pdf",
      fileSize: "8.4 MB",
    },
    tags: ["#CyberSecurity", "#WhitePaper", "#ZeroTrust", "#EncryptedPDF"],
    reactions: { fire: 2150, shock: 1120, heart: 980, clap: 2450, ghost: 310, robot: 1780 },
    userReactions: {},
    views: 64200,
    downloadsCount: 3120,
    comments: [],
  },
];

export default function AuraVIPSecretLoungeApp() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<"feed" | "channels" | "video_studio" | "ai_studio" | "analytics" | "vault" | "profile" | "settings">("feed");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [mediaFilter, setMediaFilter] = useState<"all" | "video" | "audio" | "pdf" | "image" | "poll">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isVoiceSearching, setIsVoiceSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>(["#AuraVIP", "Quantum Cipher", "Neural Swarms", "Zero Trust PDF"]);

  // App Data
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [revealedSpoilers, setRevealedSpoilers] = useState<{ [key: string]: boolean }>({});
  
  // Media Playback State
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1.0);
  const [videoRotation, setVideoRotation] = useState<number>(0);
  const [videoQuality, setVideoQuality] = useState<string>("1080p");
  const [isPiPActive, setIsPiPActive] = useState<boolean>(false);
  const [activeVideoMedia, setActiveVideoMedia] = useState<MediaAttachment | null>(null);

  // Download Manager State
  const [downloadQueue, setDownloadQueue] = useState<DownloadItem[]>([
    {
      id: "dl_1",
      title: "Zero-Trust_Quantum_Resilience_WhitePaper_v4.pdf",
      fileSize: "8.4 MB",
      progress: 100,
      status: "completed",
      url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      type: "pdf",
      timestamp: "10 mins ago",
    },
  ]);
  const [isDownloadDrawerOpen, setIsDownloadDrawerOpen] = useState(false);

  // Modals & Drawers
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileEditModalOpen, setIsProfileEditModalOpen] = useState(false);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState("");

  // Upload/Broadcast Studio Form (ALL 13 TYPES SUPPORTED)
  const [uploadType, setUploadType] = useState<"post" | "image" | "multi_image" | "video" | "multi_video" | "audio" | "voice" | "pdf" | "document" | "zip" | "link" | "thumbnail" | "script">("post");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadContent, setUploadContent] = useState("");
  const [uploadUrl, setUploadUrl] = useState("");
  const [uploadTags, setUploadTags] = useState("");
  const [uploadCategory, setUploadCategory] = useState<Post["category"]>("lounge");
  const [uploadCodeLang, setUploadCodeLang] = useState("typescript");
  const [uploadCodeSnippet, setUploadCodeSnippet] = useState("");
  const [isUploadVipOnly, setIsUploadVipOnly] = useState(false);
  const [isUploadScheduled, setIsUploadScheduled] = useState(false);

  // AI Studio Hub (12 Tools)
  const [aiInputPrompt, setAiInputPrompt] = useState("");
  const [aiSelectedTool, setAiSelectedTool] = useState<string>("caption");
  const [aiOutputResult, setAiOutputResult] = useState<string>("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Audio Reference
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement | null }>({});

  // Sync with LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedPosts = localStorage.getItem("AuraVIP_v45_Posts");
      const savedProfile = localStorage.getItem("AuraVIP_v45_Profile");
      const savedHistory = localStorage.getItem("AuraVIP_v45_History");
      if (savedPosts) {
        try { setPosts(JSON.parse(savedPosts)); } catch (e) { console.error(e); }
      }
      if (savedProfile) {
        try { setProfile(JSON.parse(savedProfile)); } catch (e) { console.error(e); }
      }
      if (savedHistory) {
        try { setSearchHistory(JSON.parse(savedHistory)); } catch (e) { console.error(e); }
      }
    }
  }, []);

  const savePosts = (updated: Post[]) => {
    setPosts(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("AuraVIP_v45_Posts", JSON.stringify(updated));
    }
  };

  const saveProfile = (updated: UserProfile) => {
    setProfile(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("AuraVIP_v45_Profile", JSON.stringify(updated));
    }
  };

  // Reactions Handler
  const handleReaction = (postId: string, reactionType: keyof Post["reactions"]) => {
    const updated = posts.map((post) => {
      if (post.id === postId) {
        const hasReacted = post.userReactions[reactionType];
        const newReactions = { ...post.reactions };
        const newUserReactions = { ...post.userReactions };

        if (hasReacted) {
          newReactions[reactionType] -= 1;
          delete newUserReactions[reactionType];
        } else {
          newReactions[reactionType] += 1;
          newUserReactions[reactionType] = true;
        }

        return { ...post, reactions: newReactions, userReactions: newUserReactions };
      }
      return post;
    });
    savePosts(updated);
  };

  // Poll Vote Handler
  const handlePollVote = (postId: string, optionId: string) => {
    const updated = posts.map((post) => {
      if (post.id === postId && post.poll && !post.poll.userVotedId) {
        const newOptions = post.poll.options.map((opt) =>
          opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
        );
        return {
          ...post,
          poll: {
            ...post.poll,
            options: newOptions,
            totalVotes: post.poll.totalVotes + 1,
            userVotedId: optionId,
          },
        };
      }
      return post;
    });
    savePosts(updated);
  };

  // Bookmarks & Pin Toggle
  const toggleBookmark = (postId: string) => {
    const updated = posts.map((p) => p.id === postId ? { ...p, isBookmarked: !p.isBookmarked } : p);
    savePosts(updated);
  };

  // Comments Handler
  const handleAddComment = (postId: string) => {
    if (!newCommentText.trim()) return;
    const commentObj: Comment = {
      id: `comm_${Date.now()}`,
      author: profile.name,
      avatar: profile.avatar,
      content: newCommentText.trim(),
      timestamp: "Just now",
      isVip: true,
    };
    const updated = posts.map((p) => p.id === postId ? { ...p, comments: [commentObj, ...p.comments] } : p);
    savePosts(updated);
    setNewCommentText("");
  };

  // Universal Download Trigger
  const triggerDownload = (item: { title: string; url: string; fileSize?: string; type: string }) => {
    const newDownload: DownloadItem = {
      id: `dl_${Date.now()}`,
      title: item.title,
      fileSize: item.fileSize || "12.4 MB",
      progress: 0,
      status: "downloading",
      url: item.url,
      type: item.type,
      timestamp: "Just now",
    };
    setDownloadQueue((prev) => [newDownload, ...prev]);
    setIsDownloadDrawerOpen(true);

    // Simulate progress
    let p = 0;
    const interval = setInterval(() => {
      p += 25;
      if (p >= 100) {
        clearInterval(interval);
        setDownloadQueue((prev) =>
          prev.map((d) => (d.id === newDownload.id ? { ...d, progress: 100, status: "completed" } : d))
        );
        const a = document.createElement("a");
        a.href = item.url;
        a.download = item.title;
        a.target = "_blank";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        setDownloadQueue((prev) =>
          prev.map((d) => (d.id === newDownload.id ? { ...d, progress: p } : d))
        );
      }
    }, 400);
  };

  // Web Speech API Voice Search
  const handleVoiceSearch = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Voice search is supported on Chrome mobile and desktop browsers.");
      return;
    }
    try {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRec();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      setIsVoiceSearching(true);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        if (!searchHistory.includes(transcript)) {
          const newHist = [transcript, ...searchHistory.slice(0, 5)];
          setSearchHistory(newHist);
          localStorage.setItem("AuraVIP_v45_History", JSON.stringify(newHist));
        }
        setIsVoiceSearching(false);
      };
      recognition.onerror = () => setIsVoiceSearching(false);
      recognition.onend = () => setIsVoiceSearching(false);
      recognition.start();
    } catch (e) {
      setIsVoiceSearching(false);
    }
  };

  // Broadcast / Upload Post Submission
  const handleCreateBroadcast = () => {
    if (!uploadContent.trim() && !uploadTitle.trim()) {
      alert("Please provide a title or content for your broadcast.");
      return;
    }

    let mediaObj: MediaAttachment | undefined = undefined;
    if (uploadUrl.trim()) {
      let mType: MediaAttachment["type"] = "link";
      if (uploadType === "video" || uploadType === "multi_video") mType = "video";
      else if (uploadType === "audio" || uploadType === "voice") mType = "audio";
      else if (uploadType === "pdf") mType = "pdf";
      else if (uploadType === "image" || uploadType === "multi_image" || uploadType === "thumbnail") mType = "image";
      else if (uploadType === "zip" || uploadType === "document") mType = "zip";

      mediaObj = {
        type: mType,
        url: uploadUrl.trim(),
        title: uploadTitle.trim() || `${uploadType.toUpperCase()} Attachment`,
        fileSize: "14.2 MB",
        duration: mType === "video" || mType === "audio" ? "08:45" : undefined,
      };
    }

    const tagsArray = uploadTags.trim()
      ? uploadTags.split(",").map((t) => (t.trim().startsWith("#") ? t.trim() : `#${t.trim()}`))
      : ["#AuraVIP", "#Broadcast"];

    const newPost: Post = {
      id: `aura-broadcast-${Date.now()}`,
      channelName: profile.name,
      channelHandle: profile.handle,
      channelAvatar: profile.avatar,
      isVerified: true,
      isVipBadge: true,
      category: uploadCategory,
      timestamp: isUploadScheduled ? "Scheduled" : "Just now",
      isPinned: false,
      isBookmarked: false,
      title: uploadTitle.trim() || undefined,
      content: uploadContent.trim(),
      codeSnippet: uploadCodeSnippet.trim() ? { language: uploadCodeLang, code: uploadCodeSnippet.trim() } : undefined,
      media: mediaObj,
      tags: tagsArray,
      reactions: { fire: 0, shock: 0, heart: 0, clap: 0, ghost: 0, robot: 0 },
      userReactions: {},
      views: 1,
      downloadsCount: 0,
      comments: [],
      isVipOnly: isUploadVipOnly,
    };

    savePosts([newPost, ...posts]);
    setIsCreateModalOpen(false);
    setUploadTitle("");
    setUploadContent("");
    setUploadUrl("");
    setUploadTags("");
    setUploadCodeSnippet("");
    alert("⚡ Broadcast dispatched successfully to Aura VIP Secret Lounge!");
  };

  // AI Studio Hub Generator (12 AI Tools)
  const runAiTool = () => {
    if (!aiInputPrompt.trim()) return;
    setIsAiGenerating(true);
    setAiOutputResult("");

    setTimeout(() => {
      let result = "";
      switch (aiSelectedTool) {
        case "caption":
          result = `⚡ VIP EXECUTIVE BROADCAST:\n${aiInputPrompt.toUpperCase()}\n\n🔒 Verified by Aura VIP Syndicate. Zero-Knowledge proofs active.\n\n#AuraVIP #ClassifiedIntel #AI2026 #ExecutiveBrief`;
          break;
        case "hashtags":
          result = `#AuraVIP #${aiInputPrompt.replace(/\s+/g, "")} #Sovereignty #ZeroTrust #DecentralizedTech #FinTechMatrix #QuantumAI #MidjourneyV6`;
          break;
        case "title":
          result = `1. ⚡ THE QUANTUM PROTOCOL: ${aiInputPrompt}\n2. 💎 DECLASSIFIED: Autonomous Neural Architecture for ${aiInputPrompt}\n3. 🔒 EXECUTIVE REPORT: Sovereign Decentralization of ${aiInputPrompt}`;
          break;
        case "seo":
          result = `Meta Title: Aura VIP Lounge — ${aiInputPrompt} (Classified)\nMeta Description: Exclusive high-security VIP intelligence report on ${aiInputPrompt}. Stream cinematic media and decrypt sovereign code snippets.\nKeywords: Aura VIP, Telegram Syndicate, ${aiInputPrompt}, Cyber Security`;
          break;
        case "prompt":
          result = `Master System Prompt:\n"You are the Supreme Intelligence Node of Aura VIP Secret Lounge. Analyze '${aiInputPrompt}' with uncompromising cryptographic rigor, concise executive tone, and zero fluff."`;
          break;
        case "image_prompt":
          result = `/imagine prompt: Hyper-detailed 8k volumetric render of ${aiInputPrompt}, dark blue bioluminescent cyberpunk neon, luxury glassmorphism architecture, Unreal Engine 5.4, octane render, cinematic lighting --ar 16:9 --v 6.0 --style raw`;
          break;
        case "video_prompt":
          result = `Runway Gen-3 Alpha Prompt: Cinematic slow panning drone shot of ${aiInputPrompt}, dark ambient blue neon reflections on obsidian glass, anamorphic lens flare, photorealistic 4K 60fps.`;
          break;
        case "script":
          result = `[SCENE START - DEEP CYBERPUNK BASS]\nNARRATOR (Cold, Authoritative):\n"Executives, welcome back. Today's classified directive covers: ${aiInputPrompt}."\n[CUT TO QUANTUM CIPHER TELEMETRY]\n"The window of opportunity is narrow. Secure your private keys now."\n[SCENE END]`;
          break;
        case "rewrite":
          result = `Executive Synthesis:\n"${aiInputPrompt}"\n\nOptimized Synthesis: Operating with full sovereign autonomy, our intelligence parameters confirm primary data vectors, delivering bulletproof resilience across high-stakes domains.`;
          break;
        case "translate":
          result = `[Multi-Lingual VIP Dispatch]\nOriginal: ${aiInputPrompt}\n\nEspañol: Directiva ejecutiva de Aura VIP confirmada para '${aiInputPrompt}'.\nDeutsch: Aura VIP Geheim-Direktive für '${aiInputPrompt}' verifiziert.\nFrançais: Directive secrète d'Aura VIP confirmée pour '${aiInputPrompt}'.`;
          break;
        case "summary":
          result = `📋 EXECUTIVE 3-POINT SUMMARY:\n• Vector 1: Strategic alignment achieved for ${aiInputPrompt}.\n• Vector 2: Decentralized sharding mitigated all decryption vectors.\n• Vector 3: Immediate mainnet rollout scheduled.`;
          break;
        case "description":
          result = `Official VIP Release for ${aiInputPrompt}. Featuring ultra-high-definition streaming, waveform audio notes, and downloadable cryptographic whitepapers. Subscribe to Aura VIP Secret Lounge for real-time syndicate telemetry.`;
          break;
        default:
          result = `Aura VIP Intelligence Node synthesized output for [${aiInputPrompt}].`;
      }
      setAiOutputResult(result);
      setIsAiGenerating(false);
    }, 1100);
  };

  // Filtered Posts Logic
  const filteredPosts = posts.filter((post) => {
    const matchesCategory = activeCategory === "all" || post.category === activeCategory;
    const matchesMedia =
      mediaFilter === "all" ||
      (mediaFilter === "video" && post.media?.type === "video") ||
      (mediaFilter === "audio" && post.media?.type === "audio") ||
      (mediaFilter === "pdf" && post.media?.type === "pdf") ||
      (mediaFilter === "image" && (post.media?.type === "image" || post.multiImages)) ||
      (mediaFilter === "poll" && post.poll);
    const matchesSearch =
      searchQuery === "" ||
      post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesMedia && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 font-sans pb-28 selection:bg-cyan-500 selection:text-black">
      {/* Background Ambient Aurora Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-600/15 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-blue-600/15 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-indigo-600/15 rounded-full blur-[140px]" />
      </div>

      {/* STICKY TOP TELEGRAM HEADER */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#030712]/85 border-b border-cyan-900/30 px-4 py-3 shadow-2xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-[2px] shadow-lg shadow-cyan-500/25">
                <div className="w-full h-full bg-[#030712] rounded-[14px] flex items-center justify-center">
                  <svg className="w-6 h-6 text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                  </svg>
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#030712] rounded-full animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-200 to-indigo-300">
                  Aura VIP Secret Lounge
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest bg-gradient-to-r from-amber-500 to-yellow-400 text-black rounded-full shadow-md">
                  v4.5 VIP
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
                Exclusive Syndicate Broadcast & Content Hub
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Download Queue Indicator */}
            <button
              onClick={() => setIsDownloadDrawerOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-all active:scale-95"
              title="Download Manager"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              {downloadQueue.some((d) => d.status === "downloading") && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
              )}
            </button>

            {/* Notifications Button */}
            <button
              onClick={() => setIsNotificationsOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-all active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                3
              </span>
            </button>

            {/* QR Pass */}
            <button
              onClick={() => setIsQRModalOpen(true)}
              className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-all active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </button>

            {/* Broadcast / Upload Studio Trigger */}
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-3 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-black text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/25 hover:opacity-90 active:scale-95 transition-all"
            >
              <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <span>Upload</span>
            </button>
          </div>
        </div>
      </header>

      {/* DOWNLOAD MANAGER DRAWER */}
      {isDownloadDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end" onClick={() => setIsDownloadDrawerOpen(false)}>
          <div className="w-full max-w-sm bg-[#0B132B] h-full border-l border-cyan-900/40 p-5 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">📥</span>
                <h3 className="font-bold text-base text-cyan-400">Download Manager</h3>
              </div>
              <button onClick={() => setIsDownloadDrawerOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="mt-4 space-y-3">
              {downloadQueue.map((item) => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-slate-200 truncate">{item.title}</p>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/40">
                      {item.status}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 transition-all duration-300" style={{ width: `${item.progress}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>{item.fileSize}</span>
                    <span>{item.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS DRAWER */}
      {isNotificationsOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end" onClick={() => setIsNotificationsOpen(false)}>
          <div className="w-full max-w-sm bg-[#0B132B] h-full border-l border-cyan-900/40 p-5 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="font-bold text-base text-cyan-400">VIP Notifications</h3>
              <button onClick={() => setIsNotificationsOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="mt-4 space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-cyan-500/30">
                <p className="text-xs font-bold text-cyan-300">⚡ Quantum Session Verified</p>
                <p className="text-[11px] text-slate-300 mt-1">Sovereign biometric handshake successful on this device.</p>
                <span className="text-[9px] text-slate-500 mt-2 block">1 minute ago</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-xs font-bold text-amber-400">💎 Creator Revenue Milestone</p>
                <p className="text-[11px] text-slate-300 mt-1">Your channel surpassed $4,850.00 in syndicate sponsorships.</p>
                <span className="text-[9px] text-slate-500 mt-2 block">45 minutes ago</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHANNEL QR CODE PASS MODAL */}
      {isQRModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setIsQRModalOpen(false)}>
          <div className="bg-[#0B132B] border border-cyan-500/40 p-6 rounded-3xl max-w-xs w-full text-center relative shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setIsQRModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">✕</button>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 mx-auto flex items-center justify-center p-0.5 mb-3">
              <div className="w-full h-full bg-[#030712] rounded-[14px] flex items-center justify-center text-cyan-400 font-black text-xl">A</div>
            </div>
            <h3 className="font-extrabold text-white text-base">Scan Aura VIP Pass</h3>
            <p className="text-xs text-slate-400 mt-1">Instant invite to Aura VIP Secret Lounge</p>
            <div className="p-4 bg-white rounded-2xl my-4 inline-block shadow-inner">
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://my-telegram-app-6lxt.vercel.app" alt="Channel QR" className="w-36 h-36" />
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText("https://my-telegram-app-6lxt.vercel.app");
                alert("Channel link copied to clipboard!");
              }}
              className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
            >
              Copy Secret Link
            </button>
          </div>
        </div>
      )}

      {/* 13-IN-1 UPLOAD & BROADCAST STUDIO MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto" onClick={() => setIsCreateModalOpen(false)}>
          <div className="bg-[#0B132B] border border-cyan-500/40 p-5 sm:p-6 rounded-3xl max-w-lg w-full relative shadow-2xl my-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">⚡</span>
                <h3 className="font-extrabold text-white text-base">Upload & Broadcast Studio</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* 13 UPLOAD TYPE CHIPS */}
            <p className="text-[11px] font-bold text-slate-400 mt-3 mb-2">Select Upload Protocol (All 13 Supported):</p>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
              {[
                { id: "post", label: "Post", icon: "📝" },
                { id: "image", label: "Image", icon: "🖼️" },
                { id: "multi_image", label: "Multi Images", icon: "📸" },
                { id: "video", label: "Video", icon: "🎬" },
                { id: "multi_video", label: "Multi Videos", icon: "🎥" },
                { id: "audio", label: "Audio", icon: "🎵" },
                { id: "voice", label: "Voice Note", icon: "🎙️" },
                { id: "pdf", label: "PDF", icon: "📄" },
                { id: "document", label: "Documents", icon: "📚" },
                { id: "zip", label: "ZIP Archive", icon: "📦" },
                { id: "link", label: "Link", icon: "🔗" },
                { id: "thumbnail", label: "Thumbnail", icon: "🎨" },
                { id: "script", label: "Code Script", icon: "💻" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setUploadType(opt.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                    uploadType === opt.id
                      ? "bg-cyan-500 text-black border-cyan-400 shadow-md shadow-cyan-500/25"
                      : "bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <span>{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {/* FORM INPUTS */}
            <div className="space-y-3 mt-3">
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Broadcast Headline / File Title..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />

              <textarea
                value={uploadContent}
                onChange={(e) => setUploadContent(e.target.value)}
                placeholder="Write your classified message (Use ||text|| for click-to-reveal spoilers)..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />

              {uploadType !== "post" && uploadType !== "script" && (
                <input
                  type="text"
                  value={uploadUrl}
                  onChange={(e) => setUploadUrl(e.target.value)}
                  placeholder={`Direct URL for ${uploadType} (MP4, MP3, PDF, JPG, ZIP)...`}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              )}

              {uploadType === "script" && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <select
                      value={uploadCodeLang}
                      onChange={(e) => setUploadCodeLang(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-cyan-400 focus:outline-none"
                    >
                      <option value="typescript">TypeScript</option>
                      <option value="python">Python</option>
                      <option value="rust">Rust</option>
                      <option value="solidity">Solidity</option>
                      <option value="bash">Bash</option>
                    </select>
                  </div>
                  <textarea
                    value={uploadCodeSnippet}
                    onChange={(e) => setUploadCodeSnippet(e.target.value)}
                    placeholder="// Paste raw source code here..."
                    rows={3}
                    className="w-full bg-[#050B18] border border-slate-800 rounded-xl p-3 font-mono text-xs text-emerald-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              )}

              <input
                type="text"
                value={uploadTags}
                onChange={(e) => setUploadTags(e.target.value)}
                placeholder="Hashtags (comma separated: #AuraVIP, #Quantum, #Leaks)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />

              {/* VIP / SCHEDULE TOGGLES */}
              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={isUploadVipOnly}
                    onChange={(e) => setIsUploadVipOnly(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                  />
                  <span>🔒 VIP Founders Only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={isUploadScheduled}
                    onChange={(e) => setIsUploadScheduled(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                  />
                  <span>⏱️ Schedule Post</span>
                </label>
              </div>

              <button
                onClick={handleCreateBroadcast}
                className="w-full mt-3 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
              >
                ⚡ Publish Broadcast
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN WRAPPER */}
      <main className="max-w-4xl mx-auto px-4 pt-4 relative z-10">
        
        {/* UNIVERSAL SEARCH BAR & VOICE SEARCH */}
        <div className="relative mb-3">
          <div className="relative flex items-center">
            <svg className="w-5 h-5 text-slate-400 absolute left-3.5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search broadcasts, intelligence, media or #tags..."
              className="w-full bg-[#0D1527]/90 border border-slate-800 focus:border-cyan-500/70 rounded-2xl pl-11 pr-24 py-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all shadow-inner"
            />
            <button
              onClick={handleVoiceSearch}
              className={`absolute right-2 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                isVoiceSearching ? "bg-red-500 text-white animate-pulse" : "bg-slate-800 text-cyan-400 hover:bg-slate-700"
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
              <span>{isVoiceSearching ? "Listening..." : "Voice"}</span>
            </button>
          </div>
        </div>

        {/* MEDIA TYPE FILTERS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-3">
          {[
            { id: "all", label: "All Media", icon: "🌐" },
            { id: "video", label: "Videos", icon: "🎬" },
            { id: "audio", label: "Audio Notes", icon: "🎧" },
            { id: "pdf", label: "PDF Docs", icon: "📚" },
            { id: "image", label: "Photos", icon: "🖼️" },
            { id: "poll", label: "Live Polls", icon: "📊" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMediaFilter(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                mediaFilter === tab.id
                  ? "bg-cyan-500 text-black border-cyan-400 shadow-md shadow-cyan-500/25"
                  : "bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* FEED CHANNEL CATEGORY CHIPS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none mb-4 border-b border-slate-800/80">
          {[
            { id: "all", label: "All Feeds", icon: "🔥" },
            { id: "lounge", label: "Aura VIP Lounge", icon: "💎" },
            { id: "ai", label: "AI & Future Lab", icon: "🤖" },
            { id: "cyber", label: "Cyber Intelligence", icon: "🛡️" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeCategory === cat.id
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25"
                  : "bg-slate-900/60 text-slate-400 hover:text-slate-200"
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* ======================================================== */}
        {/* VIEW: MAIN FEED */}
        {/* ======================================================== */}
        {activeTab === "feed" && (
          <div className="space-y-5">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800">
                <p className="text-4xl mb-2">🔍</p>
                <p className="font-bold text-slate-300">No broadcasts found</p>
                <p className="text-xs text-slate-500 mt-1">Try another search keyword or change media filter.</p>
              </div>
            ) : (
              filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className={`relative rounded-3xl bg-[#0B132B]/80 border transition-all duration-300 shadow-xl overflow-hidden backdrop-blur-xl ${
                    post.isPinned ? "border-amber-500/40 shadow-amber-500/5" : "border-cyan-900/30 hover:border-cyan-500/40"
                  }`}
                >
                  {/* PINNED BADGE */}
                  {post.isPinned && (
                    <div className="bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-transparent px-4 py-1.5 border-b border-amber-500/20 flex items-center justify-between text-[11px] font-extrabold text-amber-400">
                      <span className="flex items-center gap-1.5">
                        <span>📌</span> PINNED EXECUTIVE BROADCAST
                      </span>
                      <span className="bg-amber-500 text-black px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-black">
                        Featured
                      </span>
                    </div>
                  )}

                  <div className="p-4 sm:p-5">
                    {/* POST HEADER */}
                    <div className="flex items-center justify-between gap-3 mb-3.5">
                      <div className="flex items-center gap-3">
                        <img src={post.channelAvatar} alt={post.channelName} className="w-11 h-11 rounded-2xl object-cover ring-2 ring-cyan-500/30" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-sm text-slate-100">{post.channelName}</span>
                            {post.isVerified && <span className="text-cyan-400 text-xs">✓</span>}
                            {post.isVipBadge && (
                              <span className="text-[9px] font-black bg-amber-500/20 border border-amber-500/40 text-amber-300 px-1.5 py-0.2 rounded-md">
                                PRO
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 flex items-center gap-2">
                            <span>{post.channelHandle}</span>
                            <span>•</span>
                            <span>{post.timestamp}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleBookmark(post.id)}
                          className={`p-2 rounded-xl transition-all ${
                            post.isBookmarked ? "text-amber-400 bg-amber-500/10" : "text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          <svg className="w-5 h-5" fill={post.isBookmarked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* POST TITLE */}
                    {post.title && (
                      <h2 className="text-sm sm:text-base font-black text-cyan-300 mb-2 leading-snug">
                        {post.title}
                      </h2>
                    )}

                    {/* POST CONTENT WITH SPOILER SUPPORT */}
                    <div className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-4 whitespace-pre-line">
                      {post.content.includes("||") ? (
                        <>
                          {post.content.split("||").map((part, idx) => {
                            if (idx % 2 === 1) {
                              const isRevealed = revealedSpoilers[`${post.id}_${idx}`];
                              return (
                                <span
                                  key={idx}
                                  onClick={() => setRevealedSpoilers((prev) => ({ ...prev, [`${post.id}_${idx}`]: !isRevealed }))}
                                  className={`cursor-pointer px-2 py-0.5 rounded transition-all inline-block font-mono text-[11px] ${
                                    isRevealed
                                      ? "bg-cyan-950/80 text-cyan-300 border border-cyan-500/40"
                                      : "bg-slate-800 text-transparent hover:bg-slate-700 select-none blur-sm border border-slate-700"
                                  }`}
                                  title="Click to reveal spoiler"
                                >
                                  {part}
                                </span>
                              );
                            }
                            return <span key={idx}>{part}</span>;
                          })}
                        </>
                      ) : (
                        post.content
                      )}
                    </div>

                    {/* CODE SNIPPET CARD */}
                    {post.codeSnippet && (
                      <div className="rounded-2xl bg-[#050B18] border border-cyan-900/40 p-3.5 mb-4 font-mono text-[11px] overflow-hidden">
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 text-[10px] text-cyan-400 font-bold uppercase">
                          <span>{post.codeSnippet.language} Code Block</span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(post.codeSnippet!.code);
                              alert("Code copied to clipboard!");
                            }}
                            className="text-slate-400 hover:text-white"
                          >
                            Copy
                          </button>
                        </div>
                        <pre className="overflow-x-auto text-emerald-400 scrollbar-none">{post.codeSnippet.code}</pre>
                      </div>
                    )}

                    {/* QUOTE BLOCK */}
                    {post.quote && (
                      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-950/40 to-slate-900/40 border-l-4 border-cyan-400 mb-4 italic text-xs text-slate-300">
                        <p>"{post.quote.text}"</p>
                        <p className="text-[10px] font-bold text-cyan-400 mt-1 not-italic">— {post.quote.author}</p>
                      </div>
                    )}

                    {/* MEDIA ENGINE ATTACHMENT */}
                    {post.media && (
                      <div className="mb-4">
                        {/* VIDEO ATTACHMENT WITH ADVANCED ENGINE */}
                        {post.media.type === "video" && (
                          <div className="rounded-2xl overflow-hidden bg-black border border-slate-800 relative group shadow-2xl">
                            <video
                              src={post.media.url}
                              controls
                              className="w-full max-h-80 object-cover"
                              style={{ transform: `rotate(${videoRotation}deg)` }}
                              playbackRate={videoPlaybackRate}
                            />
                            <div className="p-2.5 bg-slate-900/90 flex flex-wrap items-center justify-between text-xs border-t border-slate-800 gap-2">
                              <span className="font-bold text-slate-300 truncate max-w-[180px]">{post.media.title}</span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => setVideoPlaybackRate((r) => (r === 2.0 ? 1.0 : r + 0.25))}
                                  className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-cyan-400"
                                >
                                  {videoPlaybackRate}x Speed
                                </button>
                                <button
                                  onClick={() => setVideoQuality((q) => (q === "1080p" ? "4K" : q === "4K" ? "720p" : "1080p"))}
                                  className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-amber-400"
                                >
                                  {videoQuality}
                                </button>
                                <button
                                  onClick={() => setVideoRotation((rot) => (rot + 90) % 360)}
                                  className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-300"
                                >
                                  Rotate
                                </button>
                                <button
                                  onClick={() => triggerDownload({ title: post.media!.title, url: post.media!.url, type: "video" })}
                                  className="px-2 py-0.5 rounded bg-cyan-500/20 text-[10px] font-bold text-cyan-300 hover:bg-cyan-500 hover:text-black"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* AUDIO ATTACHMENT WITH ANIMATED WAVEFORM */}
                        {post.media.type === "audio" && (
                          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-[#0B1528] to-slate-900 border border-cyan-500/30 shadow-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                                <span>🎵</span> {post.media.title}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">{post.media.duration}</span>
                            </div>
                            <audio
                              ref={(el) => { audioRefs.current[post.id] = el; }}
                              src={post.media.url}
                              onEnded={() => setPlayingAudioId(null)}
                            />
                            <div className="flex items-center gap-3 mt-3">
                              <button
                                onClick={() => {
                                  const audio = audioRefs.current[post.id];
                                  if (!audio) return;
                                  if (playingAudioId === post.id) {
                                    audio.pause();
                                    setPlayingAudioId(null);
                                  } else {
                                    audio.play();
                                    setPlayingAudioId(post.id);
                                  }
                                }}
                                className="w-10 h-10 rounded-full bg-cyan-500 text-black flex items-center justify-center font-bold shadow-lg shadow-cyan-500/30 active:scale-95 transition-all"
                              >
                                {playingAudioId === post.id ? "❚❚" : "▶"}
                              </button>
                              <div className="flex-1 flex items-center gap-1 h-8">
                                {[40, 70, 30, 90, 60, 100, 45, 80, 55, 95, 30, 85, 65, 40, 75, 50, 90, 35].map((h, i) => (
                                  <div
                                    key={i}
                                    className={`flex-1 rounded-full transition-all duration-300 ${
                                      playingAudioId === post.id ? "bg-cyan-400 animate-pulse" : "bg-slate-700"
                                    }`}
                                    style={{ height: `${h}%` }}
                                  />
                                ))}
                              </div>
                              <button
                                onClick={() => triggerDownload({ title: post.media!.title, url: post.media!.url, type: "audio" })}
                                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-cyan-400 text-xs"
                                title="Download Audio Note"
                              >
                                ⬇
                              </button>
                            </div>
                          </div>
                        )}

                        {/* PDF / DOCUMENT ATTACHMENT */}
                        {post.media.type === "pdf" && (
                          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between hover:border-cyan-500/40 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 font-bold text-lg">
                                📄
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-200">{post.media.title}</p>
                                <p className="text-[10px] text-slate-400 font-mono">{post.media.fileSize || "PDF Document"}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => triggerDownload({ title: post.media!.title, url: post.media!.url, fileSize: post.media!.fileSize, type: "pdf" })}
                              className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold hover:bg-cyan-500 hover:text-black transition-all"
                            >
                              Download
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* LIVE AUDIENCE POLL */}
                    {post.poll && (
                      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 mb-4">
                        <p className="text-xs sm:text-sm font-bold text-slate-100 mb-3 flex items-center gap-2">
                          <span>📊</span> {post.poll.question}
                        </p>
                        <div className="space-y-2">
                          {post.poll.options.map((opt) => {
                            const pct = post.poll!.totalVotes > 0 ? Math.round((opt.votes / post.poll!.totalVotes) * 100) : 0;
                            const isUserChoice = post.poll!.userVotedId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                disabled={!!post.poll!.userVotedId}
                                onClick={() => handlePollVote(post.id, opt.id)}
                                className={`w-full relative overflow-hidden rounded-xl p-2.5 text-left text-xs font-semibold border transition-all ${
                                  isUserChoice
                                    ? "border-cyan-400 bg-cyan-950/40"
                                    : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                                }`}
                              >
                                <div
                                  className="absolute top-0 bottom-0 left-0 bg-cyan-500/15 transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                />
                                <div className="relative flex items-center justify-between z-10">
                                  <span className="text-slate-200">{opt.text}</span>
                                  <span className="text-cyan-400 font-mono font-bold text-[11px]">{pct}%</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-2 font-mono text-right">
                          {post.poll.totalVotes.toLocaleString()} total votes
                        </p>
                      </div>
                    )}

                    {/* HASHTAG BADGES */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {post.tags.map((t, idx) => (
                        <span
                          key={idx}
                          onClick={() => setSearchQuery(t)}
                          className="cursor-pointer text-[11px] font-bold text-cyan-400 bg-cyan-950/40 hover:bg-cyan-900/60 px-2.5 py-0.5 rounded-lg border border-cyan-800/40 transition-all"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* TELEGRAM STYLE 6 REACTION BUTTONS */}
                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/80 mb-3">
                      {[
                        { type: "fire", emoji: "🔥", count: post.reactions.fire },
                        { type: "shock", emoji: "😱", count: post.reactions.shock },
                        { type: "heart", emoji: "❤️", count: post.reactions.heart },
                        { type: "clap", emoji: "👏", count: post.reactions.clap },
                        { type: "ghost", emoji: "👻", count: post.reactions.ghost },
                        { type: "robot", emoji: "🤖", count: post.reactions.robot },
                      ].map((r) => {
                        const hasReacted = post.userReactions[r.type];
                        return (
                          <button
                            key={r.type}
                            onClick={() => handleReaction(post.id, r.type as any)}
                            className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all active:scale-90 border ${
                              hasReacted
                                ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-sm"
                                : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            <span>{r.emoji}</span>
                            <span className="font-mono text-[11px]">{r.count}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* COMMENTS TOGGLE & TELEMETRY */}
                    <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                      <button
                        onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)}
                        className="hover:text-cyan-400 font-bold flex items-center gap-1.5"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <span>{post.comments.length} Comments</span>
                      </button>
                      <span className="font-mono text-[11px] flex items-center gap-1">
                        <span>👁</span> {post.views.toLocaleString()} views
                      </span>
                    </div>

                    {/* EXPANDED COMMENTS DRAWER */}
                    {activeCommentPostId === post.id && (
                      <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            placeholder="Write an executive response..."
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-extrabold text-xs shadow-md"
                          >
                            Reply
                          </button>
                        </div>
                        <div className="space-y-2 mt-3">
                          {post.comments.map((comm) => (
                            <div key={comm.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/60 flex items-start gap-2.5">
                              <img src={comm.avatar} alt={comm.author} className="w-7 h-7 rounded-lg object-cover mt-0.5" />
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-extrabold text-cyan-300">{comm.author}</span>
                                  <span className="text-[9px] text-slate-500">{comm.timestamp}</span>
                                </div>
                                <p className="text-xs text-slate-200 mt-0.5">{comm.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW: AI STUDIO HUB (12 TOOLS) */}
        {/* ======================================================== */}
        {activeTab === "ai_studio" && (
          <div className="space-y-4">
            <div className="p-5 rounded-3xl bg-gradient-to-br from-[#0B1528] to-[#040814] border border-cyan-500/40 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-xl">
                  ✨
                </div>
                <div>
                  <h2 className="text-base font-black text-cyan-300">Aura AI Intelligence Hub 4.5</h2>
                  <p className="text-xs text-slate-400">12 AI Models: Copy, Viral Tags, Midjourney, Video Prompts & Code.</p>
                </div>
              </div>

              {/* 12 AI TOOLS GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-4">
                {[
                  { id: "caption", label: "VIP Caption", icon: "📢" },
                  { id: "hashtags", label: "Viral #Tags", icon: "#️⃣" },
                  { id: "title", label: "Title Generator", icon: "🏷️" },
                  { id: "seo", label: "SEO & Metadata", icon: "🌐" },
                  { id: "prompt", label: "System Prompt", icon: "🧠" },
                  { id: "image_prompt", label: "Midjourney v6", icon: "🎨" },
                  { id: "video_prompt", label: "Video Prompt", icon: "🎬" },
                  { id: "script", label: "Podcast Script", icon: "🎙️" },
                  { id: "rewrite", label: "Executive Rewrite", icon: "💎" },
                  { id: "translate", label: "VIP Translate", icon: "🌍" },
                  { id: "summary", label: "3-Point Summary", icon: "📋" },
                  { id: "description", label: "Release Info", icon: "📄" },
                ].map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => setAiSelectedTool(tool.id)}
                    className={`p-2.5 rounded-2xl text-xs font-bold border text-left transition-all ${
                      aiSelectedTool === tool.id
                        ? "bg-cyan-500 text-black border-cyan-400 shadow-lg shadow-cyan-500/20"
                        : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <p className="text-base mb-1">{tool.icon}</p>
                    <p className="font-extrabold truncate">{tool.label}</p>
                  </button>
                ))}
              </div>

              <textarea
                value={aiInputPrompt}
                onChange={(e) => setAiInputPrompt(e.target.value)}
                placeholder="Enter your concept, seed prompt, or raw message here..."
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 mb-3"
              />

              <button
                onClick={runAiTool}
                disabled={isAiGenerating || !aiInputPrompt.trim()}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 active:scale-95 transition-all disabled:opacity-50"
              >
                {isAiGenerating ? "Synthesizing AI Neural Matrix..." : "⚡ Generate AI Intelligence"}
              </button>

              {aiOutputResult && (
                <div className="mt-4 p-4 rounded-2xl bg-[#050C1B] border border-cyan-500/40 relative">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <span className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-widest">AI Output Result</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(aiOutputResult);
                        alert("AI Output copied to clipboard!");
                      }}
                      className="text-xs font-bold text-cyan-400 hover:text-white"
                    >
                      Copy
                    </button>
                  </div>
                  <pre className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">{aiOutputResult}</pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW: CREATOR ANALYTICS DASHBOARD */}
        {/* ======================================================== */}
        {activeTab === "analytics" && (
          <div className="space-y-4">
            <div className="p-5 rounded-3xl bg-[#0B132B]/80 border border-cyan-900/40 backdrop-blur-xl">
              <h2 className="text-base font-extrabold text-white mb-1">Creator Intelligence Telemetry</h2>
              <p className="text-xs text-slate-400 mb-4">Real-time monetization, audience reach and channel growth.</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Monthly Revenue</p>
                  <p className="text-lg sm:text-xl font-black text-emerald-400 mt-1">${profile.revenue.toLocaleString()}</p>
                  <p className="text-[9px] text-emerald-500 mt-1">+18.4% this cycle</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-cyan-500/30">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Total Views</p>
                  <p className="text-lg sm:text-xl font-black text-cyan-400 mt-1">{(profile.totalViews / 1000000).toFixed(2)}M</p>
                  <p className="text-[9px] text-cyan-400 mt-1">4 classified channels</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/30">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Subscribers</p>
                  <p className="text-lg sm:text-xl font-black text-purple-400 mt-1">{profile.subscribers.toLocaleString()}</p>
                  <p className="text-[9px] text-purple-400 mt-1">100% verified</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-500/30">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Downloads</p>
                  <p className="text-lg sm:text-xl font-black text-amber-400 mt-1">{profile.totalDownloads.toLocaleString()}</p>
                  <p className="text-[9px] text-amber-400 mt-1">Encrypted payloads</p>
                </div>
              </div>

              {/* 7-DAY GROWTH SVG CHART */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <p className="text-xs font-bold text-slate-300 mb-2">7-Day Engagement Trajectory</p>
                <div className="h-32 w-full flex items-end gap-2 pt-4">
                  {[35, 55, 40, 75, 60, 90, 100].map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-blue-600 to-cyan-400 shadow-lg shadow-cyan-500/20"
                        style={{ height: `${val}%` }}
                      />
                      <span className="text-[9px] text-slate-500 font-mono">Day {i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW: PROFILE & SOCIALS */}
        {/* ======================================================== */}
        {activeTab === "profile" && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#0B132B]/80 border border-cyan-900/40 overflow-hidden shadow-2xl">
              <div className="h-32 w-full bg-cover bg-center relative" style={{ backgroundImage: `url(${profile.banner})` }}>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B] to-transparent" />
              </div>
              <div className="p-5 relative -mt-12">
                <div className="flex items-end justify-between mb-4">
                  <img src={profile.avatar} alt={profile.name} className="w-20 h-20 rounded-3xl object-cover ring-4 ring-[#030712] shadow-2xl" />
                  <span className="px-3 py-1 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-black shadow-lg">
                    FOUNDER PRO
                  </span>
                </div>
                <h2 className="text-lg font-black text-white">{profile.name}</h2>
                <p className="text-xs text-cyan-400 font-mono">{profile.handle}</p>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{profile.bio}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
                  <a
                    href={profile.socials.telegram}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-300 font-bold text-xs text-center hover:bg-blue-600 hover:text-white transition-all"
                  >
                    Telegram
                  </a>
                  <a
                    href={profile.socials.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 rounded-xl bg-red-600/20 border border-red-500/40 text-red-300 font-bold text-xs text-center hover:bg-red-600 hover:text-white transition-all"
                  >
                    YouTube
                  </a>
                  <a
                    href={profile.socials.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 font-bold text-xs text-center hover:bg-indigo-600 hover:text-white transition-all"
                  >
                    Facebook
                  </a>
                  <a
                    href={profile.socials.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 rounded-xl bg-pink-600/20 border border-pink-500/40 text-pink-300 font-bold text-xs text-center hover:bg-pink-600 hover:text-white transition-all"
                  >
                    Instagram
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW: SETTINGS & SECURITY */}
        {/* ======================================================== */}
        {activeTab === "settings" && (
          <div className="space-y-4">
            <div className="p-5 rounded-3xl bg-[#0B132B]/80 border border-cyan-900/40">
              <h2 className="text-base font-extrabold text-white mb-1">Aura Sovereign Security & Backups</h2>
              <p className="text-xs text-slate-400 mb-4">Two-factor authentication, database backups, and device telemetry.</p>

              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-200">Two-Factor Authentication (2FA)</p>
                    <p className="text-[10px] text-slate-400">Biometric & hardware passkey protection</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold">
                    Enabled
                  </span>
                </div>

                <button
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ posts, profile }));
                    const downloadAnchor = document.createElement("a");
                    downloadAnchor.setAttribute("href", dataStr);
                    downloadAnchor.setAttribute("download", `AuraVIP_Backup_${Date.now()}.json`);
                    document.body.appendChild(downloadAnchor);
                    downloadAnchor.click();
                    downloadAnchor.remove();
                  }}
                  className="w-full py-3 rounded-2xl bg-slate-900 border border-slate-800 text-cyan-400 font-bold text-xs hover:border-cyan-500/50 transition-all flex items-center justify-center gap-2"
                >
                  <span>💾</span> Export Complete JSON Database Backup
                </button>

                <button
                  onClick={() => {
                    if (confirm("Reset Aura VIP Secret Lounge to initial factory defaults?")) {
                      localStorage.clear();
                      setPosts(INITIAL_POSTS);
                      setProfile(INITIAL_PROFILE);
                      alert("Database reset successfully!");
                    }
                  }}
                  className="w-full py-3 rounded-2xl bg-red-950/40 border border-red-800/40 text-red-400 font-bold text-xs hover:bg-red-900/50 transition-all"
                >
                  Reset Factory State
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ======================================================== */}
      {/* BOTTOM TELEGRAM DOCK NAVIGATION */}
      {/* ======================================================== */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-2xl bg-[#030712]/90 border-t border-cyan-900/30 px-2 py-2">
        <div className="max-w-lg mx-auto flex items-center justify-around">
          {[
            { id: "feed", label: "Feed", icon: "🔥" },
            { id: "ai_studio", label: "AI Studio", icon: "✨" },
            { id: "analytics", label: "Analytics", icon: "📊" },
            { id: "profile", label: "Profile", icon: "👤" },
            { id: "settings", label: "Settings", icon: "⚙️" },
          ].map((nav) => (
            <button
              key={nav.id}
              onClick={() => setActiveTab(nav.id as any)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition-all ${
                activeTab === nav.id
                  ? "text-cyan-400 font-black scale-105"
                  : "text-slate-400 hover:text-slate-200 font-medium"
              }`}
            >
              <span className="text-lg">{nav.icon}</span>
              <span className="text-[10px] tracking-wide">{nav.label}</span>
            </button>
          ))}
        </div>
      </nav>

    </div>
  );
}
