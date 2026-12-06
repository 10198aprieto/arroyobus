import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const subSchema = z.object({
  token: z.string().min(20).max(4096),
  stopIds: z.array(z.string().max(20)).max(20).default([]),
  alerts: z.boolean().default(true),
  arrivals: z.boolean().default(true),
});

async function publicClient() {
  return (await import("@/lib/admin/supabase-admin.server")).supabaseAdmin as any;
}

export const saveFcmSubscription = createServerFn({ method: "POST" })
  .inputValidator((d) => subSchema.parse(d))
  .handler(async ({ data }) => {
    const sb = await publicClient();
    const { error } = await sb.rpc("upsert_fcm_subscription", {
      _token: data.token,
      _stop_ids: data.stopIds,
      _alerts: data.alerts,
      _arrivals: data.arrivals,
    });
    if (error) {
      console.error("[push] Firebase subscription save failed", error.message);
      return { ok: false as const, error: "No se han podido guardar las preferencias." };
    }
    return { ok: true as const };
  });

export const deleteFcmSubscription = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().min(20).max(4096) }).parse(d))
  .handler(async ({ data }) => {
    const sb = await publicClient();
    const { error } = await sb.rpc("delete_fcm_subscription", { _token: data.token });
    if (error) {
      console.error("[push] Firebase subscription deletion failed", error.message);
      return { ok: false as const, error: "No se ha podido desactivar este dispositivo." };
    }
    return { ok: true as const };
  });
