import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, Eye, EyeOff, KeyRound, Loader2, LogOut, MessageCircle, Radio, Send, Settings2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import AdminAlerts from "@/components/admin/AdminAlerts";
import AdminSettings from "@/components/admin/AdminSettings";
import AdminServices from "@/components/admin/AdminServices";
import AdminAssistantRequests from "@/components/admin/AdminAssistantRequests";
import { adminLogin, adminLogout, adminMe } from "@/lib/admin/auth.functions";
import { sendIncident } from "@/lib/admin/incidents.functions";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [
    { title: "Administración — ArroyoBus" },
    { name: "description", content: "Panel privado de ArroyoBus para gestionar avisos, mensajes, ajustes y servicios de transporte." },
    { property: "og:title", content: "Administración — ArroyoBus" },
    { property: "og:description", content: "Gestión privada de avisos y servicios de ArroyoBus." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
});

function AdminPage() {
  const router = useRouter();
  const me = useServerFn(adminMe);
  const login = useServerFn(adminLogin);
  const logout = useServerFn(adminLogout);
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const checkSession = useCallback(async () => {
    setReady(false); setError("");
    try { const result = await me(); setAuthed(result.authed); }
    catch { setError("No se ha podido comprobar la sesión. Vuelve a intentarlo."); }
    finally { setReady(true); }
  }, [me]);
  useEffect(() => { void checkSession(); }, [checkSession]);

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const result = await login({ data: { username, password } });
      if (!result.ok) { setError(result.error); return; }
      setPassword(""); setAuthed(true); void router.invalidate();
    } catch { setError("No se ha podido iniciar sesión. Comprueba tu conexión y vuelve a intentarlo."); }
    finally { setBusy(false); }
  };
  const onLogout = async () => {
    setBusy(true); setError("");
    try { await logout(); setAuthed(false); setUsername(""); setPassword(""); }
    catch { setError("No se ha podido cerrar la sesión. Vuelve a intentarlo."); }
    finally { setBusy(false); }
  };

  return <div className="min-h-screen bg-background text-foreground">
    <main className={`mx-auto px-4 py-6 pb-32 sm:px-6 sm:py-10 sm:pb-32 ${authed ? "max-w-6xl" : "max-w-4xl"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
        <Button asChild variant="ghost" className="min-h-11 px-0"><Link to="/"><ArrowLeft />ArroyoBus</Link></Button>
        <div className="flex items-center gap-3">{authed && <><span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex"><ShieldCheck className="size-4 text-primary" />Sesión activa</span><Button variant="outline" className="min-h-11" onClick={() => void onLogout()} disabled={busy}>{busy ? <Loader2 className="motion-safe:animate-spin" /> : <LogOut />}Cerrar sesión</Button></>}</div>
      </div>
      <header className="py-7 sm:py-9"><p className="mb-2 text-xs font-semibold uppercase text-primary">ArroyoBus · Administración</p><h1 className="font-display text-3xl font-bold sm:text-4xl">{authed ? "Centro de control" : "Acceso al panel"}</h1><p className="mt-3 text-sm text-muted-foreground">{authed ? "Avisos, comunicación y configuración del servicio." : "Área privada de administración de ArroyoBus."}</p></header>
      {!ready && <div role="status" className="flex items-center gap-3 border-t border-border py-10 text-sm text-muted-foreground"><Loader2 className="size-5 motion-safe:animate-spin" />Comprobando sesión…</div>}
      {ready && !authed && <div className="grid gap-8 border-t border-border pt-8 md:grid-cols-2 md:gap-16">
        <div className="hidden space-y-5 md:block"><ShieldCheck className="size-12 text-primary" /><h2 className="font-display text-2xl font-bold">El servicio, al día.</h2><div className="space-y-4 text-sm text-muted-foreground"><p className="flex items-center gap-3"><AlertTriangle className="size-5 shrink-0" />Avisos y afectaciones del servicio</p><p className="flex items-center gap-3"><MessageCircle className="size-5 shrink-0" />Comunicación con los viajeros</p><p className="flex items-center gap-3"><Settings2 className="size-5 shrink-0" />Configuración y servicios conectados</p></div></div>
        <form onSubmit={onLogin} className="min-w-0 space-y-5" aria-label="Acceso de administración">
          <div className="space-y-2"><label htmlFor="admin-username" className="text-sm font-semibold">Usuario</label><Input id="admin-username" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required disabled={busy} className="min-h-12" /></div>
          <div className="space-y-2"><label htmlFor="admin-password" className="text-sm font-semibold">Contraseña</label><div className="relative"><Input id="admin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={busy} className="min-h-12 pr-12" /><Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1 size-10" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={showPassword} title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></div>
          {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
          <Button type="submit" className="min-h-12 w-full" disabled={busy}>{busy ? <Loader2 className="motion-safe:animate-spin" /> : <KeyRound />}{busy ? "Entrando…" : "Entrar al panel"}</Button>
        </form>
      </div>}
      {ready && authed && <>
        {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
        <Tabs defaultValue="alerts" className="min-w-0">
          <TabsList aria-label="Secciones de administración" className="grid h-auto w-full grid-cols-2 gap-1 rounded-md p-1 sm:grid-cols-5">
            <TabsTrigger value="alerts" className="min-h-11 gap-2"><AlertTriangle className="size-4" />Avisos</TabsTrigger>
            <TabsTrigger value="messages" className="min-h-11 gap-2"><MessageCircle className="size-4" />Mensajes</TabsTrigger>
            <TabsTrigger value="settings" className="min-h-11 gap-2"><Settings2 className="size-4" />Ajustes</TabsTrigger>
            <TabsTrigger value="services" className="min-h-11 gap-2"><Radio className="size-4" />Servicios</TabsTrigger>
            <TabsTrigger value="requests" className="min-h-11 gap-2"><MessageCircle className="size-4" />Consultas</TabsTrigger>
          </TabsList>
          <TabsContent value="alerts" forceMount className="pt-5 data-[state=inactive]:hidden"><AdminAlerts /></TabsContent>
          <TabsContent value="messages" forceMount className="pt-7 data-[state=inactive]:hidden"><QuickMessage /></TabsContent>
          <TabsContent value="settings" forceMount className="pt-7 data-[state=inactive]:hidden"><AdminSettings /></TabsContent>
          <TabsContent value="services" forceMount className="pt-7 data-[state=inactive]:hidden"><AdminServices /></TabsContent>
          <TabsContent value="requests" className="pt-7"><AdminAssistantRequests /></TabsContent>
        </Tabs>
      </>}
    </main>
  </div>;
}

function QuickMessage() {
  const send = useServerFn(sendIncident);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const submit = async () => {
    setBusy(true); setFeedback(null);
    try {
      const result = await send({ data: { text } });
      if (!result.ok) { setFeedback({ ok: false, text: result.error || "No se ha podido enviar el mensaje." }); return; }
      setFeedback({ ok: true, text: "Envío completado." }); setText("");
    } catch { setFeedback({ ok: false, text: "No se ha podido confirmar el envío. Comprueba el canal antes de reintentarlo." }); }
    finally { setBusy(false); setConfirm(false); }
  };
  return <section aria-labelledby="message-title" className="max-w-2xl space-y-5">
    <h2 id="message-title" className="font-display text-xl font-bold">Mensaje rápido</h2>
    <p className="text-sm text-muted-foreground">Envío a Telegram y notificaciones push. Para que aparezca también en la web, publica un aviso en la pestaña Avisos.</p>
    <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) setConfirm(true); }} className="space-y-4">
      <label htmlFor="incident-message" className="block text-sm font-semibold">Mensaje de incidencia</label>
      <Textarea id="incident-message" value={text} onChange={(e) => setText(e.target.value)} maxLength={3500} rows={7} required disabled={busy} placeholder="Línea Roja: desvío por obras hasta las 20:00." />
      <p className="text-right text-xs text-muted-foreground">{text.length}/3500</p>
      {feedback && <p role={feedback.ok ? "status" : "alert"} className={`break-words text-sm ${feedback.ok ? "text-foreground" : "text-destructive"}`}>{feedback.text}</p>}
      <Button type="submit" disabled={busy || !text.trim()} className="min-h-11"><Send />Revisar mensaje</Button>
    </form>
    <Dialog open={confirm} onOpenChange={(open) => { if (!busy) setConfirm(open); }}><DialogContent className="max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>¿Enviar este mensaje?</DialogTitle><DialogDescription>Se intentará difundir en Telegram y a los dispositivos con avisos activados.</DialogDescription></DialogHeader><p className="whitespace-pre-wrap break-words text-sm">{text}</p><DialogFooter className="gap-2"><Button variant="outline" disabled={busy} onClick={() => setConfirm(false)}>Seguir editando</Button><Button disabled={busy} onClick={() => void submit()}>{busy ? <Loader2 className="motion-safe:animate-spin" /> : <Send />}{busy ? "Enviando…" : "Confirmar envío"}</Button></DialogFooter></DialogContent></Dialog>
  </section>;
}
