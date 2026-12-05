import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, RefreshCw, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getAllSettings, updateSetting, resetSetting, DEFAULT_SETTINGS } from "@/lib/admin/settings.functions";

type SettingKey = keyof typeof DEFAULT_SETTINGS;
type Settings = Record<string, { value: string; updated_at: string | null }>;
const FIELDS: Array<{ key: SettingKey; label: string; multiline?: boolean }> = [
  { key: "gtfs_rt_vehicle_positions_url", label: "Posiciones de autobuses · GTFS-RT" },
  { key: "gtfs_rt_trip_updates_url", label: "Actualización de viajes · GTFS-RT" },
  { key: "gtfs_static_url", label: "Archivo de horarios · GTFS" },
  { key: "san_antonio_banner_text", label: "Mensaje de San Antonio", multiline: true },
  { key: "telegram_bot_link", label: "Enlace del bot de Telegram" },
];

export default function AdminSettings() {
  const fetchAll = useServerFn(getAllSettings);
  const save = useServerFn(updateSetting);
  const reset = useServerFn(resetSetting);
  const [data, setData] = useState<Settings | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<SettingKey | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetTarget, setResetTarget] = useState<SettingKey | null>(null);
  const load = useCallback(async () => {
    try { const fresh = await fetchAll(); setData(fresh); setDraft(Object.fromEntries(Object.entries(fresh).map(([key, row]) => [key, row.value]))); }
    catch { setFeedback({ ok: false, text: "No se han podido cargar los ajustes. Vuelve a intentarlo." }); }
  }, [fetchAll]);
  useEffect(() => { void load(); }, [load]);

  const saveField = async (key: SettingKey) => {
    const value = draft[key];
    if (value === undefined || !value.trim()) { setFeedback({ ok: false, text: "El ajuste no puede estar vacío." }); return; }
    setBusy(key); setFeedback(null);
    try {
      const result = await save({ data: { key, value } });
      if (!result.ok) { setFeedback({ ok: false, text: `No se ha guardado el ajuste. ${result.error}` }); return; }
      setData((current) => ({ ...current, [key]: { value, updated_at: new Date().toISOString() } }));
      setFeedback({ ok: true, text: "Ajuste guardado." });
    } catch { setFeedback({ ok: false, text: "No se ha podido guardar el ajuste. Tus cambios siguen en el campo." }); }
    finally { setBusy(null); }
  };
  const resetField = async () => {
    if (!resetTarget) return;
    const key = resetTarget;
    setBusy(key); setFeedback(null);
    try {
      const result = await reset({ data: { key } });
      if (!result.ok) { setFeedback({ ok: false, text: "No se ha podido restablecer el ajuste." }); return; }
      // Refresh only this field; do not discard unsaved changes elsewhere.
      const fresh = await fetchAll();
      const row = fresh[key];
      if (row) { setData((current) => ({ ...current, [key]: row })); setDraft((current) => ({ ...current, [key]: row.value })); }
      setFeedback({ ok: true, text: "Valor predeterminado restablecido." });
    } catch { setFeedback({ ok: false, text: "No se ha podido confirmar el restablecimiento. Vuelve a cargar los ajustes." }); }
    finally { setBusy(null); setResetTarget(null); }
  };

  return <section aria-labelledby="settings-title" className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="settings-title" className="font-display text-xl font-bold">Configuración de ArroyoBus</h2>{!data && <Button variant="outline" onClick={() => void load()}><RefreshCw />Reintentar</Button>}</div>
    {feedback && <p role={feedback.ok ? "status" : "alert"} className={`text-sm ${feedback.ok ? "text-foreground" : "text-destructive"}`}>{feedback.text}</p>}
    {!data && !feedback && <p role="status" className="text-sm text-muted-foreground">Cargando ajustes…</p>}
    {data && <div className="divide-y divide-border">{FIELDS.map((field) => {
      const changed = draft[field.key] !== data[field.key]?.value;
      return <form key={field.key} onSubmit={(e) => { e.preventDefault(); void saveField(field.key); }} className="space-y-3 py-6 first:pt-0">
        <label htmlFor={`setting-${field.key}`} className="block text-sm font-semibold">{field.label}</label>
        {field.multiline ? <Textarea id={`setting-${field.key}`} value={draft[field.key] ?? ""} maxLength={2000} rows={3} disabled={busy !== null} onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })} /> : <Input id={`setting-${field.key}`} value={draft[field.key] ?? ""} maxLength={2000} disabled={busy !== null} onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })} className="min-h-11 font-mono text-xs" />}
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground">{changed ? "Cambios sin guardar" : data[field.key]?.updated_at ? `Actualizado: ${new Date(data[field.key]?.updated_at ?? "").toLocaleString("es-ES")}` : "Valor predeterminado"}</p><div className="flex flex-wrap gap-2"><Button variant="ghost" type="button" className="min-h-11" disabled={busy !== null} onClick={() => setResetTarget(field.key)}><RotateCcw />Restablecer</Button><Button type="submit" variant={changed ? "default" : "outline"} className="min-h-11" disabled={busy !== null || !changed}>{busy === field.key ? <Loader2 className="motion-safe:animate-spin" /> : changed ? <Save /> : <Check />}{changed ? "Guardar" : "Guardado"}</Button></div></div>
      </form>;
    })}</div>}
    <Dialog open={resetTarget !== null} onOpenChange={(open) => { if (!open && !busy) setResetTarget(null); }}><DialogContent><DialogHeader><DialogTitle>¿Restablecer este ajuste?</DialogTitle><DialogDescription>Se recuperará el valor predeterminado y se descartarán los cambios de este campo.</DialogDescription></DialogHeader><p className="text-sm font-semibold">{FIELDS.find((field) => field.key === resetTarget)?.label}</p><DialogFooter className="gap-2"><Button variant="outline" disabled={busy !== null} onClick={() => setResetTarget(null)}>Cancelar</Button><Button disabled={busy !== null} onClick={() => void resetField()}><RotateCcw />Restablecer ajuste</Button></DialogFooter></DialogContent></Dialog>
  </section>;
}
