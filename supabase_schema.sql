-- =====================================================
-- 留学生サポートアプリ Supabase スキーマ
-- Supabase SQL Editor で実行してください
-- =====================================================

-- お金管理: 支出テーブル
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT DEFAULT 'JPY',
  category TEXT NOT NULL CHECK (category IN ('food','transport','entertainment','study','health','other')),
  note TEXT DEFAULT '',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- お金管理: 予算テーブル
CREATE TABLE IF NOT EXISTS budgets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  monthly_limit NUMERIC(10, 2) NOT NULL,
  currency TEXT DEFAULT 'JPY',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 食事管理テーブル
CREATE TABLE IF NOT EXISTS meals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  calories NUMERIC(8, 1) DEFAULT 0,
  protein NUMERIC(6, 1) DEFAULT 0,
  carbs NUMERIC(6, 1) DEFAULT 0,
  fat NUMERIC(6, 1) DEFAULT 0,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','snack')),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 学習管理テーブル
CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  note TEXT DEFAULT '',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 気分管理テーブル
CREATE TABLE IF NOT EXISTS mood_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mood INTEGER NOT NULL CHECK (mood BETWEEN 1 AND 5),
  note TEXT DEFAULT '',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- 目標管理テーブル
CREATE TABLE IF NOT EXISTS goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('money','study','health','mental','english','other')),
  target_date DATE,
  is_completed BOOLEAN DEFAULT FALSE,
  progress INTEGER DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- Row Level Security (RLS) 設定
-- 各ユーザーは自分のデータのみ操作可能
-- =====================================================

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

-- expenses ポリシー
CREATE POLICY "users_own_expenses" ON expenses FOR ALL USING (auth.uid() = user_id);

-- budgets ポリシー
CREATE POLICY "users_own_budgets" ON budgets FOR ALL USING (auth.uid() = user_id);

-- meals ポリシー
CREATE POLICY "users_own_meals" ON meals FOR ALL USING (auth.uid() = user_id);

-- study_sessions ポリシー
CREATE POLICY "users_own_study_sessions" ON study_sessions FOR ALL USING (auth.uid() = user_id);

-- mood_entries ポリシー
CREATE POLICY "users_own_mood_entries" ON mood_entries FOR ALL USING (auth.uid() = user_id);

-- goals ポリシー
CREATE POLICY "users_own_goals" ON goals FOR ALL USING (auth.uid() = user_id);
