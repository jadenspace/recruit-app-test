import * as React from 'react';
import { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert, TextInput } from 'react-native';
import {
  FAB,
  Card,
  Text,
  IconButton,
  ActivityIndicator,
  Portal,
  Modal,
  Button,
  Switch,
  Divider,
} from 'react-native-paper';
import { questionService } from '../../services/question.service';
import { Question } from '../../types/database';

export default function QuestionManagementScreen() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [questionText, setQuestionText] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const data = await questionService.getAllQuestions();
      setQuestions(data);
    } catch (error) {
      console.error('Error loading questions:', error);
      Alert.alert('오류', '질문 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (question?: Question) => {
    if (question) {
      setEditingQuestion(question);
      setQuestionText(question.questionText);
      setIsActive(question.isActive);
    } else {
      setEditingQuestion(null);
      setQuestionText('');
      setIsActive(true);
    }
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingQuestion(null);
    setQuestionText('');
    setIsActive(true);
  };

  const handleSave = async () => {
    if (!questionText.trim()) {
      Alert.alert('오류', '질문 내용을 입력해 주세요.');
      return;
    }

    try {
      setSaving(true);

      if (editingQuestion) {
        // Update existing question
        await questionService.updateQuestion(editingQuestion.id, {
          questionText,
          isActive,
        });
      } else {
        // Create new question
        const maxOrder = questions.length > 0 ? Math.max(...questions.map((q) => q.questionOrder)) : 0;
        await questionService.createQuestion(questionText, maxOrder + 1);
      }

      handleCloseModal();
      loadQuestions();
      Alert.alert('성공', editingQuestion ? '질문이 수정되었습니다.' : '질문이 추가되었습니다.');
    } catch (error) {
      console.error('Error saving question:', error);
      Alert.alert('오류', '질문 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (question: Question) => {
    Alert.alert('질문 삭제', '이 질문을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await questionService.deleteQuestion(question.id);
            loadQuestions();
            Alert.alert('성공', '질문이 삭제되었습니다.');
          } catch (error) {
            console.error('Error deleting question:', error);
            Alert.alert('오류', '질문 삭제에 실패했습니다.');
          }
        },
      },
    ]);
  };

  const handleToggleActive = async (question: Question) => {
    try {
      await questionService.updateQuestion(question.id, {
        isActive: !question.isActive,
      });
      loadQuestions();
    } catch (error) {
      console.error('Error toggling question:', error);
      Alert.alert('오류', '질문 상태 변경에 실패했습니다.');
    }
  };

  const renderQuestion = ({ item }: { item: Question }) => (
    <Card style={styles.questionCard}>
      <Card.Content>
        <View style={styles.questionHeader}>
          <View style={styles.questionInfo}>
            <Text variant="titleSmall">질문 {item.questionOrder}</Text>
            <Text
              variant="bodyLarge"
              style={[styles.questionText, !item.isActive && styles.inactiveText]}
            >
              {item.questionText}
            </Text>
          </View>
          <View style={styles.actions}>
            <IconButton icon="pencil" onPress={() => handleOpenModal(item)} />
            <IconButton
              icon="delete"
              iconColor="#f44336"
              onPress={() => handleDelete(item)}
            />
          </View>
        </View>
        <Divider style={styles.divider} />
        <View style={styles.footer}>
          <Text variant="bodySmall">활성화</Text>
          <Switch value={item.isActive} onValueChange={() => handleToggleActive(item)} />
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={questions}
        renderItem={renderQuestion}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text>등록된 질문이 없습니다.</Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => handleOpenModal()}
        label="질문 추가"
      />

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={handleCloseModal}
          contentContainerStyle={styles.modalContent}
        >
          <Card>
            <Card.Content>
              <Text variant="titleLarge" style={styles.modalTitle}>
                {editingQuestion ? '질문 수정' : '새 질문 추가'}
              </Text>

              <TextInput
                value={questionText}
                onChangeText={setQuestionText}
                multiline
                numberOfLines={4}
                style={styles.textInput}
                placeholder="질문 내용을 입력하세요"
                placeholderTextColor="#999"
              />

              <View style={styles.switchRow}>
                <Text>활성화</Text>
                <Switch value={isActive} onValueChange={setIsActive} />
              </View>

              <View style={styles.modalActions}>
                <Button onPress={handleCloseModal} style={styles.modalButton}>
                  취소
                </Button>
                <Button
                  mode="contained"
                  onPress={handleSave}
                  loading={saving}
                  disabled={saving}
                  style={styles.modalButton}
                >
                  저장
                </Button>
              </View>
            </Card.Content>
          </Card>
        </Modal>
      </Portal>
    </View>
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
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  questionCard: {
    marginBottom: 12,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  questionInfo: {
    flex: 1,
  },
  questionText: {
    marginTop: 8,
    lineHeight: 24,
  },
  inactiveText: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  actions: {
    flexDirection: 'row',
  },
  divider: {
    marginVertical: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
  modalContent: {
    padding: 20,
  },
  modalTitle: {
    marginBottom: 16,
  },
  textInput: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    marginLeft: 8,
  },
});
