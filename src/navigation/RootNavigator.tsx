import * as React from 'react';
import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import * as Linking from 'expo-linking';
import { RootStackParamList, linking } from './linking';
import { useAuth } from '../contexts/AuthContext';
import IntervieweeNavigator from './IntervieweeNavigator';
import AdminNavigator from './AdminNavigator';
import LoginScreen from '../screens/admin/LoginScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { user, isAdmin, loading, setIntervieweeToken } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Debugging logs
  console.log('Current Auth State:', { 
    hasUser: !!user, 
    isAdmin 
  });

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAdmin && user ? (
          <Stack.Screen name="AdminFlow" component={AdminNavigator} />
        ) : (
          <Stack.Screen 
            name="Login" 
            component={LoginScreen} 
            options={{ headerShown: true, title: '관리자 로그인' }} 
          />
        )}
        <Stack.Screen
          name="IntervieweeFlow"
          component={IntervieweeNavigator}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
