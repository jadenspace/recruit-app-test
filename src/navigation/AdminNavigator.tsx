import * as React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { 
  createDrawerNavigator, 
  DrawerContentScrollView, 
  DrawerItemList, 
  DrawerItem 
} from '@react-navigation/drawer';
import { Text, Divider, useTheme, IconButton } from 'react-native-paper';
import { AdminStackParamList } from './linking';
import QuestionManagementScreen from '../screens/admin/QuestionManagementScreen';
import SystemSettingsScreen from '../screens/admin/SystemSettingsScreen';
import AdminIntervieweeNavigator from './AdminIntervieweeNavigator';
import { useAuth } from '../contexts/AuthContext';

const Drawer = createDrawerNavigator<AdminStackParamList>();

function CustomDrawerContent(props: any) {
  const { signOut, user } = useAuth();
  const theme = useTheme();

  const handleLogout = () => {
    Alert.alert(
      '로그아웃',
      '정말 로그아웃 하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        { 
          text: '로그아웃', 
          onPress: async () => {
            try {
              await signOut();
            } catch (error) {
              Alert.alert('오류', '로그아웃 중 문제가 발생했습니다.');
            }
          },
          style: 'destructive'
        }
      ]
    );
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      <View style={styles.drawerHeader}>
        <IconButton icon="account-circle" size={40} iconColor={theme.colors.primary} />
        <View style={styles.userInfo}>
          <Text variant="titleMedium" style={styles.userName}>관리자</Text>
          <Text variant="bodySmall" style={styles.userEmail}>{user?.email}</Text>
        </View>
      </View>
      <Divider style={styles.divider} />
      
      <View style={{ flex: 1 }}>
        <DrawerItemList {...props} />
      </View>

      <Divider style={styles.divider} />
      <DrawerItem
        label="로그아웃"
        icon={({ color, size }) => (
          <IconButton icon="logout" size={size} iconColor={color} style={{ margin: 0 }} />
        )}
        onPress={handleLogout}
        labelStyle={{ marginLeft: -16, color: '#F44336' }}
      />
    </DrawerContentScrollView>
  );
}

export default function AdminNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveBackgroundColor: '#E3F2FD',
        drawerActiveTintColor: '#2196F3',
        headerStyle: {
          backgroundColor: 'white',
        },
      }}
    >
      <Drawer.Screen
        name="IntervieweeList"
        component={AdminIntervieweeNavigator}
        options={{
          title: '지원자 관리',
          drawerLabel: '지원자 관리',
          drawerIcon: ({ color, size }) => <IconButton icon="account-group" size={size} iconColor={color} />
        }}
      />
      <Drawer.Screen
        name="QuestionManagement"
        component={QuestionManagementScreen}
        options={{
          title: '질문 관리',
          drawerLabel: '질문 관리',
          drawerIcon: ({ color, size }) => <IconButton icon="frequently-asked-questions" size={size} iconColor={color} />
        }}
      />
      <Drawer.Screen
        name="SystemSettings"
        component={SystemSettingsScreen}
        options={{
          title: '시스템 설정',
          drawerLabel: '시스템 설정',
          drawerIcon: ({ color, size }) => <IconButton icon="cog" size={size} iconColor={color} />
        }}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawerHeader: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  userInfo: {
    marginLeft: 8,
  },
  userName: {
    fontWeight: 'bold',
  },
  userEmail: {
    color: '#757575',
  },
  divider: {
    marginVertical: 8,
  },
});
