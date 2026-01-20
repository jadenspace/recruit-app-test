import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, ActivityIndicator } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { systemService } from '../../services/system.service';
import { useAuth } from '../../contexts/AuthContext';

export default function SystemSettingsScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [announcementDate, setAnnouncementDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const date = await systemService.getResultAnnouncementDate();
      if (date) {
        setAnnouncementDate(date);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      Alert.alert('오류', '설정을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      Alert.alert('오류', '로그인이 필요합니다.');
      return;
    }

    try {
      setSaving(true);
      await systemService.updateResultAnnouncementDate(announcementDate, user.id);
      Alert.alert('성공', '설정이 저장되었습니다.');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('오류', '설정 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      // Merge date part
      const newDate = new Date(announcementDate);
      newDate.setFullYear(selectedDate.getFullYear());
      newDate.setMonth(selectedDate.getMonth());
      newDate.setDate(selectedDate.getDate());
      setAnnouncementDate(newDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      // Merge time part
      const newDate = new Date(announcementDate);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setAnnouncementDate(newDate);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            결과 발표일 설정
          </Text>

          <View style={styles.dateTimeContainer}>
            <View style={styles.dateTimeRow}>
              <Text variant="bodyLarge">날짜:</Text>
              <Button mode="outlined" onPress={() => setShowDatePicker(true)}>
                {announcementDate.toLocaleDateString('ko-KR')}
              </Button>
            </View>

            <View style={styles.dateTimeRow}>
              <Text variant="bodyLarge">시간:</Text>
              <Button mode="outlined" onPress={() => setShowTimePicker(true)}>
                {announcementDate.toLocaleTimeString('ko-KR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Button>
            </View>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={announcementDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}

          {showTimePicker && (
            <DateTimePicker
              value={announcementDate}
              mode="time"
              display="default"
              onChange={handleTimeChange}
            />
          )}

          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.saveButton}
            contentStyle={styles.saveButtonContent}
          >
            설정 저장
          </Button>

          <Card style={styles.infoCard}>
            <Card.Content>
              <Text variant="bodySmall">
                설정된 발표일 이후에 면접자들이 결과를 확인할 수 있습니다.
              </Text>
            </Card.Content>
          </Card>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    padding: 8,
  },
  title: {
    marginBottom: 24,
  },
  dateTimeContainer: {
    marginBottom: 24,
  },
  dateTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 8,
  },
  saveButtonContent: {
    paddingVertical: 8,
  },
  infoCard: {
    marginTop: 16,
    backgroundColor: '#e3f2fd',
  },
});
