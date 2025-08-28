import React, { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import {
  VStack,
  HStack,
  Text,
  Button,
  ScrollView,
  Card,
  Pressable,
  Input,
  InputField,
  Textarea,
  TextareaInput,
  Heading,
  SafeAreaView
} from '@gluestack-ui/themed';
import { EntryType } from '@/types/golf';

export default function NewEntryScreen() {
  const [selectedType, setSelectedType] = useState<EntryType>('round');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const entryTypes = [
    { value: 'round', label: 'Round Entry', description: 'Full round of golf' },
    { value: 'hole', label: 'Specific Hole', description: 'Single hole practice or note' },
    { value: 'match', label: 'Match Entry', description: 'Competition or match play' }
  ];

  const handleSave = async () => {
    if (!title.trim() || !location.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Navigate to specific entry creation screen based on type
      const params = {
        title: title.trim(),
        location: location.trim(),
        date,
        notes: notes.trim() || ''
      };

      switch (selectedType) {
        case 'round':
          router.push({
            pathname: '/create-round' as any,
            params
          });
          break;
        case 'hole':
          router.push({
            pathname: '/create-hole' as any,
            params
          });
          break;
        case 'match':
          router.push({
            pathname: '/create-match' as any,
            params
          });
          break;
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create entry');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const getTypeColor = (type: EntryType) => {
    switch (type) {
      case 'round': return '$green500';
      case 'hole': return '$blue500';
      case 'match': return '$orange500';
      default: return '$gray500';
    }
  };

  return (
    <SafeAreaView flex={1} bg="$gray50">
      <ScrollView flex={1}>
        <VStack flex={1} p="$4" space="lg">
          <VStack space="sm">
            <Heading size="xl" color="$gray900">
              New Journal Entry
            </Heading>
            <Text color="$gray600">
              Choose your entry type and fill in the details
            </Text>
          </VStack>

          <VStack space="lg">
            {/* Entry Type Selection */}
            <VStack space="md">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Entry Type
              </Text>
              <VStack space="sm">
                {entryTypes.map((type) => (
                  <Pressable
                    key={type.value}
                    onPress={() => setSelectedType(type.value as EntryType)}
                  >
                    <Card
                      p="$4"
                      borderWidth={selectedType === type.value ? 2 : 1}
                      borderColor={selectedType === type.value ? getTypeColor(type.value as EntryType) : '$gray200'}
                      bg={selectedType === type.value ? '$gray50' : '$white'}
                    >
                      <HStack justifyContent="space-between" alignItems="center">
                        <VStack flex={1}>
                          <Text fontSize="$md" fontWeight="$semibold" color="$gray900">
                            {type.label}
                          </Text>
                          <Text fontSize="$sm" color="$gray600">
                            {type.description}
                          </Text>
                        </VStack>
                        {selectedType === type.value && (
                          <VStack
                            w="$6"
                            h="$6"
                            bg={getTypeColor(type.value as EntryType)}
                            borderRadius="$full"
                          />
                        )}
                      </HStack>
                    </Card>
                  </Pressable>
                ))}
              </VStack>
            </VStack>

            {/* Title Input */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Title *
              </Text>
              <Input bg="$white" borderColor="$gray300">
                <InputField
                  placeholder="Enter entry title"
                  value={title}
                  onChangeText={setTitle}
                />
              </Input>
            </VStack>

            {/* Location Input */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Location *
              </Text>
              <Input bg="$white" borderColor="$gray300">
                <InputField
                  placeholder="Golf course or location"
                  value={location}
                  onChangeText={setLocation}
                />
              </Input>
            </VStack>

            {/* Date Input */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Date
              </Text>
              <Input bg="$white" borderColor="$gray300">
                <InputField
                  placeholder="YYYY-MM-DD"
                  value={date}
                  onChangeText={setDate}
                />
              </Input>
              <Text fontSize="$sm" color="$gray500">
                Today: {new Date().toLocaleDateString()}
              </Text>
            </VStack>

            {/* Notes Input */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Notes (Optional)
              </Text>
              <Textarea bg="$white" borderColor="$gray300">
                <TextareaInput
                  placeholder="Any additional notes..."
                  value={notes}
                  onChangeText={setNotes}
                />
              </Textarea>
            </VStack>
          </VStack>

          {/* Action Buttons */}
          <VStack space="md" mt="$6">
            <Button
              onPress={handleSave}
              bg="$green600"
              size="lg"
              isDisabled={loading}
            >
              <Text color="$white" fontWeight="$semibold">
                {loading ? 'Creating...' : 'Continue'}
              </Text>
            </Button>

            <Button
              onPress={handleCancel}
              variant="outline"
              borderColor="$gray300"
              size="lg"
            >
              <Text color="$gray700" fontWeight="$semibold">
                Cancel
              </Text>
            </Button>
          </VStack>
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
