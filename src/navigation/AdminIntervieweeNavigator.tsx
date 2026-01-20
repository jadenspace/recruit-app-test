import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminStackParamList } from './linking';
import IntervieweeListScreen from '../screens/admin/IntervieweeListScreen';
import IntervieweeDetailScreen from '../screens/admin/IntervieweeDetailScreen';

const Stack = createNativeStackNavigator<AdminStackParamList>();

export default function AdminIntervieweeNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="IntervieweeList"
        component={IntervieweeListScreen}
      />
      <Stack.Screen
        name="IntervieweeDetail"
        component={IntervieweeDetailScreen}
        options={{ 
          headerShown: true, 
          title: '지원자 답변 상세',
          headerBackTitle: '목록'
        }}
      />
    </Stack.Navigator>
  );
}
