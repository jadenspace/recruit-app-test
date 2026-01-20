import * as React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { IntervieweeStackParamList } from './linking';
import InterviewScreen from '../screens/interviewee/InterviewScreen';
import ResultScreen from '../screens/interviewee/ResultScreen';
import { useAuth } from '../contexts/AuthContext';

const Stack = createNativeStackNavigator<IntervieweeStackParamList>();

type IntervieweeNavigatorProps = {
  route: {
    params?: {
      token?: string;
    };
  };
};

export default function IntervieweeNavigator({ route }: IntervieweeNavigatorProps) {
  const token = route.params?.token;
  const { setIntervieweeToken } = useAuth();

  React.useEffect(() => {
    if (token) {
      setIntervieweeToken(token);
    }
  }, [token]);

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Interview"
        component={InterviewScreen}
        initialParams={{ token: token || '' }}
        options={{ title: '면접 답변' }}
      />
      <Stack.Screen
        name="Result"
        component={ResultScreen}
        initialParams={{ token: token || '' }}
        options={{ title: '면접 결과' }}
      />
    </Stack.Navigator>
  );
}
