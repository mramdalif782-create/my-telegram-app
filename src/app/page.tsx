'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles, ShieldCheck, Radio, PlusCircle, FolderHeart, DownloadCloud,
  PlaySquare, Bot, BarChart3, User, Settings, Search, Pin, Download,
  CheckCircle2, AlertCircle, RefreshCw, FolderPlus, Trash2, Copy,
  ThumbsUp, ThumbsDown, Send, Play, Pause, RotateCw, Video, Music,
  HardDrive, DollarSign, Users, Eye, ArrowUpRight, Camera, HelpCircle
} from 'lucide-react';

const DB_NAME = 'AuraVIPSecretLoungeDB_v4';
const STORE_NAME = 'aura_v4_data';

const getIDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return reject('SSR');
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

const idbGet = async <T,>(key: string): Promise<T | null> => {
  try {
    const db = await getIDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
};

const idbSet = async (key: string, value: any): Promise<boolean> => {
  try {
    const db = await getIDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
};

interface CommentItem {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
}

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface BroadcastPost {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  timestamp: string;
  author: string;
  authorAvatar: string;
  authorBadge: string;
  isPinned: boolean;
  mediaType: 'none' | 'image' | 'video' | 'audio' | 'document' | 'zip' | 'code' | 'poll';
  mediaUrl?: string;
  mediaFileName?: string;
  mediaFileSize?: string;
  codeSnippet?: string;
  quote?: string;
  pollQuestion?: string;
  pollOptions?: PollOption[];
  pollUserVoted?: string;
  actionButton?: {
    label: string;
    url: string;
  };
  likes: number;
  dislikes: number;
  userReaction?: 'like' | 'dislike' | null;
  views: number;
  comments: CommentItem[];
}

interface MediaItem {
  id: string;
  name: string;
  type: string;
  url: string;
  size: string;
  date: string;
}

interface DownloadFile {
  id: string;
  title: string;
  fileName: string;
  size: string;
  version: string;
  downloadsCount: number;
  fileUrl: string;
}

interface UserProfile {
  name: string;
  username: string;
  bio: string;
  avatar: string;
  coverImage: string;
  badge: string;
  isOnline: boolean;
  subscribersCount: number;
  socials: Record<string, string>;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Aura Master VIP',
  username: '@auravip_official',
  bio: '👑 Founder of Aura VIP Secret Lounge | Elite Tech Releases, VIP Scripts, AI Hub & Premium Creator Hub.',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  badge: 'FOUNDER VIP',
  isOnline: true,
  subscribersCount: 24500,
  socials: {
    website: 'https://my-telegram-app-6lxt.vercel.app',
    youtube: 'https://youtube.com',
    telegram: 'https://t.me',
    discord: 'https://discord.com',
    github: 'https://github.com'
  }
};

const INITIAL_POSTS: BroadcastPost[] = [
  {
    id: 'post-1',
    title: '🔥 VIP Master Update v5.0 Live!',
    content: 'Welcome to the official **Aura VIP Secret Lounge**! You now have direct device media uploading, full offline media library, studio players, and 13 AI Content Engines.\n\n||Secret Access Token: AURA-VIP-2025-DIAMOND|| Click spoiler above to reveal token!',
    category: 'VIP Announcements',
    tags: ['AuraVIP', 'Release', 'Update5'],
    timestamp: 'Just now',
    author: 'Aura Master VIP',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    authorBadge: 'FOUNDER VIP',
    isPinned: true,
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
    quote: 'True luxury is effortless control over your digital kingdom.',
    actionButton: {
      label: 'Join VIP Telegram',
      url: 'https://t.me'
    },
    likes: 342,
    dislikes: 2,
    views: 4850,
    comments: [
      {
        id: 'c1',
        author: 'Alex Carter',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
        text: 'The new UI is absolute fire! Everything uploads instantly from my device.',
        timestamp: '10 mins ago'
      }
    ]
  },
  {
    id: 'post-2',
    title: '📊 Community Pulse: Which feature should we expand next?',
    content: 'Cast your vote below! Your feedback shapes the future iterations of Aura VIP Secret Lounge.',
    category: 'Polls & Feedback',
    tags: ['Poll', 'Community', 'Vote'],
    timestamp: '2 hours ago',
    author: 'Aura Master VIP',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    authorBadge: 'FOUNDER VIP',
    isPinned: false,
    mediaType: 'poll',
    pollQuestion: 'Which feature do you use the most?',
    pollOptions: [
      { id: 'opt-1', text: '⚡ Direct File Picker & Media Library', votes: 142 },
      { id: 'opt-2', text: '🤖 13 AI Creator Studios', votes: 215 },
      { id: 'opt-3', text: '🎬 4K Cinema Video & Audio Player', votes: 98 },
      { id: 'opt-4', text: '📦 Fast Download Center (No Redirects)', votes: 175 }
    ],
    likes: 189,
    dislikes: 0,
    views: 2900,
    comments: []
  }
];

const INITIAL_DOWNLOADS: DownloadFile[] = [
  {
    id: 'dl-1',
    title: 'Aura VIP Suite Pro v5.0 APK',
    fileName: 'AuraVIP_Suite_v5.0_Pro.apk',
    size: '28.5 MB',
    version: 'v5.0.4',
    downloadsCount: 4210,
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
  },
  {
    id: 'dl-2',
    title: 'Aura VIP Automation Scripts Pack',
    fileName: 'AuraVIP_Automation_2025.zip',
    size: '14.2 MB',
    version: 'v2.4.1',
    downloadsCount: 2890,
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
  }
];

export default function AuraVIPSecretLounge() {
  const [activeTab, setActiveTab] = useState<'feed' | 'composer' | 'library' | 'downloads' | 'player' | 'aistudio' | 'analytics' | 'profile' | 'settings'>('feed');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [posts, setPosts] = useState<BroadcastPost[]>(INITIAL_POSTS);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [downloads, setDownloads] = useState<DownloadFile[]>(INITIAL_DOWNLOADS);
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});

  // Composer State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('VIP Announcements');
  const [newTags, setNewTags] = useState('VIP, Lounge');
  const [newQuote, setNewQuote] = useState('');
  const [newCodeSnippet, setNewCodeSnippet] = useState('');
  const [newBtnLabel, setNewBtnLabel] = useState('');
  const [newBtnUrl, setNewBtnUrl] = useState('');
  const [composerMediaType, setComposerMediaType] = useState<BroadcastPost['mediaType']>('none');
  const [composerMediaUrl, setComposerMediaUrl] = useState('');
  const [composerMediaFileName, setComposerMediaFileName] = useState('');
  const [composerMediaFileSize, setComposerMediaFileSize] = useState('');
  const [pollQ, setPollQ] = useState('');
  const [pollOpts, setPollOpts] = useState(['Option 1', 'Option 2', 'Option 3']);
  const [isPinChecked, setIsPinChecked] = useState(false);

  // Comments
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  // AI Studio
  const [selectedAiTool, setSelectedAiTool] = useState('Caption Generator');
  const [aiPromptInput, setAiPromptInput] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  // Player
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [videoRotation, setVideoRotation] = useState(0);

  // Refs
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const composerFileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaLibraryInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    async function init() {
      const p = await idbGet<UserProfile>('aura_profile');
      if (p) setProfile(p);
      const postData = await idbGet<BroadcastPost[]>('aura_posts');
      if (postData && postData.length > 0) setPosts(postData);
      const media = await idbGet<MediaItem[]>('aura_media');
      if (media) setMediaList(media);
    }
    init();
  }, []);

  const saveProfile = async (updated: UserProfile) => {
    setProfile(updated);
    await idbSet('aura_profile', updated);
  };

  const savePosts = async (updated: BroadcastPost[]) => {
    setPosts(updated);
    await idbSet('aura_posts', updated);
  };

  const saveMedia = async (updated: MediaItem[]) => {
    setMediaList(updated);
    await idbSet('aura_media', updated);
  };

  // Upload handlers
  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      saveProfile({ ...profile, avatar: url });
      showToast('Avatar updated from device!');
    };
    reader.readAsDataURL(file);
  };

  const handleCoverFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      saveProfile({ ...profile, coverImage: url });
      showToast('Cover updated from device!');
    };
    reader.readAsDataURL(file);
  };

  const handleComposerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeStr = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    let type: BroadcastPost['mediaType'] = 'document';
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('video/')) type = 'video';
    else if (file.type.startsWith('audio/')) type = 'audio';

    const reader = new FileReader();
    reader.onload = (ev) => {
      setComposerMediaType(type);
      setComposerMediaUrl(ev.target?.result as string);
      setComposerMediaFileName(file.name);
      setComposerMediaFileSize(sizeStr);
      showToast(`Attached ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleMediaLibraryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newItems: MediaItem[] = [];

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        newItems.push({
          id: 'm-' + Date.now() + Math.random(),
          name: file.name,
          type: file.type || 'file',
          url: ev.target?.result as string,
          size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          date: new Date().toLocaleDateString()
        });
        if (newItems.length === files.length) {
          saveMedia([...newItems, ...mediaList]);
          showToast(`Uploaded ${newItems.length} file(s)`);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePublishPost = () => {
    if (!newTitle.trim()) {
      showToast('Please enter a title', 'error');
      return;
    }
    const tagsArr = newTags.split(',').map((t) => t.trim()).filter(Boolean);
    let finalPoll: PollOption[] | undefined = undefined;
    if (composerMediaType === 'poll' && pollQ.trim()) {
      finalPoll = pollOpts.map((opt, idx) => ({ id: `opt-${idx + 1}`, text: opt, votes: 0 }));
    }

    const newPost: BroadcastPost = {
      id: 'post-' + Date.now(),
      title: newTitle.trim(),
      content: newContent.trim(),
      category: newCategory,
      tags: tagsArr.length > 0 ? tagsArr : ['VIP'],
      timestamp: 'Just now',
      author: profile.name,
      authorAvatar: profile.avatar,
      authorBadge: profile.badge,
      isPinned: isPinChecked,
      mediaType: composerMediaType,
      mediaUrl: composerMediaUrl || undefined,
      mediaFileName: composerMediaFileName || undefined,
      mediaFileSize: composerMediaFileSize || undefined,
      quote: newQuote.trim() || undefined,
      codeSnippet: newCodeSnippet.trim() || undefined,
      pollQuestion: composerMediaType === 'poll' ? pollQ.trim() : undefined,
      pollOptions: finalPoll,
      actionButton: newBtnLabel.trim() && newBtnUrl.trim() ? { label: newBtnLabel.trim(), url: newBtnUrl.trim() } : undefined,
      likes: 0,
      dislikes: 0,
      views: 1,
      comments: []
    };

    savePosts([newPost, ...posts]);
    setNewTitle('');
    setNewContent('');
    setNewQuote('');
    setNewCodeSnippet('');
    setNewBtnLabel('');
    setNewBtnUrl('');
    setComposerMediaType('none');
    setComposerMediaUrl('');
    setPollQ('');
    setIsPinChecked(false);
    showToast('Broadcast Published!');
    setActiveTab('feed');
  };

  const handleReaction = (postId: string, type: 'like' | 'dislike') => {
    const updated = posts.map((p) => {
      if (p.id !== postId) return p;
      let { likes, dislikes, userReaction } = p;
      if (userReaction === type) {
        if (type === 'like') likes = Math.max(0, likes - 1);
        else dislikes = Math.max(0, dislikes - 1);
        userReaction = null;
      } else {
        if (userReaction === 'like') likes = Math.max(0, likes - 1);
        if (userReaction === 'dislike') dislikes = Math.max(0, dislikes - 1);
        if (type === 'like') likes += 1;
        else dislikes += 1;
        userReaction = type;
      }
      return { ...p, likes, dislikes, userReaction };
    });
    savePosts(updated);
  };

  const handleVotePoll = (postId: string, optId: string) => {
    const updated = posts.map((p) => {
      if (p.id !== postId || !p.pollOptions || p.pollUserVoted) return p;
      const opts = p.pollOptions.map((o) => (o.id === optId ? { ...o, votes: o.votes + 1 } : o));
      return { ...p, pollOptions: opts, pollUserVoted: optId };
    });
    savePosts(updated);
    showToast('Vote recorded!');
  };

  const handleRunAi = () => {
    if (!aiPromptInput.trim()) {
      showToast('Please enter a topic', 'error');
      return;
    }
    setAiGenerating(true);
    setTimeout(() => {
      const topic = aiPromptInput.trim();
      setAiOutput(`✨ [AURA VIP AI] Generated for "${topic}":\n\n💎 Experience unmatched performance and aesthetic.\n⚡ Join the VIP Secret Lounge now.\n\n#AuraVIP #VIPExclusive #${topic.replace(/\s+/g, '')}`);
      setAiGenerating(false);
      showToast('AI Content Generated!');
    }, 700);
  };

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [posts, searchQuery, selectedCategory]);

  const renderSpoilers = (content: string, id: string) => {
    const regex = /\|\|(.*?)\|\|/g;
    const parts = [];
    let lastIdx = 0;
    let m;
    while ((m = regex.exec(content)) !== null) {
      if (m.index > lastIdx) parts.push(content.substring(lastIdx, m.index));
      const spKey = `${id}-${m.index}`;
      const isRev = revealedSpoilers[spKey];
      parts.push(
        <span
          key={spKey}
          onClick={() => setRevealedSpoilers((prev) => ({ ...prev, [spKey]: !prev[spKey] }))}
          className={`cursor-pointer px-2 py-0.5 rounded text-xs font-mono transition-all ${
            isRev ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40' : 'bg-zinc-800 text-zinc-800 hover:bg-zinc-700'
          }`}
        >
          {isRev ? m[1] : '👁️ Click to Reveal'}
        </span>
      );
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < content.length) parts.push(content.substring(lastIdx));
    return <div className="text-sm text-zinc-300 whitespace-pre-line leading-relaxed">{parts}</div>;
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-zinc-100 font-sans selection:bg-cyan-500 selection:text-black">
      {/* Toast */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-200 shadow-2xl backdrop-blur-md">
          {notification.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span className="text-sm font-medium">{notification.msg}</span>
        </div>
      )}

      {/* Hidden File Pickers */}
      <input type="file" ref={avatarInputRef} onChange={handleAvatarFile} accept="image/*" className="hidden" />
      <input type="file" ref={coverInputRef} onChange={handleCoverFile} accept="image/*" className="hidden" />
      <input type="file" ref={composerFileInputRef} onChange={handleComposerFileUpload} className="hidden" />
      <input type="file" ref={mediaLibraryInputRef} onChange={handleMediaLibraryUpload} multiple className="hidden" />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#07090e]/90 backdrop-blur-xl border-b border-cyan-500/15 px-4 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="w-full h-full bg-[#0a0d14] rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="text-base lg:text-lg font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 uppercase">
              Aura VIP Secret Lounge
            </h1>
            <span className="text-[10px] font-semibold text-cyan-400 tracking-widest uppercase">v5.0 Diamond Tier</span>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('composer')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-black text-xs font-bold shadow-lg shadow-cyan-500/20 hover:opacity-90 transition-all"
        >
          <PlusCircle size={15} />
          <span>New Post</span>
        </button>
      </header>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <img src={profile.avatar} alt="Avatar" className="w-12 h-12 rounded-xl object-cover border border-cyan-400" />
              <div className="overflow-hidden">
                <div className="flex items-center gap-1">
                  <h2 className="text-sm font-bold text-white truncate">{profile.name}</h2>
                  <ShieldCheck size={14} className="text-cyan-400 shrink-0" />
                </div>
                <p className="text-[11px] text-zinc-400 truncate">{profile.username}</p>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 font-bold border border-cyan-500/30">
                  {profile.badge}
                </span>
              </div>
            </div>
          </div>

          <nav className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-2 shadow-xl space-y-1">
            {[
              { id: 'feed', label: 'Broadcast Feed', icon: Radio },
              { id: 'composer', label: 'Compose Post', icon: PlusCircle },
              { id: 'library', label: 'Media Library', icon: FolderHeart },
              { id: 'downloads', label: 'Download Center', icon: DownloadCloud },
              { id: 'player', label: 'Cinema Studio', icon: PlaySquare },
              { id: 'aistudio', label: 'AI Creator (13)', icon: Bot },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'profile', label: 'Profile & Socials', icon: User },
              { id: 'settings', label: 'Settings', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    active ? 'bg-cyan-500/20 text-cyan-300 border-l-4 border-cyan-400' : 'text-zinc-400 hover:text-white hover:bg-[#121829]'
                  }`}
                >
                  <Icon size={16} className={active ? 'text-cyan-400' : 'text-zinc-400'} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Content */}
        <main className="lg:col-span-9 space-y-6">
          {/* FEED */}
          {activeTab === 'feed' && (
            <div className="space-y-4">
              <div className="p-3 rounded-2xl bg-[#0c101a] border border-cyan-500/20 flex gap-2">
                <Search size={16} className="text-zinc-400 my-auto" />
                <input
                  type="text"
                  placeholder="Search broadcasts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs text-white focus:outline-none"
                />
              </div>

              {filteredPosts.map((post) => (
                <article key={post.id} className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
                  {post.isPinned && (
                    <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-bold border-b border-cyan-500/20 pb-2">
                      <Pin size={13} className="rotate-45" />
                      <span>PINNED ANNOUNCEMENT</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <img src={post.authorAvatar} alt="Author" className="w-9 h-9 rounded-xl object-cover border border-cyan-400" />
                    <div>
                      <h3 className="text-xs font-bold text-white">{post.author}</h3>
                      <span className="text-[10px] text-zinc-500">{post.timestamp} • {post.category}</span>
                    </div>
                  </div>

                  <h2 className="text-base font-bold text-white">{post.title}</h2>
                  {renderSpoilers(post.content, post.id)}

                  {post.quote && (
                    <div className="border-l-2 border-cyan-400 bg-cyan-950/20 p-3 rounded-r-xl italic text-xs text-cyan-200">
                      &ldquo;{post.quote}&rdquo;
                    </div>
                  )}

                  {post.mediaType === 'image' && post.mediaUrl && (
                    <img src={post.mediaUrl} alt="Post media" className="rounded-xl max-h-96 w-full object-cover border border-cyan-500/20" />
                  )}

                  {post.mediaType === 'poll' && post.pollOptions && (
                    <div className="p-4 rounded-xl bg-[#121829] border border-cyan-500/20 space-y-2">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                        <HelpCircle size={14} className="text-cyan-400" />
                        <span>{post.pollQuestion}</span>
                      </h4>
                      {post.pollOptions.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => handleVotePoll(post.id, opt.id)}
                          className="w-full text-left p-2.5 rounded-lg bg-[#182035] border border-zinc-700 hover:border-cyan-400 text-xs flex justify-between"
                        >
                          <span>{opt.text}</span>
                          <span className="font-mono text-cyan-300 font-bold">{opt.votes} votes</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {post.actionButton && (
                    <a
                      href={post.actionButton.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black text-xs font-bold shadow-lg shadow-cyan-500/20"
                    >
                      <span>{post.actionButton.label}</span>
                      <ArrowUpRight size={14} />
                    </a>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-cyan-500/10 text-xs text-zinc-400">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReaction(post.id, 'like')}
                        className={`flex items-center gap-1 px-2 py-1 rounded bg-[#121829] border border-zinc-800 ${post.userReaction === 'like' ? 'text-cyan-400' : ''}`}
                      >
                        <ThumbsUp size={13} />
                        <span>{post.likes}</span>
                      </button>
                      <button
                        onClick={() => handleReaction(post.id, 'dislike')}
                        className={`p-1 px-2 rounded bg-[#121829] border border-zinc-800 ${post.userReaction === 'dislike' ? 'text-red-400' : ''}`}
                      >
                        <ThumbsDown size={13} />
                      </button>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-500">{post.views} views</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* COMPOSER */}
          {activeTab === 'composer' && (
            <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <PlusCircle className="text-cyan-400" size={18} />
                <span>Create Broadcast</span>
              </h2>

              <input
                type="text"
                placeholder="Broadcast Title *"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full p-2.5 bg-[#121829] border border-cyan-500/20 rounded-xl text-xs text-white focus:outline-none"
              />

              <textarea
                rows={4}
                placeholder="Content... (use ||spoiler text|| for hidden spoiler tags)"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full p-2.5 bg-[#121829] border border-cyan-500/20 rounded-xl text-xs text-white focus:outline-none"
              />

              <div className="p-3 rounded-xl bg-[#121829] border border-cyan-500/20 flex flex-wrap gap-2 items-center">
                <button
                  type="button"
                  onClick={() => composerFileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-bold"
                >
                  📁 Pick File from Device
                </button>
                <button
                  type="button"
                  onClick={() => setComposerMediaType(composerMediaType === 'poll' ? 'none' : 'poll')}
                  className="px-3 py-1.5 rounded-lg bg-purple-600/20 text-purple-300 border border-purple-500/30 text-xs font-bold"
                >
                  📊 Add Poll
                </button>
                {composerMediaFileName && <span className="text-xs text-cyan-300 font-mono truncate">{composerMediaFileName}</span>}
              </div>

              {composerMediaType === 'poll' && (
                <div className="p-3 bg-[#121829] rounded-xl space-y-2 border border-purple-500/30">
                  <input
                    type="text"
                    placeholder="Poll Question"
                    value={pollQ}
                    onChange={(e) => setPollQ(e.target.value)}
                    className="w-full p-2 bg-[#0c101a] border border-zinc-700 rounded-lg text-xs text-white"
                  />
                  {pollOpts.map((opt, i) => (
                    <input
                      key={i}
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const copy = [...pollOpts];
                        copy[i] = e.target.value;
                        setPollOpts(copy);
                      }}
                      className="w-full p-1.5 bg-[#0c101a] border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handlePublishPost}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-black text-xs rounded-xl shadow-lg shadow-cyan-500/20 uppercase tracking-wider"
              >
                Publish Broadcast
              </button>
            </div>
          )}

          {/* MEDIA LIBRARY */}
          {activeTab === 'library' && (
            <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FolderHeart className="text-cyan-400" size={18} />
                  <span>Device Media Library</span>
                </h2>
                <button
                  onClick={() => mediaLibraryInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black text-xs font-bold"
                >
                  Upload Files
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {mediaList.length === 0 ? (
                  <p className="col-span-full text-center py-8 text-xs text-zinc-500">No media yet. Tap Upload Files.</p>
                ) : (
                  mediaList.map((m) => (
                    <div key={m.id} className="p-3 rounded-xl bg-[#121829] border border-cyan-500/10 space-y-2">
                      <p className="text-xs font-bold text-white truncate">{m.name}</p>
                      <span className="text-[10px] text-zinc-400 font-mono">{m.size}</span>
                      <a href={m.url} download={m.name} className="block text-[11px] text-cyan-400 hover:underline">
                        Download File
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* DOWNLOAD CENTER */}
          {activeTab === 'downloads' && (
            <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <DownloadCloud className="text-cyan-400" size={18} />
                <span>Direct Download Center</span>
              </h2>

              <div className="space-y-3">
                {downloads.map((dl) => (
                  <div key={dl.id} className="p-4 rounded-xl bg-[#121829] border border-cyan-500/20 flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-bold text-white">{dl.title}</h3>
                      <p className="text-[10px] text-zinc-400">{dl.fileName} • {dl.size}</p>
                    </div>
                    <a
                      href={dl.fileUrl}
                      download={dl.fileName}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black text-xs font-bold"
                    >
                      Download
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CINEMA & AUDIO */}
          {activeTab === 'player' && (
            <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Video className="text-cyan-400" size={16} />
                  <span>4K Cinema Player</span>
                </h3>
                <button
                  onClick={() => setVideoRotation((r) => (r + 90) % 360)}
                  className="p-1 rounded bg-[#121829] text-cyan-300"
                >
                  <RotateCw size={14} />
                </button>
              </div>

              <div className="aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center">
                <video
                  src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                  controls
                  className="w-full h-full object-contain"
                  style={{ transform: `rotate(${videoRotation}deg)` }}
                />
              </div>

              <audio ref={audioRef} src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" />
              <div className="p-3 rounded-xl bg-[#121829] flex items-center gap-3">
                <button
                  onClick={() => {
                    if (!audioRef.current) return;
                    if (isPlayingAudio) {
                      audioRef.current.pause();
                      setIsPlayingAudio(false);
                    } else {
                      audioRef.current.play();
                      setIsPlayingAudio(true);
                    }
                  }}
                  className="w-10 h-10 rounded-full bg-cyan-500 text-black flex items-center justify-center font-bold"
                >
                  {isPlayingAudio ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
                </button>
                <span className="text-xs text-cyan-300 font-bold">VIP Audio Stream Demo</span>
              </div>
            </div>
          )}

          {/* AI STUDIO */}
          {activeTab === 'aistudio' && (
            <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Bot className="text-cyan-400" size={18} />
                <span>13 AI Creator Studios</span>
              </h2>

              <div className="flex flex-wrap gap-1.5">
                {['Caption Generator', 'Hashtags', 'SEO Title', 'Script Writer', 'Summary'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setSelectedAiTool(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${selectedAiTool === t ? 'bg-cyan-500 text-black' : 'bg-[#121829] text-zinc-400'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                placeholder={`Ask ${selectedAiTool}...`}
                value={aiPromptInput}
                onChange={(e) => setAiPromptInput(e.target.value)}
                className="w-full p-2.5 bg-[#121829] border border-cyan-500/20 rounded-xl text-xs text-white"
              />

              <button
                onClick={handleRunAi}
                disabled={aiGenerating}
                className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-black text-xs font-bold rounded-xl"
              >
                {aiGenerating ? 'Generating...' : `Generate ${selectedAiTool}`}
              </button>

              {aiOutput && (
                <div className="p-3 bg-[#080b12] border border-cyan-500/30 rounded-xl text-xs text-zinc-200 whitespace-pre-line">
                  {aiOutput}
                </div>
              )}
            </div>
          )}

          {/* ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="text-cyan-400" size={18} />
                <span>Creator Telemetry</span>
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#121829] rounded-xl border border-cyan-500/10">
                  <span className="text-[11px] text-zinc-400">Total Revenue</span>
                  <p className="text-lg font-black text-emerald-400">$4,850.00</p>
                </div>
                <div className="p-3 bg-[#121829] rounded-xl border border-cyan-500/10">
                  <span className="text-[11px] text-zinc-400">Subscribers</span>
                  <p className="text-lg font-black text-cyan-400">24,500</p>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
              <div className="relative h-32 rounded-xl overflow-hidden bg-zinc-900 border border-cyan-500/20">
                <img src={profile.coverImage} alt="Cover" className="w-full h-full object-cover" />
                <button
                  onClick={() => coverInputRef.current?.click()}
                  className="absolute top-2 right-2 px-2.5 py-1 rounded bg-black/70 text-xs font-bold text-white border border-cyan-500/30 flex items-center gap-1"
                >
                  <Camera size={12} />
                  <span>Change Cover</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <img src={profile.avatar} alt="Avatar" className="w-16 h-16 rounded-xl object-cover border-2 border-cyan-400 -mt-8" />
                <button
                  onClick={() => avatarInputRef.current?.click()}
                  className="px-3 py-1 bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-bold rounded-lg"
                >
                  Upload Device Avatar
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-zinc-400">Display Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => saveProfile({ ...profile, name: e.target.value })}
                  className="w-full p-2 bg-[#121829] border border-cyan-500/20 rounded-xl text-xs text-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-zinc-400">Bio</label>
                <textarea
                  rows={2}
                  value={profile.bio}
                  onChange={(e) => saveProfile({ ...profile, bio: e.target.value })}
                  className="w-full p-2 bg-[#121829] border border-cyan-500/20 rounded-xl text-xs text-white"
                />
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <div className="rounded-2xl bg-[#0c101a] border border-cyan-500/20 p-5 space-y-4 shadow-xl">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Settings className="text-cyan-400" size={18} />
                <span>System Sync</span>
              </h2>
              <div className="p-3 bg-[#121829] rounded-xl text-xs text-cyan-300">
                ✅ IndexedDB + LocalStorage Active
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
