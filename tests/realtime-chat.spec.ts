import { test, expect } from '@playwright/test';

test.describe('Realtime Chat Flow', () => {
  test('Complete flow: Load Chat -> Send Message -> Mock Realtime WebSocket -> Verify UI', async ({ page }) => {
    const MY_USER_ID = 'test-user-id';
    const OTHER_USER_ID = 'other-user-id';
    const CONV_ID = 'conv-123';

    // 1. Mock Authentication
    await page.addInitScript((userId) => {
      const mockSession = {
        access_token: 'fake-jwt-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'fake-refresh-token',
        user: {
          id: userId,
          aud: 'authenticated',
          role: 'authenticated',
          email: 'user@test.com',
          user_metadata: { role: 'job_seeker' },
        },
      };
      window.localStorage.setItem('sb-cgllthcndpakmetixgyq-auth-token', JSON.stringify(mockSession));
    }, MY_USER_ID);

    // 2. Mock profiles API
    await page.route('**/rest/v1/profiles*', async route => {
      await route.fulfill({
        status: 200,
        json: [{ id: OTHER_USER_ID, role: 'employer', company_name: 'Tech Corp', full_name: 'Admin' }]
      });
    });

    // 3. Mock conversations API
    await page.route('**/rest/v1/conversations*', async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          json: [{
            id: CONV_ID,
            participant1_id: MY_USER_ID,
            participant2_id: OTHER_USER_ID,
          }]
        });
      } else if (route.request().method() === 'PATCH') {
        await route.fulfill({ status: 200, json: [] });
      } else {
        await route.continue();
      }
    });

    // 4. Mock initial messages API GET
    await page.route('**/rest/v1/messages?select=*', async route => {
      await route.fulfill({
        status: 200,
        json: [{
          id: 'msg-1',
          sender_id: OTHER_USER_ID,
          content: 'Hello, are you available?',
          created_at: new Date(Date.now() - 60000).toISOString(),
          read_at: new Date().toISOString()
        }]
      });
    });

    // We will save a reference to the WebSocket so we can broadcast to it
    let chatWebSocket: any = null;

    // 5. Intercept Supabase Realtime WebSocket
    await page.routeWebSocket('**/realtime/v1/websocket*', ws => {
      chatWebSocket = ws;
      
      ws.onMessage(frame => {
        const text = typeof frame === 'string' ? frame : frame.toString();
        // Supabase Realtime uses Phoenix Channels. We must reply to phx_join
        if (text.includes('"event":"phx_join"')) {
          try {
            const msg = JSON.parse(text);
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

    // 6. Intercept messages POST
    await page.route('**/rest/v1/messages', async route => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON();
        const newMsgId = 'msg-2-new';
        
        // Fulfill the HTTP request
        await route.fulfill({ status: 201, json: [{ id: newMsgId, ...body }] });

        // Simulate the Supabase Realtime pushing the INSERT event over WebSocket
        if (chatWebSocket) {
          chatWebSocket.send(JSON.stringify({
            // The topic might have a UUID attached in our useRealtimeChannel hook,
            // but the wildcard event format for postgres_changes often omits strictly matching topic if we broadcast correctly.
            // Wait, we can just broadcast the event, but we need to know the topic. 
            // We can just use the broadcast structure. But Phoenix requires the exact topic.
            // Since our useRealtimeChannel appends a random UUID, we can just broadcast to ALL joined topics, 
            // or we can intercept the topic name during phx_join. Let's do that!
          }));
        }
      } else {
        await route.continue();
      }
    });

    // We need to refine the WebSocket mock to capture the topic
    await page.routeWebSocket('**/realtime/v1/websocket*', ws => {
      let currentTopic = '';
      
      ws.onMessage(frame => {
        const text = typeof frame === 'string' ? frame : frame.toString();
        if (text.includes('"event":"phx_join"')) {
          const msg = JSON.parse(text);
          currentTopic = msg.topic;
          ws.send(JSON.stringify({
            topic: msg.topic,
            event: "phx_reply",
            payload: { status: "ok", response: {} },
            ref: msg.ref
          }));
        }
      });

      // Provide a global function to trigger messages from the test
      (global as any).sendRealtimeInsert = (record: any) => {
        ws.send(JSON.stringify({
          topic: currentTopic,
          event: "postgres_changes",
          payload: {
            type: "INSERT",
            table: "messages",
            schema: "public",
            record: record
          },
          ref: null
        }));
      };
    });

    // Intercept POST using page.route, then call our global function
    await page.route('**/rest/v1/messages', async route => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON();
        const record = {
          id: 'msg-new-mocked',
          ...body,
          created_at: new Date().toISOString(),
          read_at: null
        };
        
        // Fulfill POST
        await route.fulfill({ status: 201, json: [record] });

        // Fire Realtime WebSocket event
        if ((global as any).sendRealtimeInsert) {
           setTimeout(() => {
              (global as any).sendRealtimeInsert(record);
           }, 100);
        }
      } else {
        await route.continue();
      }
    });

    // 7. Navigate to Conversation
    await page.goto(`/messages/${CONV_ID}`);
    
    // Verify initial message from GET
    await expect(page.locator('text=Hello, are you available?')).toBeVisible();

    // 8. Type a new message
    const testMessage = 'Yes, I am available for an interview via Realtime Mock!';
    await page.fill('textarea[placeholder="Type a message..."]', testMessage);
    
    // 9. Send the message
    await page.getByRole('button').filter({ has: page.locator('svg.lucide-send') }).click();

    // 10. Verify the message appears in the UI (this PROVES the WebSocket mock worked, 
    // because the UI ONLY updates when the Realtime subscription receives the INSERT event!)
    await expect(page.locator(`text=${testMessage}`)).toBeVisible({ timeout: 5000 });
  });
});
