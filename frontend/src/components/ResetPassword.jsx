import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { confirmPasswordReset } from '../services/authService';

function formatResetError(err) {
  const data = err?.response?.data;
  if (!data) {
    return 'Unable to reach server. Make sure the backend is running.';
  }
  if (typeof data.detail === 'string') return data.detail;
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    return Array.isArray(val) ? val[0] : String(val);
  }
  return 'Could not reset password. Please try again.';
}

export default function ResetPassword({ uid, token, onBackToLogin, onBackHome }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await confirmPasswordReset({
        uid,
        token,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setSuccess(true);
    } catch (err) {
      setError(formatResetError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-gradient flex flex-col justify-between px-4 py-8 sm:px-6">
      {/* Top Bar */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#111111] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={onBackHome}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-[#DF1111] flex items-center justify-center shadow-xs">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-white/95 block" />
          </span>
          <span className="text-[17px] font-bold tracking-[0.06em] text-[#181818]">
            FOODLY
          </span>
        </button>
      </div>

      {/* Centered Card */}
      <div className="w-full max-w-md mx-auto my-10 bg-white rounded-2xl border border-stone-200/80 shadow-[0_14px_40px_rgba(0,0,0,0.06)] p-7 sm:p-9">
        {success ? (
          <div className="text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#111111] tracking-tight">
                Password updated
              </h1>
              <p className="text-sm text-stone-500 mt-1.5">
                Your password has been reset successfully. You can now sign in with your new password.
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToLogin}
              className="w-full bg-[#DF1111] hover:bg-[#C50E0E] text-white text-sm font-semibold py-3 rounded-lg shadow-[0_4px_14px_rgba(223,17,17,0.25)] transition cursor-pointer"
            >
              Go to Sign In
            </button>
          </div>
        ) : (
          <>
            <div className="text-center mb-7">
              <h1 className="text-2xl sm:text-[1.75rem] font-extrabold text-[#111111] tracking-tight">
                Set a new password
              </h1>
              <p className="text-sm text-stone-500 mt-1.5">
                Enter your new password below to regain access to your account
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  New Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="reset-new-password"
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                    className="w-full bg-white border border-stone-200 rounded-lg pl-10 pr-10 py-3 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-stone-400 focus:ring-2 focus:ring-red-500/10 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Confirm New Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    required
                    className="w-full bg-white border border-stone-200 rounded-lg pl-10 pr-4 py-3 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-stone-400 focus:ring-2 focus:ring-red-500/10 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#DF1111] hover:bg-[#C50E0E] disabled:opacity-60 active:scale-[0.99] text-white text-sm font-semibold py-3 rounded-lg shadow-[0_4px_14px_rgba(223,17,17,0.25)] transition cursor-pointer mt-2"
              >
                {loading ? 'Updating Password...' : 'Reset Password'}
              </button>
            </form>

            <p className="text-center text-xs sm:text-sm text-stone-500 mt-6">
              Remembered your password?{' '}
              <button
                type="button"
                onClick={onBackToLogin}
                className="font-semibold text-[#DF1111] hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </p>
          </>
        )}
      </div>

      <div />
    </div>
  );
}
