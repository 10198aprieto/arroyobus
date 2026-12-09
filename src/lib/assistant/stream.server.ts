import { streamResponse, GatewayError, type ResponsesInputItem } from '@lovable.dev/ai-gateway';
import type { UIMessage, DynamicToolUIPart } from 'ai';
import { authenticatedClient, instructions, executeTool } from './data.server';
import { readMessages, textOf, textSchema } from './contracts';
import type { Json } from '@/integrations/supabase/types';
export async function respond(request:Request) {
  const {client,userId}=await authenticatedClient(request);
  const {text}=textSchema.parse(await request.json());
  const {error:createError}=await client.from('assistant_conversations').upsert({user_id:userId},{onConflict:'user_id',ignoreDuplicates:true});
  if(createError) throw new Error('No se ha podido abrir la conversación.');
  const {data:row,error:lockError}=await client.from('assistant_conversations').update({busy:true}).eq('user_id',userId).eq('busy',false).select('messages').maybeSingle();
  if(lockError) throw new Error('No se ha podido preparar la respuesta.');
  if(!row) return Response.json({error:'Hay una respuesta en curso. Espera antes de volver a enviar.'},{status:409});
  const messages=readMessages(row.messages);
  const user:UIMessage={id:crypto.randomUUID(),role:'user',parts:[{type:'text',text}]};
  const assistant:UIMessage={id:crypto.randomUUID(),role:'assistant',parts:[]};
  messages.push(user);
  const {error:saveUserError}=await client.from('assistant_conversations').update({messages:JSON.parse(JSON.stringify(messages)) as Json[]}).eq('user_id',userId);
  if(saveUserError) { await client.from('assistant_conversations').update({busy:false}).eq('user_id',userId); throw new Error('No se ha podido guardar tu pregunta.'); }
  const encoder=new TextEncoder();
  const body=new ReadableStream<Uint8Array>({async start(controller){
    let connected=true;
    const emit=(value:unknown)=>{if(connected) try{controller.enqueue(encoder.encode(JSON.stringify(value)+'\n'));}catch{connected=false;}};
    emit({type:'start',user,assistant});
    try {
      const input:ResponsesInputItem[]=messages.map(m=>({role:m.role,content:textOf(m)}));
      let completed=false;
      for(let round=0;round<4;round++) {
        const calls:Array<{name:string;arguments:string;call_id:string}>=[];
        const output:ResponsesInputItem[]=[];
        const stream=await streamResponse({model:'openai/gpt-6-astra',instructions:instructions(),input,reasoning:{effort:'low'},tools:[
          {type:'function',name:'consultar_parada',description:'Busca una parada por nombre o número y consulta sus próximos horarios programados.',parameters:{type:'object',properties:{query:{type:'string'}},required:['query'],additionalProperties:false},strict:true},
          {type:'function',name:'pedir_contacto',description:'Cuando una duda de ArroyoBus no se puede resolver con las fuentes, ofrece un formulario de contacto humano.',parameters:{type:'object',properties:{},required:[],additionalProperties:false},strict:true}
        ]});
        for await(const event of stream) {
          if(event.type==='response.output_text.delta' || event.type==='response.refusal.delta') {
            const delta=event.delta;
            const last=assistant.parts.at(-1);
            if(last?.type==='text') last.text+=delta; else assistant.parts.push({type:'text',text:delta});
            emit({type:'message',message:assistant});
          }
          if(event.type==='response.output_item.done') {
            if(event.item.type==='function_call') { calls.push(event.item); output.push(event.item); }
            if(event.item.type==='message') output.push(event.item);
          }
          if(event.type==='response.incomplete') throw new Error('La respuesta no se completó.');
          if(event.type==='response.completed') completed=true;
        }
        if(!completed) throw new Error('La respuesta se interrumpió.');
        if(!calls.length) break;
        input.push(...output); completed=false;
        for(const call of calls){
          const args:unknown=JSON.parse(call.arguments);
          const part:DynamicToolUIPart={type:'dynamic-tool',toolName:call.name,toolCallId:call.call_id,state:'input-available',input:args};
          assistant.parts.push(part);emit({type:'message',message:assistant});
          try {
            const result=await executeTool(call.name,args);
            const finished:DynamicToolUIPart={...part,state:'output-available',output:result}; assistant.parts[assistant.parts.length-1]=finished;
            input.push({type:'function_call_output',call_id:call.call_id,output:JSON.stringify(result)});
          }catch{
            assistant.parts[assistant.parts.length-1]={...part,state:'output-error',errorText:'No se ha podido consultar esta fuente.'};
            input.push({type:'function_call_output',call_id:call.call_id,output:'Fuente no disponible. No inventes información; ofrece contacto.'});
          }
          emit({type:'message',message:assistant});
        }
      }
      if(!completed) throw new Error('No se ha podido completar la consulta.');
      const saved=[...messages,assistant];
      const {error}=await client.from('assistant_conversations').update({messages:JSON.parse(JSON.stringify(saved)) as Json[],busy:false,updated_at:new Date().toISOString()}).eq('user_id',userId);
      if(error) throw new Error('Respuesta recibida, pero no se ha podido guardar.');
      emit({type:'done',messages:saved});
    } catch(error) {
      if(error instanceof GatewayError) console.error('Assistant Gateway failure',{code:error.code,ids:error.ids,outcome:error.outcome});
      emit({type:'error',message:error instanceof GatewayError && error.httpStatus===402 ? 'El asistente no tiene crédito disponible. Puedes contactar con ArroyoBus.' : 'No se ha podido completar o guardar la respuesta. Tu pregunta permanece guardada; no se ha reenviado automáticamente.'});
    } finally {const {error}=await client.from('assistant_conversations').update({busy:false}).eq('user_id',userId); if(error) console.error('Assistant lock release failed'); if(connected) try{controller.close();}catch{ /* The visitor disconnected after generation completed. */ } }
  }});
  return new Response(body,{headers:{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store'}});
}
