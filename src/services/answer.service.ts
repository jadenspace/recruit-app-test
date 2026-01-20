import AsyncStorage from '@react-native-async-storage/async-storage';
import { answersCollection } from '../lib/firebase';
import { Answer, Question } from '../types/database';
import firestore from '@react-native-firebase/firestore';

const DRAFT_KEY_PREFIX = 'answer_draft_';

export const answerService = {
  // Get answers by interviewee ID
  async getByIntervieweeId(intervieweeId: string): Promise<Answer[]> {
    const snapshot = await answersCollection(intervieweeId).get();

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Answer[];
  },

  // Get answers with questions for an interviewee
  async getWithQuestions(intervieweeId: string) {
    const answersSnapshot = await answersCollection(intervieweeId).get();
    
    const answersWithQuestions = await Promise.all(
      answersSnapshot.docs.map(async (doc) => {
        const answerData = doc.data();
        return {
          id: doc.id,
          ...answerData,
        };
      })
    );

    return answersWithQuestions;
  },

  // Submit answers
  async submit(intervieweeId: string, answers: { questionId: string; text: string }[]): Promise<void> {
    const batch = firestore().batch();

    answers.forEach((a) => {
      const docRef = answersCollection(intervieweeId).doc();
      batch.set(docRef, {
        questionId: a.questionId,
        answerText: a.text,
        submittedAt: firestore.FieldValue.serverTimestamp(),
      });
    });

    await batch.commit();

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
