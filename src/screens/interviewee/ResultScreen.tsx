import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Card, Text, ActivityIndicator, Button } from 'react-native-paper';
import { RouteProp, useRoute } from '@react-navigation/native';
import { IntervieweeStackParamList } from '../../navigation/linking';
import { intervieweeService } from '../../services/interviewee.service';
import { systemService } from '../../services/system.service';

type ResultScreenRouteProp = RouteProp<IntervieweeStackParamList, 'Result'>;

export default function ResultScreen() {
  const route = useRoute<ResultScreenRouteProp>();
  const { token } = route.params;

  const [loading, setLoading] = useState(true);
  const [interviewee, setInterviewee] = useState<any>(null);
  const [canView, setCanView] = useState(false);
  const [announcementDate, setAnnouncementDate] = useState<Date | null>(null);

  useEffect(() => {
    loadData();
  }, [token]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Verify token and get interviewee
      const intervieweeData = await intervieweeService.getByToken(token);
      if (!intervieweeData) {
        Alert.alert('오류', '유효하지 않은 접근 링크입니다');
        return;
      }

      setInterviewee(intervieweeData);

      // Check if results can be viewed
      const canViewResults = await systemService.canViewResults();
      setCanView(canViewResults);

      // Get announcement date
      const date = await systemService.getResultAnnouncementDate();
      setAnnouncementDate(date);

      // Show alert if not yet announced
      if (!canViewResults) {
        Alert.alert(
          '아직 발표일이 아닙니다',
          date
            ? `결과는 ${date.toLocaleDateString('ko-KR')} ${date.toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
              })}에 확인하실 수 있습니다.`
            : '결과 발표일이 설정되지 않았습니다.'
        );
      }
    } catch (error) {
      console.error('Error loading result:', error);
      Alert.alert('오류', '데이터를 불러오는 중 문제가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>로딩 중...</Text>
      </View>
    );
  }

  if (!interviewee) {
    return (
      <View style={styles.center}>
        <Text>유효하지 않은 접근입니다.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.title}>
            면접 결과
          </Text>
          <Text variant="bodyLarge" style={styles.name}>
            {interviewee.name}님
          </Text>

          {!canView ? (
            <View style={styles.waitingContainer}>
              <Text variant="titleLarge" style={styles.waitingText}>
                ⏰
              </Text>
              <Text variant="titleMedium" style={styles.waitingTitle}>
                아직 발표일이 아닙니다
              </Text>
              {announcementDate && (
                <Text variant="bodyMedium" style={styles.dateText}>
                  발표일: {announcementDate.toLocaleDateString('ko-KR')}{' '}
                  {announcementDate.toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              )}
              <Button mode="outlined" onPress={loadData} style={styles.refreshButton}>
                새로고침
              </Button>
            </View>
          ) : (
            <View style={styles.resultContainer}>
              {interviewee.result === 'pass' ? (
                <View style={styles.passContainer}>
                  <Text variant="displaySmall" style={styles.passIcon}>
                    🎉
                  </Text>
                  <Text variant="headlineMedium" style={styles.passText}>
                    합격
                  </Text>
                  <Text variant="bodyLarge" style={styles.congratsText}>
                    축하합니다!
                  </Text>
                </View>
              ) : interviewee.result === 'fail' ? (
                <View style={styles.failContainer}>
                  <Text variant="displaySmall" style={styles.failIcon}>
                    📋
                  </Text>
                  <Text variant="headlineMedium" style={styles.failText}>
                    불합격
                  </Text>
                  <Text variant="bodyMedium" style={styles.messageText}>
                    아쉽지만 이번 기회에는 인연이 닿지 않았습니다.
                  </Text>
                </View>
              ) : (
                <View style={styles.pendingContainer}>
                  <Text variant="titleMedium">평가가 아직 완료되지 않았습니다.</Text>
                </View>
              )}
            </View>
          )}
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
  },
  card: {
    padding: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  name: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
  },
  waitingContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  waitingText: {
    fontSize: 64,
    marginBottom: 16,
  },
  waitingTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  dateText: {
    marginTop: 8,
    color: '#666',
    textAlign: 'center',
  },
  refreshButton: {
    marginTop: 24,
  },
  resultContainer: {
    paddingVertical: 32,
  },
  passContainer: {
    alignItems: 'center',
  },
  passIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  passText: {
    color: '#4caf50',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  congratsText: {
    color: '#666',
  },
  failContainer: {
    alignItems: 'center',
  },
  failIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  failText: {
    color: '#f44336',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  messageText: {
    color: '#666',
    textAlign: 'center',
  },
  pendingContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
});
