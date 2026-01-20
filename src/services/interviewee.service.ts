import { collections } from '../lib/firebase';
import { Interviewee } from '../types/database';

export const intervieweeService = {
  // Get interviewee by access token
  async getByToken(token: string): Promise<Interviewee | null> {
    try {
      const snapshot = await collections
        .interviewees()
        .where('accessToken', '==', token)
        .limit(1)
        .get();

      if (snapshot.empty) return null;

      const doc = snapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
      } as Interviewee;
    } catch (error) {
      console.error('Error fetching interviewee by token:', error);
      return null;
    }
  },

  // Get all interviewees (for admins)
  async getAll(): Promise<Interviewee[]> {
    const snapshot = await collections.interviewees().orderBy('createdAt', 'desc').get();

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Interviewee[];
  },

  // Get interviewee by ID
  async getById(id: string): Promise<Interviewee | null> {
    try {
      const doc = await collections.interviewees().doc(id).get();

      if (!doc.exists) return null;

      return {
        id: doc.id,
        ...doc.data(),
      } as Interviewee;
    } catch (error) {
      console.error('Error fetching interviewee by ID:', error);
      return null;
    }
  },

  // Update interviewee status
  async updateStatus(id: string, status: 'pending' | 'submitted' | 'evaluated'): Promise<void> {
    await collections.interviewees().doc(id).update({ status });
  },

  // Update interviewee result
  async updateResult(id: string, result: 'pass' | 'fail'): Promise<void> {
    await collections.interviewees().doc(id).update({
      result,
      status: 'evaluated',
    });
  },

  // Get statistics
  async getStatistics() {
    const snapshot = await collections.interviewees().get();
    const interviewees = snapshot.docs.map((doc) => doc.data());

    const stats = {
      total: interviewees.length,
      pending: interviewees.filter((i: any) => i.status === 'pending').length,
      submitted: interviewees.filter((i: any) => i.status === 'submitted').length,
      evaluated: interviewees.filter((i: any) => i.status === 'evaluated').length,
      passed: interviewees.filter((i: any) => i.result === 'pass').length,
      failed: interviewees.filter((i: any) => i.result === 'fail').length,
    };

    return stats;
  },
};
