export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      checkins: {
        Row: {
          created_at: string | null
          date: string
          pod_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          date: string
          pod_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          date?: string
          pod_id?: string
          user_id?: string
        }
      }
      pod_members: {
        Row: {
          is_admin: boolean | null
          joined_at: string | null
          pod_id: string
          user_id: string
        }
        Insert: {
          is_admin?: boolean | null
          joined_at?: string | null
          pod_id: string
          user_id: string
        }
        Update: {
          is_admin?: boolean | null
          joined_at?: string | null
          pod_id?: string
          user_id?: string
        }
      }
      pods: {
        Row: {
          created_at: string | null
          created_by: string
          description: string | null
          emoji: string
          id: string
          invite_code: string
          is_public: boolean | null
          name: string
        }
        Insert: {
          created_at?: string | null
          created_by: string
          description?: string | null
          emoji: string
          id?: string
          invite_code: string
          is_public?: boolean | null
          name: string
        }
        Update: {
          created_at?: string | null
          created_by?: string
          description?: string | null
          emoji?: string
          id?: string
          invite_code?: string
          is_public?: boolean | null
          name?: string
        }
      }
      users: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string
          id: string
          username: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email: string
          id?: string
          username: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string
          id?: string
          username?: string
        }
      }
    }
  }
}

// Convenience row types
export type UserRow = Database['public']['Tables']['users']['Row']
export type PodRow = Database['public']['Tables']['pods']['Row']
export type PodMemberRow = Database['public']['Tables']['pod_members']['Row']
export type CheckinRow = Database['public']['Tables']['checkins']['Row']

export type PodInsert = Database['public']['Tables']['pods']['Insert']
export type CheckinInsert = Database['public']['Tables']['checkins']['Insert']
export type PodMemberInsert = Database['public']['Tables']['pod_members']['Insert']
