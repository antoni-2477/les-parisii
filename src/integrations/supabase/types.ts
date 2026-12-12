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
        Relationships: []
      }
      liste_attente: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
          unsubscribe_token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
          unsubscribe_token?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
          unsubscribe_token?: string
        }
        Relationships: []
      }
      messages_contact: {
        Row: {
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
      users: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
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
