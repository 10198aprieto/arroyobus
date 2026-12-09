import { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
const AccountContext=createContext<{session:Session|null;ready:boolean}>({session:null,ready:false});
export function AccountProvider({children}:{children:React.ReactNode}){
 const [session,setSession]=useState<Session|null>(null);const [ready,setReady]=useState(false);
 useEffect(()=>{let live=true;void supabase.auth.getSession().then(({data})=>{if(live){setSession(data.session);setReady(true);}});const {data}=supabase.auth.onAuthStateChange((_event,next)=>{if(live){setSession(next);setReady(true);}});return()=>{live=false;data.subscription.unsubscribe();};},[]);
 return <AccountContext.Provider value={{session,ready}}>{children}</AccountContext.Provider>;
}
export const useAccount=()=>useContext(AccountContext);
