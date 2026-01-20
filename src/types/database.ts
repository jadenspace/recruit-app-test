import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

// Interviewee type
export interface Interviewee {
  id: string;
  email: string;
  name: string;
  accessToken: string;
  status: 'pending' | 'submitted' | 'evaluated';
  result: 'pass' | 'fail' | null;
  invitationSent: boolean;
  invitationSentAt: FirebaseFirestoreTypes.Timestamp | null;
  createdAt: FirebaseFirestoreTypes.Timestamp;
  updatedAt: FirebaseFirestoreTypes.Timestamp;
}

// Question type
export interface Question {
  id: string;
  questionText: string;
  questionOrder: number;
  isActive: boolean;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

// Answer type
export interface Answer {
  id: string;
  questionId: string;
  answerText: string;
  submittedAt: FirebaseFirestoreTypes.Timestamp;
}

// Evaluation type
export interface Evaluation {
  id: string;
  questionId: string;
  score: number;
  comment: string;
  evaluatorId: string;
  evaluatedAt: FirebaseFirestoreTypes.Timestamp;
}

// System Setting type
export interface SystemSetting {
  resultAnnouncementDate: FirebaseFirestoreTypes.Timestamp;
}

// Admin type
export interface Admin {
  role: 'super_admin' | 'admin';
  createdAt: FirebaseFirestoreTypes.Timestamp;
}
