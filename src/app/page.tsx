"use client";

import React, { useState, useEffect, useRef } from "react";

// ==========================================
// TYPE DEFINITIONS (AURA VIP CREATOR CMS v4.6)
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
}

export interface ActionButton {
  label: string;
  url: string;
  icon?: string;
}

export interface Post {
  id: string;
  channelName: string;
  channelHandle: string;
  channelAvatar: string;
  isVerified: boolean;
  isVipBadge: boolean;
  category: "all" | "lounge" | "ai" | "cyber" | "vault";
  timestamp: string;
  isPinned?: boolean;
  isBookmarked?: boolean;
  isArchived?: boolean;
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
  attachments?: MediaAttachment[];
  actionButtons?: ActionButton[];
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
  storageUsedMB: number;
  storageLimitMB: number;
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
  status: "downloading" | "completed";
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
  bio: "Official VIP Broadcast Channel & Creator Syndicate. Elite AI models, private vault leaks, master audio dispatches, and sovereign blueprints.",
  avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80",
  banner: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80",
  isVipFounder: true,
  subscribers: 142850,
  totalViews: 4892400,
  revenue: 4850.0,
  watchTimeHours: 18450,
  totalDownloads: 34920,
  storageUsedMB: 1420,
  storageLimitMB: 5120,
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
    content: "Welcome to **Aura VIP Secret Lounge (Version 4.6 Creator CMS)**. Our decentralized syndicate broadcast hub is live with full local device uploads, media library management, and real-time downloads.\n\n||RESTRICTED CLASSIFIED DIRECTIVE: Sovereign quantum encryption key has been allocated to Decentralized Node 09. Click spoiler to unlock.||",
    codeSnippet: {
      language: "typescript",
      code: `// Quantum Sharding Key Generator v4.6\nexport async function generateAuraCipher(nodeId: string): Promise<string> {\n  const entropy = crypto.getRandomValues(new Uint8Array(32));\n  return \`AURA-VIP-\${nodeId}-\${Buffer.from(entropy).toString('hex').slice(0, 16).toUpperCase()}\`;\n}`,
    },
    quote: {
      text: "True sovereignty is built in the shadows before it dominates the spotlight.",
      author: "Supreme Commander Aura",
    },
    media: {
      type: "video",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      title: "VIP Executive Briefing 4.6 — Ultra HD Cinematic Stream",
      duration: "09:56",
      fileSize: "48.2 MB",
    },
    actionButtons: [
      { label: "Join VIP Telegram", url: "https://t.me/AuraVIPLounge", icon: "✈️" },
      { label: "Sovereign Vault", url: "https://my-telegram-app-6lxt.vercel.app", icon: "🔒" },
    ],
    tags: ["#AuraVIP", "#QuantumSecurity", "#CreatorCMS", "#Classified"],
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
        content: "Creator CMS and direct device file uploads are running ultra-fast! All management controls are active.",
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
    content: "Listen to the exclusive audio dispatch on how autonomous multi-agent reasoning models are outperforming centralized LLM pipelines.",
    media: {
      type: "audio",
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      title: "VIP Master Audio Note — Autonomous Neural Swarms (HQ 320kbps)",
      duration: "06:12",
      fileSize: "14.1 MB",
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

export default function AuraVIPCreatorCMS() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<"feed" | "cms" | "media_library" | "ai_studio" | "analytics" | "profile" | "settings">("feed");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [mediaFilter, setMediaFilter] = useState<"all" | "video" | "audio" | "pdf" | "image" | "poll">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isVoiceSearching, setIsVoiceSearching] = useState(false);

  // App Data
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [revealedSpoilers, setRevealedSpoilers] = useState<{ [key: string]: boolean }>({});
  
