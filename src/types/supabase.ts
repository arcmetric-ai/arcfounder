export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    username: string | null
                    avatar_url: string | null
                    updated_at: string | null
                }
                Insert: {
                    id: string
                    username?: string | null
                    avatar_url?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    username?: string | null
                    avatar_url?: string | null
                    updated_at?: string | null
                }
            }
            projects: {
                Row: {
                    id: string
                    name: string
                    description: string | null
                    created_at: string
                    created_by: string
                }
                Insert: {
                    id?: string
                    name: string
                    description?: string | null
                    created_at?: string
                    created_by: string
                }
                Update: {
                    id?: string
                    name?: string
                    description?: string | null
                    created_at?: string
                    created_by?: string
                }
            }
            pages: {
                Row: {
                    id: string
                    project_id: string
                    title: string
                    content: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    project_id: string
                    title: string
                    content?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    project_id?: string
                    title?: string
                    content?: string | null
                    created_at?: string
                }
            }
            messages: {
                Row: {
                    id: string
                    page_id: string
                    user_id: string
                    content: string
                    media_url: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    page_id: string
                    user_id: string
                    content: string
                    media_url?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    page_id?: string
                    user_id?: string
                    content?: string
                    media_url?: string | null
                    created_at?: string
                }
            }
        }
    }
}
