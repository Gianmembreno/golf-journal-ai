import AsyncStorage from '@react-native-async-storage/async-storage';
import { GolfCourse, JournalEntry, RoundEntry } from '@/types/golf';

const COURSES_KEY = 'golf_courses';
const JOURNAL_ENTRIES_KEY = 'journal_entries';
const PERSONAL_JOURNAL_KEY = 'personal_journal_entries';

interface PersonalJournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  mood?: string;
  tags?: string[];
  createdAt: string;
}

export class GolfStorage {
  // Course management
  static async getCourses(): Promise<GolfCourse[]> {
    try {
      const coursesJson = await AsyncStorage.getItem(COURSES_KEY);
      return coursesJson ? JSON.parse(coursesJson) : [];
    } catch (error) {
      console.error('Error loading courses:', error);
      return [];
    }
  }

  static async saveCourse(course: GolfCourse): Promise<void> {
    try {
      const courses = await this.getCourses();
      const existingIndex = courses.findIndex(c => c.id === course.id);

      if (existingIndex >= 0) {
        courses[existingIndex] = course;
      } else {
        courses.push(course);
      }

      await AsyncStorage.setItem(COURSES_KEY, JSON.stringify(courses));
    } catch (error) {
      console.error('Error saving course:', error);
      throw error;
    }
  }

  static async deleteCourse(courseId: string): Promise<void> {
    try {
      const courses = await this.getCourses();
      const filteredCourses = courses.filter(c => c.id !== courseId);
      await AsyncStorage.setItem(COURSES_KEY, JSON.stringify(filteredCourses));

      // Also delete related journal entries (only round entries have courseId)
      const entries = await this.getJournalEntries();
      const filteredEntries = entries.filter(e => {
        if (e.type === 'round') {
          return (e as RoundEntry).courseId !== courseId;
        }
        return true; // Keep non-round entries
      });
      await AsyncStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(filteredEntries));
    } catch (error) {
      console.error('Error deleting course:', error);
      throw error;
    }
  }

  // Journal entry management
  static async getJournalEntries(): Promise<JournalEntry[]> {
    try {
      const entriesJson = await AsyncStorage.getItem(JOURNAL_ENTRIES_KEY);
      return entriesJson ? JSON.parse(entriesJson) : [];
    } catch (error) {
      console.error('Error loading journal entries:', error);
      return [];
    }
  }

  static async saveJournalEntry(entry: JournalEntry): Promise<void> {
    try {
      const entries = await this.getJournalEntries();
      const existingIndex = entries.findIndex(e => e.id === entry.id);

      if (existingIndex >= 0) {
        entries[existingIndex] = entry;
      } else {
        entries.push(entry);
      }

      // Sort by date (newest first)
      entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      await AsyncStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving journal entry:', error);
      throw error;
    }
  }

  static async deleteJournalEntry(entryId: string): Promise<void> {
    try {
      const entries = await this.getJournalEntries();
      const filteredEntries = entries.filter(e => e.id !== entryId);
      await AsyncStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(filteredEntries));
    } catch (error) {
      console.error('Error deleting journal entry:', error);
      throw error;
    }
  }

  static async getEntriesForCourse(courseId: string): Promise<RoundEntry[]> {
    try {
      const entries = await this.getJournalEntries();
      return entries.filter((e): e is RoundEntry => e.type === 'round' && e.courseId === courseId);
    } catch (error) {
      console.error('Error loading entries for course:', error);
      return [];
    }
  }

  // Personal journal entry management
  static async getPersonalJournalEntries(): Promise<PersonalJournalEntry[]> {
    try {
      const entriesJson = await AsyncStorage.getItem(PERSONAL_JOURNAL_KEY);
      return entriesJson ? JSON.parse(entriesJson) : [];
    } catch (error) {
      console.error('Error loading personal journal entries:', error);
      return [];
    }
  }

  static async savePersonalJournalEntry(entry: PersonalJournalEntry): Promise<void> {
    try {
      const entries = await this.getPersonalJournalEntries();
      const existingIndex = entries.findIndex(e => e.id === entry.id);

      if (existingIndex >= 0) {
        entries[existingIndex] = entry;
      } else {
        entries.push(entry);
      }

      // Sort by date (newest first)
      entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      await AsyncStorage.setItem(PERSONAL_JOURNAL_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving personal journal entry:', error);
      throw error;
    }
  }

  static async deletePersonalJournalEntry(entryId: string): Promise<void> {
    try {
      const entries = await this.getPersonalJournalEntries();
      const filteredEntries = entries.filter(e => e.id !== entryId);
      await AsyncStorage.setItem(PERSONAL_JOURNAL_KEY, JSON.stringify(filteredEntries));
    } catch (error) {
      console.error('Error deleting personal journal entry:', error);
      throw error;
    }
  }

  // Initialize default courses
  static async initializeDefaultCourses(): Promise<void> {
    try {
      const existingCourses = await this.getCourses();
      const defaultCourses: GolfCourse[] = [
        {
          id: 'la-lima',
          name: 'La Lima',
          location: 'Honduras',
          holes: 18,
          par: 72,
          description: 'Championship golf course',
          createdAt: new Date().toISOString()
        },
        {
          id: 'indura',
          name: 'Indura',
          location: 'Honduras',
          holes: 18,
          par: 72,
          description: 'Resort golf course',
          createdAt: new Date().toISOString()
        }
      ];

      for (const course of defaultCourses) {
        const exists = existingCourses.find(c => c.id === course.id);
        if (!exists) {
          await this.saveCourse(course);
        }
      }
    } catch (error) {
      console.error('Error initializing default courses:', error);
    }
  }
}
