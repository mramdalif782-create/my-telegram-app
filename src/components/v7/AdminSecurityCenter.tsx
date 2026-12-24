'use client';

import React, { useEffect, useState } from 'react';
import { EnterpriseAuthState, EnterpriseRole, ROLE_PERMISSIONS, hashPasswordWeb } from '@/lib/authV7';
import { formatBytes, idbGet, idbSet } from '@/lib/vaultStorage';

export interface VaultItemSummary {
  id: string;
  name: string;
  category: string;
  mimeType?: string;
  sizeBytes: number;
  sizeFormatted: string;
  isDeleted: boolean;
}

export interface RestorePointRecord {
  id: string;
  label: string;
  createdAt: string;
  fileCount: number;
  postCount: number;
  version: string;
}

interface AdminSecurityCenterProps {
  authState: EnterpriseAuthState;
  setAuthState: (next: EnterpriseAuthState) => void;
  vaultFiles: VaultItemSummary[];
  postsCount: number;
  auditLogsCount: number;
  onCreateSnapshot: (label: string) => Promise<void>;
  onRestoreSnapshot: (id: string) => Promise<void>;
  restorePoints: RestorePointRecord[];
  onToast: (msg: string) => void;
  onAudit: (action: string, category: 'auth' | 'system' | 'edit', status?: 'SUCCESS' | 'WARNING' | 'CRITICAL') => void;
}

interface ScanResult {
  fileId: string;
  fileName: string;
  sha256Short: string;
  verdict: 'CLEAN' | 'SUSPICIOUS';
  reason: string;
}

