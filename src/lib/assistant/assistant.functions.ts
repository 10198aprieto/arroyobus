import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { requestSchema, readMessages } from './contracts';
export const getConversation = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context})=>{
  const {data,error}=await context.supabase.from('assistant_conversations').select('messages,busy').eq('user_id',context.userId).maybeSingle();
  if(error) throw new Error('No se ha podido recuperar la conversación.');
  return {messagesJson:JSON.stringify(readMessages(data?.messages)),busy:data?.busy??false};
});
export const submitRequest = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>requestSchema.parse(d)).handler(async({context,data})=>{
  const {data:existing,error:readError}=await context.supabase.from('assistant_requests').select('id').eq('request_key',data.requestKey).maybeSingle();
  if(readError) throw new Error('No se ha podido comprobar la consulta.');
  if(existing) return {id:existing.id,emailSent:false};
  const {data:row,error}=await context.supabase.from('assistant_requests').insert({user_id:context.userId,name:data.name,email:data.email,question:data.question,request_key:data.requestKey}).select('id').single();
  if(error || !row) throw new Error('No se ha podido guardar tu consulta. Conserva el texto y vuelve a intentarlo.');
  return {id:row.id,emailSent:false};
});
export const adminRequests = createServerFn({method:'GET'}).handler(async()=>{
  const {requireAdmin}=await import('@/lib/admin/session.server'); await requireAdmin();
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data,error}=await supabaseAdmin.from('assistant_requests').select('id,name,email,question,status,created_at').order('created_at',{ascending:false}).limit(100);
  if(error) throw new Error('No se han podido cargar las consultas.');
  return data??[];
});
