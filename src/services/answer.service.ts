import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { Answer, Question } from '../types/database';

const DRAFT_KEY_PREFIX = 'answer_draft_';

export const answerService = {
  // Get answers by interviewee ID
  async getByIntervieweeId(intervieweeId: string): Promise<Answer[]> {
    const { data, error } = await supabase
      .from('answers')
      .select('*')
      .eq('interviewee_id', intervieweeId);

    if (error) throw error;
    return data || [];
  },

  // Get answers with questions for an interviewee
  async getWithQuestions(intervieweeId: string) {
    const { data, error } = await supabase
      .from('answers')
      .select(`
        *,
        question:questions(*)
      `)
      .eq('interviewee_id', intervieweeId);

    if (error) throw error;
    return data || [];
  },

  // Submit answers
  async submit(intervieweeId: string, answers: { questionId: string; text: string }[]): Promise<void> {
    const answerData = answers.map((a) => ({
      interviewee_id: intervieweeId,
      question_id: a.questionId,
      answer_text: a.text,
    }));

    const { error } = await supabase.from('answers').upsert(answerData);

    if (error) throw error;

    // Clear drafts after successful submission
    await this.clearDrafts(intervieweeId);
  },

  // Save draft locally
  async saveDraft(intervieweeId: string, questionId: string, text: string): Promise<void> {
    const key = `${DRAFT_KEY_PREFIX}${intervieweeId}_${questionId}`;
    await AsyncStorage.setItem(key, text);
  },

  // Get draft
  async getDraft(intervieweeId: string, questionId: string): Promise<string | null> {
    const key = `${DRAFT_KEY_PREFIX}${intervieweeId}_${questionId}`;
    return await AsyncStorage.getItem(key);
  },

  // Get all drafts for an interviewee
  async getAllDrafts(intervieweeId: string, questions: Question[]): Promise<Record<string, string>> {
    const drafts: Record<string, string> = {};
    
    for (const question of questions) {
      const draft = await this.getDraft(intervieweeId, question.id);
      if (draft) {
        drafts[question.id] = draft;
      }
    }
    
    return drafts;
  },

  // Clear all drafts for an interviewee
  async clearDrafts(intervieweeId: string): Promise<void> {
    const keys = await AsyncStorage.getAllKeys();
    const draftKeys = keys.filter((key) => key.startsWith(`${DRAFT_KEY_PREFIX}${intervieweeId}_`));
    await AsyncStorage.multiRemove(draftKeys);
  },
};
