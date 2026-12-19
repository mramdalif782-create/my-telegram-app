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
  Check,
  Eye,
  CheckCircle2,
  Sparkles,
  Image as ImageIcon,
  Video as VideoIcon,
  Music,
  FileUp,
  X,
  Link as LinkIcon,
  ExternalLink,
  Maximize2,
  MessageCircle
} from "lucide-react";

// --- INDEXED DB HELPER (পিসিতে/মোবাইলে পার্মানেন্ট ফাইল স্টোরেজ) ---
const DB_NAME = "TelegramLoungeDB";
const STORE_NAME = "channel_media";

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return;
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveMediaToDB(id: string, file: Blob): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put({ id, file });
  } catch (e) {
    console.error("DB save error", e);
  }
}

async function getMediaFromDB(id: string): Promise<Blob | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result ? req.result.file : null);
      req.onerror = () => resolve(null);
    });
  } catch (e) {
    return null;
  }
}

async function deleteMediaFromDB(id: string): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
  } catch (e) {}
}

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
    storageId?: string; // IndexedDB reference
    name: string;
    size: string;
    type: "pdf" | "image" | "video" | "audio" | "cloud_video" | "file";
    url: string;
  };
  likes: number;
  loves: number;
  fires: number;
  userReaction?: string;
  comments: Comment[];
  isPinned?: boolean;
}

