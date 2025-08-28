import React, { useState, useCallback } from 'react';
import { RefreshControl, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  ScrollView,
  Card,
  Pressable,
  Fab,
  FabIcon,
  AddIcon,
  Badge,
  BadgeText,
  Divider
} from '@gluestack-ui/themed';
import { JournalEntry } from '@/types/golf';
import { GolfStorage } from '@/utils/storage';

export default function GolfJournalHomeScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [handicap, setHandicap] = useState<number | null>(null);

  const loadEntries = async () => {
    try {
      const loadedEntries = await GolfStorage.getJournalEntries();
      // Sort by date, most recent first
      const sortedEntries = loadedEntries.sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setEntries(sortedEntries);

      // Calculate handicap from recent rounds
      calculateHandicap(sortedEntries);
    } catch (error) {
      Alert.alert('Error', 'Failed to load journal entries');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateHandicap = (entries: JournalEntry[]) => {
    const roundEntries = entries.filter(entry => entry.type === 'round');
    if (roundEntries.length === 0) {
      setHandicap(null);
      return;
    }

    // Simple handicap calculation - average score differential
    const recentRounds = roundEntries.slice(0, 10); // Last 10 rounds
    const avgScore = recentRounds.reduce((sum, entry) => sum + ((entry as any).totalScore || 72), 0) / recentRounds.length;
    const par = 72; // Assuming standard par
    const calculatedHandicap = Math.round((avgScore - par) * 0.8); // Simplified calculation
    setHandicap(Math.max(0, calculatedHandicap));
  };

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadEntries();
  };

  const handleNewEntry = () => {
    router.push('/new-entry');
  };

  const handleEntryPress = (entry: JournalEntry) => {
    router.push(`/entry/${entry.id}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getEntryTypeColor = (type: string) => {
    switch (type) {
      case 'round': return '$green500';
      case 'hole': return '$blue500';
      case 'match': return '$orange500';
      default: return '$gray500';
    }
  };

  const getEntryTypeLabel = (type: string) => {
    switch (type) {
      case 'round': return 'Round';
      case 'hole': return 'Hole';
      case 'match': return 'Match';
      default: return type;
    }
  };

  const renderEntry = (entry: JournalEntry) => (
    <Pressable key={entry.id} onPress={() => handleEntryPress(entry)}>
      <Card p="$4" mb="$3" bg="$white" borderRadius="$lg" style={{ boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)" }}>
        <VStack space="sm">
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                {entry.title}
              </Text>
              <Text fontSize="$sm" color="$gray600">
                {entry.location}
              </Text>
            </VStack>
            <Badge bg={getEntryTypeColor(entry.type)} borderRadius="$full">
              <BadgeText color="$white" fontSize="$xs" fontWeight="$medium">
                {getEntryTypeLabel(entry.type)}
              </BadgeText>
            </Badge>
          </HStack>

          <Divider />

          <HStack justifyContent="space-between" alignItems="center">
            <Text fontSize="$sm" color="$gray500">
              {formatDate(entry.date)}
            </Text>
            {entry.type === 'round' && (
              <Text fontSize="$sm" color="$gray600" fontWeight="$medium">
                Score: {(entry as any).totalScore}
              </Text>
            )}
            {entry.type === 'match' && (
              <Text fontSize="$sm" color="$gray600" fontWeight="$medium">
                vs {(entry as any).opponent}
              </Text>
            )}
            {entry.type === 'hole' && (
              <Text fontSize="$sm" color="$gray600" fontWeight="$medium">
                Hole #{(entry as any).holeNumber}
              </Text>
            )}
          </HStack>
        </VStack>
      </Card>
    </Pressable>
  );

  const getCurrentDate = () => {
    const today = new Date();
    return today.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const TopBar = () => (
    <Box bg="$white" p="$4" borderRadius="$lg" mb="$4" style={{ boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)" }}>
      <VStack space="sm">
        {/* Date */}
        <Text fontSize="$sm" color="$gray500" fontWeight="$medium">
          {getCurrentDate()}
        </Text>

        {/* Greeting */}
        <Text fontSize="$2xl" fontWeight="$bold" color="$gray900">
          Hello, Gian 👋
        </Text>

        {/* Stats */}
        <HStack space="md" alignItems="center" mt="$2">
          <Text fontSize="$md" color="$gray600">
          </Text>
          <Badge bg="$green100" borderRadius="$full" px="$3" py="$1">
            <BadgeText color="$green700" fontSize="$sm" fontWeight="$semibold">
              Handicap: {handicap !== null ? handicap : '15'}
            </BadgeText>
          </Badge>
        </HStack>
      </VStack>
    </Box>
  );

  return (
    <Box flex={1} bg="$gray50">
      <VStack flex={1} p="$4" pt="$12">
        {/* Top Bar */}
        <TopBar />

        {entries.length === 0 ? (
          <VStack flex={1} justifyContent="center" alignItems="center" space="lg">
            <Text fontSize="$xl" color="$gray500" textAlign="center">
              No journal entries yet
            </Text>
            <Text fontSize="$md" color="$gray400" textAlign="center">
              Tap the + button to create your first entry
            </Text>
            <Button onPress={handleNewEntry} size="lg" bg="$green600">
              <Text color="$white" fontWeight="$semibold">Create First Entry</Text>
            </Button>
          </VStack>
        ) : (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            showsVerticalScrollIndicator={false}
          >
            <VStack space="sm">
              {entries.map(renderEntry)}
            </VStack>
          </ScrollView>
        )}
      </VStack>

      <Fab
        size="lg"
        placement="bottom right"
        bg="$green600"
        onPress={handleNewEntry}
      >
        <FabIcon as={AddIcon} />
      </Fab>
    </Box>
  );
}
