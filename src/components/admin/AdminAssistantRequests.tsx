import { useCallback, useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { adminRequests } from '@/lib/assistant/assistant.functions';
import { Button } from '@/components/ui/button';
import { Mail, RefreshCw } from 'lucide-react';
type RequestRow={id:string;name:string;email:string;question:string;status:string;created_at:string};
export default function AdminAssistantRequests(){
 const load=useServerFn(adminRequests);const [rows,setRows]=useState<RequestRow[]>([]);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 const refresh=useCallback(async()=>{setBusy(true);setError('');try{setRows(await load());}catch{setError('No se han podido cargar las consultas.');}finally{setBusy(false);}},[load]);
 useEffect(()=>{void refresh();},[refresh]);
 return <section className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">Consultas del asistente</h2><Button variant="outline" disabled={busy} onClick={()=>void refresh()} aria-label="Actualizar consultas" title="Actualizar consultas"><RefreshCw/></Button></div><p className="text-sm text-muted-foreground">Las últimas 100 consultas, de más reciente a más antigua. Los correos automáticos aún no están activados.</p>{error&&<p role="alert" className="text-destructive">{error}</p>}{!rows.length&&!busy&&<p>No hay consultas pendientes.</p>}{rows.map(row=><article key={row.id} className="space-y-3 border-b border-border py-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">{row.name}</h3><time className="text-xs text-muted-foreground">{new Date(row.created_at).toLocaleString('es-ES')}</time></div><p className="break-words whitespace-pre-wrap text-sm">{row.question}</p><Button asChild variant="outline"><a href={`mailto:${encodeURIComponent(row.email)}?subject=${encodeURIComponent('Tu consulta a ArroyoBus')}`}><Mail/>Responder por correo</a></Button><p className="break-all text-xs text-muted-foreground">{row.email}</p></article>)}</section>;
}