export default function TelegramProLounge() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [inputText, setInputText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  // Local File Attached
  const [selectedFile, setSelectedFile] = useState<{
    file: File;
    previewUrl: string;
    type: "pdf" | "image" | "video" | "audio" | "file";
  } | null>(null);

  // Cloud Link (20-Hour Video / Drive File) Modal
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

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Initialize & Restore from LocalStorage + IndexedDB (Never Lost on Refresh)
  useEffect(() => {
    const initStorage = async () => {
      const savedPosts = localStorage.getItem("tg_lounge_v3");
      let parsedPosts: Post[] = [];

      if (savedPosts) {
        try {
          parsedPosts = JSON.parse(savedPosts);
        } catch (e) {}
      }

      if (!parsedPosts || parsedPosts.length === 0) {
        parsedPosts = [
          {
            id: "p-pinned-1",
            author: "Aura Secret Lounge",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
            time: "10:00 AM",
            views: "24.1K",
            content: "🌸 VIP CREATOR COMMUNITY\n\nWelcome to our official Telegram hub! Uploaded images and documents are permanently saved. For heavy 20-hour videos or huge series, click the 🔗 Cloud icon to attach your Google Drive or direct streaming link.",
            likes: 840,
            loves: 1420,
            fires: 920,
            comments: [],
            isPinned: true
          },
          {
            id: "p-pdf-sample",
            author: "Aura Secret Lounge",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
            time: "11:15 AM",
            views: "18.5K",
            content: "📑 EXCLUSIVE SCRIPT RELEASE:\n'Midnight Folklore & Possession Chronicles (Vol 1)'\n\nDirect PDF script attached below. Click download to save to your device storage!",
            file: {
              name: "Midnight_Possession_Chronicles_Vol1.pdf",
              size: "4.8 MB",
              type: "pdf",
              url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
            },
            likes: 410,
            loves: 620,
            fires: 310,
            comments: []
          },
          {
            id: "p-video-sample",
            author: "Aura Secret Lounge",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
            time: "12:30 PM",
            views: "31.2K",
            content: "🎬 20-HOUR MASTER HORROR SERIES (Google Drive / Direct Stream)\n\nWatch our full 20-hour folklore collection. High-speed direct streaming and download link enabled below:",
            file: {
              name: "20_Hours_Ultimate_Folklore_Archive.mp4",
              size: "14.2 GB",
              type: "cloud_video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            },
            likes: 950,
            loves: 1850,
            fires: 1200,
            comments: []
          }
        ];
      }

      // Rehydrate files from IndexedDB
      const restored = await Promise.all(
        parsedPosts.map(async (post) => {
          if (post.file && post.file.storageId) {
            const blob = await getMediaFromDB(post.file.storageId);
            if (blob) {
              post.file.url = URL.createObjectURL(blob);
            }
          }
          return post;
        })
      );

      setPosts(restored);
    };

    initStorage();
  }, []);

  const savePostsState = (newPosts: Post[]) => {
    setPosts(newPosts);
    try {
      localStorage.setItem("tg_lounge_v3", JSON.stringify(newPosts));
    } catch (e) {}
  };

  // 2. Handle File Attachment from Phone (Saved to IndexedDB)
  const handlePhoneFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let type: "pdf" | "image" | "video" | "audio" | "file" = "file";
    if (file.type.startsWith("image/")) type = "image";
    else if (file.type.startsWith("video/")) type = "video";
    else if (file.type.startsWith("audio/")) type = "audio";
    else if (file.type.includes("pdf")) type = "pdf";

    const previewUrl = URL.createObjectURL(file);
    setSelectedFile({ file, previewUrl, type });
  };

  // 3. Publish Broadcast
  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    let fileData = undefined;
    const postId = "p-" + Date.now();

    if (selectedFile) {
      const storageId = "media-" + postId;
      await saveMediaToDB(storageId, selectedFile.file);

      const sizeMB = (selectedFile.file.size / (1024 * 1024)).toFixed(1) + " MB";
      fileData = {
        storageId,
        name: selectedFile.file.name,
        size: sizeMB,
        type: selectedFile.type,
        url: selectedFile.previewUrl
      };
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newPost: Post = {
      id: postId,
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

    savePostsState([newPost, ...posts]);
    setInputText("");
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 4. Publish Cloud Link (For 20-Hour Videos / Google Drive)
  const handleCloudSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudUrl.trim()) return;

    const postId = "p-cloud-" + Date.now();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newPost: Post = {
      id: postId,
      author: "Aura Secret Lounge",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      time: timeStr,
      views: "1",
      content: inputText.trim() || `🎬 Exclusive Link: ${cloudTitle || "20-Hour VIP Series"}`,
      file: {
        name: cloudTitle || (cloudType === "cloud_video" ? "VIP_20h_Video_Series.mp4" : "VIP_Document.pdf"),
        size: "High Speed Cloud Link",
        type: cloudType,
        url: cloudUrl.trim()
      },
      likes: 1,
      loves: 1,
      fires: 1,
      comments: []
    };

    savePostsState([newPost, ...posts]);
    setCloudUrl("");
    setCloudTitle("");
    setInputText("");
    setIsCloudModalOpen(false);
  };

  // Delete Post & Clean IndexedDB
  const handleDeletePost = async (id: string) => {
    if (confirm("Delete this message permanently from the channel?")) {
      const post = posts.find((p) => p.id === id);
      if (post?.file?.storageId) {
        await deleteMediaFromDB(post.file.storageId);
      }
      savePostsState(posts.filter((p) => p.id !== id));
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
    savePostsState(updated);
  };

  // Copy Link for YouTube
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

    const newC: Comment = {
      id: "c-" + Date.now(),
      author: "Member",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150",
      text: commentInput.trim(),
      time: timeStr
    };

    const updated = posts.map((p) =>
      p.id === postId ? { ...p, comments: [...p.comments, newC] } : p
    );
    savePostsState(updated);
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
      {/* 1. Official Telegram Channel Header */}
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
            <p className="text-xs text-[#7F91A4]">128,450 subscribers • Permanent Storage</p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setIsCloudModalOpen(true)}
            title="Attach 20-Hour Video / Google Drive Link"
            className="flex items-center space-x-1 bg-[#2B5278] hover:bg-[#34618E] text-[#6AB2F2] hover:text-white px-3 py-1.5 rounded-full text-xs font-medium transition"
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

      {/* 3. Messages Stream */}
      <main className="max-w-2xl w-full mx-auto px-3 sm:px-4 py-4 space-y-4 flex-1">
        {filteredPosts.map((post) => (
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
                    onClick={() => handleCopyLink(post.id)}
                    title="Copy Link for YouTube Pin Comment"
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
                    title="Delete message"
                    className="p-1.5 text-[#708499] hover:text-[#E17076] hover:bg-[#243447] rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Text */}
              {post.content && (
                <p className="text-sm text-[#F5F5F5] leading-relaxed mb-3 whitespace-pre-line font-normal">
                  {post.content}
                </p>
              )}

              {/* MEDIA: PHOTO (Never Lost on Refresh) */}
              {post.file?.type === "image" && (
                <div
                  onClick={() => setLightboxImage(post.file!.url)}
                  className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/40 cursor-pointer group relative"
                >
                  <img src={post.file.url} alt="Uploaded Media" className="w-full max-h-96 object-contain" />
                  <div className="absolute bottom-2 right-2 bg-black/60 p-1.5 rounded-lg text-white opacity-0 group-hover:opacity-100 transition">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                </div>
              )}

              {/* MEDIA: 20-HOUR VIDEO / CLOUD VIDEO PLAYER */}
              {(post.file?.type === "video" || post.file?.type === "cloud_video") && (
                <div className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/60">
                  <video
                    src={post.file.url}
                    controls
                    preload="metadata"
                    className="w-full max-h-96 object-contain"
                  />
                  <div className="bg-[#243447] px-3 py-2 flex items-center justify-between">
                    <span className="text-xs text-[#D1DBE5] font-medium truncate pr-2">
                      🎬 {post.file.name} ({post.file.size})
                    </span>
                    <a
                      href={post.file.url}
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

              {/* MEDIA: PDF / FILE DOWNLOAD CARD */}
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
                    href={post.file.url}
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

              {/* MEDIA: AUDIO PLAYER */}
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
                  <a href={post.file.url} download={post.file.name} className="text-[#8293A6] hover:text-white p-1">
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              )}

              {/* Reactions & Views */}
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
        ))}
      </main>

      {/* 4. Telegram Bottom Input Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-[#17212B] border-t border-[#242F3D] p-2.5 sm:p-3 shadow-2xl">
        <div className="max-w-2xl mx-auto">
          {selectedFile && (
            <div className="mb-2 bg-[#223242] rounded-xl px-3 py-2 flex items-center justify-between border border-[#2B5278]">
              <div className="flex items-center space-x-2 truncate">
                {selectedFile.type === "pdf" && <FileText className="w-4 h-4 text-[#E17076]" />}
                {selectedFile.type === "image" && <ImageIcon className="w-4 h-4 text-[#4EBE73]" />}
                {selectedFile.type === "video" && <VideoIcon className="w-4 h-4 text-[#2AABEE]" />}
                {selectedFile.type === "audio" && <Music className="w-4 h-4 text-[#F2A241]" />}
                <span className="text-xs text-white font-medium truncate">{selectedFile.file.name}</span>
                <span className="text-[10px] text-[#708499]">
                  ({(selectedFile.file.size / (1024 * 1024)).toFixed(1)} MB)
                </span>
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
              title="Attach File / Photo from Phone"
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
              placeholder="Broadcast to channel..."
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
        </div>
      </footer>

      {/* 5. 20-Hour Video / Google Drive Link Modal */}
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
                  placeholder="e.g. 20-Hour Deep Woods Folklore (Complete Series)"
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
                  placeholder="https://drive.google.com/... or direct MP4 video link"
                  value={cloudUrl}
                  onChange={(e) => setCloudUrl(e.target.value)}
                  className="w-full bg-[#223242] border border-[#2B3E52] rounded-xl px-3 py-2 text-xs text-white placeholder-[#708499] focus:outline-none focus:border-[#5288C1]"
                />
              </div>

              <div>
                <label className="text-xs text-[#8293A6] block mb-1">Attachment Style</label>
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