  // Media Playback State
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1.0);
  const [videoRotation, setVideoRotation] = useState<number>(0);
  const [videoQuality, setVideoQuality] = useState<string>("1080p");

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

  // Modals & Panels
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [activePostMenuId, setActivePostMenuId] = useState<string | null>(null);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  // Broadcast Composer State (Creator CMS)
  const [composerTitle, setComposerTitle] = useState("");
  const [composerContent, setComposerContent] = useState("");
  const [composerCategory, setComposerCategory] = useState<Post["category"]>("lounge");
  const [composerTags, setComposerTags] = useState("");
  const [composerCodeLang, setComposerCodeLang] = useState("typescript");
  const [composerCodeSnippet, setComposerCodeSnippet] = useState("");
  const [composerButtons, setComposerButtons] = useState<{ label: string; url: string }[]>([]);
  const [newButtonLabel, setNewButtonLabel] = useState("");
  const [newButtonUrl, setNewButtonUrl] = useState("");
  const [composerAttachedFiles, setComposerAttachedFiles] = useState<MediaAttachment[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isComposerVipOnly, setIsComposerVipOnly] = useState(false);

  // AI Studio Hub State
  const [aiInputPrompt, setAiInputPrompt] = useState("");
  const [aiSelectedTool, setAiSelectedTool] = useState<string>("caption");
  const [aiOutputResult, setAiOutputResult] = useState<string>("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Refs
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement | null }>({});
  const deviceFileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync with LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedPosts = localStorage.getItem("AuraVIP_v46_Posts");
      const savedProfile = localStorage.getItem("AuraVIP_v46_Profile");
      if (savedPosts) {
        try { setPosts(JSON.parse(savedPosts)); } catch (e) { console.error(e); }
      }
      if (savedProfile) {
        try { setProfile(JSON.parse(savedProfile)); } catch (e) { console.error(e); }
      }
    }
  }, []);

  const savePosts = (updated: Post[]) => {
    setPosts(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("AuraVIP_v46_Posts", JSON.stringify(updated));
    }
  };

  // Local Device File Upload Processor (Supports Multiple Files & Formats)
  const handleDeviceFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileUrl = e.target?.result as string;
        let fileType: MediaAttachment["type"] = "document";

        if (file.type.startsWith("image/")) fileType = "image";
        else if (file.type.startsWith("video/")) fileType = "video";
        else if (file.type.startsWith("audio/")) fileType = "audio";
        else if (file.type.includes("pdf")) fileType = "pdf";
        else if (file.name.endsWith(".zip") || file.name.endsWith(".rar") || file.name.endsWith(".apk")) fileType = "zip";

        const newAttachment: MediaAttachment = {
          type: fileType,
          url: fileUrl,
          title: file.name,
          fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          duration: fileType === "video" || fileType === "audio" ? "05:00" : undefined,
        };

        setComposerAttachedFiles((prev) => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Direct Download Trigger (No Redirects)
  const triggerDownload = (item: { title: string; url: string; fileSize?: string; type: string }) => {
    const newDownload: DownloadItem = {
      id: `dl_${Date.now()}`,
      title: item.title,
      fileSize: item.fileSize || "14.2 MB",
      progress: 0,
      status: "downloading",
      url: item.url,
      type: item.type,
      timestamp: "Just now",
    };
    setDownloadQueue((prev) => [newDownload, ...prev]);
    setIsDownloadDrawerOpen(true);

    let p = 0;
    const interval = setInterval(() => {
      p += 30;
      if (p >= 100) {
        clearInterval(interval);
        setDownloadQueue((prev) =>
          prev.map((d) => (d.id === newDownload.id ? { ...d, progress: 100, status: "completed" } : d))
        );
        // Direct anchor download
        const a = document.createElement("a");
        a.href = item.url;
        a.download = item.title;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        setDownloadQueue((prev) =>
          prev.map((d) => (d.id === newDownload.id ? { ...d, progress: p } : d))
        );
      }
    }, 300);
  };

  // Broadcast Publisher (Create or Edit)
  const handlePublishBroadcast = () => {
    if (!composerTitle.trim() && !composerContent.trim() && composerAttachedFiles.length === 0) {
      alert("Please provide a title, message or attach files from your device.");
      return;
    }

    const tagsArray = composerTags.trim()
      ? composerTags.split(",").map((t) => (t.trim().startsWith("#") ? t.trim() : `#${t.trim()}`))
      : ["#AuraVIP", "#Broadcast"];

    if (editingPost) {
      // Update existing post
      const updated = posts.map((p) =>
        p.id === editingPost.id
          ? {
              ...p,
              title: composerTitle.trim() || undefined,
              content: composerContent.trim(),
              category: composerCategory,
              tags: tagsArray,
              media: composerAttachedFiles[0] || p.media,
              attachments: composerAttachedFiles,
              actionButtons: composerButtons,
              codeSnippet: composerCodeSnippet.trim() ? { language: composerCodeLang, code: composerCodeSnippet.trim() } : undefined,
              isVipOnly: isComposerVipOnly,
            }
          : p
      );
      savePosts(updated);
      setEditingPost(null);
    } else {
      // Create new broadcast post
      const newPost: Post = {
        id: `aura-broadcast-${Date.now()}`,
        channelName: profile.name,
        channelHandle: profile.handle,
        channelAvatar: profile.avatar,
        isVerified: true,
        isVipBadge: true,
        category: composerCategory,
        timestamp: "Just now",
        isPinned: false,
        isBookmarked: false,
        title: composerTitle.trim() || undefined,
        content: composerContent.trim(),
        codeSnippet: composerCodeSnippet.trim() ? { language: composerCodeLang, code: composerCodeSnippet.trim() } : undefined,
        media: composerAttachedFiles[0] || undefined,
        attachments: composerAttachedFiles,
        actionButtons: composerButtons.length > 0 ? composerButtons : undefined,
        tags: tagsArray,
        reactions: { fire: 0, shock: 0, heart: 0, clap: 0, ghost: 0, robot: 0 },
        userReactions: {},
        views: 1,
        downloadsCount: 0,
        comments: [],
        isVipOnly: isComposerVipOnly,
      };
      savePosts([newPost, ...posts]);
    }

    // Reset Composer
    setComposerTitle("");
    setComposerContent("");
    setComposerTags("");
    setComposerCodeSnippet("");
    setComposerAttachedFiles([]);
    setComposerButtons([]);
    setIsUploadModalOpen(false);
    alert("⚡ Broadcast published successfully!");
  };

  // Post Actions (Edit, Delete, Pin, Duplicate, Copy Link)
  const handleDeletePost = (postId: string) => {
    if (confirm("Delete this broadcast from Aura VIP Secret Lounge?")) {
      const updated = posts.filter((p) => p.id !== postId);
      savePosts(updated);
      setActivePostMenuId(null);
    }
  };

  const handleEditPost = (post: Post) => {
    setEditingPost(post);
    setComposerTitle(post.title || "");
    setComposerContent(post.content || "");
    setComposerCategory(post.category);
    setComposerTags(post.tags.join(", "));
    setComposerAttachedFiles(post.attachments || (post.media ? [post.media] : []));
    setComposerButtons(post.actionButtons || []);
    setComposerCodeSnippet(post.codeSnippet?.code || "");
    setComposerCodeLang(post.codeSnippet?.language || "typescript");
    setIsComposerVipOnly(!!post.isVipOnly);
    setActivePostMenuId(null);
    setIsUploadModalOpen(true);
  };

  const handleTogglePin = (postId: string) => {
    const updated = posts.map((p) => (p.id === postId ? { ...p, isPinned: !p.isPinned } : p));
    savePosts(updated);
    setActivePostMenuId(null);
  };

  const handleDuplicatePost = (post: Post) => {
    const dup: Post = {
      ...post,
      id: `aura-dup-${Date.now()}`,
      title: post.title ? `${post.title} (Copy)` : undefined,
      timestamp: "Just now",
      isPinned: false,
    };
    savePosts([dup, ...posts]);
    setActivePostMenuId(null);
    alert("Broadcast duplicated successfully!");
  };

  // Reactions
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

  // Poll Vote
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

  // Web Speech API Voice Search
  const handleVoiceSearch = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Voice search is supported on Chrome browsers.");
      return;
    }
    try {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRec();
      rec.lang = "en-US";
      rec.interimResults = false;
      setIsVoiceSearching(true);
      rec.onresult = (e: any) => {
        setSearchQuery(e.results[0][0].transcript);
        setIsVoiceSearching(false);
      };
      rec.onerror = () => setIsVoiceSearching(false);
      rec.onend = () => setIsVoiceSearching(false);
      rec.start();
    } catch (e) {
      setIsVoiceSearching(false);
    }
  };

  // AI Studio 4.6 Engine
  const runAiTool = () => {
    if (!aiInputPrompt.trim()) return;
    setIsAiGenerating(true);
    setAiOutputResult("");

    setTimeout(() => {
      let result = "";
      switch (aiSelectedTool) {
        case "caption":
          result = `⚡ VIP BROADCAST:\n${aiInputPrompt.toUpperCase()}\n\n🔒 Intelligence Verified by Aura Syndicate.\n\n#AuraVIP #Classified #ExecutiveBrief #FutureMatrix`;
          break;
        case "hashtags":
          result = `#AuraVIP #${aiInputPrompt.replace(/\s+/g, "")} #Sovereignty #ZeroTrust #DecentralizedHub #MidjourneyV6 #QuantumAI`;
          break;
        case "title":
          result = `1. ⚡ THE QUANTUM CIPHER: ${aiInputPrompt}\n2. 💎 DECLASSIFIED BLUEPRINT: ${aiInputPrompt}\n3. 🔒 EXECUTIVE MEMORANDUM: ${aiInputPrompt}`;
          break;
        case "midjourney":
          result = `/imagine prompt: Cinematic 8k hyper-realistic volumetric render of ${aiInputPrompt}, dark blue bioluminescent cyberpunk neon, luxury glassmorphism architecture, Unreal Engine 5.4, octane render, cinematic lighting --ar 16:9 --v 6.0 --style raw`;
          break;
        case "script":
          result = `[SCENE START - AMBIENT SYNTH BASS]\nPRESENTER (Calm, Executive):\n"Welcome back, syndicate members. Today we decode: ${aiInputPrompt}."\n[CUT TO QUANTUM CIPHER MATRIX]\n"Secure your cryptographic keys now."\n[SCENE END]`;
          break;
        default:
          result = `Aura VIP Intelligence Node synthesized output for: [${aiInputPrompt}].`;
      }
      setAiOutputResult(result);
      setIsAiGenerating(false);
    }, 1000);
  };

  // All Uploaded Media Aggregator (For Media Library Tab)
  const allMediaItems = posts.flatMap((p) => p.attachments || (p.media ? [p.media] : []));

  // Filtered Posts
  const filteredPosts = posts.filter((post) => {
    const matchesCategory = activeCategory === "all" || post.category === activeCategory;
    const matchesMedia =
      mediaFilter === "all" ||
      (mediaFilter === "video" && (post.media?.type === "video" || post.attachments?.some((a) => a.type === "video"))) ||
      (mediaFilter === "audio" && (post.media?.type === "audio" || post.attachments?.some((a) => a.type === "audio"))) ||
      (mediaFilter === "pdf" && (post.media?.type === "pdf" || post.attachments?.some((a) => a.type === "pdf"))) ||
      (mediaFilter === "image" && (post.media?.type === "image" || post.attachments?.some((a) => a.type === "image"))) ||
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
      {/* Background Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-600/15 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-blue-600/15 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-indigo-600/15 rounded-full blur-[140px]" />
      </div>

      {/* TOP HEADER BAR */}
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
                  CMS PRO
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
                Sovereign Content Hub & Creator Studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Download Queue Indicator */}
            <button
              onClick={() => setIsDownloadDrawerOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-400 transition-all active:scale-95"
              title="Download Manager"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              {downloadQueue.some((d) => d.status === "downloading") && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
              )}
            </button>

            {/* QR Pass */}
            <button
              onClick={() => setIsQRModalOpen(true)}
              className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-400 transition-all active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </button>

            {/* Upload & Broadcast Trigger */}
            <button
              onClick={() => {
                setEditingPost(null);
                setIsUploadModalOpen(true);
              }}
              className="px-3 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-black text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
            >
              <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <span>Upload</span>
            </button>
          </div>
        </div>
      </header>

      {/* FULL CREATOR CMS BROADCAST & UPLOAD POPUP MODAL */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto" onClick={() => setIsUploadModalOpen(false)}>
          <div className="bg-[#0B132B] border border-cyan-500/40 p-5 sm:p-6 rounded-3xl max-w-xl w-full relative shadow-2xl my-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">⚡</span>
                <h3 className="font-extrabold text-white text-base">
                  {editingPost ? "Edit Broadcast" : "Broadcast Composer & Device Upload"}
                </h3>
              </div>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* DRAG & DROP / DEVICE FILE PICKER ZONE */}
            <div className="mt-4">
              <p className="text-[11px] font-bold text-cyan-400 mb-1.5">Attach Files From Local Device:</p>
              <input
                type="file"
                ref={deviceFileInputRef}
                multiple
                accept="image/*,video/*,audio/*,.pdf,.zip,.rar,.apk,.doc,.docx"
                onChange={(e) => handleDeviceFileUpload(e.target.files)}
                className="hidden"
              />
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  handleDeviceFileUpload(e.dataTransfer.files);
                }}
                onClick={() => deviceFileInputRef.current?.click()}
                className={`p-4 rounded-2xl border-2 border-dashed cursor-pointer transition-all text-center ${
                  isDragOver ? "border-cyan-400 bg-cyan-950/40" : "border-slate-800 bg-slate-950/60 hover:border-cyan-500/40"
                }`}
              >
                <div className="text-2xl mb-1">📁</div>
                <p className="text-xs font-bold text-slate-200">Click to Select Files or Drag & Drop</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Images, Videos, Audio, PDF, Documents, ZIP, APK, RAR</p>
              </div>

              {/* ATTACHED FILES LIST */}
              {composerAttachedFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {composerAttachedFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900 border border-cyan-800/40 text-xs">
                      <span className="text-cyan-400 truncate max-w-[140px]">{file.title}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setComposerAttachedFiles(composerAttachedFiles.filter((_, i) => i !== idx));
                        }}
                        className="text-red-400 hover:text-red-200 font-bold ml-1"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BROADCAST FORM INPUTS */}
            <div className="space-y-3 mt-4">
              <input
                type="text"
                value={composerTitle}
                onChange={(e) => setComposerTitle(e.target.value)}
                placeholder="Broadcast Headline / Subject..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />

              <textarea
                value={composerContent}
                onChange={(e) => setComposerContent(e.target.value)}
                placeholder="Classified message (Supports Markdown and ||hidden text|| spoilers)..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />

              {/* ACTION BUTTON CREATOR */}
              <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800">
                <p className="text-[11px] font-bold text-slate-300 mb-2">Add Inline Action Buttons (Telegram / Links):</p>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newButtonLabel}
                    onChange={(e) => setNewButtonLabel(e.target.value)}
                    placeholder="Button Text (e.g. Join VIP)"
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100"
                  />
                  <input
                    type="text"
                    value={newButtonUrl}
                    onChange={(e) => setNewButtonUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100"
                  />
                  <button
                    onClick={() => {
                      if (newButtonLabel && newButtonUrl) {
                        setComposerButtons([...composerButtons, { label: newButtonLabel, url: newButtonUrl }]);
                        setNewButtonLabel("");
                        setNewButtonUrl("");
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500 text-black font-bold text-xs"
                  >
                    Add
                  </button>
                </div>
                {composerButtons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {composerButtons.map((btn, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-blue-950 border border-blue-500/40 text-xs text-cyan-300 flex items-center gap-1.5">
                        <span>{btn.label}</span>
                        <button onClick={() => setComposerButtons(composerButtons.filter((_, i) => i !== idx))} className="text-red-400">✕</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* CODE BLOCK ATTACHMENT */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400">Code Snippet (Optional):</span>
                  <select
                    value={composerCodeLang}
                    onChange={(e) => setComposerCodeLang(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-cyan-400"
                  >
                    <option value="typescript">TypeScript</option>
                    <option value="python">Python</option>
                    <option value="rust">Rust</option>
                    <option value="solidity">Solidity</option>
                  </select>
                </div>
                <textarea
                  value={composerCodeSnippet}
                  onChange={(e) => setComposerCodeSnippet(e.target.value)}
                  placeholder="// Paste source code here..."
                  rows={2}
                  className="w-full bg-[#050B18] border border-slate-800 rounded-xl p-2.5 font-mono text-xs text-emerald-400 focus:outline-none"
                />
              </div>

              <input
                type="text"
                value={composerTags}
                onChange={(e) => setComposerTags(e.target.value)}
                placeholder="Hashtags (comma separated: #AuraVIP, #Quantum, #Leaks)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={isComposerVipOnly}
                    onChange={(e) => setIsComposerVipOnly(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                  />
                  <span>🔒 VIP Members Only</span>
                </label>
              </div>

              <button
                onClick={handlePublishBroadcast}
                className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
              >
                {editingPost ? "⚡ Update Broadcast" : "⚡ Dispatch Broadcast"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DOWNLOAD MANAGER DRAWER */}
      {isDownloadDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end" onClick={() => setIsDownloadDrawerOpen(false)}>
          <div className="w-full max-w-sm bg-[#0B132B] h-full border-l border-cyan-900/40 p-5 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">📥</span>
                <h3 className="font-bold text-base text-cyan-400">Download Center</h3>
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

      {/* CHANNEL QR PASS MODAL */}
      {isQRModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setIsQRModalOpen(false)}>
          <div className="bg-[#0B132B] border border-cyan-500/40 p-6 rounded-3xl max-w-xs w-full text-center relative shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setIsQRModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">✕</button>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 mx-auto flex items-center justify-center p-0.5 mb-3">
              <div className="w-full h-full bg-[#030712] rounded-[14px] flex items-center justify-center text-cyan-400 font-black text-xl">A</div>
            </div>
            <h3 className="font-extrabold text-white text-base">Scan Aura VIP Pass</h3>
            <p className="text-xs text-slate-400 mt-1">Direct access to Aura VIP Secret Lounge</p>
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

      {/* MAIN CONTAINER */}
      <main className="max-w-4xl mx-auto px-4 pt-4 relative z-10">
        
        {/* UNIVERSAL SEARCH & VOICE SEARCH */}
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
        {/* VIEW: MAIN FEED WITH CREATOR POST MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === "feed" && (
          <div className="space-y-5">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800">
                <p className="text-4xl mb-2">🔍</p>
                <p className="font-bold text-slate-300">No broadcasts found</p>
                <p className="text-xs text-slate-500 mt-1">Try another search keyword or create a broadcast.</p>
              </div>
            ) : (
              filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className={`relative rounded-3xl bg-[#0B132B]/80 border transition-all duration-300 shadow-xl overflow-hidden backdrop-blur-xl ${
                    post.isPinned ? "border-amber-500/40 shadow-amber-500/5" : "border-cyan-900/30 hover:border-cyan-500/40"
                  }`}
                >
                  {/* PINNED BANNER */}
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
                    {/* POST HEADER & 3-DOT CREATOR MENU */}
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

                      {/* CREATOR ACTION MENU */}
                      <div className="relative">
                        <button
                          onClick={() => setActivePostMenuId(activePostMenuId === post.id ? null : post.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-900/60 border border-slate-800 transition-all"
                        >
                          •••
                        </button>

                        {activePostMenuId === post.id && (
                          <div className="absolute right-0 top-10 z-30 w-44 rounded-2xl bg-[#081022] border border-cyan-500/40 shadow-2xl p-1.5 text-xs font-bold space-y-1">
                            <button
                              onClick={() => handleEditPost(post)}
                              className="w-full text-left px-3 py-2 rounded-xl text-cyan-300 hover:bg-slate-800 flex items-center gap-2"
                            >
                              <span>✏️</span> Edit Broadcast
                            </button>
                            <button
                              onClick={() => handleTogglePin(post.id)}
                              className="w-full text-left px-3 py-2 rounded-xl text-amber-300 hover:bg-slate-800 flex items-center gap-2"
                            >
                              <span>📌</span> {post.isPinned ? "Unpin Post" : "Pin Post"}
                            </button>
                            <button
                              onClick={() => handleDuplicatePost(post)}
                              className="w-full text-left px-3 py-2 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                            >
                              <span>📋</span> Duplicate
                            </button>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(`https://my-telegram-app-6lxt.vercel.app/#${post.id}`);
                                alert("Broadcast link copied to clipboard!");
                                setActivePostMenuId(null);
                              }}
                              className="w-full text-left px-3 py-2 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                            >
                              <span>🔗</span> Copy Link
                            </button>
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className="w-full text-left px-3 py-2 rounded-xl text-red-400 hover:bg-red-950/60 flex items-center gap-2"
                            >
                              <span>🗑️</span> Delete Post
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* POST TITLE */}
                    {post.title && (
                      <h2 className="text-sm sm:text-base font-black text-cyan-300 mb-2 leading-snug">
                        {post.title}
                      </h2>
                    )}

                    {/* POST CONTENT WITH SPOILERS */}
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

                    {/* MEDIA ATTACHMENTS (VIDEO / AUDIO / PDF / ZIP) */}
                    {post.media && (
                      <div className="mb-4">
                        {/* VIDEO ATTACHMENT */}
                        {post.media.type === "video" && (
                          <div className="rounded-2xl overflow-hidden bg-black border border-slate-800 relative shadow-2xl">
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
                                  {videoPlaybackRate}x
                                </button>
                                <button
                                  onClick={() => setVideoQuality((q) => (q === "1080p" ? "4K" : q === "4K" ? "720p" : "1080p"))}
                                  className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-amber-400"
                                >
                                  {videoQuality}
                                </button>
                                <button
                                  onClick={() => triggerDownload({ title: post.media!.title, url: post.media!.url, type: "video" })}
                                  className="px-2 py-0.5 rounded bg-cyan-500/20 text-[10px] font-bold text-cyan-300 hover:bg-cyan-500 hover:text-black"
                                >
                                  Direct Download
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* AUDIO ATTACHMENT */}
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

                        {/* PDF / ZIP / DOCUMENT ATTACHMENT */}
                        {(post.media.type === "pdf" || post.media.type === "zip" || post.media.type === "document") && (
                          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between hover:border-cyan-500/40 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 font-bold text-lg">
                                {post.media.type === "zip" ? "📦" : "📄"}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-200">{post.media.title}</p>
                                <p className="text-[10px] text-slate-400 font-mono">{post.media.fileSize || "Attachment"}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => triggerDownload({ title: post.media!.title, url: post.media!.url, fileSize: post.media!.fileSize, type: post.media!.type })}
                              className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold hover:bg-cyan-500 hover:text-black transition-all"
                            >
                              Download Directly
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* INLINE TELEGRAM / WEBSITE ACTION BUTTONS */}
                    {post.actionButtons && post.actionButtons.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {post.actionButtons.map((btn, idx) => (
                          <a
                            key={idx}
                            href={btn.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 min-w-[140px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600/30 to-indigo-600/30 border border-cyan-500/40 text-cyan-300 font-bold text-xs text-center flex items-center justify-center gap-1.5 hover:bg-cyan-500 hover:text-black transition-all"
                          >
                            <span>{btn.icon || "🔗"}</span>
                            <span>{btn.label}</span>
                          </a>
                        ))}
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

                    {/* TELEGRAM STYLE REACTION BUTTONS */}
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

                    {/* COMMENTS TOGGLE & VIEWS */}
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

                    {/* EXPANDED COMMENTS SECTION */}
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
                            onClick={() => {
                              if (!newCommentText.trim()) return;
                              const comm: Comment = {
                                id: `comm_${Date.now()}`,
                                author: profile.name,
                                avatar: profile.avatar,
                                content: newCommentText.trim(),
                                timestamp: "Just now",
                                isVip: true,
                              };
                              const updated = posts.map((p) => p.id === post.id ? { ...p, comments: [comm, ...p.comments] } : p);
                              savePosts(updated);
                              setNewCommentText("");
                            }}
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
        {/* VIEW: MEDIA LIBRARY HUB (ALL UPLOADED ASSETS) */}
        {/* ======================================================== */}
        {activeTab === "media_library" && (
          <div className="space-y-4">
            <div className="p-5 rounded-3xl bg-[#0B132B]/80 border border-cyan-900/40 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-black text-white">Sovereign Media Library</h2>
                  <p className="text-xs text-slate-400">All uploaded media assets from your broadcasts.</p>
                </div>
                <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950 px-3 py-1 rounded-xl border border-cyan-800/40">
                  {allMediaItems.length} Assets
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {allMediaItems.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <span className="text-xl">
                        {item.type === "video" ? "🎬" : item.type === "audio" ? "🎵" : item.type === "pdf" ? "📄" : "📦"}
                      </span>
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-slate-200 truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{item.fileSize || item.type.toUpperCase()}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => triggerDownload({ title: item.title, url: item.url, fileSize: item.fileSize, type: item.type })}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold text-xs hover:bg-cyan-500 hover:text-black transition-all"
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW: AI STUDIO HUB */}
        {/* ======================================================== */}
        {activeTab === "ai_studio" && (
          <div className="space-y-4">
            <div className="p-5 rounded-3xl bg-gradient-to-br from-[#0B1528] to-[#040814] border border-cyan-500/40 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-xl">
                  ✨
                </div>
                <div>
                  <h2 className="text-base font-black text-cyan-300">Aura AI Intelligence Studio 4.6</h2>
                  <p className="text-xs text-slate-400">Generate executive broadcasts, viral tags, Midjourney prompts & scripts.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                {[
                  { id: "caption", label: "VIP Broadcast", icon: "📢" },
                  { id: "hashtags", label: "Viral #Tags", icon: "#️⃣" },
                  { id: "title", label: "Title Generator", icon: "🏷️" },
                  { id: "midjourney", label: "Midjourney v6", icon: "🎨" },
                  { id: "script", label: "Podcast Script", icon: "🎙️" },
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
                    <p className="font-extrabold">{tool.label}</p>
                  </button>
                ))}
              </div>

              <textarea
                value={aiInputPrompt}
                onChange={(e) => setAiInputPrompt(e.target.value)}
                placeholder="Enter your seed idea, concept, or raw message here..."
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
              <p className="text-xs text-slate-400 mb-4">Real-time monetization, storage telemetry and channel growth.</p>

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
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Vault Storage</p>
                  <p className="text-lg sm:text-xl font-black text-amber-400 mt-1">{(profile.storageUsedMB / 1024).toFixed(1)} GB</p>
                  <p className="text-[9px] text-amber-400 mt-1">of 5.0 GB limit</p>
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
                    if (confirm("Reset Aura VIP Secret Lounge to factory defaults?")) {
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

      {/* BOTTOM TELEGRAM DOCK NAVIGATION */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-2xl bg-[#030712]/90 border-t border-cyan-900/30 px-2 py-2">
        <div className="max-w-lg mx-auto flex items-center justify-around">
          {[
            { id: "feed", label: "Feed", icon: "🔥" },
            { id: "media_library", label: "Library", icon: "📁" },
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
