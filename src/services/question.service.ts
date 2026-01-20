import { supabase } from '../lib/supabase';
import { Question } from '../types/database';

export const questionService = {
  // Get active questions for interviewees
  async getActiveQuestions(): Promise<Question[]> {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('is_active', true)
      .order('question_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get all questions (for admins)
  async getAllQuestions(): Promise<Question[]> {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .order('question_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Create a new question
  async createQuestion(text: string, order: number): Promise<Question> {
    const { data, error } = await supabase
      .from('questions')
      .insert({
        question_text: text,
        question_order: order,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update a question
  async updateQuestion(
    id: string,
    updates: { question_text?: string; question_order?: number; is_active?: boolean }
  ): Promise<Question> {
    const { data, error } = await supabase
      .from('questions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete a question
  async deleteQuestion(id: string): Promise<void> {
    const { error } = await supabase.from('questions').delete().eq('id', id);

    if (error) throw error;
  },

  // Update question order (bulk update)
  async updateQuestionsOrder(questions: { id: string; question_order: number }[]): Promise<void> {
    const promises = questions.map((q) =>
      supabase.from('questions').update({ question_order: q.question_order }).eq('id', q.id)
    );

    await Promise.all(promises);
  },
};
