import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Card,
  TextInput,
  Button,
  Text,
  ActivityIndicator,
  Divider,
  Portal,
  Modal,
} from 'react-native-paper';
import { RouteProp, useRoute } from '@react-navigation/native';
import { IntervieweeStackParamList } from '../../navigation/linking';
import { questionService } from '../../services/question.service';
import { answerService } from '../../services/answer.service';
import { intervieweeService } from '../../services/interviewee.service';
import { Question } from '../../types/database';

type InterviewScreenRouteProp = RouteProp<IntervieweeStackParamList, 'Interview'>;

export default function InterviewScreen() {
  const route = useRoute<InterviewScreenRouteProp>();
  const { token } = route.params;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [interviewee, setInterviewee] = useState<any>(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);

  useEffect(() => {
    loadData();
  }, [token]);

  // Auto-save drafts
  useEffect(() => {
    if (interviewee && !alreadySubmitted) {
      const timeoutIds: NodeJS.Timeout[] = [];
      
      Object.entries(answers).forEach(([questionId, text]) => {
        const timeoutId = setTimeout(() => {
          answerService.saveDraft(interviewee.id, questionId, text);
        }, 1000);
        timeoutIds.push(timeoutId);
      });

      return () => {
        timeoutIds.forEach((id) => clearTimeout(id));
      };
    }
  }, [answers, interviewee, alreadySubmitted]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Verify token and get interviewee
      const intervieweeData = await intervieweeService.getByToken(token);
      if (!intervieweeData) {
        Alert.alert('오류', '유효하지 않은 접근 링크입니다.');
        return;
      }

      setInterviewee(intervieweeData);

      // Check if already submitted
      if (intervieweeData.status !== 'pending') {
        setAlreadySubmitted(true);
      }

      // Load questions
      const questionsData = await questionService.getActiveQuestions();
      setQuestions(questionsData);

      // Load existing answers or drafts
      if (alreadySubmitted) {
        const existingAnswers = await answerService.getByIntervieweeId(intervieweeData.id);
        const answerMap: Record<string, string> = {};
        existingAnswers.forEach((a) => {
          answerMap[a.question_id] = a.answer_text;
        });
        setAnswers(answerMap);
      } else {
        const drafts = await answerService.getAllDrafts(intervieweeData.id, questionsData);
        setAnswers(drafts);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('오류', '데이터를 불러오는 중 문제가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    // Validate all questions are answered
    const unansweredQuestions = questions.filter((q) => !answers[q.id] || answers[q.id].trim() === '');
    
    if (unansweredQuestions.length > 0) {
      Alert.alert(
        '미완성 답변',
        `${unansweredQuestions.length}개의 질문에 답변하지 않으셨습니다. 모든 질문에 답변해 주세요.`
      );
      return;
    }

    Alert.alert(
      '제출 확인',
      '답변을 제출하시겠습니까? 제출 후에는 수정할 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '제출',
          onPress: async () => {
            try {
              setSubmitting(true);

              const answerData = questions.map((q) => ({
                questionId: q.id,
                text: answers[q.id],
              }));

              await answerService.submit(interviewee.id, answerData);
              await intervieweeService.updateStatus(interviewee.id, 'submitted');

              Alert.alert('제출 완료', '답변이 성공적으로 제출되었습니다.', [
                { text: '확인', onPress: () => loadData() },
              ]);
            } catch (error) {
              console.error('Error submitting answers:', error);
              Alert.alert('오류', '제출 중 문제가 발생했습니다. 다시 시도해 주세요.');
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text variant="headlineSmall">면접 질문지</Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              {interviewee.name}님, 안녕하세요!
            </Text>
            {alreadySubmitted && (
              <Text variant="bodySmall" style={styles.submittedText}>
                ✓ 제출 완료 (수정 불가)
              </Text>
            )}
          </Card.Content>
        </Card>

        {questions.map((question, index) => (
          <Card key={question.id} style={styles.questionCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.questionNumber}>
                질문 {index + 1}
              </Text>
              <Text variant="bodyLarge" style={styles.questionText}>
                {question.question_text}
              </Text>
              <Divider style={styles.divider} />
              <TextInput
                mode="outlined"
                multiline
                numberOfLines={6}
                value={answers[question.id] || ''}
                onChangeText={(text) =>
                  setAnswers((prev) => ({ ...prev, [question.id]: text }))
                }
                placeholder="여기에 답변을 작성하세요..."
                disabled={alreadySubmitted}
                style={styles.answerInput}
              />
            </Card.Content>
          </Card>
        ))}

        {!alreadySubmitted && (
          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={submitting}
            disabled={submitting}
            style={styles.submitButton}
            contentStyle={styles.submitButtonContent}
          >
            답변 제출
          </Button>
        )}

        {alreadySubmitted && (
          <Card style={styles.infoCard}>
            <Card.Content>
              <Text variant="bodyMedium">
                답변이 이미 제출되었습니다. 결과 발표일에 결과를 확인하실 수 있습니다.
              </Text>
            </Card.Content>
          </Card>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  headerCard: {
    marginBottom: 16,
  },
  subtitle: {
    marginTop: 8,
    color: '#666',
  },
  submittedText: {
    marginTop: 8,
    color: '#4caf50',
    fontWeight: 'bold',
  },
  questionCard: {
    marginBottom: 16,
  },
  questionNumber: {
    fontWeight: 'bold',
    color: '#1976d2',
  },
  questionText: {
    marginTop: 8,
    lineHeight: 24,
  },
  divider: {
    marginVertical: 12,
  },
  answerInput: {
    minHeight: 120,
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 16,
  },
  submitButtonContent: {
    paddingVertical: 8,
  },
  infoCard: {
    marginTop: 8,
    backgroundColor: '#e3f2fd',
  },
});
