import type { SendTemplateEmailOptions, SendTemplateEmailResult } from '@/lib/email-templates/send-email';
import { CONTACT_EMAIL } from './contracts';

type Sender = (template: string, recipient: string, options: SendTemplateEmailOptions) => Promise<SendTemplateEmailResult>;
export interface FollowUpRecord { id: string; name: string; email: string; question: string }

// Sends are derived only from the saved account-owned request, not retry payloads.
export async function confirmFollowUp(row: FollowUpRecord, send: Sender) {
  const templateData = { name: row.name, email: row.email, question: row.question, requestId: row.id };
  const results = await Promise.allSettled([
    send('assistant-confirmation', row.email, { templateData, idempotencyKey: `assistant-confirmation-${row.id}`, replyTo: CONTACT_EMAIL }),
    send('assistant-owner-notice', CONTACT_EMAIL, { templateData, idempotencyKey: `assistant-owner-notice-${row.id}`, replyTo: row.email }),
  ]);
  const confirmation = results[0];
  if (confirmation?.status === 'fulfilled' && confirmation.value.sent) return { emailSent: true, emailStatus: 'sent' as const };
  if (confirmation?.status === 'fulfilled') return { emailSent: false, emailStatus: 'suppressed' as const };
  return { emailSent: false, emailStatus: 'unavailable' as const };
}