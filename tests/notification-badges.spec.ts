import { test, expect } from '@playwright/test';

test.describe('Realtime Notification Badges', () => {
  test('Unread message badge updates in realtime via WebSocket', async ({ page }) => {
    // 1. Mock Authentication
    await page.addInitScript(() => {
      const mockSession = {
        access_token: 'fake-jwt-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'fake-refresh-token',
        user: {
          id: 'test-user-id',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'user@test.com',
          user_metadata: { role: 'job_seeker' },
        },
      };
      window.localStorage.setItem('sb-cgllthcndpakmetixgyq-auth-token', JSON.stringify(mockSession));
    });

    // 2. Mock profiles API
    await page.route('**/rest/v1/profiles*', async route => {
      await route.fulfill({ status: 200, json: [{ id: 'test-user-id', role: 'job_seeker' }] });
    });

    // 3. Mock notifications API
    await page.route('**/rest/v1/notifications*', async route => {
      await route.fulfill({ status: 200, json: [] });
    });

    // 4. Mock the unread_message_count RPC endpoint
    let rpcCallCount = 0;
    await page.route('**/rest/v1/rpc/unread_message_count', async route => {
      if (route.request().method() === 'POST') {
        rpcCallCount++;
        // First call returns 0, subsequent calls return 1
        const unreadCount = rpcCallCount === 1 ? 0 : 1;
        await route.fulfill({ status: 200, json: unreadCount });
      } else {
        await route.continue();
      }
    });

    // 5. Intercept Supabase Realtime WebSocket
    let chatWebSocket: any = null;
    let currentTopic = '';

    await page.routeWebSocket('**/realtime/v1/websocket*', ws => {
      chatWebSocket = ws;
      ws.onMessage(frame => {
        const text = typeof frame === 'string' ? frame : frame.toString();
        // Respond to phx_join so Supabase client registers as subscribed
        if (text.includes('"event":"phx_join"')) {
          try {
            const msg = JSON.parse(text);
            currentTopic = msg.topic;
            ws.send(JSON.stringify({
              topic: msg.topic,
              event: "phx_reply",
              payload: { status: "ok", response: {} },
              ref: msg.ref
            }));
          } catch (e) {
            console.error('WS Parse Error', e);
          }
        }
      });
    });

    // 6. Navigate to Home
    await page.goto('/');

    // Verify UI is loaded
    await expect(page.locator('header')).toBeVisible();

    // In desktop view, there's a Messages icon link in the header.
    // If the unread count is 0, the badge span inside the link is NOT rendered.
    // Let's ensure there's no badge with "1" initially
    const badgeLocator = page.locator('header a[href="/messages"] span').filter({ hasText: '1' });
    await expect(badgeLocator).toBeHidden();

    // 7. Simulate receiving a new message via Realtime WebSocket
    // We wait a bit to ensure the page has joined the channel
    await page.waitForTimeout(1000);

    expect(chatWebSocket).not.toBeNull();
    
    // Broadcast an INSERT event for messages
    chatWebSocket.send(JSON.stringify({
      topic: currentTopic,
      event: "postgres_changes",
      payload: {
        type: "INSERT",
        table: "messages",
        schema: "public",
        record: {
          id: 'new-mocked-message',
          sender_id: 'other-user',
          content: 'You got a new message!',
          created_at: new Date().toISOString(),
          read_at: null
        }
      },
      ref: null
    }));

    // 8. Verify the badge updates to "1"
    // The client receives the WS event, triggers another call to unread_message_count RPC (which returns 1),
    // and then React updates the UI.
    await expect(badgeLocator).toBeVisible({ timeout: 5000 });
    
    // We can also verify that the RPC was called twice
    expect(rpcCallCount).toBeGreaterThanOrEqual(2);
  });
});
