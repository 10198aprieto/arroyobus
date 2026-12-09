import { expect, mock, test } from 'bun:test';

test('app emails default replies to hola@arroyobus.net and use the hola sender mailbox', async () => {
  let captured: { from?: { address: string }; reply_to?: string; sender_domain?: string } = {};
  mock.module('@lovable.dev/email-js', () => ({
    EmailAPIError: class extends Error {},
    sendLovableEmail: async (message: typeof captured) => { captured = message; },
  }));
  const previous = process.env['LOVABLE_API_KEY'];
  process.env['LOVABLE_API_KEY'] = 'test-credential-not-for-sending';
  try {
    const { sendTemplateEmail } = await import('../src/lib/email-templates/send-email');
    await sendTemplateEmail('assistant-confirmation', 'alex@example.org', { templateData: { name: 'Alex' }, idempotencyKey: 'sender-test' });
    expect(captured.reply_to).toBe('hola@arroyobus.net');
    expect(captured.from?.address.split('@')[0]).toBe('hola');
    // The verified sending-domain identity must remain unchanged.
    expect(captured.sender_domain).toBe('notify.arroyobus.net');
  } finally {
    if (previous === undefined) delete process.env['LOVABLE_API_KEY'];
    else process.env['LOVABLE_API_KEY'] = previous;
    mock.restore();
  }
});