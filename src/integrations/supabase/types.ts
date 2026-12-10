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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      comercio_comentarios: {
        Row: {
          calificacion: number
          comentario: string
          comercio_id: string
          created_at: string
          estado: string
          id: string
          imagenes: string[] | null
          nombre_usuario: string
        }
        Insert: {
          calificacion: number
          comentario: string
          comercio_id: string
          created_at?: string
          estado?: string
          id?: string
          imagenes?: string[] | null
          nombre_usuario: string
        }
        Update: {
          calificacion?: number
          comentario?: string
          comercio_id?: string
          created_at?: string
          estado?: string
          id?: string
          imagenes?: string[] | null
          nombre_usuario?: string
        }
        Relationships: [
          {
            foreignKeyName: "comercio_comentarios_comercio_id_fkey"
            columns: ["comercio_id"]
            isOneToOne: false
            referencedRelation: "comercios"
            referencedColumns: ["id"]
          },
        ]
      }
      comercio_imagenes: {
        Row: {
          comercio_id: string
          created_at: string
          foto_url: string
          id: string
          orden: number | null
        }
        Insert: {
          comercio_id: string
          created_at?: string
          foto_url: string
          id?: string
          orden?: number | null
        }
        Update: {
          comercio_id?: string
          created_at?: string
          foto_url?: string
          id?: string
          orden?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "comercio_imagenes_comercio_id_fkey"
            columns: ["comercio_id"]
            isOneToOne: false
            referencedRelation: "comercios"
            referencedColumns: ["id"]
          },
        ]
      }
      comercio_menu_items: {
        Row: {
          categoria_menu: string | null
          comercio_id: string
          created_at: string
          descripcion: string | null
          foto_url: string | null
          id: string
          nombre: string
          orden: number | null
          precio: string | null
        }
        Insert: {
          categoria_menu?: string | null
          comercio_id: string
          created_at?: string
          descripcion?: string | null
          foto_url?: string | null
          id?: string
          nombre: string
          orden?: number | null
          precio?: string | null
        }
        Update: {
          categoria_menu?: string | null
          comercio_id?: string
          created_at?: string
          descripcion?: string | null
          foto_url?: string | null
          id?: string
          nombre?: string
          orden?: number | null
          precio?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comercio_menu_items_comercio_id_fkey"
            columns: ["comercio_id"]
            isOneToOne: false
            referencedRelation: "comercios"
            referencedColumns: ["id"]
          },
        ]
      }
      comercios: {
        Row: {
          amenidades: string[] | null
          categoria: string
          created_at: string
          descripcion: string | null
          direccion: string | null
          facebook: string | null
          foto_url: string | null
          horario: string | null
          id: string
          instagram: string | null
          mapa_iframe: string | null
          nombre: string
          slogan: string | null
          telefono: string | null
          user_id: string | null
          whatsapp: string | null
        }
        Insert: {
          amenidades?: string[] | null
          categoria: string
          created_at?: string
          descripcion?: string | null
          direccion?: string | null
          facebook?: string | null
          foto_url?: string | null
          horario?: string | null
          id?: string
          instagram?: string | null
          mapa_iframe?: string | null
          nombre: string
          slogan?: string | null
          telefono?: string | null
          user_id?: string | null
          whatsapp?: string | null
        }
        Update: {
          amenidades?: string[] | null
          categoria?: string
          created_at?: string
          descripcion?: string | null
          direccion?: string | null
          facebook?: string | null
          foto_url?: string | null
          horario?: string | null
          id?: string
          instagram?: string | null
          mapa_iframe?: string | null
          nombre?: string
          slogan?: string | null
          telefono?: string | null
          user_id?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string | null
          status: string
          template_name: string | null
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string | null
          status?: string
          template_name?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string | null
          status?: string
          template_name?: string | null
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          batch_size: number
          created_at: string
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
        }
        Insert: {
          batch_size?: number
          created_at?: string
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
        }
        Update: {
          batch_size?: number
          created_at?: string
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      experiencia_comentarios: {
        Row: {
          calificacion: number
          comentario: string
          created_at: string
          estado: string
          experiencia_id: string
          id: string
          imagenes: string[] | null
          nombre_usuario: string
        }
        Insert: {
          calificacion: number
          comentario: string
          created_at?: string
          estado?: string
          experiencia_id: string
          id?: string
          imagenes?: string[] | null
          nombre_usuario: string
        }
        Update: {
          calificacion?: number
          comentario?: string
          created_at?: string
          estado?: string
          experiencia_id?: string
          id?: string
          imagenes?: string[] | null
          nombre_usuario?: string
        }
        Relationships: [
          {
            foreignKeyName: "experiencia_comentarios_experiencia_id_fkey"
            columns: ["experiencia_id"]
            isOneToOne: false
            referencedRelation: "experiencias"
            referencedColumns: ["id"]
          },
        ]
      }
      experiencia_imagenes: {
        Row: {
          created_at: string
          experiencia_id: string
          foto_url: string
          id: string
          orden: number | null
        }
        Insert: {
          created_at?: string
          experiencia_id: string
          foto_url: string
          id?: string
          orden?: number | null
        }
        Update: {
          created_at?: string
          experiencia_id?: string
          foto_url?: string
          id?: string
          orden?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "experiencia_imagenes_experiencia_id_fkey"
            columns: ["experiencia_id"]
            isOneToOne: false
            referencedRelation: "experiencias"
            referencedColumns: ["id"]
          },
        ]
      }
      experiencias: {
        Row: {
          categoria: string
          created_at: string
          descripcion: string | null
          dificultad: string | null
          direccion: string | null
          duracion: string | null
          foto_url: string | null
          id: string
          latitud: number | null
          longitud: number | null
          mapa_iframe: string | null
          nombre: string
          telefono: string | null
          whatsapp: string | null
        }
        Insert: {
          categoria: string
          created_at?: string
          descripcion?: string | null
          dificultad?: string | null
          direccion?: string | null
          duracion?: string | null
          foto_url?: string | null
          id?: string
          latitud?: number | null
          longitud?: number | null
          mapa_iframe?: string | null
          nombre: string
          telefono?: string | null
          whatsapp?: string | null
        }
        Update: {
          categoria?: string
          created_at?: string
          descripcion?: string | null
          dificultad?: string | null
          direccion?: string | null
          duracion?: string | null
          foto_url?: string | null
          id?: string
          latitud?: number | null
          longitud?: number | null
          mapa_iframe?: string | null
          nombre?: string
          telefono?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      galeria_categorias: {
        Row: {
          created_at: string
          descripcion: string | null
          foto_portada_url: string | null
          id: string
          nombre: string
          orden: number | null
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          foto_portada_url?: string | null
          id?: string
          nombre: string
          orden?: number | null
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          foto_portada_url?: string | null
          id?: string
          nombre?: string
          orden?: number | null
        }
        Relationships: []
      }
      galeria_fotos: {
        Row: {
          categoria_id: string | null
          created_at: string
          descripcion: string | null
          estado: string
          foto_url: string
          id: string
          nombre_usuario: string | null
        }
        Insert: {
          categoria_id?: string | null
          created_at?: string
          descripcion?: string | null
          estado?: string
          foto_url: string
          id?: string
          nombre_usuario?: string | null
        }
        Update: {
          categoria_id?: string | null
          created_at?: string
          descripcion?: string | null
          estado?: string
          foto_url?: string
          id?: string
          nombre_usuario?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "galeria_fotos_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "galeria_categorias"
            referencedColumns: ["id"]
          },
        ]
      }
      membresias: {
        Row: {
          auto_recurrente: boolean
          comercio_id: string | null
          created_at: string
          estado: string
          fecha_fin: string | null
          fecha_inicio: string | null
          id: string
          mercadopago_payment_id: string | null
          mercadopago_preapproval_id: string | null
          mercadopago_preference_id: string | null
          monto: number
          payer_email_mp: string | null
          updated_at: string
          user_email: string | null
          user_id: string | null
        }
        Insert: {
          auto_recurrente?: boolean
          comercio_id?: string | null
          created_at?: string
          estado?: string
          fecha_fin?: string | null
          fecha_inicio?: string | null
          id?: string
          mercadopago_payment_id?: string | null
          mercadopago_preapproval_id?: string | null
          mercadopago_preference_id?: string | null
          monto: number
          payer_email_mp?: string | null
          updated_at?: string
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          auto_recurrente?: boolean
          comercio_id?: string | null
          created_at?: string
          estado?: string
          fecha_fin?: string | null
          fecha_inicio?: string | null
          id?: string
          mercadopago_payment_id?: string | null
          mercadopago_preapproval_id?: string | null
          mercadopago_preference_id?: string | null
          monto?: number
          payer_email_mp?: string | null
          updated_at?: string
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "membresias_comercio_id_fkey"
            columns: ["comercio_id"]
            isOneToOne: false
            referencedRelation: "comercios"
            referencedColumns: ["id"]
          },
        ]
      }
      notificaciones_admin: {
        Row: {
          created_at: string
          id: string
          leida: boolean
          mensaje: string
          referencia_id: string | null
          tipo: string
          titulo: string
        }
        Insert: {
          created_at?: string
          id?: string
          leida?: boolean
          mensaje: string
          referencia_id?: string | null
          tipo?: string
          titulo: string
        }
        Update: {
          created_at?: string
          id?: string
          leida?: boolean
          mensaje?: string
          referencia_id?: string | null
          tipo?: string
          titulo?: string
        }
        Relationships: []
      }
      perfiles: {
        Row: {
          apellido: string
          created_at: string
          descripcion_servicio: string
          email: string
          id: string
          nombre: string
          telefono: string
          updated_at: string
          user_id: string
        }
        Insert: {
          apellido: string
          created_at?: string
          descripcion_servicio: string
          email: string
          id?: string
          nombre: string
          telefono: string
          updated_at?: string
          user_id: string
        }
        Update: {
          apellido?: string
          created_at?: string
          descripcion_servicio?: string
          email?: string
          id?: string
          nombre?: string
          telefono?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      servicio_turistico_comentarios: {
        Row: {
          calificacion: number
          comentario: string
          created_at: string
          estado: string
          id: string
          imagenes: string[] | null
          nombre_usuario: string
          servicio_id: string
        }
        Insert: {
          calificacion: number
          comentario: string
          created_at?: string
          estado?: string
          id?: string
          imagenes?: string[] | null
          nombre_usuario: string
          servicio_id: string
        }
        Update: {
          calificacion?: number
          comentario?: string
          created_at?: string
          estado?: string
          id?: string
          imagenes?: string[] | null
          nombre_usuario?: string
          servicio_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "servicio_turistico_comentarios_servicio_id_fkey"
            columns: ["servicio_id"]
            isOneToOne: false
            referencedRelation: "servicios_turisticos"
            referencedColumns: ["id"]
          },
        ]
      }
      servicio_turistico_imagenes: {
        Row: {
          created_at: string
          foto_url: string
          id: string
          orden: number | null
          servicio_id: string
        }
        Insert: {
          created_at?: string
          foto_url: string
          id?: string
          orden?: number | null
          servicio_id: string
        }
        Update: {
          created_at?: string
          foto_url?: string
          id?: string
          orden?: number | null
          servicio_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "servicio_turistico_imagenes_servicio_id_fkey"
            columns: ["servicio_id"]
            isOneToOne: false
            referencedRelation: "servicios_turisticos"
            referencedColumns: ["id"]
          },
        ]
      }
      servicios_turisticos: {
        Row: {
          created_at: string
          descripcion: string | null
          direccion: string | null
          facebook: string | null
          foto_url: string | null
          horario: string | null
          id: string
          instagram: string | null
          latitud: number | null
          longitud: number | null
          mapa_iframe: string | null
          nombre: string
          precio: string | null
          sitio_web: string | null
          telefono: string | null
          tipo_servicio: string
          user_id: string | null
          whatsapp: string | null
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          direccion?: string | null
          facebook?: string | null
          foto_url?: string | null
          horario?: string | null
          id?: string
          instagram?: string | null
          latitud?: number | null
          longitud?: number | null
          mapa_iframe?: string | null
          nombre: string
          precio?: string | null
          sitio_web?: string | null
          telefono?: string | null
          tipo_servicio?: string
          user_id?: string | null
          whatsapp?: string | null
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          direccion?: string | null
          facebook?: string | null
          foto_url?: string | null
          horario?: string | null
          id?: string
          instagram?: string | null
          latitud?: number | null
          longitud?: number | null
          mapa_iframe?: string | null
          nombre?: string
          precio?: string | null
          sitio_web?: string | null
          telefono?: string | null
          tipo_servicio?: string
          user_id?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          reason: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          reason?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          reason?: string | null
        }
        Relationships: []
      }
      transporte: {
        Row: {
          created_at: string
          descripcion: string | null
          facebook: string | null
          foto_url: string | null
          id: string
          instagram: string | null
          mapa_iframe: string | null
          nombre: string
          sitio_web: string | null
          telefono: string | null
          user_id: string | null
          whatsapp: string | null
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          facebook?: string | null
          foto_url?: string | null
          id?: string
          instagram?: string | null
          mapa_iframe?: string | null
          nombre: string
          sitio_web?: string | null
          telefono?: string | null
          user_id?: string | null
          whatsapp?: string | null
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          facebook?: string | null
          foto_url?: string | null
          id?: string
          instagram?: string | null
          mapa_iframe?: string | null
          nombre?: string
          sitio_web?: string | null
          telefono?: string | null
          user_id?: string | null
          whatsapp?: string | null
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
    Enums: {},
  },
} as const
