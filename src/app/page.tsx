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
  MessageCircle
} from "lucide-react";

// --- INDEXED DB ENGINE (100% Permanent Phone Storage) ---
const DB_NAME = "TelegramMasterDB_v5";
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

// Convert phone file to permanent Base64 string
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
    dataUrl: string; // Permanent Base64 or Direct URL
  };
  likes: number;
  loves: number;
  fires: number;
  userReaction?: string;
  comments: Comment[];
  isPinned?: boolean;
}

export default function TelegramMasterChannel() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputText, setInputText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [selectedFile, setSelectedFile] = useState<{
    file: File;
    name: string;
    sizeFormatted: string;
    type: "pdf" | "image" | "video" | "audio" | "file";
  } | null>(null);

  // Cloud Link (20-Hour Video / Google Drive) Modal
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [cloudUrl, setCloudUrl] = useState("");
  const [cloudTitle, setCloudTitle] = useState("");
  const [cloudType, setCloudType] = useState<"cloud_video" | "pdf">("cloud_video");

  // UI States
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState("");
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Initial Load from IndexedDB
  useEffect(() => {
    const init = async () => {
      const data = await getStoredPosts();
      if (data.initialized) {
        setPosts(data.posts);
      } else {
        // Initial clean channel state with just 1 welcome banner
        const initialCleanState: Post[] = [
          {
            id: "post-welcome",
            author: "Aura Secret Lounge",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
            time: "Active Now",
            views: "1.2K",
            content: "🌸 VIP Official Telegram Hub\n\nAll your uploaded photos, PDFs, and files are permanently saved to device storage and will NEVER be lost on refresh. For 20-hour mega videos, attach Google Drive or cloud links using the 🔗 button.",
            likes: 12,
            loves: 28,
            fires: 19,
            comments: [],
            isPinned: true
          }
        ];
        setPosts(initialCleanState);
        await saveAllPostsToDB(initialCleanState);
      }
      setIsLoaded(true);
    };
    init();
  }, []);

  const updateAndPersist = (newPosts: Post[]) => {
    setPosts(newPosts);
    saveAllPostsToDB(newPosts);
  };

  // 2. Select file from phone
  const handlePhoneFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 35 * 1024 * 1024) {
      alert("Notice: For files over 35MB (like long 20-hour video series), please use the 🔗 Cloud / Drive Link button for high-speed streaming!");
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

    setIsUploading(true);
    let fileData = undefined;

    if (selectedFile) {
      try {
        const base64Data = await fileToBase64(selectedFile.file);
        fileData = {
          name: selectedFile.name,
          size: selectedFile.sizeFormatted,
          type: selectedFile.type,
          dataUrl: base64Data
        };
      } catch (err) {
        console.error("Base64 conversion error", err);
      }
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newPost: Post = {
      id: "post-" + Date.now(),
      author: "Aura Secret Lounge",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      time: timeStr,
      views: "1",
      content: inputText.trim(),
      file: fileData,
      likes: 1,
      loves: 1,
      fires: 1,
      comments: []
    };

    updateAndPersist([newPost, ...posts]);
    setInputText("");
    setSelectedFile(null);
    setIsUploading(false);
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
      author: "Aura Secret Lounge",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      time: timeStr,
      views: "1",
      content: inputText.trim() || `🎬 ${cloudTitle || "20-Hour Full Series Archive"}`,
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

    updateAndPersist([newPost, ...posts]);
    setCloudUrl("");
    setCloudTitle("");
    setInputText("");
    setIsCloudModalOpen(false);
  };

  // 5. Delete Post Permanently
  const handleDeletePost = (id: string) => {
    if (confirm("Delete this post permanently? It will never return on refresh.")) {
      updateAndPersist(posts.filter((p) => p.id !== id));
    }
  };

  // Clear Entire Channel
  const handleClearEntireChannel = () => {
    if (confirm("Do you want to delete all posts and start with a completely fresh channel?")) {
      updateAndPersist([]);
    }
  };

  // Reactions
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
    updateAndPersist(updated);
  };

  // Copy Direct Link for YouTube Pinned Comments
  const handleCopyLink = (postId: string) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/#${postId}`;
    navigator.clipboard?.writeText(url);
    setCopiedPostId(postId);
    setTimeout(() => setCopiedPostId(null), 2500);
  };

  // Add Comment
  const handleAddComment = (postId: string) => {
    if (!commentInput.trim()) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newComment: Comment = {
      id: "c-" + Date.now(),
      author: "Member",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150",
      text: commentInput.trim(),
      time: timeStr
    };

    const updated = posts.map((p) =>
      p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
    );
    updateAndPersist(updated);
    setCommentInput("");
  };

  const filteredPosts = posts.filter((p) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "pdf") return p.file?.type === "pdf";
    if (activeFilter === "media") return p.file?.type === "image" || p.file?.type === "video" || p.file?.type === "cloud_video";
    if (activeFilter === "audio") return p.file?.type === "audio";
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0E1621] text-[#E4ECF2] font-sans antialiased flex flex-col justify-between pb-28">
      {/* 1. Header */}
      <header className="sticky top-0 z-40 bg-[#17212B] border-b border-[#242F3D] px-4 py-2.5 flex items-center justify-between shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-[#2B5278]">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
                alt="Channel Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#4EBE73] rounded-full border-2 border-[#17212B]" />
          </div>

          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-bold text-base text-white tracking-tight">Aura VIP Secret Lounge</h1>
              <span className="w-4 h-4 bg-[#2AABEE] text-white rounded-full flex items-center justify-center text-[10px] font-black">
                ✓
              </span>
            </div>
            <p className="text-xs text-[#7F91A4]">128,450 subscribers • Verified Channel</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {posts.length > 0 && (
            <button
              onClick={handleClearEntireChannel}
              title="Clear all posts"
              className="p-1.5 text-[#708499] hover:text-[#E17076] hover:bg-[#243447] rounded-lg transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => setIsCloudModalOpen(true)}
            className="flex items-center space-x-1.5 bg-[#2B5278] hover:bg-[#34618E] text-[#6AB2F2] hover:text-white px-3 py-1.5 rounded-full text-xs font-semibold transition"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>20h Video / Drive</span>
          </button>
        </div>
      </header>

      {/* 2. Filter Bar */}
      <div className="bg-[#17212B]/70 backdrop-blur-md border-b border-[#242F3D] px-4 py-2 flex items-center space-x-2 overflow-x-auto no-scrollbar">
        {[
          { id: "all", label: "All Messages" },
          { id: "media", label: "🎬 20h Video & Photos" },
          { id: "pdf", label: "📑 PDFs & Scripts" },
          { id: "audio", label: "🎙️ Voice Notes" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition whitespace-nowrap ${
              activeFilter === tab.id
                ? "bg-[#5288C1] text-white shadow-sm"
                : "bg-[#242F3D]/80 text-[#8293A6] hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. Message Stream */}
      <main className="max-w-2xl w-full mx-auto px-3 sm:px-4 py-4 space-y-4 flex-1">
        {!isLoaded ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-[#5288C1] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-16 text-[#708499] space-y-2">
            <p className="text-sm font-medium">The channel is clean and empty.</p>
            <p className="text-xs">Use the attachment button below to upload your first photo, PDF or 20-hour video!</p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div
              key={post.id}
              id={post.id}
              className={`rounded-2xl transition-all shadow-md overflow-hidden ${
                post.isPinned
                  ? "bg-[#182533] border border-[#2B5278]"
                  : "bg-[#182533] border border-[#223242]"
              }`}
            >
              {post.isPinned && (
                <div className="bg-[#243447] px-4 py-1.5 flex items-center justify-between text-xs text-[#6AB2F2] font-semibold border-b border-[#2B5278]/50">
                  <span className="flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>PINNED BROADCAST</span>
                  </span>
                </div>
              )}

              <div className="p-4">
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
                      onClick={() => handleCopyLink(post.id)}
                      title="Copy Share Link"
                      className="p-1.5 text-[#708499] hover:text-[#6AB2F2] hover:bg-[#243447] rounded-lg transition"
                    >
                      {copiedPostId === post.id ? (
                        <CheckCircle2 className="w-4 h-4 text-[#4EBE73]" />
                      ) : (
                        <Share2 className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      title="Delete permanently"
                      className="p-1.5 text-[#708499] hover:text-[#E17076] hover:bg-[#243447] rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {post.content && (
                  <p className="text-sm text-[#F5F5F5] leading-relaxed mb-3 whitespace-pre-line font-normal select-text">
                    {post.content}
                  </p>
                )}

                {/* PHOTO: 100% Permanent Base64 Image */}
                {post.file?.type === "image" && (
                  <div
                    onClick={() => setLightboxImage(post.file!.dataUrl)}
                    className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/40 cursor-pointer group relative"
                  >
                    <img src={post.file.dataUrl} alt="Uploaded Media" className="w-full max-h-96 object-contain" />
                    <div className="absolute bottom-2 right-2 bg-black/60 p-1.5 rounded-lg text-white opacity-0 group-hover:opacity-100 transition">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </div>
                )}

                {/* 20-HOUR VIDEO / CLOUD VIDEO PLAYER */}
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

                {/* PDF / DOCUMENT CARD */}
                {(post.file?.type === "pdf" || post.file?.type === "file") && (
                  <div className="bg-[#243447] rounded-xl p-3.5 flex items-center justify-between mb-3 border border-[#2B5278]/60 hover:border-[#5288C1] transition">
                    <div className="flex items-center space-x-3 overflow-hidden pr-2">
                      <div className="w-11 h-11 rounded-lg bg-[#E17076]/20 text-[#E17076] flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="truncate">
                        <p className="font-medium text-sm text-white truncate">{post.file.name}</p>
                        <p className="text-xs text-[#8293A6]">{post.file.size} • Direct Document</p>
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

                {/* AUDIO VOICE PLAYER */}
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
                      <span className="text-[10px] text-[#8293A6]">{post.file.size}</span>
                    </div>
                    <a href={post.file.dataUrl} download={post.file.name} className="text-[#8293A6] hover:text-white p-1">
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                )}

                {/* Reactions */}
                <div className="flex items-center justify-between pt-2 border-t border-[#242F3D]">
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleReaction(post.id, "love")}
                      className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition ${
                        post.userReaction === "love"
                          ? "bg-[#E17076]/20 text-[#E17076] border border-[#E17076]/40"
                          : "bg-[#242F3D] text-[#8293A6] hover:text-white"
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span>{post.loves}</span>
                    </button>

                    <button
                      onClick={() => handleReaction(post.id, "fire")}
                      className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition ${
                        post.userReaction === "fire"
                          ? "bg-[#F2A241]/20 text-[#F2A241] border border-[#F2A241]/40"
                          : "bg-[#242F3D] text-[#8293A6] hover:text-white"
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      <span>{post.fires}</span>
                    </button>

                    <button
                      onClick={() => handleReaction(post.id, "like")}
                      className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition ${
                        post.userReaction === "like"
                          ? "bg-[#5288C1]/20 text-[#6AB2F2] border border-[#5288C1]/40"
                          : "bg-[#242F3D] text-[#8293A6] hover:text-white"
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

                {/* Comments */}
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
      </main>

      {/* 4. Bottom Input Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-[#17212B] border-t border-[#242F3D] p-2.5 sm:p-3 shadow-2xl">
        <div className="max-w-2xl mx-auto">
          {selectedFile && (
            <div className="mb-2 bg-[#223242] rounded-xl px-3 py-2 flex items-center justify-between border border-[#2B5278]">
              <div className="flex items-center space-x-2 truncate">
                {selectedFile.type === "pdf" && <FileText className="w-4 h-4 text-[#E17076]" />}
                {selectedFile.type === "image" && <ImageIcon className="w-4 h-4 text-[#4EBE73]" />}
                {selectedFile.type === "video" && <VideoIcon className="w-4 h-4 text-[#2AABEE]" />}
                {selectedFile.type === "audio" && <Music className="w-4 h-4 text-[#F2A241]" />}
                {selectedFile.type === "file" && <FileUp className="w-4 h-4 text-[#8293A6]" />}
                <span className="text-xs text-white font-medium truncate">{selectedFile.name}</span>
                <span className="text-[10px] text-[#708499]">({selectedFile.sizeFormatted})</span>
              </div>
              <button onClick={() => setSelectedFile(null)} className="text-[#8293A6] hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <form onSubmit={handlePublish} className="flex items-center space-x-2">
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
              title="Attach File / Photo from Phone Storage"
              className="p-2 text-[#708499] hover:text-[#6AB2F2] hover:bg-[#223242] rounded-full transition flex-shrink-0"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsCloudModalOpen(true)}
              title="Attach 20-Hour Video / Google Drive Link"
              className="p-2 text-[#708499] hover:text-[#2AABEE] hover:bg-[#223242] rounded-full transition flex-shrink-0"
            >
              <LinkIcon className="w-5 h-5" />
            </button>

            <input
              type="text"
              placeholder={isUploading ? "Uploading file..." : "Broadcast to channel..."}
              disabled={isUploading}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-[#223242] border border-[#2B3E52] rounded-full px-4 py-2 text-xs sm:text-sm text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
            />

            <button
              type="submit"
              disabled={(!inputText.trim() && !selectedFile) || isUploading}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition flex-shrink-0 ${
                (inputText.trim() || selectedFile) && !isUploading
                  ? "bg-[#5288C1] text-white hover:bg-[#34618E] shadow"
                  : "bg-[#223242] text-[#708499] cursor-not-allowed"
              }`}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </form>
        </div>
      </footer>

      {/* 5. 20-Hour Video / Cloud File Modal */}
      {isCloudModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#17212B] border border-[#242F3D] rounded-2xl max-w-md w-full p-4 shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center space-x-1.5">
                <VideoIcon className="w-4 h-4 text-[#2AABEE]" />
                <h2 className="font-bold text-sm text-white">Attach 20h Video / Drive Link</h2>
              </div>
              <button onClick={() => setIsCloudModalOpen(false)} className="text-[#8293A6] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCloudSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-[#8293A6] block mb-1">Content Title / Episode Name</label>
                <input
                  type="text"
                  placeholder="e.g. 20-Hour Ultimate Folklore Series (Complete Edition)"
                  value={cloudTitle}
                  onChange={(e) => setCloudTitle(e.target.value)}
                  className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
                />
              </div>

              <div>
                <label className="text-xs text-[#8293A6] block mb-1">
                  Google Drive / Mega / Direct Video URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/... or direct MP4 link"
                  value={cloudUrl}
                  onChange={(e) => setCloudUrl(e.target.value)}
                  className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
                />
              </div>

              <div>
                <label className="text-xs text-[#8293A6] block mb-1">Attachment Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCloudType("cloud_video")}
                    className={`py-1.5 rounded-lg text-xs font-semibold border ${
                      cloudType === "cloud_video"
                        ? "bg-[#5288C1] text-white border-[#5288C1]"
                        : "bg-[#223242] text-[#8293A6] border-[#2B3E52]"
                    }`}
                  >
                    🎬 20h Video Player
                  </button>
                  <button
                    type="button"
                    onClick={() => setCloudType("pdf")}
                    className={`py-1.5 rounded-lg text-xs font-semibold border ${
                      cloudType === "pdf"
                        ? "bg-[#5288C1] text-white border-[#5288C1]"
                        : "bg-[#223242] text-[#8293A6] border-[#2B3E52]"
                    }`}
                  >
                    📑 Drive Document
                  </button>
                </div>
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
                  Publish to Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Fullscreen Image Lightbox */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-2"
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 p-2 text-white bg-black/50 rounded-full"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Fullscreen view"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
          />
        </div>
      )}
    </div>
  );
}
