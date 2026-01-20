import React, { useEffect, useState } from 'react';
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
  const [deepLinkToken, setDeepLinkToken] = useState<string | null>(null);

  useEffect(() => {
    // Handle initial deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    // Listen for deep links
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    return () => subscription.remove();
  }, []);

  const handleDeepLink = (url: string) => {
    const parsed = Linking.parse(url);
    if (parsed.path?.startsWith('interview/')) {
      const token = parsed.path.replace('interview/', '');
      setDeepLinkToken(token);
      setIntervieweeToken(token);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Determine initial route based on state
  const getInitialRouteName = () => {
    if (deepLinkToken) return 'IntervieweeFlow';
    if (user && isAdmin) return 'AdminFlow';
    return 'Login';
  };

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator 
        screenOptions={{ headerShown: false }}
        initialRouteName={getInitialRouteName()}
      >
        <Stack.Screen
          name="IntervieweeFlow"
          component={IntervieweeNavigator}
          initialParams={{ token: deepLinkToken || undefined }}
        />
        <Stack.Screen 
          name="AdminFlow" 
          component={AdminNavigator} 
        />
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: true, title: '로그인' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
