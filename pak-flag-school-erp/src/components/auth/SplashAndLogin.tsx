import React, {useEffect, useState} from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {CheckCircle2, Lock, MailCheck, RefreshCw, ShieldCheck, UserCheck} from 'lucide-react';
import {auth, mapFriendlyErrorMessage} from '../../lib/firebase';

interface PublicBranding {
  schoolName: string;
  principalName: string;
  campusPhone: string;
  address: string;
  academicSession: string;
  logoDataUrl: string;
}

export const SplashScreen: React.FC<{
  branding: PublicBranding;
  onComplete: () => void;
}> = ({branding, onComplete}) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 750);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B1F3A] text-white px-6">
      <div className="flex flex-col items-center text-center max-w-md">
        <div className="w-24 h-24 rounded-2xl bg-white p-2 shadow-2xl border-2 border-amber-500 flex items-center justify-center">
          <img
            src={branding.logoDataUrl || '/school-logo.png'}
            alt={branding.schoolName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
        <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          PAK FLAG SCHOOL ERP
        </h1>
        <p className="mt-2 text-sm text-amber-300 font-medium">{branding.schoolName}</p>
        <p className="mt-1 text-xs text-slate-300">
          Academic Session {branding.academicSession} · Principal: {branding.principalName}
        </p>
        <div className="mt-8 w-44 h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-amber-500 w-full transition-all duration-700" />
        </div>
      </div>
    </div>
  );
};

