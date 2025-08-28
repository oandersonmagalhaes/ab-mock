'use client';

import { Session } from 'next-auth';
import { useState } from 'react';

export function UserMenu({ session }: { session: Session | null }) {
  const [open, setOpen] = useState(false);

  if (!session?.user) return null;

  return (
    <div className="relative text-right">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
      >
        {session.user.image ? (
          <img
            src={session.user.image}
            alt={session.user.name || ''}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-emerald-800 flex items-center justify-center text-sm font-semibold uppercase">
            {(session.user.name || session.user.email || '?').charAt(0)}
          </div>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 bg-zinc-900 border border-zinc-700 rounded-lg shadow-lg z-20">
            <div className="p-3 border-b border-zinc-700">
              <p className="text-sm font-medium">{session.user.name}</p>
              <p className="text-xs text-zinc-400">{session.user.email}</p>
            </div>
            <a
              href="/auth/signout"
              className="block w-full text-left px-3 py-2 text-sm hover:bg-zinc-800 text-red-400"
            >
              Sign out
            </a>
          </div>
        </>
      )}
    </div>
  );
}
