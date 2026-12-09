export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          created_at: string
          id: string
          meta: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          meta?: Json | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          meta?: Json | null
        }
        Relationships: []
      }
      air_quality_cache: {
        Row: {
          categoria: string | null
          co_mg_m3: number | null
          created_at: string
          estacion: string
          fecha_dato: string
          id: string
          indice: number | null
          latitud: number | null
          longitud: number | null
          no_ug_m3: number | null
          no2_ug_m3: number | null
          o3_ug_m3: number | null
          pm10_ug_m3: number | null
          pm25_ug_m3: number | null
          provincia: string | null
          so2_ug_m3: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          co_mg_m3?: number | null
          created_at?: string
          estacion: string
          fecha_dato: string
          id?: string
          indice?: number | null
          latitud?: number | null
          longitud?: number | null
          no_ug_m3?: number | null
          no2_ug_m3?: number | null
          o3_ug_m3?: number | null
          pm10_ug_m3?: number | null
          pm25_ug_m3?: number | null
          provincia?: string | null
          so2_ug_m3?: number | null
          updated_at?: string
        }
        Update: {
          categoria?: string | null
          co_mg_m3?: number | null
          created_at?: string
          estacion?: string
          fecha_dato?: string
          id?: string
          indice?: number | null
          latitud?: number | null
          longitud?: number | null
          no_ug_m3?: number | null
          no2_ug_m3?: number | null
          o3_ug_m3?: number | null
          pm10_ug_m3?: number | null
          pm25_ug_m3?: number | null
          provincia?: string | null
          so2_ug_m3?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      assistant_conversations: {
        Row: {
          busy: boolean
          messages: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          busy?: boolean
          messages?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          busy?: boolean
          messages?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      assistant_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          question: string
          request_key: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          question: string
          request_key: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          question?: string
          request_key?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      fcm_subscriptions: {
        Row: {
          arrival_minutes: number
          created_at: string
          id: string
          notified: NonNullable<Json>
          notify_alerts: boolean
          notify_arrivals: boolean
          stop_ids: string[]
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrival_minutes?: number
          created_at?: string
          id?: string
          notified?: NonNullable<Json>
          notify_alerts?: boolean
          notify_arrivals?: boolean
          stop_ids?: string[]
          token: string
          updated_at?: string
        }
        Update: {
          arrival_minutes?: number
          created_at?: string
          id?: string
          notified?: NonNullable<Json>
          notify_alerts?: boolean
          notify_arrivals?: boolean
          stop_ids?: string[]
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          arrival_minutes: number
          auth: string
          created_at: string
          endpoint: string
          id: string
          notified: NonNullable<Json>
          notify_alerts: boolean
          notify_arrivals: boolean
          p256dh: string
          stop_ids: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrival_minutes?: number
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          notified?: NonNullable<Json>
          notify_alerts?: boolean
          notify_arrivals?: boolean
          p256dh: string
          stop_ids?: string[]
          updated_at?: string
        }
        Update: {
          arrival_minutes?: number
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          notified?: NonNullable<Json>
          notify_alerts?: boolean
          notify_arrivals?: boolean
          p256dh?: string
          stop_ids?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      service_alerts: {
        Row: {
          active: boolean
          cause: string
          created_at: string
          description: string
          effect: string
          ends_at: string | null
          header: string
          id: string
          notifications_scheduled: boolean
          route_ids: string[]
          starts_at: string
          stop_ids: string[]
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          cause?: string
          created_at?: string
          description?: string
          effect?: string
          ends_at?: string | null
          header: string
          id?: string
          notifications_scheduled?: boolean
          route_ids?: string[]
          starts_at?: string
          stop_ids?: string[]
          updated_at?: string
          url?: string | null
        }
        Update: {
          active?: boolean
          cause?: string
          created_at?: string
          description?: string
          effect?: string
          ends_at?: string | null
          header?: string
          id?: string
          notifications_scheduled?: boolean
          route_ids?: string[]
          starts_at?: string
          stop_ids?: string[]
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      site_visit_stats: {
        Row: {
          id: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          total?: number
          updated_at?: string
        }
        Update: {
          id?: number
          total?: number
          updated_at?: string
        }
        Relationships: []
      }
      telegram_alert_notified: {
        Row: {
          alert_id: string
          chat_id: number
          id: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          chat_id: number
          id?: string
          sent_at?: string
        }
        Update: {
          alert_id?: string
          chat_id?: number
          id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_alert_notified_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "service_alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_favorites: {
        Row: {
          alias: string | null
          chat_id: number
          created_at: string
          id: string
          stop_id: string
        }
        ComputedFields: never
        Insert: {
          alias?: string | null
          chat_id: number
          created_at?: string
          id?: string
          stop_id: string
        }
        Update: {
          alias?: string | null
          chat_id?: number
          created_at?: string
          id?: string
          stop_id?: string
        }
        Relationships: []
      }
      telegram_processed_updates: {
        Row: {
          processed_at: string
          update_id: number
        }
        ComputedFields: never
        Insert: {
          processed_at?: string
          update_id: number
        }
        Update: {
          processed_at?: string
          update_id?: number
        }
        Relationships: []
      }
      telegram_reminders: {
        Row: {
          active: boolean
          chat_id: number
          created_at: string
          hour: number
          id: string
          last_sent_date: string | null
          minute: number
          stop_id: string
          weekdays: number[]
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          chat_id: number
          created_at?: string
          hour: number
          id?: string
          last_sent_date?: string | null
          minute: number
          stop_id: string
          weekdays?: number[]
        }
        Update: {
          active?: boolean
          chat_id?: number
          created_at?: string
          hour?: number
          id?: string
          last_sent_date?: string | null
          minute?: number
          stop_id?: string
          weekdays?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "telegram_reminders_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "telegram_users"
            referencedColumns: ["chat_id"]
          },
        ]
      }
      telegram_subscriptions: {
        Row: {
          active: boolean
          chat_id: number
          created_at: string
          id: string
          last_notified_at: string | null
          last_notified_trip_id: string | null
          route_id: string | null
          stop_id: string
          threshold_minutes: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          chat_id: number
          created_at?: string
          id?: string
          last_notified_at?: string | null
          last_notified_trip_id?: string | null
          route_id?: string | null
          stop_id: string
          threshold_minutes: number
        }
        Update: {
          active?: boolean
          chat_id?: number
          created_at?: string
          id?: string
          last_notified_at?: string | null
          last_notified_trip_id?: string | null
          route_id?: string | null
          stop_id?: string
          threshold_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "telegram_subscriptions_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "telegram_users"
            referencedColumns: ["chat_id"]
          },
        ]
      }
      telegram_users: {
        Row: {
          alerts_opt_in: boolean
          chat_id: number
          created_at: string
          first_name: string | null
          language_code: string | null
          last_seen_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          alerts_opt_in?: boolean
          chat_id: number
          created_at?: string
          first_name?: string | null
          language_code?: string | null
          last_seen_at?: string
          username?: string | null
        }
        Update: {
          alerts_opt_in?: boolean
          chat_id?: number
          created_at?: string
          first_name?: string | null
          language_code?: string | null
          last_seen_at?: string
          username?: string | null
        }
        Relationships: []
      }
      wrapped_counts: {
        Row: {
          day: string
          key: string
          kind: string
          n: number
        }
        ComputedFields: never
        Insert: {
          day?: string
          key: string
          kind: string
          n?: number
        }
        Update: {
          day?: string
          key?: string
          kind?: string
          n?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_fcm_subscription: { Args: { _token: string }; Returns: undefined }
      delete_push_subscription: {
        Args: { _endpoint: string }
        Returns: undefined
      }
      get_site_visits: { Args: Record<PropertyKey, never>; Returns: number }
      get_wrapped_stats: {
        Args: { _from: string; _to: string }
        Returns: {
          first_day: string
          key: string
          kind: string
          last_day: string
          total: number
        }[]
      }
      increment_site_visits: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      track_wrapped_event: {
        Args: { _key: string; _kind: string }
        Returns: undefined
      }
      upsert_fcm_subscription: {
        Args: {
          _alerts: boolean
          _arrivals: boolean
          _stop_ids: string[]
          _token: string
        }
        Returns: undefined
      }
      upsert_push_subscription: {
        Args: {
          _alerts: boolean
          _arrivals: boolean
          _auth: string
          _endpoint: string
          _p256dh: string
          _stop_ids: string[]
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
