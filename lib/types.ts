export type Category = "food" | "transport" | "entertainment" | "study" | "health" | "other";

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  category: Category;
  note: string;
  date: string;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  monthly_limit: number;
  currency: string;
  created_at: string;
}

export interface Meal {
  id: string;
  user_id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
  date: string;
  created_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  subject: string;
  duration_minutes: number;
  note: string;
  date: string;
  created_at: string;
}

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export interface MoodEntry {
  id: string;
  user_id: string;
  mood: MoodLevel;
  note: string;
  date: string;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: "money" | "study" | "health" | "mental" | "english" | "other";
  target_date: string;
  is_completed: boolean;
  progress: number;
  created_at: string;
}

export interface PhraseFavorite {
  id: string;
  user_id: string;
  phrase_id: string;
  created_at: string;
}
