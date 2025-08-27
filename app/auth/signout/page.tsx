'use client';

import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function SignOutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  // If not authenticated, redirect to signin
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'unauthenticated') {
    return null;
  }

  // Show loading while checking session
  if (status === 'loading') {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto"></div>
          <p className="mt-4 text-zinc-400">Loading...</p>
        </div>
      </main>
    );
  }

  const handleSignOut = async () => {
    setIsSigningOut(true);

    try {
      await fetch('/api/auth/user-session', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
    } catch (error) {
      console.error('Error destroying backend session:', error);
    }

    try {
      await signOut({
        redirect: true,
        callbackUrl: '/auth/signin',
      });
    } catch (error) {
      console.error('Error with NextAuth signOut:', error);
      router.push('/auth/signin');
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleCancel = () => {
    router.push('/');
  };

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="bg-zinc-800/50 border border-zinc-800 rounded-xl p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-800 mb-4">
            <svg
              className="w-8 h-8 text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-2">Sign out from ABMock</h1>
        </div>

        {session?.user && (
          <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              {session.user.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name || ''}
                  className="w-12 h-12 rounded-full"
                />
              )}
              <div className="flex-1">
                <p className="font-medium text-sm">{session.user.name}</p>
                <p className="text-xs text-zinc-400">{session.user.email}</p>
              </div>
            </div>
          </div>
        )}

        <p className="text-zinc-400 text-center mb-8">
          Are you sure you want to sign out from your account?
        </p>

        <div className="space-y-3">
          <button
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:opacity-50 
                     rounded-lg px-4 py-3 flex items-center justify-center gap-2 
                     transition-colors disabled:cursor-not-allowed"
          >
            {isSigningOut ? (
              <>
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>Signing out...</span>
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                <span>Confirm Sign Out</span>
              </>
            )}
          </button>

          <button
            onClick={handleCancel}
            disabled={isSigningOut}
            className="w-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 
                     rounded-lg px-4 py-3 transition-colors disabled:opacity-50 
                     disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-zinc-800">
          <p className="text-xs text-center text-zinc-500">
            You can sign in again at any time
          </p>
        </div>
      </div>
    </main>
  );
}
