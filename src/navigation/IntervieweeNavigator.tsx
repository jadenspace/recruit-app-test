import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { IntervieweeStackParamList } from './linking';
import InterviewScreen from '../screens/interviewee/InterviewScreen';
import ResultScreen from '../screens/interviewee/ResultScreen';

const Stack = createNativeStackNavigator<IntervieweeStackParamList>();

export default function IntervieweeNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Interview"
        component={InterviewScreen}
        options={{ title: '면접 답변' }}
      />
      <Stack.Screen
        name="Result"
        component={ResultScreen}
        options={{ title: '면접 결과' }}
      />
    </Stack.Navigator>
  );
}
