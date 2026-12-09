import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { submitRequest } from '@/lib/assistant/assistant.functions';
import { requestSchema } from '@/lib/assistant/contracts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Send } from 'lucide-react';
export default function ContactRequest({question}:{question:string}){
 const send=useServerFn(submitRequest);const [name,setName]=useState('');const [email,setEmail]=useState('');const [text,setText]=useState(question);const [consent,setConsent]=useState(false);const [key]=useState(()=>crypto.randomUUID());const [busy,setBusy]=useState(false);const [saved,setSaved]=useState(false);const [emailSent,setEmailSent]=useState(false);const [error,setError]=useState('');
 if(saved)return <p role="status" className="border-l-4 border-primary pl-3 text-sm">Consulta guardada para el equipo de ArroyoBus. {emailSent?'Se ha enviado un correo de confirmación; revisa también la carpeta de spam.':'No se ha podido enviar la confirmación por correo, pero tu consulta está guardada.'} Si lo prefieres, escribe a hola@arroyobus.net.</p>;
 return <form aria-label="Consulta para el equipo" className="my-4 space-y-3 border-t border-border pt-4" onSubmit={async e=>{e.preventDefault();setError('');const parsed=requestSchema.safeParse({name,email,question:text,requestKey:key,consent});if(!parsed.success){setError('Completa tu nombre, un correo válido y acepta el uso de tus datos para responder.');return;}setBusy(true);try{const result=await send({data:parsed.data});setEmailSent(result.emailSent);setSaved(true);}catch{setError('No se ha podido guardar la consulta. Conserva tus datos y vuelve a intentarlo.');}finally{setBusy(false);}}}>
 <h3 className="font-semibold">Que lo revise el equipo</h3>
 <div><label htmlFor="assistant-contact-name" className="block text-sm">Nombre</label><Input id="assistant-contact-name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/></div>
 <div><label htmlFor="assistant-contact-email" className="block text-sm">Correo electrónico</label><Input id="assistant-contact-email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/></div>
 <div><label htmlFor="assistant-contact-question" className="block text-sm">Tu consulta</label><Textarea id="assistant-contact-question" value={text} onChange={e=>setText(e.target.value)} required maxLength={4000}/></div>
 <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required className="mt-0.5"/>Acepto que ArroyoBus use mi nombre, correo y consulta para responderme, según su política de privacidad.</label>
 <Link to="/politica-privacidad" className="text-xs text-primary underline">Política de privacidad</Link>
 <p className="text-xs text-muted-foreground">Guardaremos tu consulta e intentaremos enviarte una confirmación por correo. No podemos garantizar un plazo de respuesta.</p>
 {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
 <Button disabled={busy} className="min-h-11" type="submit"><Send/>{busy?'Guardando…':'Enviar consulta al equipo'}</Button>
 </form>;
}
