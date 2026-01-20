import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, FlatList } from 'react-native';
import { Text, Card, Divider, TextInput, Button, SegmentedButtons, ActivityIndicator, useTheme } from 'react-native-paper';
import { useRoute, RouteProp } from '@react-navigation/native';
import { AdminStackParamList } from '../../navigation/linking';
import { intervieweeService } from '../../services/interviewee.service';
import { questionService } from '../../services/question.service';
import { answerService } from '../../services/answer.service';
import { Interviewee, Question, Answer } from '../../types/database';

type RoutePropType = RouteProp<AdminStackParamList, 'IntervieweeDetail'>;

export default function IntervieweeDetailScreen() {
  const route = useRoute<RoutePropType>();
  const { id } = route.params;
  const theme = useTheme();

  const [loading, setLoading] = useState(true);
  const [interviewee, setInterviewee] = useState<Interviewee | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<'pass' | 'fail' | ''>('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [intervieweeData, allQuestions, submittedAnswers] = await Promise.all([
        intervieweeService.getById(id),
        questionService.getAllQuestions(),
        answerService.getByIntervieweeId(id),
      ]);

      setInterviewee(intervieweeData);
      setQuestions(allQuestions);
      setResult(intervieweeData?.result || '');

      const answerMap: Record<string, string> = {};
      submittedAnswers.forEach((a) => {
        answerMap[a.questionId] = a.answerText;
      });
      setAnswers(answerMap);
    } catch (error) {
      console.error('Error loading detail data:', error);
      Alert.alert('오류', '데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateResult = async () => {
    if (!result) {
      Alert.alert('알림', '결과를 선택해 주세요.');
      return;
    }

    try {
      setUpdating(true);
      await intervieweeService.updateResult(id, result as 'pass' | 'fail');
      Alert.alert('성공', '결과가 업데이트되었습니다.');
      loadData();
    } catch (error) {
      console.error('Error updating result:', error);
      Alert.alert('오류', '결과 업데이트에 실패했습니다.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!interviewee) {
    return (
      <View style={styles.centered}>
        <Text>지원자 정보를 찾을 수 없습니다.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.infoCard}>
        <Card.Title title="지원자 정보" subtitle={`${interviewee.name} (${interviewee.email})`} />
        <Card.Content>
          <View style={styles.row}>
            <Text variant="labelLarge">상태: </Text>
            <Text variant="bodyLarge">{interviewee.status}</Text>
          </View>
          <View style={styles.row}>
            <Text variant="labelLarge">등록일: </Text>
            <Text variant="bodyLarge">{interviewee.createdAt?.toDate().toLocaleString()}</Text>
          </View>
        </Card.Content>
      </Card>

      <Text variant="titleMedium" style={styles.sectionTitle}>답변 내용</Text>
      {questions.map((q) => {
        const answer = answers[q.id];
        return (
          <Card key={q.id} style={styles.answerCard}>
            <Card.Content>
              <Text variant="labelMedium" style={styles.questionOrder}>질문 {q.questionOrder}</Text>
              <Text variant="titleSmall" style={styles.questionText}>{q.questionText}</Text>
              <Divider style={styles.divider} />
              <Text variant="bodyMedium" style={styles.answerText}>
                {answer || '(답변 없음)'}
              </Text>
            </Card.Content>
          </Card>
        );
      })}

      <Text variant="titleMedium" style={styles.sectionTitle}>평가 및 결과</Text>
      <Card style={styles.actionCard}>
        <Card.Content>
          <Text variant="bodyMedium" style={{ marginBottom: 16 }}>합격 여부를 결정해 주세요.</Text>
          <SegmentedButtons
            value={result}
            onValueChange={setResult as any}
            buttons={[
              { value: 'pass', label: '합격', checkedColor: '#4CAF50' },
              { value: 'fail', label: '불합격', checkedColor: '#F44336' },
            ]}
          />
          <Button 
            mode="contained" 
            onPress={handleUpdateResult} 
            loading={updating}
            disabled={updating}
            style={styles.submitButton}
          >
            결과 저장
          </Button>
        </Card.Content>
      </Card>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    marginBottom: 24,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  answerCard: {
    marginBottom: 16,
    elevation: 2,
  },
  questionOrder: {
    color: '#757575',
    marginBottom: 4,
  },
  questionText: {
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 12,
  },
  answerText: {
    lineHeight: 20,
    color: '#424242',
  },
  actionCard: {
    marginBottom: 24,
    elevation: 2,
  },
  submitButton: {
    marginTop: 24,
  },
});
