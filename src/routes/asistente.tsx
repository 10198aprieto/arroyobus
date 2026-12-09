import { createFileRoute, Link } from '@tanstack/react-router';
import AssistantChat from '@/components/assistant/AssistantChat';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
export const Route=createFileRoute('/asistente')({component:AssistantPage,head:()=>({meta:[{title:'Asistente de rutas y líneas — ArroyoBus'},{name:'description',content:'Consulta dudas sobre líneas, rutas y paradas de ArroyoBus y contacta con el equipo cuando necesites ayuda.'},{property:'og:title',content:'Asistente de rutas y líneas — ArroyoBus'},{property:'og:description',content:'Resuelve dudas sobre autobuses con la información de ArroyoBus.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]})});
function AssistantPage(){return <main className="mx-auto max-w-3xl px-4 pb-44 pt-4 text-foreground"><Button asChild variant="ghost"><Link to="/"><ArrowLeft/>Inicio</Link></Button><AssistantChat/></main>}
