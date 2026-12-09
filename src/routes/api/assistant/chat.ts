import { createFileRoute } from '@tanstack/react-router';
export const Route=createFileRoute('/api/assistant/chat')({server:{handlers:{POST:async({request})=>{
  try {const {respond}=await import('@/lib/assistant/stream.server');return await respond(request);}
  catch(error){if(error instanceof Response)return error;return Response.json({error:'No se ha podido iniciar la consulta. Comprueba tu sesión y vuelve a intentarlo.'},{status:400});}
}}}});