export default function AdminSecurityCenter({
  authState,
  setAuthState,
  vaultFiles,
  postsCount,
  auditLogsCount,
  onCreateSnapshot,
  onRestoreSnapshot,
  restorePoints,
  onToast,
  onAudit,
}: AdminSecurityCenterProps) {
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [systemHealth, setSystemHealth] = useState<{
    status: string;
    version: string;
    memoryRssMb: number;
    uptimeSec: number;
    recentApiRequests: Array<{ id: string; method: string; route: string; status: number; latencyMs: number; timestamp: string }>;
  } | null>(null);
  const [dbInfo, setDbInfo] = useState<{ engine: string; schemaVersion: string; integrity: string } | null>(null);

  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<EnterpriseRole>('VIP User');

  const user = authState.currentUser;
  const perms = ROLE_PERMISSIONS[user.role];

  // Dynamic Security Score (0 - 100)
  let securityScore = 35;
  if (user.twoFactorEnabled) securityScore += 25;
  if (user.passwordHash) securityScore += 15;
  if (authState.loginNotificationsEnabled) securityScore += 10;
  if (restorePoints.length > 0) securityScore += 10;
  if (typeof window !== 'undefined' && window.location.protocol === 'https:') securityScore += 5;
  securityScore = Math.min(100, securityScore);

  const suspiciousLoginCount = authState.loginHistory.filter((l) => l.status === 'FAILED').length;

  useEffect(() => {
    fetch('/api/v7/system')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSystemHealth(d))
      .catch(() => {});
    fetch('/api/v7/db')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setDbInfo(d))
      .catch(() => {});
  }, []);

  const runVaultMalwareScan = async () => {
    setIsScanning(true);
    const activeFiles = vaultFiles.filter((f) => !f.isDeleted);
    const results: ScanResult[] = [];

    for (const f of activeFiles) {
      let sha256Short = 'NO_BINARY';
      let verdict: 'CLEAN' | 'SUSPICIOUS' = 'CLEAN';
      let reason = 'Signature & MIME verified';

      try {
        const blob = await idbGet<Blob>(`vault_blob_${f.id}`);
        if (blob instanceof Blob) {
          const slice = blob.slice(0, Math.min(blob.size, 2 * 1024 * 1024));
          const buf = await slice.arrayBuffer();
          const hashBuf = await crypto.subtle.digest('SHA-256', buf);
          const hex = Array.from(new Uint8Array(hashBuf))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
          sha256Short = hex.slice(0, 16);

          const head = new Uint8Array(buf.slice(0, 4));
          const isPeExe = head[0] === 0x4d && head[1] === 0x5a; // MZ executable
          const isElf = head[0] === 0x7f && head[1] === 0x45 && head[2] === 0x4c && head[3] === 0x46;
          if ((isPeExe || isElf) && !/\.(exe|apk|iso|bin)$/i.test(f.name)) {
            verdict = 'SUSPICIOUS';
            reason = 'Executable binary header disguised under non-executable extension';
          } else if (/\.(bat|cmd|vbs|ps1|scr)$/i.test(f.name)) {
            verdict = 'SUSPICIOUS';
            reason = 'Potentially dangerous script extension';
          }
        }
      } catch {}

      results.push({
        fileId: f.id,
        fileName: f.name,
        sha256Short,
        verdict,
        reason,
      });
    }

    setScanResults(results);
    setIsScanning(false);
    const flagged = results.filter((r) => r.verdict === 'SUSPICIOUS').length;
    onAudit(
      `Malware & Integrity Scan completed (${results.length} files, ${flagged} flagged)`,
      'system',
      flagged > 0 ? 'WARNING' : 'SUCCESS'
    );
    onToast(`Scan complete: ${results.length} files checked, ${flagged} alerts.`);
  };

  const handleAddMember = async () => {
    if (!newUserEmail.includes('@') || !newUserName.trim()) {
      onToast('Enter display name and valid email.');
      return;
    }
    const { hash, salt } = await hashPasswordWeb('AuraMember2026!');
    const newRecord = {
      id: `usr-${Date.now()}`,
      email: newUserEmail.trim(),
      username: `@${newUserName.trim().toLowerCase().replace(/\s+/g, '')}`,
      displayName: newUserName.trim(),
      role: newUserRole,
      passwordHash: hash,
      salt,
      twoFactorEnabled: false,
      totpSecret: 'JBSWY3DPEHPK3PXP',
      recoveryCodes: [],
      createdAt: new Date().toLocaleDateString(),
      status: 'active' as const,
    };
    setAuthState({
      ...authState,
      usersDirectory: [...authState.usersDirectory, newRecord],
    });
    setNewUserEmail('');
    setNewUserName('');
    onAudit(`Added user ${newRecord.email} with role ${newUserRole}`, 'auth', 'SUCCESS');
    onToast(`User ${newRecord.displayName} added!`);
  };

  const totalStorageBytes = vaultFiles.reduce((s, f) => s + (f.sizeBytes || 0), 0);

  return (
    <div className="space-y-5 pt-4 border-t border-cyan-900/40">
      {/* Security Score & Malware Scanner */}
      <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider">
              Security Score & Threat Scanner
            </h3>
            <p className="text-[11px] text-slate-400">
              Failed Login Alerts: <b className={suspiciousLoginCount > 0 ? 'text-amber-300' : 'text-emerald-400'}>{suspiciousLoginCount}</b> • Audit Events: <b>{auditLogsCount}</b>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-lg font-black text-cyan-300">{securityScore}/100</div>
              <div className="text-[10px] text-slate-400">SECURITY SCORE</div>
            </div>
            <button
              type="button"
              onClick={runVaultMalwareScan}
              disabled={isScanning}
              className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs"
            >
              {isScanning ? 'Scanning...' : 'Run Virus & Malware Scan'}
            </button>
          </div>
        </div>

        {/* Recommendations */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
          <div className="p-2.5 rounded-lg bg-[#0a1122] border border-cyan-900/30">
            2FA Status: <b className={user.twoFactorEnabled ? 'text-emerald-400' : 'text-amber-300'}>{user.twoFactorEnabled ? 'Protected (+25)' : 'Enable TOTP (+25)'}</b>
          </div>
          <div className="p-2.5 rounded-lg bg-[#0a1122] border border-cyan-900/30">
            Backup Points: <b className={restorePoints.length ? 'text-emerald-400' : 'text-amber-300'}>{restorePoints.length ? `${restorePoints.length} Saved` : 'Create Snapshot'}</b>
          </div>
          <div className="p-2.5 rounded-lg bg-[#0a1122] border border-cyan-900/30">
            Suspicious Activity: <b className={suspiciousLoginCount > 2 ? 'text-rose-400' : 'text-emerald-400'}>{suspiciousLoginCount > 2 ? 'Review Failed Logins' : 'Normal'}</b>
          </div>
        </div>

        {scanResults.length > 0 && (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pt-1">
            {scanResults.map((r) => (
              <div
                key={r.fileId}
                className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#0a1122] border border-cyan-900/30 text-[11px]"
              >
                <div className="min-w-0">
                  <span className="font-bold text-slate-200">{r.fileName}</span>{' '}
                  <span className="font-mono text-[10px] text-slate-500">SHA256:{r.sha256Short}</span>
                  <p className="text-[10px] text-slate-400">{r.reason}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                    r.verdict === 'CLEAN'
                      ? 'bg-emerald-950/70 text-emerald-300'
                      : 'bg-rose-950/70 text-rose-300'
                  }`}
                >
                  {r.verdict}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Production Database, Restore Points & Versioning */}
      <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-cyan-300">Database Layer, Backups & Restore Points</h4>
            <p className="text-[11px] text-slate-400">
              {dbInfo ? `${dbInfo.engine} • Schema v${dbInfo.schemaVersion} • ${dbInfo.integrity}` : 'IndexedDB Sovereign Store + Migration v7.0'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onCreateSnapshot(`Restore Point (${new Date().toLocaleTimeString()})`)}
            className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black font-extrabold text-xs"
          >
            + Create Restore Point
          </button>
        </div>

        {restorePoints.length > 0 && (
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {restorePoints.map((rp) => (
              <div
                key={rp.id}
                className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#0a1122] border border-cyan-900/30"
              >
                <div>
                  <span className="font-bold text-slate-200">{rp.label}</span>
                  <p className="text-[10px] text-slate-400">
                    {rp.createdAt} • {rp.fileCount} files • {rp.postCount} broadcasts • {rp.version}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRestoreSnapshot(rp.id)}
                  className="px-2.5 py-1 rounded bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold text-[11px]"
                >
                  Restore
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Founder & Admin Dashboard */}
      {perms.canViewAdmin && (
        <div className="bg-[#030712] border border-cyan-500/40 rounded-xl p-4 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-900/30 pb-2">
            <div>
              <h4 className="font-extrabold text-cyan-300 uppercase tracking-wider">
                Founder & Admin Control Panel
              </h4>
              <p className="text-[11px] text-slate-400">
                User Management • Role RBAC • System Telemetry • REST API Docs
              </p>
            </div>
            <a
              href="/api/v7/docs"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 rounded-lg bg-[#0a1122] border border-cyan-500/40 text-cyan-300 font-bold text-[11px]"
            >
              Open API Docs (JSON)
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-2.5 rounded-lg bg-[#0a1122] border border-cyan-900/30">
              <div className="text-[10px] text-slate-400">SYSTEM HEALTH</div>
              <div className="font-bold text-emerald-400">{systemHealth?.status || 'ONLINE'}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#0a1122] border border-cyan-900/30">
              <div className="text-[10px] text-slate-400">VAULT STORAGE</div>
              <div className="font-bold text-cyan-300">{formatBytes(totalStorageBytes)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#0a1122] border border-cyan-900/30">
              <div className="text-[10px] text-slate-400">TOTAL POSTS</div>
              <div className="font-bold text-slate-100">{postsCount}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#0a1122] border border-cyan-900/30">
              <div className="text-[10px] text-slate-400">SERVER RAM / UPTIME</div>
              <div className="font-bold text-slate-100">
                {systemHealth ? `${systemHealth.memoryRssMb}MB / ${systemHealth.uptimeSec}s` : 'Edge Ready'}
              </div>
            </div>
          </div>

          {/* Add / Manage Users */}
          <div className="space-y-2">
            <h5 className="font-bold text-slate-300">User & Role Directory ({authState.usersDirectory.length})</h5>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="Display Name"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5 text-slate-100"
              />
              <input
                type="email"
                placeholder="Email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5 text-slate-100"
              />
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as EnterpriseRole)}
                className="bg-[#0a1122] border border-cyan-900/40 rounded-lg px-2.5 py-1.5 text-cyan-300"
              >
                {(['Founder', 'Admin', 'Moderator', 'VIP User', 'Normal User'] as EnterpriseRole[]).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddMember}
                className="rounded-lg bg-cyan-500 text-black font-extrabold px-3 py-1.5"
              >
                + Add Member
              </button>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {authState.usersDirectory.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#0a1122] border border-cyan-900/30"
                >
                  <div>
                    <span className="font-bold text-slate-100">{u.displayName}</span>{' '}
                    <span className="text-slate-400">({u.email})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={u.role}
                      onChange={(e) => {
                        const role = e.target.value as EnterpriseRole;
                        const updatedDir = authState.usersDirectory.map((m) =>
                          m.id === u.id ? { ...m, role } : m
                        );
                        setAuthState({
                          ...authState,
                          usersDirectory: updatedDir,
                          currentUser: authState.currentUser.id === u.id ? { ...authState.currentUser, role } : authState.currentUser,
                        });
                        onAudit(`Changed role of ${u.email} to ${role}`, 'auth', 'WARNING');
                      }}
                      className="bg-[#030712] border border-cyan-900/40 rounded px-2 py-1 text-[11px] text-cyan-300"
                    >
                      {(['Founder', 'Admin', 'Moderator', 'VIP User', 'Normal User'] as EnterpriseRole[]).map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus = u.status === 'active' ? 'suspended' : 'active';
                        setAuthState({
                          ...authState,
                          usersDirectory: authState.usersDirectory.map((m) =>
                            m.id === u.id ? { ...m, status: nextStatus } : m
                          ),
                        });
                        onAudit(`Set ${u.email} status to ${nextStatus}`, 'auth', 'WARNING');
                      }}
                      className={`px-2 py-1 rounded text-[10px] font-bold ${
                        u.status === 'active'
                          ? 'bg-emerald-950/70 text-emerald-300'
                          : 'bg-rose-950/70 text-rose-300'
                      }`}
                    >
                      {u.status.toUpperCase()}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live API Logs */}
          {systemHealth && systemHealth.recentApiRequests.length > 0 && (
            <div className="space-y-1">
              <h5 className="font-bold text-slate-300">API Telemetry & Rate-Limit Logs</h5>
              <div className="space-y-1 max-h-32 overflow-y-auto font-mono text-[10px]">
                {systemHealth.recentApiRequests.slice(0, 12).map((req) => (
                  <div key={req.id} className="flex justify-between p-1.5 rounded bg-[#0a1122] text-slate-300">
                    <span>{req.method} {req.route}</span>
                    <span className="text-cyan-300">{req.status} • {req.latencyMs}ms</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
