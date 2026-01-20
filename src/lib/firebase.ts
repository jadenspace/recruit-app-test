import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

// Export Firebase instances
export { auth, firestore };

// Collection references for easier access
export const collections = {
  interviewees: () => firestore().collection('interviewees'),
  questions: () => firestore().collection('questions'),
  admins: () => firestore().collection('admins'),
  systemSettings: () => firestore().collection('systemSettings'),
};

// Helper to get answers subcollection
export const answersCollection = (intervieweeId: string) =>
  firestore().collection('interviewees').doc(intervieweeId).collection('answers');

// Helper to get evaluations subcollection
export const evaluationsCollection = (intervieweeId: string) =>
  firestore().collection('interviewees').doc(intervieweeId).collection('evaluations');
