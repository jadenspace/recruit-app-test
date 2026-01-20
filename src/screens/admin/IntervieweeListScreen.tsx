import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, Card, Chip, Searchbar, ActivityIndicator, useTheme } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminStackParamList } from '../../navigation/linking';
import { intervieweeService } from '../../services/interviewee.service';
import { Interviewee } from '../../types/database';

type NavigationProp = NativeStackNavigationProp<AdminStackParamList, 'IntervieweeList'>;

export default function IntervieweeListScreen() {
  const [interviewees, setInterviewees] = useState<Interviewee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'submitted' | 'evaluated'>('all');
  
  const navigation = useNavigation<NavigationProp>();
  const theme = useTheme();

  useEffect(() => {
    loadInterviewees();
  }, []);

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

  const onChangeSearch = (query: string) => setSearchQuery(query);

  const filteredInterviewees = interviewees.filter((i) => {
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          i.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
          <View>
            <Text variant="titleMedium">{item.name}</Text>
            <Text variant="bodySmall" style={styles.emailText}>{item.email}</Text>
          </View>
          <Chip 
            textStyle={{ color: 'white', fontSize: 12 }} 
            style={{ backgroundColor: getStatusColor(item.status), height: 28 }}
          >
            {getStatusText(item.status)}
          </Chip>
        </View>
        <View style={styles.cardFooter}>
          <Text variant="labelSmall" style={styles.dateText}>
            등록일: {item.createdAt?.toDate().toLocaleDateString()}
          </Text>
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
      <Searchbar
        placeholder="이름 또는 이메일 검색"
        onChangeText={onChangeSearch}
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
            <Text style={styles.emptyText}>지원자가 없습니다.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchbar: {
    margin: 16,
    elevation: 2,
  },
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
    height: 48,
  },
  filterChip: {
    marginRight: 8,
  },
  loader: {
    marginTop: 32,
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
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
    borderTopColor: '#e0e0e0',
    paddingTop: 8,
  },
  dateText: {
    color: '#9e9e9e',
  },
  resultText: {
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 48,
    color: '#9e9e9e',
  },
});
