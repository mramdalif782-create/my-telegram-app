"use client";
import React, { useState, useRef } from "react";

export default function TelegramApp() {
  const [activeTab, setActiveTab] = useState("channels");
  const [selectedChannel, setSelectedChannel] = useState(1);
  const [messageInput, setMessageInput] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const fileInputRef = useRef(null);

  const [channels] = useState([
    {
      id: 1,
      name: "🌸 Goddess Secret Lounge",
      subscribers: "128.4K",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop",
      isPrivate: true,
      lastPost: "New exclusive PDF & story pack uploaded! ✨",
      time: "10:45 AM"
    },
    {
      id: 2,
      name: "🔮 Midnight Mystery Circle",
      subscribers: "84.2K",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop",
      isPrivate: false,
      lastPost: "Episode 4: The Whispering Doll is out now.",
      time: "Yesterday"
    }
  ]);

  const [posts, setPosts] = useState([
    {
      id: 101,
      sender: "🌸 Goddess Secret Lounge",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop",
      type: "image",
      mediaUrl: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=800&auto=format&fit=crop",
      text: "Welcome everyone! You can download exclusive PDFs, documents and watch videos here. 💖",
      views: "14.2K",
      likes: 1240,
      time: "10:15 AM"
    },
    {
      id: 102,
      sender: "🌸 Goddess Secret Lounge",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop",
      type: "file",
      fileName: "Exclusive_Horror_Story_Secret_Vol1.pdf",
      fileSize: "14.5 MB",
      text: "Here is the PDF document link for my social media audience! Click download below. 👇",
      views: "18.9K",
      likes: 2150,
      time: "11:30 AM"
    }
  ]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    const newPost = {
      id: Date.now(),
      sender: "You (Admin)",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop",
      type: "text",
      text: messageInput,
      views: "1",
      likes: 0,
      time: "Just now"
    };
    setPosts([newPost, ...posts]);
    setMessageInput("");
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      const isImg = file.type.startsWith("image/");
      const isVid = file.type.startsWith("video/");
      const newPost = {
        id: Date.now() + Math.random(),
        sender: "You (Admin)",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop",
        type: isImg ? "image" : isVid ? "video" : "file",
        mediaUrl: url,
        fileName: file.name,
        fileSize: (file.size / (1024 * 1024)).toFixed(2) + " MB",
        text: "Uploaded: " + file.name,
        views: "1",
        likes: 0,
        time: "Just now"
      };
      setPosts((prev) => [newPost, ...prev]);
    });
    setIsUploadOpen(false);
  };

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this post/file?")) {
      setPosts(posts.filter((p) => p.id !== id));
    }
  };

  const copyPublicLink = (post) => {
    const link = window.location.origin + "?download=" + post.id;
    navigator.clipboard.writeText(link);
    setShareLink(link);
    setTimeout(() => setShareLink(""), 3000);
  };

  return (
    <div className="flex h-screen bg-[#0D1117] text-gray-100 font-sans overflow-hidden">
      {/* Left Icon Bar */}
      <aside className="w-16 bg-[#161B22] border-r border-gray-800 flex flex-col items-center py-4 justify-between">
        <div className="flex flex-col items-center space-y-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-pink-500/20">
            TG
          </div>
          <button onClick={() => setActiveTab("channels")} className={"p-3 rounded-xl transition " + (activeTab === "channels" ? "bg-pink-500/20 text-pink-400" : "text-gray-400")}>
            📢
          </button>
          <button onClick={() => setActiveTab("vault")} className={"p-3 rounded-xl transition " + (activeTab === "vault" ? "bg-pink-500/20 text-pink-400" : "text-gray-400")}>
            📁
          </button>
        </div>
        <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" className="w-10 h-10 rounded-full border-2 border-pink-500 object-cover" alt="Profile" />
      </aside>

      {/* Channels Sidebar */}
      <section className="w-80 bg-[#11161D] border-r border-gray-800 flex flex-col hidden sm:flex">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h2 className="font-bold text-white">Broadcast Lounge</h2>
          <button onClick={() => setIsUploadOpen(true)} className="px-3 py-1.5 bg-pink-600 hover:bg-pink-500 text-xs font-semibold text-white rounded-lg">
            + Upload
          </button>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-gray-800/40">
          {channels.map((c) => (
            <div key={c.id} onClick={() => setSelectedChannel(c.id)} className={"p-3.5 flex items-center space-x-3 cursor-pointer " + (selectedChannel === c.id ? "bg-[#1E2633]" : "hover:bg-[#161D27]")}>
              <img src={c.avatar} className="w-12 h-12 rounded-full object-cover" alt="avatar" />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-white truncate">{c.name}</h4>
                <p className="text-xs text-gray-400 truncate">{c.lastPost}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Feed */}
      <main className="flex-1 flex flex-col bg-[#0D1117] relative">
        <header className="h-16 px-6 bg-[#161B22]/80 backdrop-blur border-b border-gray-800 flex items-center justify-between">
          <h3 className="font-bold text-white">🌸 Goddess Secret Lounge</h3>
          <button onClick={() => setIsUploadOpen(true)} className="px-3 py-1.5 bg-pink-600 rounded-xl text-xs font-semibold sm:hidden">
            + Upload
          </button>
        </header>

        {shareLink && (
          <div className="p-2 bg-green-500/20 text-green-400 text-xs text-center border-b border-green-500/30">
            Public Download Link copied to clipboard! (Share this on Social Media)
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {posts.map((p) => (
            <div key={p.id} className="max-w-2xl mx-auto bg-[#161B22] border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 flex items-center justify-between border-b border-gray-800/40">
                <div className="flex items-center space-x-3">
                  <img src={p.avatar} className="w-9 h-9 rounded-full object-cover" alt="avatar" />
                  <div>
                    <h5 className="text-sm font-semibold text-white">{p.sender}</h5>
                    <span className="text-[11px] text-gray-400">{p.time}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button onClick={() => copyPublicLink(p)} className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-[11px] rounded text-pink-400">
                    🔗 Copy Link
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="px-2 py-1 bg-red-900/40 hover:bg-red-800/60 text-[11px] rounded text-red-400" title="Delete File">
                    🗑️ Delete
                  </button>
                </div>
              </div>

              {p.type === "image" && <img src={p.mediaUrl} className="w-full max-h-[480px] object-cover" alt="post" />}
              {p.type === "video" && <video src={p.mediaUrl} controls className="w-full max-h-[480px]" />}
              {p.type === "file" && (
                <div className="p-4 m-4 bg-[#1C232D] rounded-xl border border-gray-700 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">{p.fileName}</p>
                    <span className="text-xs text-gray-400">{p.fileSize}</span>
                  </div>
                  <a href={p.mediaUrl || "#"} download={p.fileName} className="px-4 py-2 bg-pink-600 hover:bg-pink-500 rounded-lg text-xs font-semibold text-white">
                    ⬇️ Download PDF
                  </a>
                </div>
              )}

              {p.text && <p className="p-4 text-sm text-gray-200">{p.text}</p>}

              <div className="px-4 py-3 bg-[#12161D] border-t border-gray-800/60 flex items-center justify-between text-xs text-gray-400">
                <span>❤️ {p.likes}</span>
                <span>👁️ {p.views}</span>
              </div>
            </div>
          ))}
        </div>

        <footer className="p-4 bg-[#161B22] border-t border-gray-800">
          <form onSubmit={handleSend} className="max-w-2xl mx-auto flex items-center space-x-2">
            <button type="button" onClick={() => setIsUploadOpen(true)} className="p-2.5 text-gray-400 hover:text-pink-400">
              📎
            </button>
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Broadcast a post to channel..."
              className="flex-1 bg-[#1A222D] text-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-pink-500"
            />
            <button type="submit" className="p-3 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-sm font-semibold">
              Send
            </button>
          </form>
        </footer>

        {/* Upload Modal */}
        {isUploadOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#161B22] border border-gray-700 w-full max-w-md rounded-2xl p-6 relative">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-white">Upload Media & Documents</h3>
                <button onClick={() => setIsUploadOpen(false)} className="text-gray-400 hover:text-white">✕</button>
              </div>
              <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-gray-600 hover:border-pink-500 rounded-xl p-8 text-center cursor-pointer">
                <p className="text-sm font-semibold text-white">Click to Upload Files</p>
                <p className="text-xs text-gray-400 mt-1">Images, Videos, PDFs, Documents</p>
                <input ref={fileInputRef} type="file" multiple onChange={handleFileUpload} className="hidden" />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
