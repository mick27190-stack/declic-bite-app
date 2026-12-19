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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      account_deletion_log: {
        Row: {
          deleted_at: string
          id: string
          site: string | null
        }
        ComputedFields: never
        Insert: {
          deleted_at?: string
          id?: string
          site?: string | null
        }
        Update: {
          deleted_at?: string
          id?: string
          site?: string | null
        }
        Relationships: []
      }
      addresses: {
        Row: {
          city: string
          country: string
          created_at: string
          id: string
          is_default: boolean
          label: string
          latitude: number | null
          longitude: number | null
          postal_code: string
          street: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city: string
          country?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string
          latitude?: number | null
          longitude?: number | null
          postal_code: string
          street: string
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string
          latitude?: number | null
          longitude?: number | null
          postal_code?: string
          street?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_notification_prefs: {
        Row: {
          notify_beaumont: boolean
          notify_conches: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          notify_beaumont?: boolean
          notify_conches?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          notify_beaumont?: boolean
          notify_conches?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_phones: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          id: string
          phone: string
          role: Database["public"]["Enums"]["app_role"]
          site: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          phone: string
          role: Database["public"]["Enums"]["app_role"]
          site?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          phone?: string
          role?: Database["public"]["Enums"]["app_role"]
          site?: string | null
        }
        Relationships: []
      }
      app_config: {
        Row: {
          created_at: string
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          value?: string
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          customer_id: string
          customer_name: string | null
          customer_phone: string | null
          hidden_for_admin_at: string | null
          id: string
          last_message: string | null
          last_message_at: string | null
          site: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          customer_name?: string | null
          customer_phone?: string | null
          hidden_for_admin_at?: string | null
          id?: string
          last_message?: string | null
          last_message_at?: string | null
          site: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          customer_name?: string | null
          customer_phone?: string | null
          hidden_for_admin_at?: string | null
          id?: string
          last_message?: string | null
          last_message_at?: string | null
          site?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          delivered_at: string | null
          id: string
          read_at: string | null
          sender_id: string
          sender_type: string
          site: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          delivered_at?: string | null
          id?: string
          read_at?: string | null
          sender_id: string
          sender_type: string
          site: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          delivered_at?: string | null
          id?: string
          read_at?: string | null
          sender_id?: string
          sender_type?: string
          site?: string
        }
        Relationships: []
      }
      company_info: {
        Row: {
          address: string | null
          created_at: string
          email: string | null
          id: string
          logo_url: string | null
          name: string | null
          phone: string | null
          siret: string | null
          site: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          name?: string | null
          phone?: string | null
          siret?: string | null
          site: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          name?: string | null
          phone?: string | null
          siret?: string | null
          site?: string
          updated_at?: string
        }
        Relationships: []
      }
      consentements: {
        Row: {
          accepte: boolean
          adresse_ip: string | null
          client_id: string
          created_at: string
          date_consentement: string
          id: string
          motif_refus: string | null
          type_consentement: string
          version_document: string | null
        }
        ComputedFields: never
        Insert: {
          accepte: boolean
          adresse_ip?: string | null
          client_id: string
          created_at?: string
          date_consentement?: string
          id?: string
          motif_refus?: string | null
          type_consentement: string
          version_document?: string | null
        }
        Update: {
          accepte?: boolean
          adresse_ip?: string | null
          client_id?: string
          created_at?: string
          date_consentement?: string
          id?: string
          motif_refus?: string | null
          type_consentement?: string
          version_document?: string | null
        }
        Relationships: []
      }
      customer_loyalty_progress: {
        Row: {
          created_at: string
          current_count: number
          customer_id: string
          id: string
          program_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_count?: number
          customer_id: string
          id?: string
          program_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_count?: number
          customer_id?: string
          id?: string
          program_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_loyalty_progress_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          created_at: string
          created_by: string | null
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          phone: string | null
          site: string | null
          source: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          site?: string | null
          source?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          site?: string | null
          source?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      delivery_response_tokens: {
        Row: {
          action: string
          created_at: string
          order_id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          order_id: string
          token?: string
          used_at?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          order_id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_response_tokens_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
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
        ComputedFields: never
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
      invoice_counters: {
        Row: {
          establishment_id: string
          last_number: number
          year: number
        }
        ComputedFields: never
        Insert: {
          establishment_id: string
          last_number?: number
          year: number
        }
        Update: {
          establishment_id?: string
          last_number?: number
          year?: number
        }
        Relationships: []
      }
      invoice_requests: {
        Row: {
          id: string
          order_id: string
          requested_at: string
          site: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id: string
          requested_at?: string
          site?: string | null
          user_id: string
        }
        Update: {
          id?: string
          order_id?: string
          requested_at?: string
          site?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string
          customer_name: string | null
          customer_phone: string | null
          id: string
          invoice_number: string
          last_resent_at: string | null
          order_id: string
          recipient_email: string
          resent_count: number
          restaurant: string
          sent_at: string
          site: string
          storage_path: string
          total_ttc: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          invoice_number: string
          last_resent_at?: string | null
          order_id: string
          recipient_email: string
          resent_count?: number
          restaurant: string
          sent_at?: string
          site: string
          storage_path: string
          total_ttc: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          invoice_number?: string
          last_resent_at?: string | null
          order_id?: string
          recipient_email?: string
          resent_count?: number
          restaurant?: string
          sent_at?: string
          site?: string
          storage_path?: string
          total_ttc?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_programs: {
        Row: {
          category: Database["public"]["Enums"]["loyalty_category"]
          created_at: string
          discount_amount: number | null
          enabled: boolean
          end_date: string | null
          id: string
          required_count: number
          reward_type: Database["public"]["Enums"]["loyalty_reward_type"]
          site: string
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["loyalty_category"]
          created_at?: string
          discount_amount?: number | null
          enabled?: boolean
          end_date?: string | null
          id?: string
          required_count?: number
          reward_type?: Database["public"]["Enums"]["loyalty_reward_type"]
          site: string
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["loyalty_category"]
          created_at?: string
          discount_amount?: number | null
          enabled?: boolean
          end_date?: string | null
          id?: string
          required_count?: number
          reward_type?: Database["public"]["Enums"]["loyalty_reward_type"]
          site?: string
          start_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      loyalty_rewards_pending: {
        Row: {
          applied_at: string | null
          applied_order_id: string | null
          cancelled_at: string | null
          created_at: string
          customer_id: string
          id: string
          program_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          applied_order_id?: string | null
          cancelled_at?: string | null
          created_at?: string
          customer_id: string
          id?: string
          program_id: string
          status?: string
        }
        Update: {
          applied_at?: string | null
          applied_order_id?: string | null
          cancelled_at?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          program_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_rewards_pending_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_item_availability: {
        Row: {
          is_available: boolean
          item_key: string
          site: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          is_available?: boolean
          item_key: string
          site: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          is_available?: boolean
          item_key?: string
          site?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      menu_item_overrides: {
        Row: {
          allergenes: string[]
          base_price: number | null
          capacity: string | null
          category: string | null
          created_at: string
          description: string | null
          image_url: string | null
          ingredients: string[] | null
          is_custom: boolean
          item_id: string
          name: string | null
          sort_order: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allergenes?: string[]
          base_price?: number | null
          capacity?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          image_url?: string | null
          ingredients?: string[] | null
          is_custom?: boolean
          item_id: string
          name?: string | null
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          allergenes?: string[]
          base_price?: number | null
          capacity?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          image_url?: string | null
          ingredients?: string[] | null
          is_custom?: boolean
          item_id?: string
          name?: string | null
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      menu_item_prices: {
        Row: {
          created_at: string
          id: string
          item_key: string
          price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_key: string
          price: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_key?: string
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          dedupe_key: string | null
          id: string
          is_read: boolean
          reference_id: string | null
          site: string
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          is_read?: boolean
          reference_id?: string | null
          site: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          is_read?: boolean
          reference_id?: string | null
          site?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      order_history: {
        Row: {
          created_at: string
          id: string
          order_count: number
          orders: NonNullable<Json>
          site: string
          total_revenue: number
          week_end: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_count?: number
          orders?: NonNullable<Json>
          site: string
          total_revenue?: number
          week_end: string
          week_start: string
        }
        Update: {
          created_at?: string
          id?: string
          order_count?: number
          orders?: NonNullable<Json>
          site?: string
          total_revenue?: number
          week_end?: string
          week_start?: string
        }
        Relationships: []
      }
      order_status_history: {
        Row: {
          changed_at: string
          id: string
          order_id: string
          status: Database["public"]["Enums"]["order_status"]
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          id?: string
          order_id: string
          status: Database["public"]["Enums"]["order_status"]
        }
        Update: {
          changed_at?: string
          id?: string
          order_id?: string
          status?: Database["public"]["Enums"]["order_status"]
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_test_mode: {
        Row: {
          active_until: string | null
          enabled_by: string | null
          id: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_until?: string | null
          enabled_by?: string | null
          id?: boolean
          updated_at?: string
        }
        Update: {
          active_until?: string | null
          enabled_by?: string | null
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          acquittee_le: string | null
          acquittee_par: string | null
          capture_status: string | null
          confirmation_email_sent_at: string | null
          created_at: string
          delivery_address: Json | null
          delivery_estimate: string | null
          delivery_response: string | null
          delivery_time_confirmed: string | null
          delivery_time_proposed: string | null
          delivery_time_requested: string | null
          id: string
          invoice_number: string | null
          items: NonNullable<Json>
          loyalty_discount: Json | null
          notes: string | null
          order_status: string | null
          order_type: string
          pickup_time: string | null
          restaurant: string
          site: string | null
          status: Database["public"]["Enums"]["order_status"]
          stripe_payment_intent_id: string | null
          total_price: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acquittee_le?: string | null
          acquittee_par?: string | null
          capture_status?: string | null
          confirmation_email_sent_at?: string | null
          created_at?: string
          delivery_address?: Json | null
          delivery_estimate?: string | null
          delivery_response?: string | null
          delivery_time_confirmed?: string | null
          delivery_time_proposed?: string | null
          delivery_time_requested?: string | null
          id?: string
          invoice_number?: string | null
          items: NonNullable<Json>
          loyalty_discount?: Json | null
          notes?: string | null
          order_status?: string | null
          order_type: string
          pickup_time?: string | null
          restaurant: string
          site?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          stripe_payment_intent_id?: string | null
          total_price: number
          updated_at?: string
          user_id: string
        }
        Update: {
          acquittee_le?: string | null
          acquittee_par?: string | null
          capture_status?: string | null
          confirmation_email_sent_at?: string | null
          created_at?: string
          delivery_address?: Json | null
          delivery_estimate?: string | null
          delivery_response?: string | null
          delivery_time_confirmed?: string | null
          delivery_time_proposed?: string | null
          delivery_time_requested?: string | null
          id?: string
          invoice_number?: string | null
          items?: NonNullable<Json>
          loyalty_discount?: Json | null
          notes?: string | null
          order_status?: string | null
          order_type?: string
          pickup_time?: string | null
          restaurant?: string
          site?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          stripe_payment_intent_id?: string | null
          total_price?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pizza_day_promos: {
        Row: {
          created_at: string
          day_of_week: number
          id: string
          is_active: boolean
          label: string | null
          price: number | null
          promo_type: string
          recurrence: string
          size_id: string
          specific_date: string | null
          updated_at: string
          week_of_month: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week: number
          id?: string
          is_active?: boolean
          label?: string | null
          price?: number | null
          promo_type?: string
          recurrence?: string
          size_id: string
          specific_date?: string | null
          updated_at?: string
          week_of_month?: number | null
        }
        Update: {
          created_at?: string
          day_of_week?: number
          id?: string
          is_active?: boolean
          label?: string | null
          price?: number | null
          promo_type?: string
          recurrence?: string
          size_id?: string
          specific_date?: string | null
          updated_at?: string
          week_of_month?: number | null
        }
        Relationships: []
      }
      pizza_size_prices: {
        Row: {
          created_at: string
          price: number
          size_id: string
          supplement_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          price: number
          size_id: string
          supplement_price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          price?: number
          size_id?: string
          supplement_price?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          phone: string | null
          preferred_restaurant: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          preferred_restaurant?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          preferred_restaurant?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          site: string | null
          token: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          site?: string | null
          token: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          site?: string | null
          token?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      restaurant_closures: {
        Row: {
          closure_type: string
          created_at: string
          created_by: string
          end_at: string | null
          id: string
          is_active: boolean
          reason: string
          site: string
          start_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closure_type?: string
          created_at?: string
          created_by: string
          end_at?: string | null
          id?: string
          is_active?: boolean
          reason?: string
          site: string
          start_at?: string | null
          updated_at?: string
        }
        Update: {
          closure_type?: string
          created_at?: string
          created_by?: string
          end_at?: string | null
          id?: string
          is_active?: boolean
          reason?: string
          site?: string
          start_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_opening_hours: {
        Row: {
          day_of_week: number
          id: string
          is_closed: boolean
          site: string
          slot1_end: number | null
          slot1_start: number | null
          slot2_end: number | null
          slot2_start: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          day_of_week: number
          id?: string
          is_closed?: boolean
          site: string
          slot1_end?: number | null
          slot1_start?: number | null
          slot2_end?: number | null
          slot2_start?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          day_of_week?: number
          id?: string
          is_closed?: boolean
          site?: string
          slot1_end?: number | null
          slot1_start?: number | null
          slot2_end?: number | null
          slot2_start?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      sms_opt_outs: {
        Row: {
          created_at: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          phone: string
        }
        Update: {
          created_at?: string
          phone?: string
        }
        Relationships: []
      }
      sms_unsubscribe_tokens: {
        Row: {
          created_at: string
          customer_id: string | null
          phone: string
          token: string
          used_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id?: string | null
          phone: string
          token?: string
          used_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          phone?: string
          token?: string
          used_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      supplement_prices: {
        Row: {
          created_at: string
          id: string
          name: string
          price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          name: string
          price: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_by: string | null
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verification_delivery_monitor_state: {
        Row: {
          checked_until: string
          id: number
        }
        ComputedFields: never
        Insert: {
          checked_until?: string
          id: number
        }
        Update: {
          checked_until?: string
          id?: number
        }
        Relationships: []
      }
      verification_delivery_observations: {
        Row: {
          observed_at: string
          outcome_key: string
        }
        ComputedFields: never
        Insert: {
          observed_at?: string
          outcome_key: string
        }
        Update: {
          observed_at?: string
          outcome_key?: string
        }
        Relationships: []
      }
    }
    Views: {
      order_history_readable: {
        Row: {
          created_at: string | null
          id: string | null
          order_count: number | null
          orders: Json | null
          site: string | null
          total_revenue: number | null
          week_end: string | null
          week_start: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          order_count?: number | null
          orders?: never
          site?: string | null
          total_revenue?: number | null
          week_end?: string | null
          week_start?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          order_count?: number | null
          orders?: never
          site?: string | null
          total_revenue?: number | null
          week_end?: string | null
          week_start?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      __rls_probe: { Args: Record<PropertyKey, never>; Returns: string }
      acknowledge_order: {
        Args: { _by?: string; _order_id: string }
        Returns: undefined
      }
      active_site_closure_type: {
        Args: { _restaurant: string }
        Returns: string
      }
      anonymize_user_orders: {
        Args: { user_id_param: string }
        Returns: undefined
      }
      archive_previous_week_orders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      archive_previous_week_orders_guarded: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      can_admin_access_order: {
        Args: { _restaurant: string; _user_id: string }
        Returns: boolean
      }
      can_admin_access_site: {
        Args: { _site: string; _user_id: string }
        Returns: boolean
      }
      can_livreur_access_order: {
        Args: { _restaurant: string; _user_id: string }
        Returns: boolean
      }
      check_order_creation_cutoff: {
        Args: {
          _order_type: string
          _paris_minutes: number
          _pickup_time: string
        }
        Returns: undefined
      }
      check_order_creation_cutoff_window: {
        Args: {
          _order_type: string
          _paris_minutes: number
          _pickup_time: string
          _win_end: number
          _win_start: number
        }
        Returns: undefined
      }
      compute_loyalty_discount: {
        Args: {
          _commit?: boolean
          _items: Json
          _now?: string
          _order_id?: string
          _site: string
          _user_id: string
        }
        Returns: Json
      }
      compute_order_line_prices: {
        Args: { _items: Json; _now?: string }
        Returns: Json
      }
      compute_order_total: {
        Args: { _items: Json; _now?: string }
        Returns: number
      }
      consent_migration_stats: {
        Args: { _version: string }
        Returns: {
          confirmed: number
          pending: number
          total_clients: number
        }[]
      }
      current_site_window: {
        Args: { _restaurant: string }
        Returns: {
          win_end: number
          win_start: number
        }[]
      }
      format_address_line: {
        Args: { _city: string; _postal_code: string; _street: string }
        Returns: string
      }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_any_admin: { Args: { _user_id: string }; Returns: boolean }
      is_livreur: {
        Args: { _site: string; _user_id: string }
        Returns: boolean
      }
      is_order_test_mode_active: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_pizzeria_open: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_site_manually_closed: {
        Args: { _restaurant: string }
        Returns: boolean
      }
      is_site_open: { Args: { _restaurant: string }; Returns: boolean }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      loyalty_program_is_active: {
        Args: { _enabled: boolean; _end: string; _now: string; _start: string }
        Returns: boolean
      }
      loyalty_size_to_category: {
        Args: { _size_id: string }
        Returns: Database["public"]["Enums"]["loyalty_category"]
      }
      next_invoice_number: {
        Args: { p_establishment_id: string; p_year: number }
        Returns: number
      }
      normalize_phone: { Args: { _phone: string }; Returns: string }
      preview_loyalty_discount: {
        Args: { _items: Json; _site: string }
        Returns: Json
      }
      purge_previous_week_orders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      purge_previous_week_orders_guarded: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      record_invoice: {
        Args: {
          _customer_name: string
          _customer_phone: string
          _invoice_number: string
          _order_id: string
          _recipient_email: string
          _storage_path: string
          _total_ttc: number
        }
        Returns: undefined
      }
      record_verification_delivery_outcome: {
        Args: { outcome: Json }
        Returns: boolean
      }
      remind_unacked_orders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      request_invoice: { Args: { _order_id: string }; Returns: Json }
      resolve_customer_address: { Args: { _user_id: string }; Returns: string }
      restaurant_to_site: { Args: { _restaurant: string }; Returns: string }
      should_receive_site_notification: {
        Args: { _category?: string; _site: string; _user_id: string }
        Returns: boolean
      }
      site_opening_windows: {
        Args: { _dow: number; _restaurant: string }
        Returns: {
          win_end: number
          win_start: number
        }[]
      }
      sms_marketing_recipient_count: {
        Args: { _sites?: string[] }
        Returns: number
      }
      sms_marketing_recipients: {
        Args: { _sites?: string[] }
        Returns: {
          phone: string
          site: string
        }[]
      }
      sms_marketing_recipients_v2: {
        Args: { _sites?: string[] }
        Returns: {
          customer_id: string
          phone: string
          site: string
          user_id: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "site_admin_conches"
        | "site_admin_beaumont"
        | "secondary_admin_conches"
        | "secondary_admin_beaumont"
        | "user"
        | "secondary_super_admin"
        | "livreur_conches"
        | "livreur_beaumont"
      loyalty_category: "senior" | "mega" | "super_mega"
      loyalty_reward_type: "free_pizza" | "discount_amount"
      order_status:
        | "pending"
        | "confirmed"
        | "preparing"
        | "ready"
        | "delivered"
        | "cancelled"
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
      app_role: [
        "super_admin",
        "site_admin_conches",
        "site_admin_beaumont",
        "secondary_admin_conches",
        "secondary_admin_beaumont",
        "user",
        "secondary_super_admin",
        "livreur_conches",
        "livreur_beaumont",
      ],
      loyalty_category: ["senior", "mega", "super_mega"],
      loyalty_reward_type: ["free_pizza", "discount_amount"],
      order_status: [
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "delivered",
        "cancelled",
      ],
    },
  },
} as const
