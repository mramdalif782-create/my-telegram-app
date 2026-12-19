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
  Volume2,
  MessageCircle
} from "lucide-react";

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
    type: "pdf" | "image" | "video" | "audio" | "file";
    url: string;
  };
  likes: number;
  loves: number;
  fires: number;
  userReaction?: string;
  comments: Comment[];
  isPinned?: boolean;
}

export default function TelegramProChannel() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [inputText, setInputText] = useState("");
  const [selectedFile, setSelectedFile] = useState<{
    file: File;
    previewUrl: string;
    type: "pdf" | "image" | "video" | "audio" | "file";
  } | null>(null);

  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load Initial Demo Posts + LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem("telegram_posts");
    if (saved) {
      try {
        setPosts(JSON.parse(saved));
        return;
      } catch (e) {}
    }

    // Default High-End Telegram Broadcasts
    const defaultPosts: Post[] = [
      {
        id: "post-pinned-1",
        author: "Aura Secret Lounge",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        time: "10:15 AM",
        views: "18.4K",
        content: "🌸 VIP COMMUNITY ANNOUNCEMENT\n\nWelcome to our exclusive creator network. All files, horror scripts, voice recordings, and PDFs are available below for direct download. You can copy the share link of any post and paste it directly into your YouTube video pinned comments!",
        likes: 420,
        loves: 890,
        fires: 650,
        comments: [
          {
            id: "c1",
            author: "Elena VIP",
            avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
            text: "This channel is pure gold! Thank you for the direct access! ❤️",
            time: "10:20 AM"
          }
        ],
        isPinned: true
      },
      {
        id: "post-pdf-1",
        author: "Aura Secret Lounge",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        time: "11:30 AM",
        views: "14.2K",
        content: "📑 EXCLUSIVE PDF CHAPTER:\n'The Cursed Shrine - Folklore & Hunting Bible (Vol 1)'\n\nDirect PDF document attached below. Download and enjoy offline reading!",
        file: {
          name: "The_Cursed_Shrine_Vol1_MasterScript.pdf",
          size: "5.4 MB",
          type: "pdf",
          url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
        },
        likes: 312,
        loves: 540,
        fires: 290,
        comments: []
      },
      {
        id: "post-voice-1",
        author: "Aura Secret Lounge",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        time: "12:45 PM",
        views: "11.8K",
        content: "🎙️ VIP Voice Diary: Behind-the-scenes narration and teaser of our upcoming midnight folklore release.",
        file: {
          name: "Midnight_Voice_Diary_Ep04.mp3",
          size: "3.2 MB",
          type: "audio",
          url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
        },
        likes: 180,
        loves: 410,
        fires: 160,
        comments: []
      }
    ];

    setPosts(defaultPosts);
  }, []);

  // Save to LocalStorage whenever posts change
  const updatePosts = (newPosts: Post[]) => {
    setPosts(newPosts);
    try {
      localStorage.setItem("telegram_posts", JSON.stringify(newPosts));
    } catch (e) {}
  };

  // Handle Real File Selection from Phone Storage (PDF, Video, Image, Audio)
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  // Broadcast Message to Channel
  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    let fileData = undefined;
    if (selectedFile) {
      const sizeFormatted = (selectedFile.file.size / (1024 * 1024)).toFixed(1) + " MB";
      fileData = {
        name: selectedFile.file.name,
        size: sizeFormatted,
        type: selectedFile.type,
        url: selectedFile.previewUrl
      };
    }

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newBroadcast: Post = {
      id: "post-" + Date.now(),
      author: "Aura Secret Lounge",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      time: timeString,
      views: "1",
      content: inputText.trim(),
      file: fileData,
      likes: 1,
      loves: 1,
      fires: 1,
      comments: []
    };

    updatePosts([newBroadcast, ...posts]);
    setInputText("");
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Delete Post
  const handleDeletePost = (id: string) => {
    if (confirm("Are you sure you want to delete this broadcast from the channel?")) {
      updatePosts(posts.filter(p => p.id !== id));
    }
  };

  // Reactions
  const handleReaction = (postId: string, reaction: "like" | "love" | "fire") => {
    const updated = posts.map(p => {
      if (p.id !== postId) return p;
      let likes = p.likes;
      let loves = p.loves;
      let fires = p.fires;
      const cur = p.userReaction;

      if (cur === "like") likes--;
      if (cur === "love") loves--;
      if (cur === "fire") fires--;

      if (cur === reaction) {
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

  // Copy Direct Link for YouTube Comments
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
    const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newComment: Comment = {
      id: "c-" + Date.now(),
      author: "Member",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150",
      text: commentInput.trim(),
      time: timeString
    };

    const updated = posts.map(p =>
      p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
    );
    updatePosts(updated);
    setCommentInput("");
  };

  const filteredPosts = posts.filter(p => {
    if (activeFilter === "all") return true;
    if (activeFilter === "pdf") return p.file?.type === "pdf";
    if (activeFilter === "media") return p.file?.type === "image" || p.file?.type === "video";
    if (activeFilter === "audio") return p.file?.type === "audio";
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0E1621] text-[#E4ECF2] font-sans antialiased flex flex-col justify-between pb-28">
      {/* 1. Telegram Channel Top Header */}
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
            <p className="text-xs text-[#7F91A4]">128,450 subscribers • VIP public channel</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center space-x-1.5 bg-[#2B5278] hover:bg-[#34618E] text-[#6AB2F2] hover:text-white px-3 py-1.5 rounded-full text-xs font-medium transition"
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>Attach File</span>
          </button>
        </div>
      </header>

      {/* 2. Channel Quick Filter Pills */}
      <div className="bg-[#17212B]/60 backdrop-blur-md border-b border-[#242F3D] px-4 py-2 flex items-center space-x-2 overflow-x-auto no-scrollbar">
        {[
          { id: "all", label: "All Messages" },
          { id: "pdf", label: "📑 PDFs & Scripts" },
          { id: "media", label: "🎬 Photos & Videos" },
          { id: "audio", label: "🎙️ Voice Notes" }
        ].map(tab => (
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

      {/* 3. Telegram Message Stream */}
      <main className="max-w-2xl w-full mx-auto px-3 sm:px-4 py-4 space-y-4 flex-1">
        {filteredPosts.map(post => (
          <div
            key={post.id}
            id={post.id}
            className={`rounded-2xl transition-all shadow-md overflow-hidden ${
              post.isPinned
                ? "bg-[#182533] border border-[#2B5278]"
                : "bg-[#182533] border border-[#223242]"
            }`}
          >
            {/* Pinned Announcement Badge */}
            {post.isPinned && (
              <div className="bg-[#243447] px-4 py-1.5 flex items-center justify-between text-xs text-[#6AB2F2] font-semibold border-b border-[#2B5278]/50">
                <span className="flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>PINNED BROADCAST</span>
                </span>
              </div>
            )}

            <div className="p-4">
              {/* Channel Post Header */}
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

                {/* Top Action Icons */}
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleCopyLink(post.id)}
                    title="Copy direct share link for YouTube / Comments"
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

              {/* Message Content Text */}
              {post.content && (
                <p className="text-sm text-[#F5F5F5] leading-relaxed mb-3 whitespace-pre-line select-text font-normal">
                  {post.content}
                </p>
              )}

              {/* ATTACHMENT: PHOTO */}
              {post.file?.type === "image" && (
                <div className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/40">
                  <img src={post.file.url} alt="Attached Photo" className="w-full max-h-96 object-contain" />
                </div>
              )}

              {/* ATTACHMENT: VIDEO */}
              {post.file?.type === "video" && (
                <div className="rounded-xl overflow-hidden mb-3 border border-[#243447] bg-black/60">
                  <video src={post.file.url} controls className="w-full max-h-96 object-contain" />
                </div>
              )}

              {/* ATTACHMENT: PDF OR DOCUMENT */}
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

              {/* ATTACHMENT: AUDIO VOICE NOTE */}
              {post.file?.type === "audio" && (
                <div className="bg-[#243447] rounded-xl p-3 flex items-center space-x-3 mb-3 border border-[#2B5278]/60">
                  <button
                    onClick={() => setPlayingAudioId(playingAudioId === post.id ? null : post.id)}
                    className="w-10 h-10 rounded-full bg-[#5288C1] flex items-center justify-center text-white flex-shrink-0 shadow hover:bg-[#34618E] transition"
                  >
                    {playingAudioId === post.id ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </button>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-white truncate pr-2">{post.file.name}</span>
                      <span className="text-[#8293A6] flex-shrink-0">{post.file.size}</span>
                    </div>
                    <div className="w-full bg-[#182533] h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-[#5288C1] rounded-full transition-all duration-300 ${
                          playingAudioId === post.id ? "w-2/3 animate-pulse" : "w-1/3"
                        }`}
                      />
                    </div>
                  </div>
                  <a
                    href={post.file.url}
                    download={post.file.name}
                    className="text-[#8293A6] hover:text-white p-1"
                    title="Download audio"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              )}

              {/* Reactions Bar */}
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

                {/* Telegram Footer Info (Views + Time + Comments toggle) */}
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
                      <p className="text-xs text-[#708499] text-center py-2">
                        No comments yet. Leave a thought!
                      </p>
                    ) : (
                      post.comments.map(c => (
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
                      onChange={e => setCommentInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleAddComment(post.id)}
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

      {/* 4. Telegram Bottom Broadcast Bar (File Upload & Typing) */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-[#17212B] border-t border-[#242F3D] p-2.5 sm:p-3 shadow-2xl">
        <div className="max-w-2xl mx-auto">
          {/* File Selected Preview Pill */}
          {selectedFile && (
            <div className="mb-2 bg-[#223242] rounded-xl px-3 py-2 flex items-center justify-between border border-[#2B5278]">
              <div className="flex items-center space-x-2 truncate">
                {selectedFile.type === "pdf" && <FileText className="w-4 h-4 text-[#E17076]" />}
                {selectedFile.type === "image" && <ImageIcon className="w-4 h-4 text-[#4EBE73]" />}
                {selectedFile.type === "video" && <VideoIcon className="w-4 h-4 text-[#2AABEE]" />}
                {selectedFile.type === "audio" && <Music className="w-4 h-4 text-[#F2A241]" />}
                {selectedFile.type === "file" && <FileUp className="w-4 h-4 text-[#8293A6]" />}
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

          {/* Form Bar */}
          <form onSubmit={handleSendBroadcast} className="flex items-center space-x-2">
            {/* Hidden File Input (Accepts PDF, Documents, Audio, Video, Photos) */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach File from Device Storage"
              className="p-2 text-[#708499] hover:text-[#6AB2F2] hover:bg-[#223242] rounded-full transition flex-shrink-0"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <input
              type="text"
              placeholder="Broadcast a message to subscribers..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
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
    </div>
  );
}
