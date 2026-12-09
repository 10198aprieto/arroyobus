import { Body, Container, Head, Heading, Html, Preview, Text, Link } from '@react-email/components';
import type { TemplateEntry } from './registry';

interface Props { name?: string; question?: string; requestId?: string }
const colors = { background: '#ffffff', foreground: '#171717', muted: '#52606b', accent: '#D64032', border: '#ECEFF1' };
export function AssistantConfirmation({ name, question, requestId }: Props) {
  return <Html lang="es"><Head /><Preview>Hemos recibido tu consulta en ArroyoBus.</Preview>
    <Body style={{ backgroundColor: colors.background, color: colors.foreground, fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ maxWidth: '560px', padding: '32px 24px' }}>
        <Text style={{ color: colors.accent, fontWeight: 700 }}>ArroyoBus · Proyecto independiente</Text>
        <Heading>Hemos recibido tu consulta</Heading>
        <Text>Hola{ name ? `, ${name}` : '' }. Tu consulta ha quedado guardada para que el equipo pueda revisarla y responderte en este correo.</Text>
        <Text style={{ borderLeft: `3px solid ${colors.border}`, paddingLeft: '16px', whiteSpace: 'pre-wrap' }}>{question || 'Consulta sobre el transporte de Arroyo de la Encomienda.'}</Text>
        {requestId && <Text style={{ color: colors.muted }}>Referencia: {requestId}</Text>}
        <Text>No podemos garantizar un plazo de respuesta. ArroyoBus es un proyecto independiente, no el operador de transporte ni un servicio de emergencias.</Text>
        <Text>Puedes responder a este correo o escribir a <Link href="mailto:hola@arroyobus.net" style={{ color: colors.accent }}>hola@arroyobus.net</Link>.</Text>
      </Container>
    </Body></Html>;
}
export const template = {
  component: AssistantConfirmation,
  subject: 'Hemos recibido tu consulta — ArroyoBus',
  displayName: 'Confirmación de consulta del asistente',
  previewData: { name: 'Alex', question: '¿Qué línea puedo usar para llegar a La Flecha?', requestId: 'consulta-ejemplo' },
} satisfies TemplateEntry;