import { evaluationsCollection } from '../lib/firebase';
import { Evaluation } from '../types/database';
import firestore from '@react-native-firebase/firestore';

export const evaluationService = {
  // Get evaluations for an interviewee
  async getByIntervieweeId(intervieweeId: string): Promise<Evaluation[]> {
    const snapshot = await evaluationsCollection(intervieweeId).get();

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Evaluation[];
  },

  // Get evaluations with question details
  async getWithQuestions(intervieweeId: string) {
    const evaluationsSnapshot = await evaluationsCollection(intervieweeId).get();

    return evaluationsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  },

  // Save or update evaluation
  async saveEvaluation(
    intervieweeId: string,
    questionId: string,
    score: number,
    comment: string,
    evaluatorId: string
  ): Promise<Evaluation> {
    // Find existing evaluation for this question
    const existingSnapshot = await evaluationsCollection(intervieweeId)
      .where('questionId', '==', questionId)
      .limit(1)
      .get();

    const evaluationData = {
      questionId,
      score,
      comment,
      evaluatorId,
      evaluatedAt: firestore.FieldValue.serverTimestamp(),
    };

    let docRef;
    if (!existingSnapshot.empty) {
      // Update existing
      docRef = existingSnapshot.docs[0].ref;
      await docRef.update(evaluationData);
    } else {
      // Create new
      docRef = await evaluationsCollection(intervieweeId).add(evaluationData);
    }

    const doc = await docRef.get();
    return {
      id: doc.id,
      ...doc.data(),
    } as Evaluation;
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
    const batch = firestore().batch();

    evaluations.forEach((e) => {
      const docRef = evaluationsCollection(e.intervieweeId).doc();
      batch.set(docRef, {
        questionId: e.questionId,
        score: e.score,
        comment: e.comment,
        evaluatorId: e.evaluatorId,
        evaluatedAt: firestore.FieldValue.serverTimestamp(),
      });
    });

    await batch.commit();
  },
};
