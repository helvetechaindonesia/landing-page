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
      activity_logs: {
        Row: {
          actor: string
          created_at: string
          id: string
          module: string
          summary: string
          timestamp_label: string
        }
        ComputedFields: never
        Insert: {
          actor: string
          created_at?: string
          id: string
          module: string
          summary: string
          timestamp_label: string
        }
        Update: {
          actor?: string
          created_at?: string
          id?: string
          module?: string
          summary?: string
          timestamp_label?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          category: string
          category_label: string
          edition: string
          file_url: string
          format: string
          id: string
          key_points: NonNullable<Json>
          sort_order: number
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          category_label: string
          edition: string
          file_url?: string
          format: string
          id: string
          key_points?: NonNullable<Json>
          sort_order?: number
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          category_label?: string
          edition?: string
          file_url?: string
          format?: string
          id?: string
          key_points?: NonNullable<Json>
          sort_order?: number
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      genesis_archive: {
        Row: {
          badge: string
          category: string
          code: string
          description: string
          file_url: string
          id: string
          image_url: string
          product_line: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badge: string
          category: string
          code: string
          description: string
          file_url?: string
          id: string
          image_url?: string
          product_line: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          badge?: string
          category?: string
          code?: string
          description?: string
          file_url?: string
          id?: string
          image_url?: string
          product_line?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      license_tiers: {
        Row: {
          code: string
          description: string
          highlights: NonNullable<Json>
          icon: string
          id: string
          license_name: string
          product_type: string
          sort_order: number
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          description: string
          highlights?: NonNullable<Json>
          icon?: string
          id: string
          license_name: string
          product_type: string
          sort_order?: number
          tagline: string
          updated_at?: string
        }
        Update: {
          code?: string
          description?: string
          highlights?: NonNullable<Json>
          icon?: string
          id?: string
          license_name?: string
          product_type?: string
          sort_order?: number
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      partners: {
        Row: {
          code: string
          id: string
          name: string
          sector: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id: string
          name: string
          sector: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          id?: string
          name?: string
          sector?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      policy_principles: {
        Row: {
          code: string
          content: string
          icon: string
          id: string
          notes: NonNullable<Json>
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          content: string
          icon?: string
          id: string
          notes?: NonNullable<Json>
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          code?: string
          content?: string
          icon?: string
          id?: string
          notes?: NonNullable<Json>
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          badge: string
          code: string
          description: string
          features: NonNullable<Json>
          icon: string
          id: string
          image_url: string
          landing_cms: NonNullable<Json>
          license: string
          license_scheme: string
          poster_url: string
          price: string
          product_type: string
          short_price: string
          sort_order: number
          specs: NonNullable<Json>
          subtitle: string
          title: string
          updated_at: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          badge: string
          code: string
          description: string
          features?: NonNullable<Json>
          icon?: string
          id: string
          image_url?: string
          landing_cms?: NonNullable<Json>
          license: string
          license_scheme?: string
          poster_url?: string
          price: string
          product_type?: string
          short_price: string
          sort_order?: number
          specs?: NonNullable<Json>
          subtitle: string
          title: string
          updated_at?: string
          video_url?: string
        }
        Update: {
          badge?: string
          code?: string
          description?: string
          features?: NonNullable<Json>
          icon?: string
          id?: string
          image_url?: string
          landing_cms?: NonNullable<Json>
          license?: string
          license_scheme?: string
          poster_url?: string
          price?: string
          product_type?: string
          short_price?: string
          sort_order?: number
          specs?: NonNullable<Json>
          subtitle?: string
          title?: string
          updated_at?: string
          video_url?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          about: NonNullable<Json>
          brand: NonNullable<Json>
          hero: NonNullable<Json>
          id: string
          legal_docs: NonNullable<Json>
          updated_at: string
          user_profile: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          about: NonNullable<Json>
          brand: NonNullable<Json>
          hero: NonNullable<Json>
          id?: string
          legal_docs: NonNullable<Json>
          updated_at?: string
          user_profile: NonNullable<Json>
        }
        Update: {
          about?: NonNullable<Json>
          brand?: NonNullable<Json>
          hero?: NonNullable<Json>
          id?: string
          legal_docs?: NonNullable<Json>
          updated_at?: string
          user_profile?: NonNullable<Json>
        }
        Relationships: []
      }
      team_members: {
        Row: {
          access: string
          email: string
          id: string
          name: string
          role: string
          sort_order: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access: string
          email: string
          id: string
          name: string
          role: string
          sort_order?: number
          status: string
          updated_at?: string
        }
        Update: {
          access?: string
          email?: string
          id?: string
          name?: string
          role?: string
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      workflow_steps: {
        Row: {
          description: string
          detail_primary: string
          detail_secondary: string
          headline: string
          id: string
          sort_order: number
          step: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description: string
          detail_primary: string
          detail_secondary: string
          headline: string
          id: string
          sort_order?: number
          step: string
          title: string
          updated_at?: string
        }
        Update: {
          description?: string
          detail_primary?: string
          detail_secondary?: string
          headline?: string
          id?: string
          sort_order?: number
          step?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
