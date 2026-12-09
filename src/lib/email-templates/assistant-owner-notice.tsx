import { Body, Container, Head, Heading, Html, Preview, Text, Link } from '@react-email/components';
import type { TemplateEntry } from './registry';

interface Props { name?: string; email?: string; question?: string; requestId?: string }
export function AssistantOwnerNotice({ name, email, question, requestId }: Props) {
  return <Html lang="es"><Head /><Preview>Nueva consulta pendiente en el asistente de ArroyoBus.</Preview>
    <Body style={{ backgroundColor: '#ffffff', color: '#171717', fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ maxWidth: '560px', padding: '32px 24px' }}>
        <Heading>Consulta pendiente · ArroyoBus</Heading>
        <Text>Nombre: {name || 'No indicado'}</Text><Text>Correo: {email || 'No indicado'}</Text>
        <Text style={{ whiteSpace: 'pre-wrap' }}>{question || 'Consulta pendiente de revisión.'}</Text>
        <Text>Referencia: {requestId || 'Consultar en Administración'}</Text>
        <Link href="https://arroyobus.net/admin" style={{ color: '#D64032' }}>Ver consultas en Administración</Link>
      </Container>
    </Body></Html>;
}
export const template = {
  component: AssistantOwnerNotice,
  subject: 'Nueva consulta del asistente — ArroyoBus',
  displayName: 'Consulta pendiente para el equipo',
  to: 'hola@arroyobus.net',
  previewData: { name: 'Alex', email: 'alex@example.org', question: 'Necesito ayuda con una ruta.', requestId: 'consulta-ejemplo' },
} satisfies TemplateEntry;