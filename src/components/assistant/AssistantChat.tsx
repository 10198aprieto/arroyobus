import { Suspense, useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { QueryClient, QueryClientProvider, useSuspenseQuery } from '@tanstack/react-query';
import type { UIMessage, ChatStatus } from 'ai';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { lovable } from '@/integrations/lovable';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from '@/components/ai-elements/prompt-input';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput } from '@/components/ai-elements/tool';
import { LogOut, Mail, Phone, Send } from 'lucide-react';
import { getConversation } from '@/lib/assistant/assistant.functions';
import { CONTACT_EMAIL, CONTACT_PHONE, readMessages, textOf } from '@/lib/assistant/contracts';
import { useAccount } from './AccountProvider';
import ContactRequest from './ContactRequest';
const queries=new QueryClient();
function GoogleMark(){return <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>}
export default function AssistantChat(){
 const {session,ready}=useAccount();const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 async function login(provider:'google'|'lovable'){setBusy(true);setError('');try{const result=await lovable.auth.signInWithOAuth(provider,{redirect_uri:`${window.location.origin}/asistente`});if(result.error)setError('No se ha podido iniciar sesión. Vuelve a intentarlo.');}catch{setError('No se ha podido iniciar sesión.');}finally{setBusy(false);}}
 return <QueryClientProvider client={queries}>
 <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4"><div className="flex items-center gap-3"><img src="/favicon.svg" alt="" className="size-10"/><div><h1 className="font-display text-xl font-bold">Asistente ArroyoBus</h1><p className="text-xs text-muted-foreground">Rutas · Líneas · Paradas</p></div></div>{session&&<Button variant="ghost" size="icon" title="Cerrar sesión" aria-label="Cerrar sesión" disabled={busy} onClick={async()=>{setBusy(true);await queries.cancelQueries();queries.clear();await supabase.auth.signOut();setBusy(false);}}><LogOut/></Button>}</div>
 {!ready?<p role="status" className="py-8">Comprobando tu cuenta…</p>:!session?<div className="mx-auto max-w-sm space-y-5 py-12"><img src="/favicon.svg" alt="ArroyoBus" className="mx-auto size-20"/><h2 className="text-center text-2xl font-bold">¿Qué bus necesitas?</h2><p className="text-center text-sm text-muted-foreground">Entra para consultar y conservar tu conversación en tu cuenta.</p><Button variant="outline" className="assistant-google min-h-11 w-full" disabled={busy} onClick={()=>void login('google')}><GoogleMark/>Continuar con Google</Button><Button variant="outline" className="min-h-11 w-full" disabled={busy} onClick={()=>void login('lovable')}><LovableMark className="size-[18px]"/>Continuar con Lovable</Button>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</div>:<Suspense fallback={<p role="status" className="py-8">Recuperando tu conversación…</p>}><ChatSession key={session.user.id} userId={session.user.id}/></Suspense>}
 <div className="flex flex-wrap gap-2 border-t border-border py-3"><Button asChild variant="ghost" className="min-h-11"><a href={`mailto:${CONTACT_EMAIL}`}><Mail/>Escribir al equipo</a></Button><Button asChild variant="ghost" className="min-h-11"><a href={`tel:${CONTACT_PHONE}`}><Phone/>644 869 070</a></Button></div>
 </QueryClientProvider>;
}
function ChatSession({userId}:{userId:string}){
 const load=useServerFn(getConversation);const {data}=useSuspenseQuery({queryKey:['assistant',userId],queryFn:()=>load(),refetchOnWindowFocus:false,staleTime:Infinity});
 const [messages,setMessages]=useState<UIMessage[]>(()=>readMessages(JSON.parse(data.messagesJson)));const [status,setStatus]=useState<ChatStatus>('ready');const [draft,setDraft]=useState('');const [error,setError]=useState('');const [manualContact,setManualContact]=useState(false);const textarea=useRef<HTMLTextAreaElement>(null);const sending=useRef(false);
 useEffect(()=>{textarea.current?.focus();},[]);
 const question=textOf([...messages].reverse().find(m=>m.role==='user')??{id:'',role:'user',parts:[]});
 const handoff=messages.some(m=>m.parts.some(p=>p.type==='dynamic-tool'&&p.toolName==='pedir_contacto'&&p.state==='output-available'));
 async function send(text:string){if(sending.current||!text.trim())return;sending.current=true;setStatus('submitted');setError('');setDraft('');setMessages(previous=>[...previous,{id:crypto.randomUUID(),role:'user',parts:[{type:'text',text}]}]);textarea.current?.focus();let done=false;
 try {const {data:account}=await supabase.auth.getSession();if(!account.session)throw new Error('Inicia sesión de nuevo.');const response=await fetch('/api/assistant/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${account.session.access_token}`},body:JSON.stringify({text})});if(!response.ok){const body=await response.json();throw new Error(body.error??'No se ha podido consultar el asistente.');}const reader=response.body?.getReader();if(!reader)throw new Error('No se ha recibido una respuesta.');const decoder=new TextDecoder();let buffer='';while(true){const chunk=await reader.read();if(chunk.done)break;buffer+=decoder.decode(chunk.value,{stream:true});const lines=buffer.split('\n');buffer=lines.pop()??'';for(const line of lines){if(!line.trim())continue;const event=JSON.parse(line);if(event.type==='start'){setMessages(previous=>[...previous.slice(0,-1),event.user,event.assistant]);}if(event.type==='message'){setStatus('streaming');setMessages(previous=>previous.map(m=>m.id===event.message.id?event.message:m));}if(event.type==='done'){done=true;setMessages(readMessages(event.messages));queries.setQueryData(['assistant',userId],{messagesJson:JSON.stringify(event.messages),busy:false});}if(event.type==='error')throw new Error(event.message);}}
 if(!done)throw new Error('La respuesta se interrumpió. No se ha reenviado automáticamente.');setStatus('ready');
 }catch(e){setError(e instanceof Error?e.message:'No se ha podido completar la consulta.');setStatus('error');setDraft(text);}finally{sending.current=false;textarea.current?.focus();}}
 const generating=status==='submitted'||status==='streaming';
 return <><Conversation className="h-[52dvh] min-h-64 sm:h-[58dvh]"><ConversationContent className="px-0 py-5">
 {!messages.length&&<div className="space-y-5 py-6"><h2 className="text-2xl font-bold">Vamos a encontrar tu bus.</h2><div className="flex flex-wrap gap-2">{['¿Por dónde pasa la Línea Azul?','¿Cuándo funciona el Búho?','¿Sirve BusCyL en AUVASA?'].map(q=><Button key={q} variant="outline" className="h-auto min-h-11 whitespace-normal text-left" onClick={()=>void send(q)} disabled={generating}>{q}</Button>)}</div></div>}
 {messages.map(message=><Message key={message.id} from={message.role}><MessageContent className={message.role==='user'?'bg-primary text-primary-foreground [&_*]:text-primary-foreground':'bg-transparent p-0 text-foreground'}>{message.parts.map((part,index)=>part.type==='text'?<MessageResponse key={index}>{part.text}</MessageResponse>:part.type==='dynamic-tool'?<Tool key={part.toolCallId} defaultOpen={false}><ToolHeader type="dynamic-tool" toolName={part.toolName} state={part.state} title={part.toolName==='pedir_contacto'?'Consulta al equipo':'Consulta de parada'}/><ToolContent><ToolInput input={part.input}/><ToolOutput output={part.state==='output-available'?part.output:undefined} errorText={part.state==='output-error'?part.errorText:undefined}/></ToolContent></Tool>:null)}</MessageContent></Message>)}
 {status==='submitted'&&<div role="status"><Shimmer>Consultando ArroyoBus…</Shimmer></div>}
 </ConversationContent><ConversationScrollButton/></Conversation>
 {error&&<p role="alert" className="my-3 text-sm text-destructive">{error}</p>}
 {(handoff||manualContact)&&<ContactRequest question={question}/>}
 <PromptInput onSubmit={message=>send(message.text)}><PromptInputTextarea ref={textarea} aria-label="Tu pregunta sobre ArroyoBus" placeholder="¿Dónde subes y a dónde vas?" value={draft} onChange={e=>setDraft(e.target.value)} maxLength={4000}/><PromptInputFooter className="justify-between"><Button type="button" variant="ghost" className="text-xs" onClick={()=>setManualContact(!manualContact)} disabled={generating}>Contactar con el equipo</Button><PromptInputSubmit status={status} disabled={generating||!draft.trim()} aria-label="Enviar pregunta" title="Enviar pregunta" className="size-10 shrink-0">{generating?null:<Send/>}</PromptInputSubmit></PromptInputFooter></PromptInput>
 <p className="py-3 text-xs text-muted-foreground">Puede equivocarse. Comprueba horarios y avisos antes de viajar. No compartas datos personales en el chat.</p></>;
}
