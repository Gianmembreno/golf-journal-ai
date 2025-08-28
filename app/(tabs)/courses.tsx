import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Modal,
  TextInput,
  View,
  RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { GolfCourse, RoundEntry, HoleData } from '@/types/golf';
import { GolfStorage } from '@/utils/storage';
import { Colors } from '@/constants/Colors';

export default function CoursesScreen() {
  const [journalEntries, setJournalEntries] = useState<RoundEntry[]>([]);
  const [courses, setCourses] = useState<GolfCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<GolfCourse | null>(null);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [weather, setWeather] = useState('');
  const [overallNotes, setOverallNotes] = useState('');
  const [holes, setHoles] = useState<HoleData[]>([]);
  const [holesExpanded, setHolesExpanded] = useState(false);

  const colors = Colors.light;

  const loadData = async () => {
    try {
      // Initialize default courses first
      await GolfStorage.initializeDefaultCourses();

      const [loadedEntries, loadedCourses] = await Promise.all([
        GolfStorage.getJournalEntries(),
        GolfStorage.getCourses()
      ]);
      // Filter to only round entries for this screen
      const roundEntries = loadedEntries.filter((entry): entry is RoundEntry => entry.type === 'round');
      setJournalEntries(roundEntries);
      setCourses(loadedCourses);
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const resetForm = () => {
    setSelectedCourse(null);
    setEntryTitle('');
    setEntryDate(new Date().toISOString().split('T')[0]);
    setWeather('');
    setOverallNotes('');
    setHoles([]);
  };

  const openNewEntryModal = () => {
    if (courses.length === 0) {
      Alert.alert('No Courses', 'Please add a golf course first before creating journal entries.');
      return;
    }
    resetForm();
    setModalVisible(true);
  };

  const selectCourse = (course: GolfCourse) => {
    setSelectedCourse(course);
    // Initialize holes array with default values (no par needed for input)
    const defaultHoles: HoleData[] = Array.from({ length: course.holes }, (_, i) => ({
      holeNumber: i + 1,
      par: 4, // Default par, will be calculated automatically
      strokes: 0,
      notes: '',
      highlights: '',
      difficulties: ''
    }));
    setHoles(defaultHoles);
  };

  const updateHole = (index: number, field: keyof HoleData, value: string | number) => {
    const updatedHoles = [...holes];
    updatedHoles[index] = { ...updatedHoles[index], [field]: value };
    setHoles(updatedHoles);
  };

  const saveJournalEntry = async () => {
    if (!selectedCourse || !entryTitle.trim()) {
      Alert.alert('Error', 'Please select a course and enter a title');
      return;
    }

    const totalScore = holes.reduce((sum, hole) => sum + hole.strokes, 0);
    const totalPar = holes.reduce((sum, hole) => sum + hole.par, 0);

    try {
      const entry: RoundEntry = {
        id: Date.now().toString(),
        type: 'round',
        courseId: selectedCourse.id,
        courseName: selectedCourse.name,
        title: entryTitle.trim(),
        date: entryDate,
        location: selectedCourse.location,
        totalScore,
        totalPar,
        holes,
        weather: weather.trim(),
        notes: overallNotes.trim(),
        createdAt: new Date().toISOString()
      };

      await GolfStorage.saveJournalEntry(entry);
      setModalVisible(false);
      resetForm();
      await loadData();
      Alert.alert('Success', 'Journal entry saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save journal entry');
    }
  };

  const deleteEntry = (entry: RoundEntry) => {
    Alert.alert(
      'Delete Entry',
      `Are you sure you want to delete "${entry.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await GolfStorage.deleteJournalEntry(entry.id);
              await loadData();
              Alert.alert('Success', 'Entry deleted successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete entry');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getScoreColor = (score: number, par: number) => {
    if (score < par) return '#4CAF50'; // Under par (green)
    if (score === par) return colors.text; // Par (normal)
    return '#f44336'; // Over par (red)
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Loading course entries...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>Course Journal</ThemedText>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.tint }]}
          onPress={openNewEntryModal}
        >
          <ThemedText style={styles.addButtonText}>+ New Round</ThemedText>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.entriesList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {journalEntries.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>No course entries yet</ThemedText>
            <ThemedText style={styles.emptySubText}>
              Create your first round entry to start tracking your golf progress
            </ThemedText>
          </ThemedView>
        ) : (
          journalEntries.map((entry) => {
            const differential = entry.totalScore - entry.totalPar;
            const differentialText = differential > 0 ? `+${differential}` : differential.toString();

            return (
              <View
                key={entry.id}
                style={[
                  styles.entryCard,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.background,
                  }
                ]}
              >
                <View style={styles.entryHeader}>
                  <View style={styles.entryTitleSection}>
                    <ThemedText style={styles.entryTitle}>{entry.title}</ThemedText>
                    <ThemedText style={styles.entryDate}>{formatDate(entry.date)}</ThemedText>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deleteEntry(entry)}
                  >
                    <ThemedText style={styles.deleteText}>×</ThemedText>
                  </TouchableOpacity>
                </View>

                <ThemedText style={styles.courseName}>
                  {entry.courseName} • {entry.location}
                </ThemedText>

                <View style={styles.scoreSection}>
                  <ThemedText style={[styles.score, { color: getScoreColor(entry.totalScore, entry.totalPar) }]}>
                    Score: {entry.totalScore}
                  </ThemedText>
                  <ThemedText style={styles.par}>Par: {entry.totalPar}</ThemedText>
                  <ThemedText style={[styles.differential, { color: getScoreColor(entry.totalScore, entry.totalPar) }]}>
                    {differentialText}
                  </ThemedText>
                </View>

                {entry.weather && (
                  <ThemedText style={styles.weather}>Weather: {entry.weather}</ThemedText>
                )}

                {entry.notes && (
                  <ThemedText style={styles.notes}>{entry.notes}</ThemedText>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide">
        <ThemedView style={styles.modalContainer}>
          <ScrollView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>New Round Entry</ThemedText>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <ThemedText style={styles.closeText}>×</ThemedText>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.input, { borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="Entry title"
              placeholderTextColor={colors.text + '80'}
              value={entryTitle}
              onChangeText={setEntryTitle}
            />

            <TextInput
              style={[styles.input, { borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="Date (YYYY-MM-DD)"
              placeholderTextColor={colors.text + '80'}
              value={entryDate}
              onChangeText={setEntryDate}
            />

            <View style={styles.picker}>
              <ThemedText style={styles.pickerLabel}>Select Course:</ThemedText>
              {courses.map((course) => (
                <TouchableOpacity
                  key={course.id}
                  style={[
                    styles.courseOption,
                    {
                      backgroundColor: selectedCourse?.id === course.id ? colors.tint + '20' : 'transparent'
                    }
                  ]}
                  onPress={() => selectCourse(course)}
                >
                  <ThemedText style={styles.courseOptionText}>
                    {course.name} - {course.location} ({course.holes} holes, Par {course.par})
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={[styles.input, { borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="Weather conditions"
              placeholderTextColor={colors.text + '80'}
              value={weather}
              onChangeText={setWeather}
            />

            {selectedCourse && holes.length > 0 && (
              <View style={styles.holesSection}>
                <TouchableOpacity
                  style={styles.collapsibleHeader}
                  onPress={() => setHolesExpanded(!holesExpanded)}
                >
                  <ThemedText style={styles.sectionTitle}>Hole by Hole</ThemedText>
                  <ThemedText style={styles.expandIcon}>
                    {holesExpanded ? '▼' : '▶'}
                  </ThemedText>
                </TouchableOpacity>

                {holesExpanded && (
                  <>
                    {holes.map((hole, index) => (
                      <View
                        key={hole.holeNumber}
                        style={[styles.holeCard, { borderColor: colors.border, backgroundColor: colors.background }]}
                      >
                        <ThemedText style={styles.holeNumber}>Hole #{hole.holeNumber}</ThemedText>

                        <TextInput
                          style={[styles.smallInput, { borderColor: colors.border, backgroundColor: colors.background }]}
                          placeholder="Notes for this hole"
                          placeholderTextColor={colors.text + '80'}
                          value={hole.notes}
                          onChangeText={(text) => updateHole(index, 'notes', text)}
                          multiline
                        />
                      </View>
                    ))}
                  </>
                )}
              </View>
            )}

            <TextInput
              style={[styles.textArea, { borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="Overall notes and reflections"
              placeholderTextColor={colors.text + '80'}
              value={overallNotes}
              onChangeText={setOverallNotes}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <ThemedText style={styles.cancelButtonText}>Cancel</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, { backgroundColor: colors.tint }]}
                onPress={saveJournalEntry}
              >
                <ThemedText style={styles.saveButtonText}>Save Entry</ThemedText>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  entriesList: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
  },
  entryCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  entryTitleSection: {
    flex: 1,
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  entryDate: {
    fontSize: 12,
    opacity: 0.6,
  },
  deleteButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 24,
    color: '#ff4444',
  },
  courseName: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 8,
  },
  scoreSection: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  score: {
    fontSize: 16,
    fontWeight: '600',
  },
  par: {
    fontSize: 14,
    opacity: 0.8,
  },
  differential: {
    fontSize: 14,
    fontWeight: '600',
  },
  weather: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  notes: {
    fontSize: 14,
    fontStyle: 'italic',
    opacity: 0.8,
  },
  modalContainer: {
    flex: 1,
    paddingTop: 50,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 30,
    color: '#999',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  picker: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  courseOption: {
    padding: 8,
    borderRadius: 6,
    marginBottom: 4,
  },
  courseOptionText: {
    fontSize: 14,
  },
  holesSection: {
    marginBottom: 16,
  },
  collapsibleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
  },
  expandIcon: {
    fontSize: 18,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 0,
  },
  holeCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  holeNumber: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  holeInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  holeInputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  smallInput: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
    fontSize: 14,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 40,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  saveButton: {},
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});
