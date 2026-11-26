import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateUserProfileFields } from '../services/marketplaceService';
import type { UserRole } from '../types/marketplace';

export const LoginPage: React.FC<{ mode?: 'login' | 'register' }> = ({ mode = 'login' }) => {
  const { firebaseUser, profile, signInWithGoogle, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [city, setCity] = useState(profile?.city || 'Bengaluru');
  const [selectedRoles, setSelectedRoles] = useState<Exclude<UserRole, 'admin'>[]>(['buyer', 'seller']);
  const [errorMsg, setErrorMsg] = useState('');

  const toggleRole = (role: Exclude<UserRole, 'admin'>) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? (prev.length > 1 ? prev.filter((r) => r !== role) : prev) : [...prev, role]
    );
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    await updateUserProfileFields(firebaseUser.uid, {
      displayName: displayName.trim() || profile?.displayName || 'ReUseX Member',
      city: city.trim() || 'Bengaluru',
      roles: selectedRoles,
      activeRole: selectedRoles[0],
    });
    await refreshProfile();
    navigate('/dashboard');
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="bg-white border border-[#E4E2DC] rounded-2xl p-8 space-y-6">
        <div>
          <p className="text-xs font-medium text-[#14532D] mb-1">ReUseX Unified Account</p>
          <h1 className="font-display text-2xl font-bold text-[#1A1D1B]">
            {mode === 'register' ? 'Create Your Circular Account' : 'Sign In to ReUseX'}
          </h1>
          <p className="text-sm text-[#5C635E] mt-1">
            One account lets you buy, sell, repair, and resell across unlimited product lifecycles.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">{errorMsg}</div>
        )}

        {!firebaseUser ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={async () => {
                setErrorMsg('');
                try {
                  await signInWithGoogle();
                  if (mode === 'login') navigate('/dashboard');
                } catch (err) {
                  setErrorMsg(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
                }
              }}
              className="w-full py-3 px-4 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] transition-colors"
            >
              Continue with Google
            </button>
            <p className="text-xs text-[#5C635E] text-center">
              {mode === 'login' ? (
                <>New to ReUseX? <Link to="/register" className="text-[#14532D] font-medium hover:underline">Register account</Link></>
              ) : (
                <>Already have an account? <Link to="/login" className="text-[#14532D] font-medium hover:underline">Sign in</Link></>
              )}
            </p>
          </div>
        ) : (
          <form onSubmit={handleCompleteOnboarding} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">Display Name</label>
              <input
                type="text"
                required
                value={displayName || profile?.displayName || ''}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C635E] mb-1">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E4E2DC] rounded-lg"
              />
            </div>
            <div>
              <p className="text-xs font-medium text-[#5C635E] mb-2">Enable Account Roles</p>
              <div className="grid grid-cols-2 gap-2">
                {(['buyer', 'seller', 'reseller', 'repairer'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleRole(r)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium border capitalize transition-colors ${
                      selectedRoles.includes(r)
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-white text-[#1A1D1B] border-[#E4E2DC]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534]"
            >
              Save & Open Dashboard
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
