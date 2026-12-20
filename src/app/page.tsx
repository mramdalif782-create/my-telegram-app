'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Send, Heart, MessageSquare, Share2, Bookmark, Pin, Play, Pause,
  Volume2, VolumeX, Download, Eye, Sparkles, Wand2, Video, FileText,
  Image as ImageIcon, Search, Bell, Settings, User, Moon, Sun, Shield,
  Check, CheckCheck, RefreshCw, Trash2, Edit3, Plus, X, BarChart2,
  Radio, Globe, Lock, ExternalLink, ThumbsUp, CornerDownRight, QrCode,
  Mic, MicOff, Maximize2, RotateCw, Filter, Layers, Film, Music, Cpu,
  Flame, Smile, ChevronRight, AlertCircle, Copy, HelpCircle
} from 'lucide-react';

// ==========================================
// TYPES & DATA STRUCTURES (VERSION 2.0)
// ==========================================
interface CommentReply {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
}

interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
  replies?: CommentReply[];
}

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface PollData {
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVotedId?: string;
  isQuiz?: boolean;
  correctOptionId?: string;
}

interface LinkPreview {
  url: string;
  title: string;
  description: string;
  image: string;
  domain: string;
}

interface Post {
  id: string;
  channelName: string;
  channelHandle: string;
  channelAvatar: string;
  isVerified: boolean;
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'document' | 'poll' | 'mixed';
  mediaUrls?: string[];
  mediaNames?: string[];
  views: number;
  reactions: Record<string, number>;
  userReaction?: string;
  comments: Comment[];
  isPinned?: boolean;
  isBookmarked?: boolean;
  tags?: string[];
  poll?: PollData;
  linkPreview?: LinkPreview;
  audioDuration?: string;
}

interface Channel {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  banner: string;
  subscribers: number;
  description: string;
  category: 'horror' | 'ai' | 'movies' | 'tech' | 'anime' | 'education';
  verified: boolean;
  isJoined: boolean;
}

// ==========================================
// INDEXEDDB PERSISTENCE ENGINE (V2.0)
// ==========================================
const DB_NAME = 'TelegramUltraDB_v20';
const STORE_NAME = 'ultra_data';

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return;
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

const getDBData = async (key: string): Promise<any> => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    return null;
  }
};

const setDBData = async (key: string, value: any): Promise<void> => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('IndexedDB Save Error:', err);
  }
};

// ==========================================
// SEED CHANNELS & POSTS
// ==========================================
const SEED_CHANNELS: Channel[] = [
  {
    id: 'ch-horror',
    name: 'Real Horror Story 💀',
    handle: '@RealHorrorStoryBD',
    avatar: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=150',
    banner: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    subscribers: 284500,
    description: 'সত্য ভৌতিক গল্প, প্যারানরমাল ঘটনা এবং গভীর রাতের রহস্যময় অডিও এপিসোড।',
    category: 'horror',
    verified: true,
    isJoined: true,
  },
  {
    id: 'ch-ai',
    name: 'AI & Future Lab 🤖',
    handle: '@AIFutureLab',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
    banner: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800',
    subscribers: 192000,
    description: 'ChatGPT, DeepSeek, Midjourney Prompts এবং AI ভিডিও এডিটিং মাস্টারক্লাস।',
    category: 'ai',
    verified: true,
    isJoined: true,
  },
  {
    id: 'ch-cinema',
    name: 'Cinema World 4K 🎬',
    handle: '@CinemaWorld4K',
    avatar: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=150',
    banner: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800',
    subscribers: 410000,
    description: 'HD/4K মুভি রিলিজ, ক্লাউড স্ট্রিমিং ডিরেক্ট লিংক এবং রিভিউ।',
    category: 'movies',
    verified: true,
    isJoined: false,
  },
  {
    id: 'ch-tech',
    name: 'Pro Tech Hacks 💻',
    handle: '@ProTechHacks',
    avatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=150',
    banner: 'https://images.unsplash.com/photo-1510519138127-2c1a6021f185?w=800',
    subscribers: 145000,
    description: 'অ্যান্ড্রয়েড টিপস, গিটহাব টুলস এবং প্রিমিয়াম সফটওয়্যার ফাইল।',
    category: 'tech',
    verified: true,
    isJoined: false,
  }
];

