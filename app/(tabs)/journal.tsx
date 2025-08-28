import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Pressable,
  ChevronDownIcon,
  Icon,
  AddIcon
} from '@gluestack-ui/themed';

interface DailyReflectionEntry {
  id: string;
  date: string;
  dayOfWeek: string;
  dayNumber: number;
  question: string;
  answer?: string;
  isAnswered: boolean;
  createdAt: string;
}

export default function PersonalJournalScreen() {
  const [selectedMonth, setSelectedMonth] = useState('September');
  const [entries, setEntries] = useState<DailyReflectionEntry[]>([]);
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Mock data - 3 answered entries as requested
  const mockEntries: DailyReflectionEntry[] = [
    {
      id: '1',
      date: '2024-09-02',
      dayOfWeek: 'MON',
      dayNumber: 2,
      question: 'What golf technique did you work on today?',
      answer: 'Focused on my putting stance and grip. Spent time at the practice green working on short putts.',
      isAnswered: true,
      createdAt: '2024-09-02T08:00:00Z'
    },
    {
      id: '2',
      date: '2024-09-03',
      dayOfWeek: 'TUE',
      dayNumber: 3,
      question: 'What was your best shot of the round?',
      answer: 'Hit a perfect 7-iron from 150 yards that landed 5 feet from the pin on the 12th hole.',
      isAnswered: true,
      createdAt: '2024-09-03T08:00:00Z'
    },
    {
      id: '3',
      date: '2024-09-04',
      dayOfWeek: 'WED',
      dayNumber: 4,
      question: 'How did you handle course management today?',
      answer: 'Made smarter club selections and avoided the water hazards. Played more conservatively on par 3s.',
      isAnswered: true,
      createdAt: '2024-09-04T08:00:00Z'
    },
    {
      id: '4',
      date: '2024-09-05',
      dayOfWeek: 'THU',
      dayNumber: 5,
      question: 'What area of your swing needs improvement?',
      answer: '',
      isAnswered: false,
      createdAt: '2024-09-05T08:00:00Z'
    },
    {
      id: '5',
      date: '2024-09-06',
      dayOfWeek: 'FRI',
      dayNumber: 6,
      question: 'How was your short game performance?',
      answer: '',
      isAnswered: false,
      createdAt: '2024-09-06T08:00:00Z'
    },
    {
      id: '6',
      date: '2024-09-07',
      dayOfWeek: 'SAT',
      dayNumber: 7,
      question: 'What mental game strategy worked today?',
      answer: '',
      isAnswered: false,
      createdAt: '2024-09-07T08:00:00Z'
    },
    {
      id: '7',
      date: '2024-09-08',
      dayOfWeek: 'SUN',
      dayNumber: 8,
      question: 'Which course would you like to play next?',
      answer: '',
      isAnswered: false,
      createdAt: '2024-09-08T08:00:00Z'
    }
  ];

  const loadEntries = async () => {
    setEntries(mockEntries);
  };

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [])
  );

  const handleEntryPress = (entry: DailyReflectionEntry) => {
    toggleExpandEntry(entry.id);
  };

  const handleNewJournalEntry = () => {
    router.push('/new-entry');
  };

  const handleMonthPress = () => {
    setShowMonthPicker(!showMonthPicker);
  };

  const handleMonthSelect = (month: string) => {
    setSelectedMonth(month);
    setShowMonthPicker(false);
  };

  const toggleExpandEntry = (id: string) => {
    setExpandedEntries((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const renderEntry = (entry: DailyReflectionEntry) => {
    const isExpanded = expandedEntries.has(entry.id);

    return (
      <Pressable key={entry.id} onPress={() => handleEntryPress(entry)}>
        <Box
          borderRadius="$lg"
          mb="$3"
          p="$4"
          borderWidth={1}
          borderColor="$gray300"
          borderLeftWidth={4}
          borderLeftColor={entry.isAnswered ? "$black" : "$gray300"}
        >
          <HStack space="md" alignItems="flex-start">
            {/* Day info */}
            <VStack alignItems="center" minWidth="$12">
              <Text fontSize="$xs" opacity={0.8} fontWeight="$medium">
                {entry.dayOfWeek}
              </Text>
              <Text fontSize="$lg" fontWeight="$bold">
                {entry.dayNumber}
              </Text>
            </VStack>

            {/* Question and Answer */}
            <VStack flex={1} space="xs">
              <HStack justifyContent="space-between" alignItems="flex-start">
                <Text
                  fontSize="$md"
                  fontWeight="$medium"
                  lineHeight="$md"
                  color={entry.isAnswered ? "$black" : "inherit"}
                  flex={1}
                  pr="$2"
                >
                  {entry.question}
                </Text>
                {/* Expand/Collapse indicator */}
                <Icon
                  as={ChevronDownIcon}
                  size="sm"
                  style={{
                    transform: [{ rotate: isExpanded ? '180deg' : '0deg' }]
                  }}
                  opacity={0.6}
                />
              </HStack>

              {/* Collapsible answer section */}
              {isExpanded && entry.isAnswered && entry.answer && (
                <Box mt="$2" pt="$2" borderTopWidth={1} borderTopColor="$gray200">
                  <Text fontSize="$sm" opacity={0.8} lineHeight="$md">
                    {entry.answer}
                  </Text>
                </Box>
              )}

              {/* Show placeholder for unanswered questions when expanded */}
              {isExpanded && !entry.isAnswered && (
                <Box mt="$2" pt="$2" borderTopWidth={1} borderTopColor="$gray200">
                  <Text fontSize="$sm" opacity={0.5} fontStyle="italic">
                    Tap to add your reflection...
                  </Text>
                </Box>
              )}
            </VStack>
          </HStack>
        </Box>
      </Pressable>
    );
  };

  return (
    <Box flex={1}>
      <VStack flex={1} pt="$12" pb="$6">
        {/* Title */}
        <Box px="$4" mb="$4">
          <Text fontSize="$2xl" fontWeight="$bold" textAlign="center">
            Personal Journal
          </Text>
        </Box>

        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center" px="$4" mb="$6">
          {/* Add button on the left */}
          <Pressable onPress={handleNewJournalEntry}>
            <Box
              w="$8"
              h="$8"
              borderRadius="$full"
              borderWidth={1}
              borderColor="$gray400"
              alignItems="center"
              justifyContent="center"
            >
              <Icon as={AddIcon} size="sm" />
            </Box>
          </Pressable>

          {/* Month selector in the center */}
          <Pressable onPress={handleMonthPress}>
            <HStack alignItems="center" space="xs">
              <Text fontSize="$xl" fontWeight="$medium">
                {selectedMonth}
              </Text>
              <Icon
                as={ChevronDownIcon}
                size="sm"
                style={{
                  transform: [{ rotate: showMonthPicker ? '180deg' : '0deg' }]
                }}
              />
            </HStack>
          </Pressable>

          {/* Empty space to maintain layout balance */}
          <Box w="$8" h="$8" />
        </HStack>

        {/* Month Picker Dropdown */}
        {showMonthPicker && (
          <Box px="$4" mb="$4">
            <Box
              bg="$white"
              borderRadius="$lg"
              borderWidth={1}
              borderColor="$gray300"
              p="$2"
              shadowColor="$gray400"
              shadowOpacity={0.1}
              shadowRadius={4}
              shadowOffset={{ width: 0, height: 2 }}
            >
              <ScrollView maxHeight="$64" showsVerticalScrollIndicator={false}>
                <VStack space="xs">
                  {months.map((month) => (
                    <Pressable
                      key={month}
                      onPress={() => handleMonthSelect(month)}
                      p="$3"
                      borderRadius="$md"
                      bg={selectedMonth === month ? "$gray100" : "transparent"}
                    >
                      <Text
                        fontSize="$md"
                        fontWeight={selectedMonth === month ? "$semibold" : "$normal"}
                        color={selectedMonth === month ? "$black" : "$gray900"}
                        textAlign="center"
                      >
                        {month}
                      </Text>
                    </Pressable>
                  ))}
                </VStack>
              </ScrollView>
            </Box>
          </Box>
        )}

        {/* Entries */}
        <ScrollView px="$4" showsVerticalScrollIndicator={false}>
          <VStack space="xs">
            {entries.map((entry) => renderEntry(entry))}
          </VStack>
        </ScrollView>
      </VStack>
    </Box>
  );
}
