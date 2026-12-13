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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      abonnes_instagram: {
        Row: {
          abonnes: number
          created_at: string
          id: string
          releve_le: string
        }
        ComputedFields: never
        Insert: {
          abonnes: number
          created_at?: string
          id?: string
          releve_le?: string
        }
        Update: {
          abonnes?: number
          created_at?: string
          id?: string
          releve_le?: string
        }
        Relationships: []
      }
      commandes: {
        Row: {
          amount_total: number
          carrier: string | null
          confirmation_sent_at: string | null
          created_at: string
          currency: string
          customer_email: string | null
          customer_name: string | null
          email_sent_at: string | null
          environment: string
          hors_stock: boolean
          id: string
          langue: string
          order_number: number
          product_id: string
          quantity: number
          series_end: number | null
          series_start: number | null
          shipped_at: string | null
          shipping_address: NonNullable<Json>
          shipping_amount: number
          shipping_method: string | null
          status: string
          stripe_session_id: string
          tracking_number: string | null
        }
        ComputedFields: never
        Insert: {
          amount_total?: number
          carrier?: string | null
          confirmation_sent_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          email_sent_at?: string | null
          environment: string
          hors_stock?: boolean
          id?: string
          langue?: string
          order_number?: number
          product_id?: string
          quantity?: number
          series_end?: number | null
          series_start?: number | null
          shipped_at?: string | null
          shipping_address?: NonNullable<Json>
          shipping_amount?: number
          shipping_method?: string | null
          status?: string
          stripe_session_id: string
          tracking_number?: string | null
        }
        Update: {
          amount_total?: number
          carrier?: string | null
          confirmation_sent_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          email_sent_at?: string | null
          environment?: string
          hors_stock?: boolean
          id?: string
          langue?: string
          order_number?: number
          product_id?: string
          quantity?: number
          series_end?: number | null
          series_start?: number | null
          shipped_at?: string | null
          shipping_address?: NonNullable<Json>
          shipping_amount?: number
          shipping_method?: string | null
          status?: string
          stripe_session_id?: string
          tracking_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commandes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "stock"
            referencedColumns: ["product_id"]
          },
        ]
      }
      indicateurs_hebdo: {
        Row: {
          abonnes_instagram: number
          created_at: string
          id: string
          part_instagram: number
          retours_mois: number
          semaine: string
          visites: number
        }
        ComputedFields: never
        Insert: {
          abonnes_instagram: number
          created_at?: string
          id?: string
          part_instagram: number
          retours_mois?: number
          semaine: string
          visites: number
        }
        Update: {
          abonnes_instagram?: number
          created_at?: string
          id?: string
          part_instagram?: number
          retours_mois?: number
          semaine?: string
          visites?: number
        }
        Relationships: []
      }
      liste_attente: {
        Row: {
          confirmation_sent_at: string | null
          confirmation_token: string
          confirmed_at: string | null
          created_at: string
          email: string
          id: string
          langue: string
          source: string
          unsubscribe_token: string
        }
        ComputedFields: never
        Insert: {
          confirmation_sent_at?: string | null
          confirmation_token?: string
          confirmed_at?: string | null
          created_at?: string
          email: string
          id?: string
          langue?: string
          source?: string
          unsubscribe_token?: string
        }
        Update: {
          confirmation_sent_at?: string | null
          confirmation_token?: string
          confirmed_at?: string | null
          created_at?: string
          email?: string
          id?: string
          langue?: string
          source?: string
          unsubscribe_token?: string
        }
        Relationships: []
      }
      messages_contact: {
        Row: {
          commande_id: string | null
          created_at: string
          email: string
          id: string
          message: string
          notified_at: string | null
          numero_commande: string | null
          prenom: string
          replied_at: string | null
          reply_body: string | null
          sujet: string
        }
        ComputedFields: never
        Insert: {
          commande_id?: string | null
          created_at?: string
          email: string
          id?: string
          message: string
          notified_at?: string | null
          numero_commande?: string | null
          prenom: string
          replied_at?: string | null
          reply_body?: string | null
          sujet: string
        }
        Update: {
          commande_id?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          notified_at?: string | null
          numero_commande?: string | null
          prenom?: string
          replied_at?: string | null
          reply_body?: string | null
          sujet?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_contact_commande_id_fkey"
            columns: ["commande_id"]
            isOneToOne: false
            referencedRelation: "commandes"
            referencedColumns: ["id"]
          },
        ]
      }
      objectifs_reglages: {
        Row: {
          date_cible: string
          date_lancement: string
          id: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          date_cible?: string
          date_lancement?: string
          id?: boolean
          updated_at?: string
        }
        Update: {
          date_cible?: string
          date_lancement?: string
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          action: string
          attempts: number
          created_at: string
          ip_hash: string
          updated_at: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          action: string
          attempts?: number
          created_at?: string
          ip_hash: string
          updated_at?: string
          window_start: string
        }
        Update: {
          action?: string
          attempts?: number
          created_at?: string
          ip_hash?: string
          updated_at?: string
          window_start?: string
        }
        Relationships: []
      }
      stock: {
        Row: {
          empty_alert_sent_at: string | null
          initial_quantity: number
          low_alert_sent_at: string | null
          product_id: string
          quantity: number
          sold: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          empty_alert_sent_at?: string | null
          initial_quantity?: number
          low_alert_sent_at?: string | null
          product_id: string
          quantity?: number
          sold?: number
          updated_at?: string
        }
        Update: {
          empty_alert_sent_at?: string | null
          initial_quantity?: number
          low_alert_sent_at?: string | null
          product_id?: string
          quantity?: number
          sold?: number
          updated_at?: string
        }
        Relationships: []
      }
      tests_achat: {
        Row: {
          appareil: string
          created_at: string
          date_test: string
          duree_secondes: number
          id: string
          prenom: string
          remarque: string
          reussi: boolean
        }
        ComputedFields: never
        Insert: {
          appareil?: string
          created_at?: string
          date_test: string
          duree_secondes: number
          id?: string
          prenom: string
          remarque?: string
          reussi: boolean
        }
        Update: {
          appareil?: string
          created_at?: string
          date_test?: string
          duree_secondes?: number
          id?: string
          prenom?: string
          remarque?: string
          reussi?: boolean
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_stock_alerts: {
        Args: { _product: string }
        Returns: {
          alert_key: string
          alert_kind: string
          remaining: number
        }[]
      }
      consume_rate_limit: {
        Args: { _action: string; _ip_hash: string; _limit: number }
        Returns: boolean
      }
      decrement_stock: {
        Args: { _product: string; _qty: number }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      join_waitlist: {
        Args: { _email: string; _lang: string; _source: string }
        Returns: {
          confirm_token: string
          confirmed: boolean
          send_confirmation: boolean
          subscriber_email: string
          subscriber_id: string
          unsub_token: string
        }[]
      }
      purge_retention: { Args: Record<PropertyKey, never>; Returns: undefined }
      sell_stock: { Args: { _product: string; _qty: number }; Returns: number }
      sell_stock_numbered: {
        Args: { _product: string; _qty: number }
        Returns: {
          first_no: number
          last_no: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