const SEED_POSTS: Post[] = [
  {
    id: 'p-1',
    channelName: 'Real Horror Story 💀',
    channelHandle: '@RealHorrorStoryBD',
    channelAvatar: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=150',
    isVerified: true,
    content: '🚨 **নিঝুম রাতের সত্য ভৌতিক কাহিনী — পর্ব ১৮**\n\nরাত তখন ৩টা বাজতে দশ মিনিট। কুষ্টিয়ার পুরানো শ্মশান ঘাট দিয়ে হেঁটে যাচ্ছিলাম। হঠাৎ দেখলাম এক অদ্ভুত ছায়া ||গাছের ডালে ঝুলন্ত অবস্থায় একা একা হাসছে||!\n\n🎧 পুরো অডিও কাহিনীটি নিচে শুনুন এবং আপনার মতামত জানান:',
    timestamp: 'আজ রাত ৯:৪০',
    type: 'audio',
    mediaUrls: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'],
    audioDuration: '14:28',
    views: 45890,
    reactions: { '🔥': 1420, '😱': 2890, '❤️': 950, '👏': 310 },
    userReaction: '😱',
    isPinned: true,
    tags: ['#HorrorStory', '#MidnightAudio', '#BanglaPodcast'],
    comments: [
      {
        id: 'c-1',
        author: 'তানভীর আহমেদ',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
        text: 'ভাই হেডফোন দিয়ে শুনে গায়ে কাঁটা দিয়ে উঠেছিল! স্পয়লার টেক্সটটা দারুণ ছিল।',
        timestamp: '১ ঘন্টা আগে',
        likes: 42,
        replies: [
          {
            id: 'cr-1',
            author: 'Real Horror Story 💀 (Admin)',
            avatar: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=150',
            text: 'ধন্যবাদ ভাই! কাল রাতে পর্ব ১৯ আসবে। প্রস্তুত থাকুন!',
            timestamp: '৪৫ মিনিট আগে',
            likes: 18
          }
        ]
      }
    ]
  },
  {
    id: 'p-2',
    channelName: 'Real Horror Story 💀',
    channelHandle: '@RealHorrorStoryBD',
    channelAvatar: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=150',
    isVerified: true,
    content: '📊 **কমিউনিটি পোল / লাইভ কুইজ**\n\nআপনার জীবনে কখনো কি কোনো প্যারানরমাল বা অতিপ্রাকৃতিক ভৌতিক অভিজ্ঞতা ঘটেছে?',
    timestamp: 'আজ সন্ধ্যা ৭:১৫',
    type: 'poll',
    views: 32100,
    reactions: { '👻': 820, '👀': 1450, '🤔': 670 },
    tags: ['#CommunityPoll', '#Paranormal'],
    poll: {
      question: 'আপনার জীবনে কি কখনো প্যারানরমাল অভিজ্ঞতা হয়েছে?',
      options: [
        { id: 'opt-1', text: 'হ্যাঁ, নিজের চোখে দেখেছি 😱', votes: 1240 },
        { id: 'opt-2', text: 'অদ্ভুত শব্দ শুনেছি কিন্তু দেখিনি 👀', votes: 890 },
        { id: 'opt-3', text: 'না, কখনো ঘটেনি 😇', votes: 410 },
        { id: 'opt-4', text: 'আমি এগুলো বিশ্বাস করি না ❌', votes: 190 }
      ],
      totalVotes: 2730,
      userVotedId: 'opt-1'
    },
    comments: []
  },
  {
    id: 'p-3',
    channelName: 'AI & Future Lab 🤖',
    channelHandle: '@AIFutureLab',
    channelAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
    isVerified: true,
    content: '🔥 **২০ ঘণ্টার ফুল মুভি/সিরিজ ক্লাউড স্ট্রিমিং ও AI অ্যানিমেশন টেস্ট**\n\nGoogle Drive ও ক্লাউড স্টোরেজের ডিরেক্ট হাই-স্পিড প্লেব্যাক। নিচে ভিডিও প্লেয়ার থেকে 0.75x থেকে 2.0x পর্যন্ত স্পিড কাস্টমাইজ করতে পারেন:',
    timestamp: 'গতকাল রাত ১১:২০',
    type: 'video',
    mediaUrls: ['https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'],
    views: 89400,
    reactions: { '🔥': 3200, '🚀': 1890, '⚡': 940 },
    tags: ['#CloudVideo', '#Streaming', '#FastPlayer'],
    linkPreview: {
      url: 'https://drive.google.com',
      title: 'Google Drive Cloud Direct Storage Stream',
      description: 'Ultra High-Speed Bufferless Direct 1080p/4K Video Delivery.',
      image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600',
      domain: 'drive.google.com'
    },
    comments: []
  },
  {
    id: 'p-4',
    channelName: 'AI & Future Lab 🤖',
    channelHandle: '@AIFutureLab',
    channelAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
    isVerified: true,
    content: '📚 **কমপ্লিট AI প্রম্পট ইঞ্জিনিয়ারিং গাইডবুক (PDF)**\n\nMidjourney v6, ChatGPT-4o এবং DeepSeek-R1 এর ১০০+ স্পেশাল কপি-পেস্ট প্রম্পটের অফিশিয়াল ই-বুক। এক ক্লিকে ডাউনলোড করুন:',
    timestamp: '২ দিন আগে',
    type: 'document',
    mediaUrls: ['https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'],
    mediaNames: ['AI_Mastery_Complete_Guide_2025.pdf (14.2 MB)'],
    views: 52100,
    reactions: { '📥': 4100, '❤️': 2300, '🔥': 1800 },
    tags: ['#AIGuide', '#PDFDownload', '#PromptEngineering'],
    comments: []
  }
];

