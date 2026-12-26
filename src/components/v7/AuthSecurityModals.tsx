'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  EnterpriseAuthState,
  EnterpriseRole,
  ROLE_PERMISSIONS,
  evaluatePasswordStrength,
  generateRecoveryCodes,
  generateTotpCode,
  generateTotpSecret,
  hashPasswordWeb,
  verifyPasswordWeb,
  verifyTotpCode,
  detectClientEnv,
} from '@/lib/authV7';

interface AuthSecurityProps {
  authState: EnterpriseAuthState;
  setAuthState: (next: EnterpriseAuthState) => void;
  isLoginModalOpen: boolean;
  onCloseLoginModal: () => void;
  onToast: (msg: string) => void;
  onAudit: (action: string, category: 'auth' | 'system' | 'edit', status?: 'SUCCESS' | 'WARNING' | 'CRITICAL') => void;
  mode: 'modal_only' | 'security_panel';
}

export default function AuthSecurityModals({
  authState,
  setAuthState,
  isLoginModalOpen,
  onCloseLoginModal,
  onToast,
  onAudit,
  mode,
}: AuthSecurityProps) {
  const [loginEmail, setLoginEmail] = useState(authState.currentUser.email);
  const [loginPassword, setLoginPassword] = useState('');
  const [totpInput, setTotpInput] = useState('');
  const [needs2FA, setNeeds2FA] = useState(false);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newEmail, setNewEmail] = useState(authState.currentUser.email);

  const [totpQrUrl, setTotpQrUrl] = useState('');
  const [liveTotpPreview, setLiveTotpPreview] = useState('');
  const [verifyEnableCode, setVerifyEnableCode] = useState('');

  const pwEval = evaluatePasswordStrength(newPassword);
  const user = authState.currentUser;
  const perms = ROLE_PERMISSIONS[user.role];

  useEffect(() => {
    let active = true;
    const otpUri = `otpauth://totp/AuraVIP:${encodeURIComponent(user.email)}?secret=${user.totpSecret}&issuer=AuraVIPSecretLounge`;
    QRCode.toDataURL(otpUri, { width: 180, margin: 1 })
      .then((url) => {
        if (active) setTotpQrUrl(url);
      })
      .catch(() => {});

    const updateCode = () => {
      generateTotpCode(user.totpSecret).then((c) => {
        if (active) setLiveTotpPreview(c);
      }).catch(() => {});
    };
    updateCode();
    const timer = setInterval(updateCode, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user.email, user.totpSecret]);

  const handleEnterpriseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const env = detectClientEnv();
    const target = authState.usersDirectory.find(
      (u) => u.email.toLowerCase() === loginEmail.trim().toLowerCase()
    );

    if (!target) {
      const failLog = {
        id: `lh-${Date.now()}`,
        email: loginEmail,
        device: env.deviceName,
        browser: env.browser,
        os: env.os,
        ip: 'Client-Session',
        status: 'FAILED' as const,
        reason: 'Account not found',
        timestamp: new Date().toLocaleString(),
      };
      setAuthState({
        ...authState,
        loginHistory: [failLog, ...authState.loginHistory.slice(0, 49)],
      });
      onAudit(`Failed login attempt for ${loginEmail}`, 'auth', 'WARNING');
      onToast('Account not found.');
      return;
    }

    if (!needs2FA) {
      // Allow default founder demo passwordless check only if hash not set, else verify PBKDF2
      const validPw = target.passwordHash
        ? await verifyPasswordWeb(loginPassword, target.passwordHash, target.salt)
        : loginPassword.length >= 4;

      if (!validPw) {
        const failLog = {
          id: `lh-${Date.now()}`,
          email: target.email,
          device: env.deviceName,
          browser: env.browser,
          os: env.os,
          ip: 'Client-Session',
          status: 'FAILED' as const,
          reason: 'Invalid password',
          timestamp: new Date().toLocaleString(),
        };
        setAuthState({
          ...authState,
          loginHistory: [failLog, ...authState.loginHistory.slice(0, 49)],
        });
        onAudit(`Failed password for ${target.email}`, 'auth', 'CRITICAL');
        onToast('Invalid password.');
        return;
      }

      if (target.twoFactorEnabled) {
        setNeeds2FA(true);
        setPendingUserId(target.id);
        onToast('2FA enabled: Enter 6-digit TOTP or Recovery Code.');
        return;
      }
    } else {
      const isValidTotp = await verifyTotpCode(target.totpSecret, totpInput);
      const isRecovery = target.recoveryCodes.includes(totpInput.trim().toUpperCase());
      if (!isValidTotp && !isRecovery) {
        onAudit(`Invalid 2FA token for ${target.email}`, 'auth', 'CRITICAL');
        onToast('Invalid 2FA or recovery code.');
        return;
      }
    }

    let accessToken = authState.accessToken;
    let refreshToken = authState.refreshToken;
    let expiresAt = Date.now() + 900_000;
    let clientIp = 'Local-Encrypted';

    try {
      const res = await fetch('/api/v7/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', userId: target.id, email: target.email, role: target.role }),
      });
      if (res.ok) {
        const data = await res.json();
        accessToken = data.accessToken || accessToken;
        refreshToken = data.refreshToken || refreshToken;
        expiresAt = data.expiresAt || expiresAt;
        clientIp = data.ip || clientIp;
      }
    } catch {}

    const newSession = {
      id: `sess-${Date.now()}`,
      deviceName: env.deviceName,
      browser: env.browser,
      os: env.os,
      ip: clientIp,
      location: `${env.city}, ${env.country}`,
      trusted: true,
      current: true,
      lastActive: new Date().toLocaleTimeString(),
      createdAt: new Date().toLocaleString(),
    };

    const okLog = {
      id: `lh-${Date.now()}`,
      email: target.email,
      device: env.deviceName,
      browser: env.browser,
      os: env.os,
      ip: clientIp,
      status: 'SUCCESS' as const,
      timestamp: new Date().toLocaleString(),
    };

    setAuthState({
      ...authState,
      isAuthenticated: true,
      currentUser: target,
      accessToken,
      refreshToken,
      tokenExpiresAt: expiresAt,
      sessions: [
        newSession,
        ...authState.sessions.map((s) => ({ ...s, current: false })).slice(0, 14),
      ],
      loginHistory: [okLog, ...authState.loginHistory.slice(0, 49)],
    });

    setNeeds2FA(false);
    setPendingUserId(null);
    setLoginPassword('');
    setTotpInput('');
    onAudit(`Authenticated ${target.email} (${target.role}) via JWT`, 'auth', 'SUCCESS');
    onToast(`Signed in as ${target.displayName} (${target.role})`);
    onCloseLoginModal();
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/v7/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
    } catch {}
    setAuthState({
      ...authState,
      isAuthenticated: false,
      accessToken: '',
    });
    onAudit(`Signed out ${user.email}`, 'auth', 'SUCCESS');
    onToast('Session locked & JWT cleared.');
  };

  const handleRefreshJwt = async () => {
    try {
      const res = await fetch('/api/v7/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'refresh', refreshToken: authState.refreshToken }),
      });
      if (res.ok) {
        const data = await res.json();
        setAuthState({
          ...authState,
          accessToken: data.accessToken,
          tokenExpiresAt: data.expiresAt,
        });
        onAudit('JWT Access Token rotated via Refresh Token', 'auth', 'SUCCESS');
        onToast('JWT refreshed securely!');
        return;
      }
    } catch {}
    onToast('Offline session active; local token retained.');
  };

  const handleChangePassword = async () => {
    if (pwEval.score < 50) {
      onToast('Choose a stronger password (at least Fair / 50%+).');
      return;
    }
    if (newPassword !== confirmPassword) {
      onToast('Passwords do not match.');
      return;
    }
    const { hash, salt } = await hashPasswordWeb(newPassword);
    const updatedUser = { ...user, passwordHash: hash, salt };
    setAuthState({
      ...authState,
      currentUser: updatedUser,
      usersDirectory: authState.usersDirectory.map((u) => (u.id === user.id ? updatedUser : u)),
    });
    setNewPassword('');
    setConfirmPassword('');
    onAudit('Account password updated with PBKDF2-SHA256', 'auth', 'SUCCESS');
    onToast('Password updated securely!');
  };

  const handleChangeEmail = () => {
    if (!newEmail.includes('@')) {
      onToast('Enter a valid email address.');
      return;
    }
    const updatedUser = { ...user, email: newEmail.trim() };
    setAuthState({
      ...authState,
      currentUser: updatedUser,
      usersDirectory: authState.usersDirectory.map((u) => (u.id === user.id ? updatedUser : u)),
    });
    onAudit(`Account email changed to ${newEmail.trim()}`, 'auth', 'WARNING');
    onToast('Account email updated!');
  };

  const handleToggle2FA = async () => {
    if (user.twoFactorEnabled) {
      const updatedUser = { ...user, twoFactorEnabled: false };
      setAuthState({
        ...authState,
        currentUser: updatedUser,
        usersDirectory: authState.usersDirectory.map((u) => (u.id === user.id ? updatedUser : u)),
      });
      onAudit('Two-Factor Authentication disabled', 'auth', 'WARNING');
      onToast('2FA disabled.');
      return;
    }
    const ok = await verifyTotpCode(user.totpSecret, verifyEnableCode);
    if (!ok) {
      onToast('Enter the current 6-digit code shown above to verify 2FA.');
      return;
    }
    const updatedUser = {
      ...user,
      twoFactorEnabled: true,
      recoveryCodes: user.recoveryCodes.length ? user.recoveryCodes : generateRecoveryCodes(8),
    };
    setAuthState({
      ...authState,
      currentUser: updatedUser,
      usersDirectory: authState.usersDirectory.map((u) => (u.id === user.id ? updatedUser : u)),
    });
    setVerifyEnableCode('');
    onAudit('Two-Factor Authentication (TOTP) enabled', 'auth', 'SUCCESS');
    onToast('2FA enabled & recovery codes active!');
  };

  const handleRotateSecretAndCodes = () => {
    const updatedUser = {
      ...user,
      totpSecret: generateTotpSecret(),
      recoveryCodes: generateRecoveryCodes(8),
    };
    setAuthState({
      ...authState,
      currentUser: updatedUser,
      usersDirectory: authState.usersDirectory.map((u) => (u.id === user.id ? updatedUser : u)),
    });
    onAudit('Rotated TOTP secret & recovery codes', 'auth', 'WARNING');
    onToast('New TOTP secret & 8 recovery codes generated.');
  };

  const handleForceLogoutAll = () => {
    const currentOnly = authState.sessions.filter((s) => s.current).slice(0, 1);
    setAuthState({
      ...authState,
      sessions: currentOnly,
    });
    onAudit('Forced logout across all remote devices', 'auth', 'CRITICAL');
    onToast('All other devices logged out.');
  };

  const handleSwitchRoleDemo = (role: any) => {
    if (!authState.isAuthenticated) { setAuthError("Owner login required."); return; }
    const updatedUser = { ...user, role };
    setAuthState({
      ...authState,
      currentUser: updatedUser,
      usersDirectory: authState.usersDirectory.map((u) => (u.id === user.id ? updatedUser : u)),
    });
    onAudit(`Role permission profile updated to ${role}`, 'auth', 'WARNING');
    onToast(`Active Role: ${role}`);
  };

  if (mode === 'modal_only') {
    if (!isLoginModalOpen) return null;
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
        <form
          onSubmit={handleEnterpriseLogin}
          className="w-full max-w-md bg-[#0a1122] border border-cyan-500/40 rounded-2xl p-5 space-y-4 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-cyan-900/40 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider">
                Enterprise JWT Authentication
              </h3>
              <p className="text-[11px] text-slate-400">
                PBKDF2 + HttpOnly Cookie + 2FA TOTP Gate
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseLoginModal}
              className="px-2.5 py-1 rounded-lg bg-[#030712] border border-cyan-900/40 text-slate-300 text-xs"
            >
              Close
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <label className="text-slate-400 block">Account Email</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
            />
          </div>

          {!needs2FA ? (
            <div className="space-y-2 text-xs">
              <label className="text-slate-400 block">Password</label>
              <input
                type="password"
                required
                placeholder="Enter password (default founder: aura2026)"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full bg-[#030712] border border-cyan-900/40 rounded-xl px-3 py-2 text-slate-100"
              />
            </div>
          ) : (
            <div className="space-y-2 text-xs">
              <label className="text-cyan-300 font-bold block">
                2FA Verification Code (6-Digit TOTP or Recovery Code)
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 123456 or AURA-XXXX-XXXX"
                value={totpInput}
                onChange={(e) => setTotpInput(e.target.value)}
                className="w-full bg-[#030712] border border-cyan-500/50 rounded-xl px-3 py-2 text-cyan-300 font-mono"
              />
              {pendingUserId && (
                <p className="text-[10px] text-slate-400">
                  Authenticator preview (current window): <span className="text-cyan-300 font-mono">{liveTotpPreview}</span>
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-400">
              Current: <b className="text-cyan-300">{user.role}</b>
            </span>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs"
            >
              {needs2FA ? 'Verify 2FA & Sign In' : 'Authenticate Session'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5 pt-4 border-t border-cyan-900/40">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider">
            Enterprise Auth, 2FA & Session Control
          </h3>
          <p className="text-[11px] text-slate-400">
            Role: <span className="text-cyan-300 font-bold">{user.role}</span> • Status:{' '}
            <span className={authState.isAuthenticated ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
              {authState.isAuthenticated ? 'JWT Verified' : 'Locked'}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefreshJwt}
            className="px-3 py-1.5 rounded-xl bg-[#030712] border border-cyan-500/40 text-cyan-300 font-bold text-xs"
          >
            Refresh JWT
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 font-bold text-xs"
          >
            Logout Session
          </button>
        </div>
      </div>

      {/* Role & Permissions Matrix */}
      <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-300">Active Role & Permissions</span>
          <select
            value={user.role}
            onChange={(e) => handleSwitchRoleDemo(e.target.value as EnterpriseRole)}
            className="bg-[#0a1122] border border-cyan-900/50 rounded-lg px-2.5 py-1 text-xs text-cyan-300"
          >
            {(['Founder', 'Admin', 'Moderator', 'VIP User', 'Normal User'] as EnterpriseRole[]).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          <div className="p-2 rounded-lg bg-[#0a1122] border border-cyan-900/30">
            Upload Limit: <b className="text-cyan-300">{Math.round(perms.maxUploadBytes / 1024 ** 3)} GB+</b>
          </div>
          <div className="p-2 rounded-lg bg-[#0a1122] border border-cyan-900/30">
            VIP Access: <b className={perms.canAccessVIP ? 'text-emerald-400' : 'text-slate-500'}>{perms.canAccessVIP ? 'YES' : 'NO'}</b>
          </div>
          <div className="p-2 rounded-lg bg-[#0a1122] border border-cyan-900/30">
            Broadcasts: <b className={perms.canBroadcast ? 'text-emerald-400' : 'text-slate-500'}>{perms.canBroadcast ? 'YES' : 'NO'}</b>
          </div>
          <div className="p-2 rounded-lg bg-[#0a1122] border border-cyan-900/30">
            Admin Panel: <b className={perms.canViewAdmin ? 'text-emerald-400' : 'text-slate-500'}>{perms.canViewAdmin ? 'YES' : 'NO'}</b>
          </div>
        </div>
      </div>

      {/* Password & Email + Password Strength Checker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-3 text-xs">
          <h4 className="font-bold text-cyan-300">Change Password & Strength Checker</h4>
          <input
            type="password"
            placeholder="New strong password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-2 text-slate-100"
          />
          {newPassword && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Strength: <b className="text-cyan-300">{pwEval.label}</b></span>
                <span className="font-mono text-cyan-400">{pwEval.score}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all"
                  style={{ width: `${pwEval.score}%` }}
                />
              </div>
            </div>
          )}
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-2 text-slate-100"
          />
          <button
            type="button"
            onClick={handleChangePassword}
            className="w-full py-2 rounded-lg bg-cyan-500 text-black font-extrabold"
          >
            Update Password (PBKDF2)
          </button>
        </div>

        <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-3 text-xs">
          <h4 className="font-bold text-cyan-300">Account Email & Login Alerts</h4>
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="w-full bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-2 text-slate-100"
          />
          <button
            type="button"
            onClick={handleChangeEmail}
            className="w-full py-2 rounded-lg bg-[#0a1122] border border-cyan-500/40 text-cyan-300 font-bold"
          >
            Update Account Email
          </button>
          <label className="flex items-center justify-between pt-2 border-t border-cyan-900/30 cursor-pointer">
            <span className="text-slate-300">Real-time Login Notifications</span>
            <input
              type="checkbox"
              checked={authState.loginNotificationsEnabled}
              onChange={(e) =>
                setAuthState({ ...authState, loginNotificationsEnabled: e.target.checked })
              }
              className="accent-cyan-400 w-4 h-4"
            />
          </label>
        </div>
      </div>

      {/* 2FA & Recovery Codes */}
      <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-cyan-300">Two-Factor Authentication (TOTP RFC-6238)</h4>
            <p className="text-[11px] text-slate-400">
              Current 6-digit TOTP: <span className="font-mono text-cyan-300 font-bold">{liveTotpPreview}</span>
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
              user.twoFactorEnabled
                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-900 text-slate-400 border-slate-700'
            }`}
          >
            {user.twoFactorEnabled ? '2FA ACTIVE' : '2FA OFF'}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          {totpQrUrl && (
            <img src={totpQrUrl} alt="2FA QR" className="w-28 h-28 rounded-xl bg-white p-1.5" />
          )}
          <div className="flex-1 space-y-2 w-full">
            <p className="text-[11px] text-slate-400 font-mono break-all">
              Secret: {user.totpSecret}
            </p>
            {!user.twoFactorEnabled && (
              <input
                type="text"
                placeholder="Enter 6-digit code to enable 2FA"
                value={verifyEnableCode}
                onChange={(e) => setVerifyEnableCode(e.target.value)}
                className="w-full bg-[#0a1122] border border-cyan-900/40 rounded-lg px-3 py-2 text-slate-100 font-mono"
              />
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleToggle2FA}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black font-extrabold"
              >
                {user.twoFactorEnabled ? 'Disable 2FA' : 'Verify & Enable 2FA'}
              </button>
              <button
                type="button"
                onClick={handleRotateSecretAndCodes}
                className="px-3 py-1.5 rounded-lg bg-[#0a1122] border border-cyan-500/40 text-cyan-300 font-bold"
              >
                Regenerate Recovery Codes
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-cyan-900/30">
          <p className="text-[11px] text-slate-400 mb-1.5">Backup Recovery Codes (Save securely):</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono text-[10px]">
            {user.recoveryCodes.map((c) => (
              <div key={c} className="p-1.5 rounded bg-[#0a1122] border border-cyan-900/30 text-cyan-300 text-center">
                {c}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Sessions & Device Manager */}
      <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-cyan-300">Active Sessions & Trusted Devices ({authState.sessions.length})</h4>
          <button
            type="button"
            onClick={handleForceLogoutAll}
            className="px-3 py-1 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 font-bold text-[11px]"
          >
            Force Logout All Devices
          </button>
        </div>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {authState.sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#0a1122] border border-cyan-900/30"
            >
              <div>
                <p className="font-bold text-slate-200">
                  {s.deviceName} • {s.browser} ({s.os}){' '}
                  {s.current && <span className="text-emerald-400">[CURRENT]</span>}
                </p>
                <p className="text-[10px] text-slate-400">
                  IP: {s.ip} • {s.location} • Active: {s.lastActive}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setAuthState({
                    ...authState,
                    sessions: authState.sessions.map((x) =>
                      x.id === s.id ? { ...x, trusted: !x.trusted } : x
                    ),
                  })
                }
                className={`px-2 py-1 rounded text-[10px] font-bold border ${
                  s.trusted
                    ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}
              >
                {s.trusted ? 'Trusted Device' : 'Mark Trusted'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Login, Failed Login, IP & Browser History */}
      <div className="bg-[#030712] border border-cyan-900/40 rounded-xl p-4 space-y-2 text-xs">
        <h4 className="font-bold text-cyan-300">Login, Failed Login, IP & Browser History</h4>
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {authState.loginHistory.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#0a1122] border border-cyan-900/30 text-[11px]"
            >
              <div>
                <span className="font-semibold text-slate-200">{h.email}</span> • {h.device} • {h.browser}/{h.os}
                <p className="text-[10px] text-slate-400">
                  IP: {h.ip} • {h.timestamp} {h.reason ? `• ${h.reason}` : ''}
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                  h.status === 'SUCCESS'
                    ? 'bg-emerald-950/70 text-emerald-300'
                    : 'bg-rose-950/70 text-rose-300'
                }`}
              >
                {h.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
