import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { AdminStackParamList } from './linking';
import LoginScreen from '../screens/admin/LoginScreen';
import QuestionManagementScreen from '../screens/admin/QuestionManagementScreen';
import SystemSettingsScreen from '../screens/admin/SystemSettingsScreen';
import AdminIntervieweeNavigator from './AdminIntervieweeNavigator';
import { Button } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';

const Drawer = createDrawerNavigator<AdminStackParamList>();

export default function AdminNavigator() {
  const { signOut } = useAuth();

  return (
    <Drawer.Navigator>
      <Drawer.Screen
        name="IntervieweeList"
        component={AdminIntervieweeNavigator}
        options={{
          title: '지원자 관리',
          drawerLabel: '지원자 관리',
        }}
      />
      <Drawer.Screen
        name="QuestionManagement"
        component={QuestionManagementScreen}
        options={{
          title: '질문 관리',
          drawerLabel: '질문 관리',
        }}
      />
      <Drawer.Screen
        name="SystemSettings"
        component={SystemSettingsScreen}
        options={{
          title: '시스템 설정',
          drawerLabel: '시스템 설정',
        }}
      />
    </Drawer.Navigator>
  );
}