export default function TelegramUltraV2() {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<'feed' | 'discover' | 'ai-studio' | 'video-studio' | 'profile' | 'settings'>('feed');
  const [activeChannelId, setActiveChannelId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');

  // Core Data
  const [channels, setChannels] = useState<Channel[]>(SEED_CHANNELS);
  const [posts, setPosts] = useState<Post[]>(SEED_POSTS);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [activeTheme, setActiveTheme] = useState<'telegram' | 'amoled' | 'midnight' | 'cyber' | 'crimson'>('telegram');

  // Modals & Popups
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState<string>('');
  const [replyToCommentId, setReplyToCommentId] = useState<string | null>(null);
  const [lightboxMedia, setLightboxMedia] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  const [lightboxRotation, setLightboxRotation] = useState<number>(0);
  const [showQRModal, setShowQRModal] = useState<boolean>(false);
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  // Bottom Composer State
  const [composerText, setComposerText] = useState<string>('');
  const [composerType, setComposerType] = useState<'text' | 'image' | 'video' | 'audio' | 'document' | 'poll'>('text');
  const [composerMediaUrl, setComposerMediaUrl] = useState<string>('');
  const [composerPollQuestion, setComposerPollQuestion] = useState<string>('');
  const [composerPollOptions, setComposerPollOptions] = useState<string[]>(['', '']);
  const [isComposerOpen, setIsComposerOpen] = useState<boolean>(false);

  // Audio Playback Engine
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Voice Search (Speech Recognition)
  const [isListening, setIsListening] = useState<boolean>(false);

  // AI Studio Tools
  const [aiTool, setAiTool] = useState<'caption' | 'translate' | 'image-gen' | 'script'>('caption');
  const [aiInputText, setAiInputText] = useState<string>('');
  const [aiOutputResult, setAiOutputResult] = useState<string>('');
  const [isAiProcessing, setIsAiProcessing] = useState<boolean>(false);

  // Video Studio Subtitle & Canvas Generator
  const [videoScriptInput, setVideoScriptInput] = useState<string>('');
  const [generatedSrt, setGeneratedSrt] = useState<string>('');
  const [thumbTitle, setThumbTitle] = useState<string>('নিঝুম রাতের সত্য ভৌতিক কাহিনী');
  const [thumbBadge, setThumbBadge] = useState<string>('EPISODE 18 (4K)');
  const [thumbBgColor, setThumbBgColor] = useState<string>('#881337');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Profile Customization
  const [profileName, setProfileName] = useState<string>('Alif Creator');
  const [profileBio, setProfileBio] = useState<string>('Digital Creator & Telegram Channel Master | Horror & AI Explorer');
  const [profileAvatar, setProfileAvatar] = useState<string>('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200');

  // Trigger Notification Toast
  const triggerToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 3500);
  };

  // ==========================================
  // INITIAL LOAD & INDEXEDDB SYNC
  // ==========================================
  useEffect(() => {
    const loadFromDB = async () => {
      try {
        const savedPosts = await getDBData('posts');
        const savedChannels = await getDBData('channels');
        const savedTheme = await getDBData('theme');
        const savedBookmarks = await getDBData('bookmarks');
        const savedProfile = await getDBData('profile');

        if (savedPosts && Array.isArray(savedPosts)) setPosts(savedPosts);
        if (savedChannels && Array.isArray(savedChannels)) setChannels(savedChannels);
        if (savedTheme) setActiveTheme(savedTheme);
        if (savedBookmarks) setBookmarks(savedBookmarks);
        if (savedProfile) {
          setProfileName(savedProfile.name || 'Alif Creator');
          setProfileBio(savedProfile.bio || '');
          setProfileAvatar(savedProfile.avatar || profileAvatar);
        }
      } catch (err) {
        console.error('Error loading DB:', err);
      }
    };
    loadFromDB();
  }, []);

  // Save changes to IndexedDB
  useEffect(() => {
    setDBData('posts', posts);
  }, [posts]);

  useEffect(() => {
    setDBData('channels', channels);
  }, [channels]);

  useEffect(() => {
    setDBData('theme', activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    setDBData('bookmarks', bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    setDBData('profile', { name: profileName, bio: profileBio, avatar: profileAvatar });
  }, [profileName, profileBio, profileAvatar]);

  // Voice Search Handler
  const toggleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      triggerToast('⚠️ আপনার ব্রাউজারে ভয়েস সার্চ সাপোর্ট নেই।');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'bn-BD';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      triggerToast('🎙️ কথা বলুন... শুনছি');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      setIsListening(false);
      triggerToast(`🔍 সার্চ করা হয়েছে: "${transcript}"`);
    };

    recognition.onerror = () => {
      setIsListening(false);
      triggerToast('❌ ভয়েস ইনপুট নিতে সমস্যা হয়েছে।');
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  // ==========================================
  // POST ACTIONS: REACTIONS, POLLS, BOOKMARK
  // ==========================================
  const handleReaction = (postId: string, emoji: string) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        const currentReactions = { ...p.reactions };
        const oldReaction = p.userReaction;

        if (oldReaction === emoji) {
          currentReactions[emoji] = Math.max(0, (currentReactions[emoji] || 1) - 1);
          return { ...p, reactions: currentReactions, userReaction: undefined };
        } else {
          if (oldReaction) {
            currentReactions[oldReaction] = Math.max(0, (currentReactions[oldReaction] || 1) - 1);
          }
          currentReactions[emoji] = (currentReactions[emoji] || 0) + 1;
          return { ...p, reactions: currentReactions, userReaction: emoji };
        }
      })
    );
  };

  const handleVotePoll = (postId: string, optionId: string) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId || !p.poll) return p;
        if (p.poll.userVotedId === optionId) return p;

        const updatedOptions = p.poll.options.map(opt => {
          if (p.poll?.userVotedId === opt.id) {
            return { ...opt, votes: Math.max(0, opt.votes - 1) };
          }
          if (opt.id === optionId) {
            return { ...opt, votes: opt.votes + 1 };
          }
          return opt;
        });

        const newTotal = updatedOptions.reduce((sum, o) => sum + o.votes, 0);

        return {
          ...p,
          poll: {
            ...p.poll,
            options: updatedOptions,
            totalVotes: newTotal,
            userVotedId: optionId
          }
        };
      })
    );
    triggerToast('✅ আপনার ভোট সফলভাবে গ্রহণ করা হয়েছে!');
  };

  const toggleBookmark = (postId: string) => {
    setBookmarks(prev => {
      const exists = prev.includes(postId);
      const updated = exists ? prev.filter(id => id !== postId) : [...prev, postId];
      triggerToast(exists ? '🔖 বুকমার্ক থেকে রিমুভ করা হয়েছে' : '⭐ পোস্টটি বুকমার্কে সেভ করা হয়েছে');
      return updated;
    });
  };

  const togglePin = (postId: string) => {
    setPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, isPinned: !p.isPinned } : p))
    );
    triggerToast('📌 পিন স্ট্যাটাস পরিবর্তন করা হয়েছে');
  };

  // Add Comment & Nested Reply
  const handleAddComment = () => {
    if (!commentInput.trim() || !activeCommentPostId) return;

    setPosts(prev =>
      prev.map(p => {
        if (p.id !== activeCommentPostId) return p;

        if (replyToCommentId) {
          const updatedComments = p.comments.map(c => {
            if (c.id !== replyToCommentId) return c;
            const newReply: CommentReply = {
              id: 'cr-' + Date.now(),
              author: profileName,
              avatar: profileAvatar,
              text: commentInput,
              timestamp: 'এইমাত্র',
              likes: 0
            };
            return { ...c, replies: [...(c.replies || []), newReply] };
          });
          return { ...p, comments: updatedComments };
        } else {
          const newComment: Comment = {
            id: 'c-' + Date.now(),
            author: profileName,
            avatar: profileAvatar,
            text: commentInput,
            timestamp: 'এইমাত্র',
            likes: 0,
            replies: []
          };
          return { ...p, comments: [newComment, ...p.comments] };
        }
      })
    );

    setCommentInput('');
    setReplyToCommentId(null);
    triggerToast('💬 কমেন্ট পাবলিশ হয়েছে!');
  };

  // Publish New Broadcast Post
  const handleCreatePost = () => {
    if (!composerText.trim() && !composerMediaUrl.trim() && composerType !== 'poll') {
      triggerToast('⚠️ অনুগ্রহ করে পোস্টের কিছু বিবরণ লিখুন');
      return;
    }

    const currentChannel = channels.find(c => c.id === activeChannelId) || channels[0];

    let pollData: PollData | undefined = undefined;
    if (composerType === 'poll') {
      const validOptions = composerPollOptions.filter(o => o.trim().length > 0);
      if (validOptions.length < 2) {
        triggerToast('⚠️ পোলের জন্য অন্তত ২টি অপশন লিখুন');
        return;
      }
      pollData = {
        question: composerPollQuestion || composerText,
        options: validOptions.map((opt, i) => ({ id: `opt-${i}`, text: opt, votes: 0 })),
        totalVotes: 0
      };
    }

    const newPost: Post = {
      id: 'p-' + Date.now(),
      channelName: currentChannel.name,
      channelHandle: currentChannel.handle,
      channelAvatar: currentChannel.avatar,
      isVerified: currentChannel.verified,
      content: composerText,
      timestamp: 'এইমাত্র',
      type: composerType,
      mediaUrls: composerMediaUrl ? [composerMediaUrl] : undefined,
      mediaNames: composerType === 'document' ? [composerMediaUrl.split('/').pop() || 'File.pdf'] : undefined,
      views: 1,
      reactions: { '🔥': 1, '❤️': 1 },
      tags: composerText.match(/#[a-zA-Z0-9_\u0980-\u09FF]+/g) || ['#Update'],
      poll: pollData,
      comments: []
    };

    setPosts([newPost, ...posts]);
    setComposerText('');
    setComposerMediaUrl('');
    setComposerPollQuestion('');
    setComposerPollOptions(['', '']);
    setIsComposerOpen(false);
    triggerToast('🚀 নতুন ব্রডকাস্ট পোস্ট সফলভাবে চ্যানেল পাবলিশ হয়েছে!');
  };

  // Audio Play/Pause Controller
  const toggleAudio = (id: string, url: string) => {
    if (playingAudioId === id) {
      audioRef.current?.pause();
      setPlayingAudioId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.play();
      setPlayingAudioId(id);
      audio.onended = () => setPlayingAudioId(null);
    }
  };

  // AI Studio Simulator Engine
  const runAiStudioTool = () => {
    if (!aiInputText.trim()) {
      triggerToast('⚠️ প্রম্পট বা টেক্সট লিখুন');
      return;
    }
    setIsAiProcessing(true);
    setAiOutputResult('');

    setTimeout(() => {
      setIsAiProcessing(false);
      if (aiTool === 'caption') {
        setAiOutputResult(`🔥 [AI ভাইরাল ক্যাপশন]:\n\n"${aiInputText}" — অন্ধকার রাতের এমন গা ছমছমে রহস্য আপনি আগে কখনো শোনেননি! শেষ পর্যন্ত শুনলে নিজের ছায়াকেও ভয় পাবেন। 😱💀\n\n📌 #RealHorror #ViralStory #TelegramExclusive #MysteryBD`);
      } else if (aiTool === 'translate') {
        setAiOutputResult(`🌐 [AI হাই-স্পিড অনুবাদ]:\n\n"The eerie silence of the midnight cemetery sent chills down my spine as a shadow emerged from the ancient banyan tree."`);
      } else if (aiTool === 'image-gen') {
        setAiOutputResult(`🎨 [AI 4K কনসেপ্ট আর্ট জেনারেট সম্পন্ন]:\n\n🖼️ প্রম্পট: "${aiInputText}"\n📐 রেজোলিউশন: 3840x2160 UHD\n✨ কালার গ্রেড: Cinematic Dark Horror HDR`);
      } else if (aiTool === 'script') {
        setAiOutputResult(`📝 [AI স্ক্রিপ্ট সামারি ও হুক]:\n\n১. ওপেনিং হুক (০-৫ সে.): গভীর রাতে কুয়াশাচ্ছন্ন ব্রিজে হঠাৎ থেমে যাওয়া গাড়ির হর্ন।\n২. ক্লাইম্যাক্স (৫-১৫ সে.): পেছনের সিটে বসা অচেনা নারীর লাল চোখ।\n৩. কল-টু-অ্যাকশন (১৫-২০ সে.): পুরো পর্বটি শুনতে আমাদের টেলিগ্রাম চ্যানেলে জয়েন করুন!`);
      }
      triggerToast('✨ AI জেনারেশন সফল হয়েছে!');
    }, 1200);
  };

  // Thumbnail Canvas Generator
  const generateThumbnailCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background Gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, thumbBgColor);
    gradient.addColorStop(1, '#000000');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Decorative Borders
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 12;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Badge
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(50, 50, 280, 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(thumbBadge, 70, 85);

    // Main Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 15;
    ctx.fillText(thumbTitle, 50, 220);

    // Subtitle Callout
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('🎧 হেডফোন রিকমেন্ডেড | টেলিগ্রাম এক্সক্লুসিভ', 50, 310);

    triggerToast('🎨 4K থাম্বনেইল ক্যানভাসে ড্র করা হয়েছে!');
  };

  useEffect(() => {
    if (activeTab === 'video-studio') {
      generateThumbnailCanvas();
    }
  }, [activeTab, thumbTitle, thumbBadge, thumbBgColor]);

  // SRT Generator
  const generateSrtFromScript = () => {
    if (!videoScriptInput.trim()) {
      triggerToast('⚠️ স্ক্রিপ্ট বা ডায়ালগ লিখুন');
      return;
    }
    const lines = videoScriptInput.split('\n').filter(l => l.trim().length > 0);
    let srtText = '';
    lines.forEach((line, index) => {
      const startSec = index * 4;
      const endSec = startSec + 3;
      const formatTime = (s: number) => `00:00:${s < 10 ? '0' + s : s},000`;
      srtText += `${index + 1}\n${formatTime(startSec)} --> ${formatTime(endSec)}\n${line.trim()}\n\n`;
    });
    setGeneratedSrt(srtText);
    triggerToast('📝 SRT সাবটাইটেল সফলভাবে তৈরি হয়েছে!');
  };

  // Filtered Posts
  const filteredPosts = posts.filter(p => {
    const matchesChannel = activeChannelId === 'all' || p.channelName.toLowerCase().includes(activeChannelId.toLowerCase());
    const matchesSearch =
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.channelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTag = !selectedTag || p.tags?.includes(selectedTag);
    return matchesChannel && matchesSearch && matchesTag;
  });

  // Themes Config
  const themeClasses = {
    telegram: 'bg-slate-950 text-slate-100 border-slate-800',
    amoled: 'bg-black text-white border-zinc-900',
    midnight: 'bg-sky-950 text-sky-100 border-sky-900',
    cyber: 'bg-purple-950 text-purple-100 border-purple-900',
    crimson: 'bg-stone-950 text-rose-100 border-rose-950'
  };

  return (
    <div className={`min-h-screen ${themeClasses[activeTheme]} font-sans pb-28 select-none transition-colors duration-300`}>
      
      {/* ==========================================
          NOTIFICATION TOAST
          ========================================== */}
      {notificationToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-cyan-600/95 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full shadow-2xl backdrop-blur-md border border-cyan-400/40 animate-bounce flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-300" />
          <span>{notificationToast}</span>
        </div>
      )}

      {/* ==========================================
          HEADER APP BAR
          ========================================== */}
      <header className="sticky top-0 z-40 bg-slate-900/85 backdrop-blur-xl border-b border-slate-800/80 px-4 py-3 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20 ring-2 ring-cyan-400/30">
              <Send className="w-5 h-5 -rotate-12 translate-x-0.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-base tracking-wide bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Telegram Ultra
                </h1>
                <span className="text-[10px] bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black px-1.5 py-0.5 rounded-full shadow-sm">
                  v2.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Active Broadcast Hub</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowQRModal(true)}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-cyan-400 border border-slate-700/50 transition-all shadow-sm"
              title="Channel QR Code"
            >
              <QrCode className="w-4 h-4" />
            </button>

            <button
              onClick={toggleVoiceSearch}
              className={`p-2 rounded-xl border transition-all shadow-sm ${
                isListening
                  ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-cyan-400 border-slate-700/50'
              }`}
              title="Voice Search"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setIsComposerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-cyan-500/25 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Broadcast</span>
            </button>
          </div>
        </div>
      </header>

      {/* ==========================================
          SUB-HEADER: SEARCH & CHANNELS SCROLLER
          ========================================== */}
      <div className="max-w-4xl mx-auto px-4 pt-3">
        {/* Search Bar */}
        <div className="relative mb-3">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="পোস্ট, চ্যানেল বা #ট্যাগ লিখে খুঁজুন..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/90 text-xs sm:text-sm text-slate-100 placeholder-slate-500 pl-10 pr-10 py-2.5 rounded-2xl border border-slate-800 focus:outline-none focus:border-cyan-500 transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Channel Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setActiveChannelId('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
              activeChannelId === 'all'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-400/50 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            🔥 সকল ফিড
          </button>
          {channels.map(ch => (
            <button
              key={ch.id}
              onClick={() => setActiveChannelId(ch.name)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                activeChannelId === ch.name
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-400/50 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <img src={ch.avatar} alt="" className="w-4 h-4 rounded-full object-cover" />
              <span>{ch.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ==========================================
          MAIN CONTENT AREA (TAB SWITCHER)
          ========================================== */}
      <main className="max-w-4xl mx-auto px-4 mt-4">
        
        {/* ==================== TAB 1: FEED ==================== */}
        {activeTab === 'feed' && (
          <div className="space-y-4">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800/80 p-6">
                <AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                <h3 className="text-slate-300 font-bold text-base mb-1">কোনো পোস্ট পাওয়া যায়নি</h3>
                <p className="text-xs text-slate-500">অন্য কোনো কিওয়ার্ড বা চ্যানেল ফিল্টার ব্যবহার করুন।</p>
              </div>
            ) : (
              filteredPosts.map(post => {
                const isBookmarked = bookmarks.includes(post.id);

                return (
                  <article
                    key={post.id}
                    className={`bg-slate-900/90 rounded-3xl border ${
                      post.isPinned ? 'border-amber-500/40 ring-1 ring-amber-500/20' : 'border-slate-800/90'
                    } overflow-hidden shadow-xl transition-all hover:border-slate-700/80`}
                  >
                    {/* Pinned Banner */}
                    {post.isPinned && (
                      <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/20 to-transparent px-4 py-1.5 border-b border-amber-500/20 flex items-center justify-between text-amber-400 text-[11px] font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Pin className="w-3.5 h-3.5 fill-amber-400" />
                          <span>পিন করা গুরুত্বপূর্ণ বার্তা</span>
                        </span>
                        <span>Official Highlight</span>
                      </div>
                    )}

                    {/* Post Author Bar */}
                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={post.channelAvatar}
                          alt={post.channelName}
                          className="w-10 h-10 rounded-2xl object-cover ring-2 ring-cyan-500/20"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h2 className="font-bold text-sm text-slate-100">{post.channelName}</h2>
                            {post.isVerified && (
                              <CheckCheck className="w-4 h-4 text-cyan-400" />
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
                          onClick={() => togglePin(post.id)}
                          className={`p-2 rounded-xl transition-all ${
                            post.isPinned ? 'text-amber-400 bg-amber-400/10' : 'text-slate-400 hover:text-slate-200'
                          }`}
                          title="Pin Post"
                        >
                          <Pin className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleBookmark(post.id)}
                          className={`p-2 rounded-xl transition-all ${
                            isBookmarked ? 'text-cyan-400 bg-cyan-400/10' : 'text-slate-400 hover:text-slate-200'
                          }`}
                          title="Bookmark Post"
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-cyan-400' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Post Content & Spoiler Handler */}
                    <div className="px-4 pb-3">
                      <div className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {post.content.split('||').map((segment, index) => {
                          if (index % 2 === 1) {
                            return (
                              <span
                                key={index}
                                onClick={(e) => {
                                  (e.target as HTMLElement).classList.toggle('blur-sm');
                                  (e.target as HTMLElement).classList.toggle('bg-slate-700');
                                }}
                                className="inline-block bg-slate-800 text-yellow-300 font-bold px-2 py-0.5 rounded-lg blur-sm cursor-pointer select-none transition-all mx-1"
                                title="ক্লিক করে স্পয়লার টেক্সট দেখুন"
                              >
                                {segment}
                              </span>
                            );
                          }
                          return segment;
                        })}
                      </div>

                      {/* Hashtags */}
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {post.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              onClick={() => setSearchQuery(tag)}
                              className="text-[11px] font-semibold text-cyan-400 bg-cyan-950/60 hover:bg-cyan-900/80 px-2 py-0.5 rounded-md cursor-pointer transition-all border border-cyan-800/40"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Media Renderers */}
                    {/* VIDEO PLAYER */}
                    {post.type === 'video' && post.mediaUrls && (
                      <div className="px-4 pb-3">
                        <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-800 aspect-video shadow-2xl">
                          <video
                            controls
                            className="w-full h-full object-contain"
                            src={post.mediaUrls[0]}
                            preload="metadata"
                          ></video>
                        </div>
                      </div>
                    )}

                    {/* IMAGE GALLERY */}
                    {post.type === 'image' && post.mediaUrls && (
                      <div className="px-4 pb-3">
                        <div
                          onClick={() => setLightboxMedia({ url: post.mediaUrls![0], type: 'image' })}
                          className="rounded-2xl overflow-hidden border border-slate-800 cursor-pointer group relative max-h-96"
                        >
                          <img
                            src={post.mediaUrls[0]}
                            alt="Media Preview"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-bold text-xs">
                            <Maximize2 className="w-4 h-4" />
                            <span>জুম করে দেখুন</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* AUDIO NOTE PLAYER */}
                    {post.type === 'audio' && post.mediaUrls && (
                      <div className="px-4 pb-3">
                        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-800 flex items-center gap-3 shadow-inner">
                          <button
                            onClick={() => toggleAudio(post.id, post.mediaUrls![0])}
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 ${
                              playingAudioId === post.id
                                ? 'bg-rose-600 shadow-rose-600/30'
                                : 'bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-cyan-500/20'
                            }`}
                          >
                            {playingAudioId === post.id ? (
                              <Pause className="w-5 h-5" />
                            ) : (
                              <Play className="w-5 h-5 ml-0.5" />
                            )}
                          </button>

                          <div className="flex-1">
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                                <Music className="w-3.5 h-3.5 text-cyan-400" />
                                <span>ভয়েস স্টোরি / অডিও ট্র্যাক</span>
                              </span>
                              <span className="text-[11px] text-cyan-400 font-mono">
                                {post.audioDuration || '12:45'}
                              </span>
                            </div>

                            {/* Simulated Waveform Bars */}
                            <div className="flex items-center gap-1 h-5">
                              {[40, 75, 30, 90, 60, 100, 45, 80, 55, 95, 30, 70, 85, 40, 65, 90, 50, 75, 30, 85].map((val, idx) => (
                                <div
                                  key={idx}
                                  style={{ height: `${val}%` }}
                                  className={`flex-1 rounded-full transition-all ${
                                    playingAudioId === post.id ? 'bg-cyan-400 animate-pulse' : 'bg-slate-700'
                                  }`}
                                ></div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* DOCUMENT DOWNLOAD CARD */}
                    {post.type === 'document' && post.mediaUrls && (
                      <div className="px-4 pb-3">
                        <a
                          href={post.mediaUrls[0]}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">
                                {post.mediaNames?.[0] || 'Official_Document.pdf'}
                              </p>
                              <p className="text-[10px] text-slate-500">PDF File • Click to Download</p>
                            </div>
                          </div>
                          <Download className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                        </a>
                      </div>
                    )}

                    {/* POLL CARD */}
                    {post.poll && (
                      <div className="px-4 pb-3">
                        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5">
                          <p className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                            <BarChart2 className="w-4 h-4" />
                            <span>{post.poll.question}</span>
                          </p>

                          <div className="space-y-2">
                            {post.poll.options.map(opt => {
                              const percentage =
                                post.poll!.totalVotes > 0
                                  ? Math.round((opt.votes / post.poll!.totalVotes) * 100)
                                  : 0;
                              const isSelected = post.poll!.userVotedId === opt.id;

                              return (
                                <button
                                  key={opt.id}
                                  onClick={() => handleVotePoll(post.id, opt.id)}
                                  className={`w-full text-left p-2.5 rounded-xl border relative overflow-hidden transition-all flex items-center justify-between text-xs font-semibold ${
                                    isSelected
                                      ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200'
                                      : 'border-slate-800 hover:border-slate-700 bg-slate-900/60 text-slate-300'
                                  }`}
                                >
                                  {/* Progress Fill */}
                                  <div
                                    style={{ width: `${percentage}%` }}
                                    className="absolute left-0 top-0 bottom-0 bg-cyan-500/15 transition-all duration-500 pointer-events-none"
                                  ></div>

                                  <span className="relative z-10">{opt.text}</span>
                                  <span className="relative z-10 font-mono text-[11px] text-cyan-400">
                                    {percentage}% ({opt.votes})
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          <p className="text-[10px] text-slate-500 text-right">
                            মোট ভোট: {post.poll.totalVotes.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* LINK PREVIEW CARD */}
                    {post.linkPreview && (
                      <div className="px-4 pb-3">
                        <a
                          href={post.linkPreview.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 hover:border-cyan-500/40 transition-all group"
                        >
                          <img
                            src={post.linkPreview.image}
                            alt=""
                            className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="p-3">
                            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                              <ExternalLink className="w-3 h-3" />
                              <span>{post.linkPreview.domain}</span>
                            </span>
                            <h4 className="text-xs font-bold text-slate-100 mt-1 line-clamp-1">
                              {post.linkPreview.title}
                            </h4>
                            <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                              {post.linkPreview.description}
                            </p>
                          </div>
                        </a>
                      </div>
                    )}

                    {/* Post Reactions & Footer Bar */}
                    <div className="p-4 pt-1 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      {/* Emoji Reaction Selector */}
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                        {['🔥', '😱', '❤️', '👏', '👻', '👀'].map(emoji => {
                          const count = post.reactions[emoji] || 0;
                          const isSelected = post.userReaction === emoji;

                          return (
                            <button
                              key={emoji}
                              onClick={() => handleReaction(post.id, emoji)}
                              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-all border active:scale-90 ${
                                isSelected
                                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-sm'
                                  : 'bg-slate-800/70 border-slate-700/60 text-slate-300 hover:bg-slate-700'
                              }`}
                            >
                              <span>{emoji}</span>
                              {count > 0 && <span className="text-[11px] font-mono">{count}</span>}
                            </button>
                          );
                        })}
                      </div>

                      {/* Comments & Views Counter */}
                      <div className="flex items-center gap-3 text-slate-400">
                        <button
                          onClick={() => setActiveCommentPostId(post.id)}
                          className="flex items-center gap-1.5 hover:text-cyan-400 transition-colors font-semibold"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>{post.comments.length}</span>
                        </button>

                        <div className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Eye className="w-3.5 h-3.5" />
                          <span>{post.views.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* ==================== TAB 2: DISCOVER ==================== */}
        {activeTab === 'discover' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-cyan-900/40 via-blue-900/30 to-slate-900 p-5 rounded-3xl border border-cyan-500/30 shadow-2xl">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400" />
                <span>ডিসকভার চ্যানেল হাব</span>
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                ভৌতিক গল্প, এআই ভিডিও এডিটিং, এবং ৪কে সিনেমার সেরা টেলিগ্রাম চ্যানেলগুলোতে এক ক্লিকে জয়েন করুন।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {channels.map(ch => (
                <div
                  key={ch.id}
                  className="bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden shadow-lg p-4 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3">
                    <img src={ch.avatar} alt="" className="w-12 h-12 rounded-2xl object-cover ring-2 ring-cyan-500/20" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-sm text-slate-100">{ch.name}</h3>
                        {ch.verified && <CheckCheck className="w-4 h-4 text-cyan-400" />}
                      </div>
                      <p className="text-xs text-slate-400">{ch.handle}</p>
                      <p className="text-[11px] text-cyan-400 font-semibold mt-0.5">
                        👥 {ch.subscribers.toLocaleString()} subscribers
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 my-3 line-clamp-2 leading-relaxed">
                    {ch.description}
                  </p>

                  <button
                    onClick={() => {
                      setChannels(prev =>
                        prev.map(c => (c.id === ch.id ? { ...c, isJoined: !c.isJoined } : c))
                      );
                      triggerToast(ch.isJoined ? `চ্যানেল থেকে লেফট নেওয়া হয়েছে` : `🎉 ${ch.name} চ্যানেলে জয়েন করা হয়েছে!`);
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                      ch.isJoined
                        ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/20'
                    }`}
                  >
                    {ch.isJoined ? 'Joined (Subscribed)' : 'Join Channel +'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: AI STUDIO ==================== */}
        {activeTab === 'ai-studio' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-slate-900 p-5 rounded-3xl border border-purple-500/30 shadow-2xl">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <span>AI স্টুডিও ২.০ (পোস্ট ও স্ক্রিপ্ট ক্রিয়েটর)</span>
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                ভাইরাল ভৌতিক ক্যাপশন, প্রম্পট-টু-ইমেজ জেনারেশন এবং যেকোনো স্ক্রিপ্টকে এক ক্লিকে ট্রান্সলেট করুন।
              </p>
            </div>

            {/* AI Tool Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'caption', label: 'ভাইরাল ক্যাপশন', icon: Flame },
                { id: 'translate', label: 'ইংরেজি অনুবাদ', icon: Globe },
                { id: 'image-gen', label: '4K কনসেপ্ট আর্ট', icon: ImageIcon },
                { id: 'script', label: 'স্ক্রিপ্ট সামারি', icon: Wand2 }
              ].map(t => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setAiTool(t.id as any)}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      aiTool === t.id
                        ? 'bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-600/30'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Input Box */}
            <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-3">
              <label className="text-xs font-bold text-slate-300">
                আপনার গল্পের প্লট বা প্রম্পট লিখুন:
              </label>
              <textarea
                rows={3}
                placeholder="যেমন: গভীর রাতের কুয়াশাচ্ছন্ন ব্রিজ এবং একটি ভৌতিক কাহিনীর প্রারম্ভিক দৃশ্য..."
                value={aiInputText}
                onChange={e => setAiInputText(e.target.value)}
                className="w-full bg-slate-950 text-xs sm:text-sm text-slate-100 placeholder-slate-500 p-3 rounded-xl border border-slate-800 focus:outline-none focus:border-purple-500"
              ></textarea>

              <button
                onClick={runAiStudioTool}
                disabled={isAiProcessing}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/20 transition-all flex items-center justify-center gap-2"
              >
                {isAiProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>AI প্রসেসিং হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>AI জেনারেট করুন</span>
                  </>
                )}
              </button>
            </div>

            {/* AI Output Result Card */}
            {aiOutputResult && (
              <div className="bg-slate-900 rounded-2xl border border-purple-500/40 p-4 space-y-2.5 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>জেনারেটেড AI রেজাল্ট:</span>
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(aiOutputResult);
                      triggerToast('📋 রেজাল্ট কপি করা হয়েছে!');
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                    title="Copy Result"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl text-xs sm:text-sm text-slate-200 whitespace-pre-wrap font-sans border border-slate-800 leading-relaxed">
                  {aiOutputResult}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 4: VIDEO & THUMBNAIL STUDIO ==================== */}
        {activeTab === 'video-studio' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-rose-900/40 via-red-900/30 to-slate-900 p-5 rounded-3xl border border-rose-500/30 shadow-2xl">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-rose-400" />
                <span>ভিডিও ও থাম্বনেইল স্টুডিও</span>
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                ৪কে ইউটিউব/টেলিগ্রাম থাম্বনেইল ক্যানভাস জেনারেটর এবং ইনস্ট্যান্ট SRT সাবটাইটেল ক্রিয়েটর।
              </p>
            </div>

            {/* 4K Thumbnail Live Canvas */}
            <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-rose-400" />
                <span>লাইভ 4K থাম্বনেইল প্রিভিউ (Canvas Render)</span>
              </h3>

              <div className="rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-black">
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={450}
                  className="w-full h-auto object-contain"
                ></canvas>
              </div>

              {/* Canvas Customizer Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] text-slate-400 font-semibold">শিরোনাম লিখুন:</label>
                  <input
                    type="text"
                    value={thumbTitle}
                    onChange={e => setThumbTitle(e.target.value)}
                    className="w-full mt-1 bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-semibold">ব্যাজ / এপিসোড:</label>
                  <input
                    type="text"
                    value={thumbBadge}
                    onChange={e => setThumbBadge(e.target.value)}
                    className="w-full mt-1 bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-semibold">ব্যাকগ্রাউন্ড থিম:</label>
                  <select
                    value={thumbBgColor}
                    onChange={e => setThumbBgColor(e.target.value)}
                    className="w-full mt-1 bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800"
                  >
                    <option value="#881337">Crimson Horror Red</option>
                    <option value="#0c4a6e">Deep Ocean Blue</option>
                    <option value="#581c87">Cyberpunk Purple</option>
                    <option value="#14532d">Dark Forest Green</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Instant SRT Subtitle Generator */}
            <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>ইনস্ট্যান্ট SRT সাবটাইটেল জেনারেটর</span>
              </h3>
              <textarea
                rows={3}
                placeholder="প্রতি লাইনে একটি করে ডায়ালগ লিখুন..."
                value={videoScriptInput}
                onChange={e => setVideoScriptInput(e.target.value)}
                className="w-full bg-slate-950 text-xs sm:text-sm text-slate-100 placeholder-slate-500 p-3 rounded-xl border border-slate-800"
              ></textarea>

              <button
                onClick={generateSrtFromScript}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-md transition-all"
              >
                SRT ফাইল ফরম্যাট তৈরি করুন
              </button>

              {generatedSrt && (
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[11px] font-bold text-cyan-400">.SRT কোড প্রস্তুত:</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(generatedSrt);
                        triggerToast('📋 SRT কোড কপি করা হয়েছে!');
                      }}
                      className="text-xs text-slate-300 hover:text-white"
                    >
                      কপি করুন
                    </button>
                  </div>
                  <pre className="text-[11px] text-slate-300 font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {generatedSrt}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 5: PROFILE ==================== */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <div className="bg-slate-900/90 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
              <div className="h-32 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 relative"></div>
              <div className="px-5 pb-5 -mt-12 space-y-4">
                <div className="flex justify-between items-end">
                  <img
                    src={profileAvatar}
                    alt=""
                    className="w-24 h-24 rounded-3xl object-cover ring-4 ring-slate-900 shadow-2xl"
                  />
                  <button
                    onClick={() => {
                      const newName = prompt('আপনার নতুন নাম লিখুন:', profileName);
                      if (newName) setProfileName(newName);
                      const newBio = prompt('আপনার বায়ো লিখুন:', profileBio);
                      if (newBio) setProfileBio(newBio);
                      triggerToast('👤 প্রোফাইল আপডেট সম্পন্ন!');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700"
                  >
                    Edit Profile
                  </button>
                </div>

                <div>
                  <h2 className="text-base font-extrabold text-white">{profileName}</h2>
                  <p className="text-xs text-cyan-400 font-semibold">@alif_creator_official</p>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">{profileBio}</p>
                </div>

                {/* Creator Stats */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
                  <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800/80">
                    <p className="text-base font-black text-cyan-400">{posts.length}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">টোটাল পোস্ট</p>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800/80">
                    <p className="text-base font-black text-emerald-400">{bookmarks.length}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">বুকমার্কস</p>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800/80">
                    <p className="text-base font-black text-purple-400">1.2M</p>
                    <p className="text-[10px] text-slate-400 font-semibold">মোট ভিউয়ার্স</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 6: SETTINGS ==================== */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-5 space-y-4 shadow-xl">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-cyan-400" />
                <span>অ্যাপ থিম ও সেটিংস</span>
              </h2>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">থিম কালার সিলেক্ট করুন:</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'telegram', name: 'Telegram Dark', color: 'bg-slate-900' },
                    { id: 'amoled', name: 'AMOLED Black', color: 'bg-black' },
                    { id: 'midnight', name: 'Midnight Blue', color: 'bg-sky-950' },
                    { id: 'cyber', name: 'Cyber Purple', color: 'bg-purple-950' },
                    { id: 'crimson', name: 'Crimson Red', color: 'bg-stone-950' }
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setActiveTheme(t.id as any);
                        triggerToast(`🎨 ${t.name} থিম অ্যাক্টিভ করা হয়েছে!`);
                      }}
                      className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                        activeTheme === t.id
                          ? 'border-cyan-400 bg-slate-800 text-white shadow-md'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full ${t.color} border border-slate-700`}></div>
                      <span>{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset to Seed Data */}
              <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                <div>
                  <h4 className="text-xs font-bold text-slate-200">ডাটাবেজ রিফ্রেশ</h4>
                  <p className="text-[11px] text-slate-500">ডিফল্ট চ্যানেল ও পোস্ট পুনরায় লোড করুন।</p>
                </div>
                <button
                  onClick={() => {
                    if (confirm('আপনি কি ডিফল্ট ডাটাবেজ রিসেট করতে চান?')) {
                      setPosts(SEED_POSTS);
                      setChannels(SEED_CHANNELS);
                      triggerToast('🔄 ডাটাবেজ সফলভাবে রিসেট হয়েছে!');
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 border border-rose-500/30 text-xs font-bold transition-all"
                >
                  রিসেট ডাটা
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==========================================
          PERSISTENT BOTTOM NAVIGATION BAR
          ========================================== */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/90 backdrop-blur-2xl border-t border-slate-800/80 px-4 py-2 shadow-2xl">
        <div className="max-w-md mx-auto flex items-center justify-around">
          {[
            { id: 'feed', label: 'ফিড', icon: Flame },
            { id: 'discover', label: 'ডিসকভার', icon: Globe },
            { id: 'ai-studio', label: 'AI স্টুডিও', icon: Sparkles },
            { id: 'video-studio', label: 'ভিডিও', icon: Film },
            { id: 'profile', label: 'প্রোফাইল', icon: User },
            { id: 'settings', label: 'সেটিংস', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all ${
                  isActive ? 'text-cyan-400 scale-105' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                <span className="text-[10px] font-bold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==========================================
          MODAL: COMMENTS & REPLIES DRAWER
          ========================================== */}
      {activeCommentPostId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                <span>কমেন্ট ও আলোচনা ({posts.find(p => p.id === activeCommentPostId)?.comments.length || 0})</span>
              </h3>
              <button
                onClick={() => {
                  setActiveCommentPostId(null);
                  setReplyToCommentId(null);
                }}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto py-3 space-y-3 no-scrollbar">
              {posts
                .find(p => p.id === activeCommentPostId)
                ?.comments.map(comment => (
                  <div key={comment.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img src={comment.avatar} alt="" className="w-7 h-7 rounded-xl object-cover" />
                        <div>
                          <p className="text-xs font-bold text-slate-200">{comment.author}</p>
                          <p className="text-[10px] text-slate-500">{comment.timestamp}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setReplyToCommentId(comment.id)}
                        className="text-[11px] font-semibold text-cyan-400 hover:underline flex items-center gap-1"
                      >
                        <CornerDownRight className="w-3 h-3" />
                        <span>রিপ্লাই</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed pl-9">{comment.text}</p>

                    {/* Nested Replies */}
                    {comment.replies && comment.replies.length > 0 && (
                      <div className="ml-8 pt-2 space-y-2 border-t border-slate-800/60">
                        {comment.replies.map(reply => (
                          <div key={reply.id} className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                            <div className="flex items-center gap-2">
                              <img src={reply.avatar} alt="" className="w-5 h-5 rounded-lg object-cover" />
                              <span className="text-[11px] font-bold text-cyan-300">{reply.author}</span>
                            </div>
                            <p className="text-[11px] text-slate-300 mt-1 pl-7">{reply.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
            </div>

            {/* Comment Input */}
            <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
              <input
                type="text"
                placeholder={replyToCommentId ? 'রিপ্লাই লিখুন...' : 'একটি সুন্দর কমেন্ট লিখুন...'}
                value={commentInput}
                onChange={e => setCommentInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddComment()}
                className="flex-1 bg-slate-950 text-xs sm:text-sm text-slate-100 placeholder-slate-500 px-4 py-2.5 rounded-2xl border border-slate-800 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleAddComment}
                className="p-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold shadow-md active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL: CREATE BROADCAST COMPOSER
          ========================================== */}
      {isComposerOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" />
                <span>নতুন ব্রডকাস্ট পোস্ট তৈরি করুন</span>
              </h3>
              <button
                onClick={() => setIsComposerOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Post Type Selector */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {[
                { id: 'text', label: 'টেক্সট', icon: FileText },
                { id: 'image', label: 'ছবি', icon: ImageIcon },
                { id: 'video', label: 'ভিডিও', icon: Video },
                { id: 'audio', label: 'অডিও', icon: Music },
                { id: 'document', label: 'ডকুমেন্ট', icon: Download },
                { id: 'poll', label: 'পোল', icon: BarChart2 }
              ].map(t => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setComposerType(t.id as any)}
                    className={`p-2 rounded-xl text-[11px] font-bold flex flex-col items-center gap-1 border transition-all ${
                      composerType === t.id
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Composer Text Body */}
            <div>
              <textarea
                rows={4}
                placeholder="পোস্টের ক্যাপশন লিখুন... (স্পয়লারের জন্য ||টেক্সট|| লিখুন)"
                value={composerText}
                onChange={e => setComposerText(e.target.value)}
                className="w-full bg-slate-950 text-xs sm:text-sm text-slate-100 placeholder-slate-500 p-3 rounded-2xl border border-slate-800 focus:outline-none focus:border-cyan-500"
              ></textarea>
            </div>

            {/* Media URL Input (If applicable) */}
            {composerType !== 'text' && composerType !== 'poll' && (
              <div>
                <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
                  ডিরেক্ট মিডিয়া / ক্লাউড লিঙ্ক দিন:
                </label>
                <input
                  type="text"
                  placeholder="https://example.com/video.mp4 বা ছবির লিঙ্ক"
                  value={composerMediaUrl}
                  onChange={e => setComposerMediaUrl(e.target.value)}
                  className="w-full bg-slate-950 text-xs text-slate-100 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            {/* Poll Builder (If poll selected) */}
            {composerType === 'poll' && (
              <div className="space-y-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                <input
                  type="text"
                  placeholder="পোলের প্রশ্ন লিখুন..."
                  value={composerPollQuestion}
                  onChange={e => setComposerPollQuestion(e.target.value)}
                  className="w-full bg-slate-900 text-xs text-slate-100 p-2.5 rounded-xl border border-slate-800"
                />
                {composerPollOptions.map((opt, i) => (
                  <input
                    key={i}
                    type="text"
                    placeholder={`অপশন ${i + 1}`}
                    value={opt}
                    onChange={e => {
                      const updated = [...composerPollOptions];
                      updated[i] = e.target.value;
                      setComposerPollOptions(updated);
                    }}
                    className="w-full bg-slate-900 text-xs text-slate-100 p-2 rounded-xl border border-slate-800"
                  />
                ))}
                <button
                  onClick={() => setComposerPollOptions([...composerPollOptions, ''])}
                  className="text-xs text-cyan-400 font-bold hover:underline"
                >
                  + আরও অপশন যোগ করুন
                </button>
              </div>
            )}

            <button
              onClick={handleCreatePost}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 active:scale-98 transition-all"
            >
              ব্রডকাস্ট পাবলিশ করুন 🚀
            </button>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL: MEDIA LIGHTBOX & ZOOM
          ========================================== */}
      {lightboxMedia && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 animate-fadeIn">
          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <button
              onClick={() => setLightboxRotation(prev => (prev + 90) % 360)}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
              title="Rotate"
            >
              <RotateCw className="w-5 h-5" />
            </button>
            <button
              onClick={() => {
                setLightboxMedia(null);
                setLightboxRotation(0);
              }}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <img
            src={lightboxMedia.url}
            alt="Full Preview"
            style={{ transform: `rotate(${lightboxRotation}deg)` }}
            className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl transition-transform duration-300"
          />
        </div>
      )}

      {/* ==========================================
          MODAL: QR CODE SHARE
          ========================================== */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-xs bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100 flex items-center justify-center gap-2">
              <QrCode className="w-4 h-4 text-cyan-400" />
              <span>চ্যানেল QR কোড</span>
            </h3>
            <div className="p-3 bg-white rounded-2xl inline-block shadow-inner">
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://my-telegram-app-6lxt.vercel.app"
                alt="QR Code"
                className="w-44 h-44"
              />
            </div>
            <p className="text-[11px] text-slate-400">
              যেকোনো মোবাইল ক্যামেরা দিয়ে স্ক্যান করে সরাসরি চ্যানেলে প্রবেশ করুন।
            </p>
            <button
              onClick={() => setShowQRModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
