import { collections } from '../lib/firebase';
import { SystemSetting } from '../types/database';
import firestore from '@react-native-firebase/firestore';

export const systemService = {
  // Get result announcement date
  async getResultAnnouncementDate(): Promise<Date | null> {
    try {
      const doc = await collections.systemSettings().doc('config').get();
      
      if (!doc.exists) return null;
      
      const data = doc.data() as SystemSetting;
      return data.resultAnnouncementDate?.toDate() || null;
    } catch (error) {
      console.error('Error fetching announcement date:', error);
      return null;
    }
  },

  // Update result announcement date
  async updateResultAnnouncementDate(date: Date): Promise<void> {
    await collections.systemSettings().doc('config').set(
      {
        resultAnnouncementDate: firestore.Timestamp.fromDate(date),
      },
      { merge: true }
    );
  },

  // Check if results can be viewed
  async canViewResults(): Promise<boolean> {
    const announcementDate = await this.getResultAnnouncementDate();
    if (!announcementDate) return false;

    return new Date() >= announcementDate;
  },
};
