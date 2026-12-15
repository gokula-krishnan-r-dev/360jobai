// @refresh reset
import { useEffect, useRef } from 'react';
import { supabase } from '@/db/supabase';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

type PostgresEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*';

interface ChannelListener {
  event: PostgresEvent;
  schema?: string;
  table: string;
  filter?: string;
  callback: (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => void;
}

/**
 * Permanent fix for "cannot add postgres_changes after subscribe()" errors.
 *
 * How it works:
 * - A `useRef` tracks whether the channel has already been set up for this
 *   component instance, so React StrictMode's double-invocation can never
 *   create two subscriptions.
 * - The channel is always torn down synchronously in cleanup before any
 *   re-subscription attempt.
 * - Channel names use `crypto.randomUUID()` so Supabase's internal registry
 *   never returns a stale subscribed channel.
 *
 * Usage:
 *   useRealtimeChannel('my-prefix', [
 *     { event: 'INSERT', table: 'messages', callback: handleInsert },
 *   ]);
 */
export function useRealtimeChannel(
  namePrefix: string | null,
  listeners: ChannelListener[],
  deps: unknown[] = [],
) {
  // True once the channel is successfully created for this effect run.
  // Prevents the StrictMode second-run from creating a duplicate.
  const subscribedRef = useRef(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    // Skip if caller passes null — used to defer subscriptions until after LCP.
    if (!namePrefix) return;

    // Guard: if already subscribed in this effect run, skip.
    if (subscribedRef.current) return;

    // Tear down any leftover channel from a previous run before creating a new one.
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    subscribedRef.current = true;

    const ch = supabase.channel(`${namePrefix}-${crypto.randomUUID()}`);

    // Register all listeners BEFORE calling subscribe().
    for (const { event, schema = 'public', table, filter, callback } of listeners) {
      ch.on(
        'postgres_changes',
        { event, schema, table, ...(filter ? { filter } : {}) },
        callback as Parameters<typeof ch.on>[2],
      );
    }

    ch.subscribe();
    channelRef.current = ch;

    return () => {
      subscribedRef.current = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [namePrefix, ...deps]);
}
