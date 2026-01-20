import * as React from 'react';
import { useState } from 'react';
import { View, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { Text, Card, Chip, Searchbar, ActivityIndicator, useTheme, Button, Portal, Dialog, TextInput, IconButton } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Linking from 'expo-linking';
import * as Clipboard from 'expo-clipboard';
import { AdminStackParamList } from '../../navigation/linking';
import { intervieweeService } from '../../services/interviewee.service';
import { Interviewee } from '../../types/database';

type NavigationProp = NativeStackNavigationProp<AdminStackParamList, 'IntervieweeList'>;

export default function IntervieweeListScreen() {
  const [interviewees, setInterviewees] = useState<Interviewee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'submitted' | 'evaluated'>('all');
  
  // Registration Modals
  const [singleAddVisible, setSingleAddVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Link Modal
  const [linkModalVisible, setLinkModalVisible] = useState(false);
  const [selectedLink, setSelectedLink] = useState('');
  const [selectedIntervieweeName, setSelectedIntervieweeName] = useState('');

  const navigation = useNavigation<NavigationProp>();
  const theme = useTheme();

  useFocusEffect(
    React.useCallback(() => {
      loadInterviewees();
    }, [])
  );

  const loadInterviewees = async () => {
    try {
      setLoading(true);
      const data = await intervieweeService.getAll();
      setInterviewees(data);
    } catch (error) {
      console.error('Error loading interviewees:', error);
      Alert.alert('오류', '지원자 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSingle = async () => {
    if (!newName || !newEmail) {
      Alert.alert('알림', '이름과 이메일을 모두 입력해 주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      await intervieweeService.create(newName, newEmail);
      setSingleAddVisible(false);
      setNewName('');
      setNewEmail('');
      loadInterviewees();
      Alert.alert('성공', '지원자가 등록되었습니다.');
    } catch (error: any) {
      console.error('Registration error details:', error);
      Alert.alert('오류', `등록 중 문제 발생: ${error.message || '알 수 없는 오류'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'application/vnd.ms-excel'],
      });

      if (result.canceled) return;

      const fileUri = result.assets[0].uri;
      const fileContent = await FileSystem.readAsStringAsync(fileUri);
      
      // Basic CSV parsing (Handle both \n and \r\n)
      const rows = fileContent.split(/\r?\n/).filter(row => row.trim() !== '');
      
      // Assume first row is header if it contains common terms like "name" or "이름"
      const hasHeader = rows[0].toLowerCase().includes('name') || rows[0].includes('이름');
      const startIdx = hasHeader ? 1 : 0;

      const data = rows.slice(startIdx).map(row => {
        const [name, email] = row.split(',').map(cell => cell.trim());
        return { name, email };
      }).filter(item => item.name && item.email);

      if (data.length === 0) {
        Alert.alert('알림', '유효한 데이터가 없습니다. (CSV 형식: 이름, 이메일)');
        return;
      }

      Alert.alert(
        '대량 등록 확인',
        `${data.length}명의 지원자를 등록하시겠습니까?`,
        [
          { text: '취소', style: 'cancel' },
          { 
            text: '등록 시작', 
            onPress: async () => {
              setLoading(true);
              try {
                await intervieweeService.bulkCreate(data);
                loadInterviewees();
                Alert.alert('성공', `${data.length}명이 등록되었습니다.`);
              } catch (e) {
                Alert.alert('오류', '대량 등록 중 문제 발생');
              }
            } 
          }
        ]
      );
    } catch (error) {
      console.error('File pick error:', error);
      Alert.alert('오류', '파일을 읽는 중 문제가 발생했습니다.');
    }
  };

  const stats = {
    total: interviewees.length,
    pending: interviewees.filter(i => i.status === 'pending').length,
    submitted: interviewees.filter(i => i.status === 'submitted').length,
    evaluated: interviewees.filter(i => i.status === 'evaluated').length,
  };

  const filteredInterviewees = interviewees.filter((i) => {
    const matchesSearch = (i.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (i.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleShowLink = (interviewee: Interviewee) => {
    const deepLink = Linking.createURL(`interview/${interviewee.accessToken}`);
    setSelectedLink(deepLink);
    setSelectedIntervieweeName(interviewee.name);
    setLinkModalVisible(true);
  };

  const handleCopyLink = async () => {
    await Clipboard.setStringAsync(selectedLink);
    Alert.alert('복사 성공', '면접 링크가 클립보드에 복사되었습니다.');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'evaluated': return '#4CAF50';
      case 'submitted': return '#2196F3';
      case 'pending': return '#FF9800';
      default: return '#757575';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'evaluated': return '평가완료';
      case 'submitted': return '제출완료';
      case 'pending': return '대기중';
      default: return status;
    }
  };

  const renderItem = ({ item }: { item: Interviewee }) => (
    <Card 
      style={styles.card} 
      onPress={() => navigation.navigate('IntervieweeDetail', { id: item.id })}
    >
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text variant="titleMedium">{item.name}</Text>
              {item.invitationSent && (
                <IconButton 
                  icon="email-check" 
                  size={16} 
                  iconColor="#4CAF50" 
                  style={{ margin: 0, marginLeft: 4 }} 
                />
              )}
            </View>
            <Text variant="bodySmall" style={styles.emailText}>{item.email}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Button 
              mode="text" 
              compact 
              onPress={() => handleShowLink(item)}
              icon="link-variant"
              textColor="#2196F3"
            >
              링크
            </Button>
            <Chip 
              textStyle={{ color: 'white', fontSize: 10, fontWeight: 'bold' }} 
              style={{ backgroundColor: getStatusColor(item.status), height: 24, borderRadius: 6, marginLeft: 8 }}
            >
              {getStatusText(item.status)}
            </Chip>
          </View>
        </View>
        <View style={styles.cardFooter}>
          <Text variant="labelSmall" style={styles.dateText}>
            등록: {item.createdAt?.toDate ? item.createdAt.toDate().toLocaleDateString() : 'N/A'}
          </Text>
          {item.invitationSentAt && (
            <Text variant="labelSmall" style={[styles.dateText, { marginLeft: 8 }]}>
              발송: {item.invitationSentAt?.toDate ? item.invitationSentAt.toDate().toLocaleDateString() : 'N/A'}
            </Text>
          )}
          <View style={{ flex: 1 }} />
          {item.result && (
            <Text 
              variant="labelSmall" 
              style={[
                styles.resultText, 
                { color: item.result === 'pass' ? '#4CAF50' : '#F44336' }
              ]}
            >
              결과: {item.result === 'pass' ? '합격' : '불합격'}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Stats Summary */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll}>
        <Card style={[styles.statsCard, { backgroundColor: '#E3F2FD' }]}>
          <Card.Content>
            <Text variant="labelMedium">전체</Text>
            <Text variant="headlineSmall" style={styles.statsNumber}>{stats.total}</Text>
          </Card.Content>
        </Card>
        <Card style={[styles.statsCard, { backgroundColor: '#FFF3E0' }]}>
          <Card.Content>
            <Text variant="labelMedium">대기중</Text>
            <Text variant="headlineSmall" style={[styles.statsNumber, { color: '#EF6C00' }]}>{stats.pending}</Text>
          </Card.Content>
        </Card>
        <Card style={[styles.statsCard, { backgroundColor: '#E8F5E9' }]}>
          <Card.Content>
            <Text variant="labelMedium">제출함</Text>
            <Text variant="headlineSmall" style={[styles.statsNumber, { color: '#2E7D32' }]}>{stats.submitted}</Text>
          </Card.Content>
        </Card>
        <Card style={[styles.statsCard, { backgroundColor: '#F3E5F5' }]}>
          <Card.Content>
            <Text variant="labelMedium">평가됨</Text>
            <Text variant="headlineSmall" style={[styles.statsNumber, { color: '#6A1B9A' }]}>{stats.evaluated}</Text>
          </Card.Content>
        </Card>
      </ScrollView>

      <View style={styles.actionHeader}>
        <Button 
          mode="contained" 
          icon="account-plus" 
          onPress={() => setSingleAddVisible(true)}
          style={styles.actionBtn}
        >
          개별 등록
        </Button>
        <Button 
          mode="outlined" 
          icon="file-upload" 
          onPress={handleBulkUpload}
          style={styles.actionBtn}
        >
          CSV 업로드
        </Button>
      </View>

      <Searchbar
        placeholder="이름 또는 이메일 검색"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />
      
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            { id: 'all', label: '전체' },
            { id: 'pending', label: '대기중' },
            { id: 'submitted', label: '제출완료' },
            { id: 'evaluated', label: '평가완료' },
          ]}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Chip
              selected={statusFilter === item.id}
              onPress={() => setStatusFilter(item.id as any)}
              style={styles.filterChip}
              mode="outlined"
            >
              {item.label}
            </Chip>
          )}
        />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} />
      ) : (
        <FlatList
          data={filteredInterviewees}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          onRefresh={loadInterviewees}
          refreshing={loading}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <IconButton icon="account-off" size={48} iconColor="#ccc" />
              <Text style={styles.emptyText}>지원자가 없습니다.</Text>
            </View>
          }
        />
      )}

      {/* Individual Add Dialog */}
      <Portal>
        <Dialog visible={singleAddVisible} onDismiss={() => setSingleAddVisible(false)}>
          <Dialog.Title>신규 지원자 등록</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="이름"
              value={newName}
              onChangeText={setNewName}
              style={styles.input}
              mode="outlined"
            />
            <TextInput
              label="이메일"
              value={newEmail}
              onChangeText={setNewEmail}
              keyboardType="email-address"
              style={styles.input}
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSingleAddVisible(false)}>취소</Button>
            <Button loading={isSubmitting} onPress={handleCreateSingle}>등록</Button>
          </Dialog.Actions>
        </Dialog>

        {/* Link Sharing Dialog */}
        <Dialog visible={linkModalVisible} onDismiss={() => setLinkModalVisible(false)}>
          <Dialog.Title>{selectedIntervieweeName}님의 면접 링크</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium" style={{ marginBottom: 10 }}>
              아래 링크를 복사하여 지원자에게 전달해 주세요.
            </Text>
            <TextInput
              value={selectedLink}
              mode="outlined"
              editable={false}
              multiline
              style={{ backgroundColor: '#f5f5f5' }}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLinkModalVisible(false)}>닫기</Button>
            <Button mode="contained" onPress={handleCopyLink}>복사하기</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  statsScroll: {
    padding: 16,
    flexGrow: 0,
    marginBottom: -8,
  },
  statsCard: {
    width: 120,
    marginRight: 10,
    elevation: 0,
    borderRadius: 12,
  },
  statsNumber: {
    fontWeight: 'bold',
    marginTop: 4,
  },
  actionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  actionBtn: {
    flex: 0.48,
    borderRadius: 8,
  },
  searchbar: {
    margin: 16,
    elevation: 2,
    borderRadius: 12,
    backgroundColor: 'white',
  },
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
    height: 48,
  },
  filterChip: {
    marginRight: 8,
    borderRadius: 8,
  },
  loader: {
    marginTop: 32,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  card: {
    marginBottom: 12,
    elevation: 1,
    borderRadius: 12,
    backgroundColor: 'white',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  emailText: {
    color: '#757575',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  dateText: {
    color: '#9e9e9e',
    fontSize: 11,
  },
  resultText: {
    fontWeight: '700',
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 64,
  },
  emptyText: {
    color: '#9e9e9e',
    fontSize: 16,
  },
  input: {
    marginBottom: 16,
  },
});
