import { expect, test } from 'bun:test';
import { confirmFollowUp } from '../src/lib/assistant/confirmation.server';
import type { SendTemplateEmailOptions } from '../src/lib/email-templates/send-email';
const request = { id: 'event-123', name: 'Alex', email: 'alex@example.org', question: '¿Cómo llego a La Flecha?' };

test('confirmation goes to the saved contact email and owner notice to hola@arroyobus.net', async () => {
  const calls: { template: string; recipient: string; options: SendTemplateEmailOptions }[] = [];
  const result = await confirmFollowUp(request, async (template, recipient, options) => {
    calls.push({template, recipient, options}); return {sent: true};
  });
  expect(calls.map(c=>[c.template,c.recipient])).toEqual([
    ['assistant-confirmation','alex@example.org'],['assistant-owner-notice','hola@arroyobus.net'],
  ]);
  expect(result.emailSent).toBe(true);
});
test('retries use the same event-specific key for each template', async () => {
  const keys: (string | undefined)[] = [];
  const send = async (_template: string, _recipient: string, options: SendTemplateEmailOptions) => {
    keys.push(options.idempotencyKey); return {sent: true as const};
  };
  await confirmFollowUp(request, send); await confirmFollowUp(request, send);
  expect(keys).toEqual(['assistant-confirmation-event-123','assistant-owner-notice-event-123','assistant-confirmation-event-123','assistant-owner-notice-event-123']);
});
test('sending failure never reports a sent confirmation or fails the saved request', async () => {
  expect(await confirmFollowUp(request, async () => { throw new Error('Domain verification pending'); })).toEqual({emailSent:false,emailStatus:'unavailable'});
});
test('suppression is respected without retrying the recipient', async () => {
  let confirmationCalls = 0;
  const result = await confirmFollowUp(request, async (template) => {
    if(template==='assistant-confirmation') { confirmationCalls++; return {sent:false,reason:'recipient_suppressed'}; }
    return {sent:true};
  });
  expect(confirmationCalls).toBe(1); expect(result).toEqual({emailSent:false,emailStatus:'suppressed'});
});