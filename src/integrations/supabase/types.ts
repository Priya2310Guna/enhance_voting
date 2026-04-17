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
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      security_audit_logs: {
        Row: {
          action: string
          created_at: string
          details: string | null
          id: string
          ip_address: unknown
          metadata: Json | null
          session_id: string | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          session_id?: string | null
          status: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          session_id?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "security_audit_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "verification_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verification_sessions: {
        Row: {
          aadhaar_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
          completed_at: string | null
          created_at: string
          current_step: string
          expires_at: string
          face_status: Database["public"]["Enums"]["verification_status"] | null
          id: string
          ip_address: unknown
          liveness_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
          registration_id: string | null
          session_token: string
          sir_status: Database["public"]["Enums"]["verification_status"] | null
          user_agent: string | null
          user_id: string | null
          voter_id_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Insert: {
          aadhaar_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          completed_at?: string | null
          created_at?: string
          current_step?: string
          expires_at: string
          face_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          id?: string
          ip_address?: unknown
          liveness_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          registration_id?: string | null
          session_token: string
          sir_status?: Database["public"]["Enums"]["verification_status"] | null
          user_agent?: string | null
          user_id?: string | null
          voter_id_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Update: {
          aadhaar_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          completed_at?: string | null
          created_at?: string
          current_step?: string
          expires_at?: string
          face_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          id?: string
          ip_address?: unknown
          liveness_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          registration_id?: string | null
          session_token?: string
          sir_status?: Database["public"]["Enums"]["verification_status"] | null
          user_agent?: string | null
          user_id?: string | null
          voter_id_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "verification_sessions_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "voter_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      voter_registrations: {
        Row: {
          aadhaar_hash: string
          aadhaar_verified: boolean | null
          address_encrypted: string | null
          constituency: string
          created_at: string
          date_of_birth: string
          face_match_score: number | null
          face_verified: boolean | null
          gender: Database["public"]["Enums"]["voter_gender"]
          id: string
          liveness_verified: boolean | null
          name: string
          polling_station: string
          sir_verified: boolean | null
          updated_at: string
          user_id: string | null
          voter_id_hash: string
          voter_id_verified: boolean | null
        }
        Insert: {
          aadhaar_hash: string
          aadhaar_verified?: boolean | null
          address_encrypted?: string | null
          constituency: string
          created_at?: string
          date_of_birth: string
          face_match_score?: number | null
          face_verified?: boolean | null
          gender: Database["public"]["Enums"]["voter_gender"]
          id?: string
          liveness_verified?: boolean | null
          name: string
          polling_station: string
          sir_verified?: boolean | null
          updated_at?: string
          user_id?: string | null
          voter_id_hash: string
          voter_id_verified?: boolean | null
        }
        Update: {
          aadhaar_hash?: string
          aadhaar_verified?: boolean | null
          address_encrypted?: string | null
          constituency?: string
          created_at?: string
          date_of_birth?: string
          face_match_score?: number | null
          face_verified?: boolean | null
          gender?: Database["public"]["Enums"]["voter_gender"]
          id?: string
          liveness_verified?: boolean | null
          name?: string
          polling_station?: string
          sir_verified?: boolean | null
          updated_at?: string
          user_id?: string | null
          voter_id_hash?: string
          voter_id_verified?: boolean | null
        }
        Relationships: []
      }
      votes: {
        Row: {
          block_number: number
          constituency: string
          created_at: string
          id: string
          merkle_root: string
          registration_id: string | null
          timestamp: string
          transaction_id: string
          verification_session_id: string | null
          vote_hash: string
        }
        Insert: {
          block_number: number
          constituency: string
          created_at?: string
          id?: string
          merkle_root: string
          registration_id?: string | null
          timestamp?: string
          transaction_id: string
          verification_session_id?: string | null
          vote_hash: string
        }
        Update: {
          block_number?: number
          constituency?: string
          created_at?: string
          id?: string
          merkle_root?: string
          registration_id?: string | null
          timestamp?: string
          transaction_id?: string
          verification_session_id?: string | null
          vote_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "voter_registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_verification_session_id_fkey"
            columns: ["verification_session_id"]
            isOneToOne: false
            referencedRelation: "verification_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_user_voted: { Args: { p_registration_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      verification_status: "pending" | "verified" | "failed" | "expired"
      voter_gender: "male" | "female" | "other"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "moderator", "user"],
      verification_status: ["pending", "verified", "failed", "expired"],
      voter_gender: ["male", "female", "other"],
    },
  },
} as const
