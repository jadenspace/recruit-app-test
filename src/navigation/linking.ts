import { LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';

export type RootStackParamList = {
  IntervieweeFlow: {
    token?: string;
  };
  AdminFlow: undefined;
  Login: undefined;
};

export type IntervieweeStackParamList = {
  Interview: {
    token: string;
  };
  Result: {
    token: string;
  };
};

export type AdminStackParamList = {
  Dashboard: undefined;
  IntervieweeList: undefined;
  IntervieweeDetail: {
    id: string;
  };
  QuestionManagement: undefined;
  SystemSettings: undefined;
  Login: undefined;
};

const prefix = Linking.createURL('/');

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [prefix, 'iic-recruit://'],
  config: {
    screens: {
      IntervieweeFlow: {
        path: 'interview/:token',
        parse: {
          token: (token: string) => token,
        },
      },
      AdminFlow: 'admin',
    },
  },
};
