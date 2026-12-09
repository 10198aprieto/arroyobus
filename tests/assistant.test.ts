import { expect,test } from 'bun:test';
import { CONTACT_EMAIL, CONTACT_PHONE, requestSchema, textOf } from '../src/lib/assistant/contracts';
test('unresolved questions use the owner email',()=>expect(CONTACT_EMAIL).toBe('hola@arroyobus.net'));
test('unresolved questions offer the requested phone',()=>expect(CONTACT_PHONE).toBe('+34644869070'));
test('a follow-up requires a name',()=>{expect(requestSchema.safeParse({name:'',email:'viajero@example.org',question:'Consulta de ruta',requestKey:crypto.randomUUID(),consent:true}).success).toBe(false);});
test('a follow-up requires a valid email',()=>{expect(requestSchema.safeParse({name:'Viajero',email:'invalid',question:'Consulta de ruta',requestKey:crypto.randomUUID(),consent:true}).success).toBe(false);});
test('full conversation conversion retains prior text and tool results',()=>{expect(textOf({id:'a',role:'assistant',parts:[{type:'text',text:'Línea Azul'},{type:'dynamic-tool',toolName:'consultar_parada',toolCallId:'t',state:'output-available',input:{query:'1'},output:{stop:'La Flecha'}}]})).toContain('La Flecha');});
