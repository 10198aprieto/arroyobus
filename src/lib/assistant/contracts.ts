import { z } from 'zod';
import type { UIMessage } from 'ai';
export const CONTACT_EMAIL = 'hola@arroyobus.net';
export const CONTACT_PHONE = '+34644869070';
export const requestSchema = z.object({ name: z.string().trim().min(2).max(120), email: z.string().trim().email().max(254), question: z.string().trim().min(5).max(4000), requestKey: z.string().uuid(), consent: z.literal(true) });
export const textSchema = z.object({ text: z.string().trim().min(1).max(4000) });
export function textOf(message: UIMessage): string { return message.parts.map(p => p.type === 'text' ? p.text : p.type === 'dynamic-tool' ? `[Consulta ${p.toolName}: ${JSON.stringify(p.state === 'output-available' ? p.output : p.input)}]` : '').join('\n'); }
export function readMessages(value: unknown): UIMessage[] {
  if (!Array.isArray(value)) return [];
  return value.filter((m): m is UIMessage => !!m && typeof m === 'object' && typeof m.id === 'string' && ['user','assistant'].includes(m.role) && Array.isArray(m.parts));
}
