// Database Types
export interface Database {
  public: {
    Tables: {
      interviewees: {
        Row: {
          id: string;
          email: string;
          name: string;
          access_token: string;
          status: 'pending' | 'submitted' | 'evaluated';
          result: 'pass' | 'fail' | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['interviewees']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['interviewees']['Insert']>;
      };
      questions: {
        Row: {
          id: string;
          question_text: string;
          question_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['questions']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['questions']['Insert']>;
      };
      answers: {
        Row: {
          id: string;
          interviewee_id: string;
          question_id: string;
          answer_text: string;
          submitted_at: string;
        };
        Insert: Omit<Database['public']['Tables']['answers']['Row'], 'id' | 'submitted_at'>;
        Update: Partial<Database['public']['Tables']['answers']['Insert']>;
      };
      evaluations: {
        Row: {
          id: string;
          interviewee_id: string;
          question_id: string;
          score: number;
          comment: string;
          evaluator_id: string;
          evaluated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['evaluations']['Row'], 'id' | 'evaluated_at'>;
        Update: Partial<Database['public']['Tables']['evaluations']['Insert']>;
      };
      admins: {
        Row: {
          user_id: string;
          role: 'super_admin' | 'admin';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['admins']['Row'], 'created_at'>;
        Update: Partial<Database['public']['Tables']['admins']['Insert']>;
      };
      system_settings: {
        Row: {
          id: string;
          setting_key: string;
          setting_value: string;
          updated_at: string;
          updated_by: string;
        };
        Insert: Omit<Database['public']['Tables']['system_settings']['Row'], 'id' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['system_settings']['Insert']>;
      };
    };
  };
}

// App Types
export type Interviewee = Database['public']['Tables']['interviewees']['Row'];
export type Question = Database['public']['Tables']['questions']['Row'];
export type Answer = Database['public']['Tables']['answers']['Row'];
export type Evaluation = Database['public']['Tables']['evaluations']['Row'];
export type SystemSetting = Database['public']['Tables']['system_settings']['Row'];
