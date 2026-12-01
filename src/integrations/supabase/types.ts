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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      case_votes: {
        Row: {
          case_id: string
          created_at: string
          device_id: string
          id: string
          option_index: number
        }
        ComputedFields: never
        Insert: {
          case_id: string
          created_at?: string
          device_id: string
          id?: string
          option_index: number
        }
        Update: {
          case_id?: string
          created_at?: string
          device_id?: string
          id?: string
          option_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "case_votes_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "clinical_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicle_likes: {
        Row: {
          chronicle_id: string
          created_at: string
          device_id: string
        }
        ComputedFields: never
        Insert: {
          chronicle_id: string
          created_at?: string
          device_id: string
        }
        Update: {
          chronicle_id?: string
          created_at?: string
          device_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chronicle_likes_chronicle_id_fkey"
            columns: ["chronicle_id"]
            isOneToOne: false
            referencedRelation: "chronicles"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicles: {
        Row: {
          category: string
          content: string
          created_at: string
          device_id: string | null
          id: string
          likes: number
          status: string
        }
        ComputedFields: never
        Insert: {
          category: string
          content: string
          created_at?: string
          device_id?: string | null
          id?: string
          likes?: number
          status?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          device_id?: string | null
          id?: string
          likes?: number
          status?: string
        }
        Relationships: []
      }
      clinical_cases: {
        Row: {
          correct_index: number
          created_at: string
          explanation: string
          id: string
          options: string[]
          reveal_at: string
          scenario: string
          title: string
          vitals: string | null
        }
        ComputedFields: never
        Insert: {
          correct_index: number
          created_at?: string
          explanation: string
          id?: string
          options: string[]
          reveal_at: string
          scenario: string
          title: string
          vitals?: string | null
        }
        Update: {
          correct_index?: number
          created_at?: string
          explanation?: string
          id?: string
          options?: string[]
          reveal_at?: string
          scenario?: string
          title?: string
          vitals?: string | null
        }
        Relationships: []
      }
      social_stats_cache: {
        Row: {
          platform: string
          stats: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          platform: string
          stats: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          platform?: string
          stats?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      survey_settings: {
        Row: {
          key: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: number
        }
        Update: {
          key?: string
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      survey_submissions: {
        Row: {
          atelier: string | null
          conferences: string[]
          created_at: string
          device_id: string | null
          email: string
          id: string
          niveau_etude: string | null
          nom_prenom: string
          statut: string
        }
        ComputedFields: never
        Insert: {
          atelier?: string | null
          conferences?: string[]
          created_at?: string
          device_id?: string | null
          email: string
          id?: string
          niveau_etude?: string | null
          nom_prenom: string
          statut: string
        }
        Update: {
          atelier?: string | null
          conferences?: string[]
          created_at?: string
          device_id?: string | null
          email?: string
          id?: string
          niveau_etude?: string | null
          nom_prenom?: string
          statut?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_active_case: { Args: { p_device_id: string }; Returns: Json }
      get_atelier_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          atelier: string
          total: number
        }[]
      }
      get_chronicles: {
        Args: { p_device_id: string }
        Returns: {
          category: string
          content: string
          created_at: string
          id: string
          liked: boolean
          likes: number
        }[]
      }
      like_chronicle: {
        Args: { p_chronicle_id: string; p_device_id: string }
        Returns: Json
      }
      register_submission: {
        Args: {
          p_atelier: string
          p_conferences: string[]
          p_device_id?: string
          p_email: string
          p_niveau_etude: string
          p_nom_prenom: string
          p_statut: string
        }
        Returns: Json
      }
      submit_chronicle: {
        Args: { p_category: string; p_content: string; p_device_id: string }
        Returns: Json
      }
      vote_case: {
        Args: { p_case_id: string; p_device_id: string; p_option: number }
        Returns: Json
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