export const LoginScreen: React.FC<{
  branding: PublicBranding;
  pendingVerificationUser?: FirebaseUser | null;
  authError?: string;
  onVerificationReloaded?: (user: FirebaseUser) => void;
  onEnterDemoMode?: () => void;
}> = ({
  branding,
  pendingVerificationUser,
  authError,
  onVerificationReloaded,
  onEnterDemoMode,
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState(branding.principalName || 'Rehan Khan');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (authError) setError(authError);
  }, [authError]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(mapFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (fullName.trim()) {
        localStorage.setItem(`pakflag_pending_name_${cred.user.uid}`, fullName.trim());
      }
      try {
        await sendEmailVerification(cred.user);
        setNotice(
          `Account created for ${cred.user.email}. We sent a verification link to your inbox — click it, then press "I Verified My Email".`,
        );
      } catch {
        setNotice('Account created. Click "Resend Verification Email" if you did not receive a link.');
      }
    } catch (err) {
      setError(mapFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Enter your registered email address first.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice(`Password reset link sent to ${email.trim()}. Check your inbox and spam folder.`);
    } catch (err) {
      setError(mapFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError(mapFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!pendingVerificationUser) return;
    setLoading(true);
    setError('');
    try {
      await pendingVerificationUser.reload();
      if (pendingVerificationUser.emailVerified) {
        onVerificationReloaded?.(pendingVerificationUser);
      } else {
        setError('Email is still not verified. Please click the verification link in your email inbox first.');
      }
    } catch (err) {
      setError(mapFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingVerificationUser) return;
    setLoading(true);
    setError('');
    try {
      await sendEmailVerification(pendingVerificationUser);
      setNotice(`Verification link re-sent to ${pendingVerificationUser.email}.`);
    } catch (err) {
      setError(mapFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Left Institutional Panel */}
      <div className="relative hidden lg:flex flex-col justify-between bg-[#0B1F3A] text-white p-12 overflow-hidden">
        <img
          src="/src/assets/images/school_campus_banner_1795918740676.jpg"
          alt="Pak Flag Public School Campus"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-white p-1.5 shadow-lg border border-amber-400">
            <img
              src={branding.logoDataUrl || '/school-logo.png'}
              alt={branding.schoolName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight">PAK FLAG SCHOOL ERP</div>
            <div className="text-xs text-amber-300 font-medium">{branding.schoolName}</div>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <h2 className="text-3xl font-bold leading-tight text-balance">
            Complete Academic, Financial &amp; Document Management System
          </h2>
          <p className="mt-4 text-sm text-slate-200 leading-relaxed">
            Built for {branding.schoolName}. Powered by Cloud Firestore &amp; Firebase Auth so all student
            records, fees, attendance, exams, staff salaries, and notices stay safely synced across updates and devices.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-6 text-xs text-slate-200">
            <div>
              <div className="text-slate-400">Principal</div>
              <div className="mt-1 font-semibold text-white">{branding.principalName}</div>
            </div>
            <div>
              <div className="text-slate-400">Academic Session</div>
              <div className="mt-1 font-semibold text-white tabular-nums">{branding.academicSession}</div>
            </div>
            <div>
              <div className="text-slate-400">Campus Phone</div>
              <div className="mt-1 font-semibold text-white tabular-nums">{branding.campusPhone}</div>
            </div>
            <div>
              <div className="text-slate-400">Location</div>
              <div className="mt-1 font-semibold text-white">Saleem Khel, Mianwali</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-300">
          {branding.address}
        </div>
      </div>

      {/* Right Auth Panel */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-7 sm:p-9 shadow-sm">
          <div className="flex items-center gap-3 lg:hidden mb-6 pb-5 border-b border-slate-100">
            <img
              src={branding.logoDataUrl || '/school-logo.png'}
              alt={branding.schoolName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-lg border border-slate-200 bg-white object-contain p-1"
            />
            <div>
              <div className="font-bold text-[#0B1F3A] text-base">PAK FLAG SCHOOL ERP</div>
              <div className="text-xs text-slate-500">{branding.schoolName}</div>
            </div>
          </div>

          {pendingVerificationUser ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#0B1F3A]">
                <MailCheck className="w-6 h-6 text-amber-600" />
                <h1 className="text-xl font-bold">Verify Your Email</h1>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Signed in as <strong>{pendingVerificationUser.email}</strong>. To protect school records,
                please verify your email address via the link sent to your inbox, then click below.
              </p>

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-800">
                  {error}
                </div>
              )}
              {notice && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800">
                  {notice}
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={handleCheckVerification}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {loading ? 'Checking...' : 'I Verified My Email — Continue'}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleResendVerification}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Resend Verification Email
              </button>

              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="w-full text-center text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer pt-1"
              >
                Use a different email account
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-[#0B1F3A]">
                  {mode === 'signup' ? (
                    <ShieldCheck className="w-5 h-5 text-amber-600" />
                  ) : (
                    <Lock className="w-5 h-5 text-amber-600" />
                  )}
                  <h1 className="text-lg font-bold">
                    {mode === 'login'
                      ? 'School Portal Sign In'
                      : mode === 'signup'
                        ? 'Create Principal / Staff Account'
                        : 'Reset Account Password'}
                  </h1>
                </div>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-800">
                  {error}
                </div>
              )}
              {notice && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800">
                  {notice}
                </div>
              )}

              {mode === 'login' && (
                <form onSubmit={handleLogin} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="principal@pakflagschool.edu.pk"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          setError('');
                          setNotice('');
                        }}
                        className="text-[11px] font-semibold text-amber-700 hover:underline cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Signing In...' : 'Sign In with Email & Password'}
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogleSignIn}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Continue with Google Account
                  </button>

                  <div className="text-center text-xs text-slate-600 pt-1">
                    First-time Principal setup?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signup');
                        setError('');
                        setNotice('');
                      }}
                      className="font-semibold text-[#0B1F3A] hover:underline cursor-pointer"
                    >
                      Register Email Account
                    </button>
                  </div>
                </form>
              )}

              {mode === 'signup' && (
                <form onSubmit={handleSignup} className="space-y-3.5">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Register your Principal Admin email with Firebase Auth. All records are saved permanently to Cloud Firestore.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="principal@pakflagschool.edu.pk"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password (min 6 characters)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    {loading ? 'Creating Account...' : 'Create Account & Continue'}
                  </button>
                  <div className="text-center text-xs text-slate-600">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError('');
                        setNotice('');
                      }}
                      className="font-semibold text-[#0B1F3A] hover:underline cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}

              {mode === 'reset' && (
                <form onSubmit={handleResetPassword} className="space-y-3.5">
                  <p className="text-xs text-slate-600">
                    Enter your registered email address to receive a Firebase password reset link.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="principal@pakflagschool.edu.pk"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#13315C] disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Sending Reset Link...' : 'Send Password Reset Email'}
                  </button>
                  <div className="text-center text-xs text-slate-600">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError('');
                        setNotice('');
                      }}
                      className="font-semibold text-[#0B1F3A] hover:underline cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}

              {onEnterDemoMode && (
                <button
                  type="button"
                  onClick={onEnterDemoMode}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Open Temporary Demo Sandbox (No Firestore Writes)
                </button>
              )}

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                <span>Session {branding.academicSession}</span>
                <span className="tabular-nums">{branding.campusPhone}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
