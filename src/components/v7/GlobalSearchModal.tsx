'use client';

import React, { useMemo, useState } from 'react';

interface SearchableFile {
  id: string;
  name: string;
  category: string;
  sizeFormatted: string;
  folder?: string;
  isDeleted: boolean;
}

interface SearchablePost {
  id: string;
  title: string;
  contentMarkdown: string;
  tags: string[];
  author: string;
}

interface SearchableUser {
  id: string;
  displayName: string;
  email: string;
  username: string;
  role: string;
}

interface SearchableDownload {
  id: string;
  fileName: string;
  sizeFormatted: string;
  action: string;
  timeLabel: string;
}

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: SearchableFile[];
  posts: SearchablePost[];
  users: SearchableUser[];
  downloads: SearchableDownload[];
  onSelectFile: (fileId: string) => void;
  onSelectPostTab: () => void;
  onSelectDownloadsTab: () => void;
  onSelectProfileTab: () => void;
}

export default function GlobalSearchModal({
  isOpen,
  onClose,
  files,
  posts,
  users,
  downloads,
  onSelectFile,
  onSelectPostTab,
  onSelectDownloadsTab,
  onSelectProfileTab,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'files' | 'posts' | 'users' | 'downloads' | 'tags'>('all');

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return { files: [], posts: [], users: [], downloads: [], tags: [] as string[] };
    const activeFiles = files.filter((f) => !f.isDeleted);
    const matchedFiles = activeFiles.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        (f.folder || '').toLowerCase().includes(q)
    );
    const matchedPosts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.contentMarkdown.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
    const matchedUsers = users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
    const matchedDownloads = downloads.filter((d) => d.fileName.toLowerCase().includes(q));
    const allTags = Array.from(new Set(posts.flatMap((p) => p.tags))).filter((t) =>
      t.toLowerCase().includes(q)
    );
    return {
      files: matchedFiles.slice(0, 12),
      posts: matchedPosts.slice(0, 12),
      users: matchedUsers.slice(0, 8),
      downloads: matchedDownloads.slice(0, 8),
      tags: allTags.slice(0, 12),
    };
  }, [q, files, posts, users, downloads]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center p-4 pt-12">
      <div className="w-full max-w-2xl bg-[#0a1122] border border-cyan-500/40 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider">
            Global Enterprise Search Engine
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-[#030712] border border-cyan-900/40 text-slate-300 text-xs"
          >
            Close
          </button>
        </div>

        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search files, images, videos, docs, broadcasts, users, downloads, #tags..."
          className="w-full bg-[#030712] border border-cyan-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-100"
        />

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {(['all', 'files', 'posts', 'users', 'downloads', 'tags'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`px-2.5 py-1 rounded-lg font-bold capitalize ${
                scope === s ? 'bg-cyan-500 text-black' : 'bg-[#030712] text-slate-300 border border-cyan-900/40'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 text-xs">
          {!q && (
            <p className="text-slate-400 text-center py-8">
              Type a keyword to search across your entire Aura VIP workspace.
            </p>
          )}

          {q && (scope === 'all' || scope === 'files') && results.files.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-cyan-400 uppercase">Vault Files ({results.files.length})</div>
              {results.files.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    onSelectFile(f.id);
                    onClose();
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30 hover:border-cyan-400 flex justify-between items-center"
                >
                  <span className="font-bold text-slate-100 truncate">{f.name}</span>
                  <span className="text-[10px] text-cyan-300 uppercase ml-2">{f.category} • {f.sizeFormatted}</span>
                </button>
              ))}
            </div>
          )}

          {q && (scope === 'all' || scope === 'posts') && results.posts.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-cyan-400 uppercase">Broadcasts ({results.posts.length})</div>
              {results.posts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectPostTab();
                    onClose();
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30 hover:border-cyan-400"
                >
                  <div className="font-bold text-slate-100">{p.title || 'Broadcast Post'}</div>
                  <div className="text-[11px] text-slate-400 truncate">{p.contentMarkdown}</div>
                </button>
              ))}
            </div>
          )}

          {q && (scope === 'all' || scope === 'users') && results.users.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-cyan-400 uppercase">Users ({results.users.length})</div>
              {results.users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    onSelectProfileTab();
                    onClose();
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30 hover:border-cyan-400 flex justify-between"
                >
                  <span className="font-bold text-slate-100">{u.displayName} ({u.username})</span>
                  <span className="text-[10px] text-cyan-300">{u.role}</span>
                </button>
              ))}
            </div>
          )}

          {q && (scope === 'all' || scope === 'downloads') && results.downloads.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-cyan-400 uppercase">Downloads ({results.downloads.length})</div>
              {results.downloads.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    onSelectDownloadsTab();
                    onClose();
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-[#030712] border border-cyan-900/30 hover:border-cyan-400 flex justify-between"
                >
                  <span className="font-bold text-slate-100">{d.fileName}</span>
                  <span className="text-[10px] text-slate-400">{d.action} • {d.timeLabel}</span>
                </button>
              ))}
            </div>
          )}

          {q && (scope === 'all' || scope === 'tags') && results.tags.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-cyan-400 uppercase">Tags ({results.tags.length})</div>
              <div className="flex flex-wrap gap-1.5">
                {results.tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      onSelectPostTab();
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300"
                  >
                    #{t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
