import { supabase } from '../lib/supabase';
import { Evaluation } from '../types/database';

export const evaluationService = {
  // Get evaluations for an interviewee
  async getByIntervieweeId(intervieweeId: string): Promise<Evaluation[]> {
    const { data, error } = await supabase
      .from('evaluations')
      .select('*')
      .eq('interviewee_id', intervieweeId);

    if (error) throw error;
    return data || [];
  },

  // Get evaluations with question details
  async getWithQuestions(intervieweeId: string) {
    const { data, error } = await supabase
      .from('evaluations')
      .select(`
        *,
        question:questions(*)
      `)
      .eq('interviewee_id', intervieweeId);

    if (error) throw error;
    return data || [];
  },

  // Save or update evaluation
  async saveEvaluation(
    intervieweeId: string,
    questionId: string,
    score: number,
    comment: string,
    evaluatorId: string
  ): Promise<Evaluation> {
    const { data, error } = await supabase
      .from('evaluations')
      .upsert({
        interviewee_id: intervieweeId,
        question_id: questionId,
        score,
        comment,
        evaluator_id: evaluatorId,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Batch save evaluations
  async saveEvaluations(
    evaluations: {
      intervieweeId: string;
      questionId: string;
      score: number;
      comment: string;
      evaluatorId: string;
    }[]
  ): Promise<void> {
    const evalData = evaluations.map((e) => ({
      interviewee_id: e.intervieweeId,
      question_id: e.questionId,
      score: e.score,
      comment: e.comment,
      evaluator_id: e.evaluatorId,
    }));

    const { error } = await supabase.from('evaluations').upsert(evalData);

    if (error) throw error;
  },
};
