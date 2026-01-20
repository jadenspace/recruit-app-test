import { collections } from '../lib/firebase';
import { Question } from '../types/database';
import firestore from '@react-native-firebase/firestore';

export const questionService = {
  // Get active questions for interviewees
  async getActiveQuestions(): Promise<Question[]> {
    const snapshot = await collections
      .questions()
      .where('isActive', '==', true)
      .orderBy('questionOrder', 'asc')
      .get();

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Question[];
  },

  // Get all questions (for admins)
  async getAllQuestions(): Promise<Question[]> {
    const snapshot = await collections.questions().orderBy('questionOrder', 'asc').get();

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Question[];
  },

  // Create a new question
  async createQuestion(text: string, order: number): Promise<Question> {
    const docRef = await collections.questions().add({
      questionText: text,
      questionOrder: order,
      isActive: true,
      createdAt: firestore.FieldValue.serverTimestamp(),
    });

    const doc = await docRef.get();
    return {
      id: doc.id,
      ...doc.data(),
    } as Question;
  },

  // Update a question
  async updateQuestion(
    id: string,
    updates: { questionText?: string; questionOrder?: number; isActive?: boolean }
  ): Promise<Question> {
    await collections.questions().doc(id).update(updates);

    const doc = await collections.questions().doc(id).get();
    return {
      id: doc.id,
      ...doc.data(),
    } as Question;
  },

  // Delete a question
  async deleteQuestion(id: string): Promise<void> {
    await collections.questions().doc(id).delete();
  },

  // Update question order (bulk update)
  async updateQuestionsOrder(questions: { id: string; questionOrder: number }[]): Promise<void> {
    const batch = firestore().batch();

    questions.forEach((q) => {
      const docRef = collections.questions().doc(q.id);
      batch.update(docRef, { questionOrder: q.questionOrder });
    });

    await batch.commit();
  },
};
