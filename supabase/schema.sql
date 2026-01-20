-- 면접 문답 및 평가 앱 데이터베이스 스키마

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Interviewees Table
CREATE TABLE IF NOT EXISTS public.interviewees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    access_token TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'evaluated')),
    result TEXT CHECK (result IN ('pass', 'fail')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Questions Table
CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_text TEXT NOT NULL,
    question_order INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Answers Table
CREATE TABLE IF NOT EXISTS public.answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    interviewee_id UUID NOT NULL REFERENCES public.interviewees(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    answer_text TEXT NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(interviewee_id, question_id)
);

-- 4. Evaluations Table
CREATE TABLE IF NOT EXISTS public.evaluations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    interviewee_id UUID NOT NULL REFERENCES public.interviewees(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    score INTEGER CHECK (score >= 1 AND score <= 5),
    comment TEXT,
    evaluator_id UUID NOT NULL REFERENCES auth.users(id),
    evaluated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(interviewee_id, question_id)
);

-- 5. Admins Table
CREATE TABLE IF NOT EXISTS public.admins (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. System Settings Table
CREATE TABLE IF NOT EXISTS public.system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key TEXT UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_interviewees_token ON public.interviewees(access_token);
CREATE INDEX IF NOT EXISTS idx_interviewees_status ON public.interviewees(status);
CREATE INDEX IF NOT EXISTS idx_questions_order ON public.questions(question_order);
CREATE INDEX IF NOT EXISTS idx_questions_active ON public.questions(is_active);
CREATE INDEX IF NOT EXISTS idx_answers_interviewee ON public.answers(interviewee_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_interviewee ON public.evaluations(interviewee_id);
CREATE INDEX IF NOT EXISTS idx_system_settings_key ON public.system_settings(setting_key);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for interviewees table
CREATE TRIGGER update_interviewees_updated_at
    BEFORE UPDATE ON public.interviewees
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- RLS (Row Level Security) Policies

-- Enable RLS on all tables
ALTER TABLE public.interviewees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Interviewees policies
CREATE POLICY "Interviewees can view own data" ON public.interviewees
    FOR SELECT USING (auth.uid() IS NULL); -- Public access via token

CREATE POLICY "Admins can view all interviewees" ON public.interviewees
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid())
    );

CREATE POLICY "Admins can update interviewees" ON public.interviewees
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid())
    );

-- Questions policies
CREATE POLICY "Anyone can view active questions" ON public.questions
    FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage questions" ON public.questions
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid())
    );

-- Answers policies
CREATE POLICY "Users can view own answers" ON public.answers
    FOR SELECT USING (auth.uid() IS NULL);

CREATE POLICY "Users can insert own answers" ON public.answers
    FOR INSERT WITH CHECK (auth.uid() IS NULL);

CREATE POLICY "Admins can view all answers" ON public.answers
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid())
    );

-- Evaluations policies
CREATE POLICY "Admins can manage evaluations" ON public.evaluations
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid())
    );

-- System Settings policies
CREATE POLICY "Anyone can view system settings" ON public.system_settings
    FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage system settings" ON public.system_settings
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid())
    );

-- Insert default system settings
INSERT INTO public.system_settings (setting_key, setting_value)
VALUES ('result_announcement_date', '2026-12-31T00:00:00Z')
ON CONFLICT (setting_key) DO NOTHING;
