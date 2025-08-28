import React, { useState } from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  ScrollView,
  Card,
  Input,
  InputField,
  Textarea,
  TextareaInput,
  Heading,
  SafeAreaView,
  Pressable,
  AddIcon,
  TrashIcon,
  ButtonIcon
} from '@gluestack-ui/themed';
import { RoundEntry, HoleData } from '@/types/golf';
import { GolfStorage } from '@/utils/storage';

export default function CreateRoundScreen() {
  const params = useLocalSearchParams();
  const [courseName, setCourseName] = useState('');
  const [holes, setHoles] = useState<HoleData[]>([]);
  const [weather, setWeather] = useState('');
  const [loading, setLoading] = useState(false);

  const addHole = () => {
    const newHole: HoleData = {
      holeNumber: holes.length + 1,
      par: 4,
      strokes: 4,
      notes: '',
      highlights: '',
      difficulties: ''
    };
    setHoles([...holes, newHole]);
  };

  const removeHole = (index: number) => {
    setHoles(holes.filter((_, i) => i !== index));
    // Renumber remaining holes
    const renumberedHoles = holes.filter((_, i) => i !== index).map((hole, idx) => ({
      ...hole,
      holeNumber: idx + 1
    }));
    setHoles(renumberedHoles);
  };

  const updateHole = (index: number, field: keyof HoleData, value: any) => {
    const updatedHoles = holes.map((hole, i) =>
      i === index ? { ...hole, [field]: value } : hole
    );
    setHoles(updatedHoles);
  };

  const calculateTotals = () => {
    const totalScore = holes.reduce((sum, hole) => sum + hole.strokes, 0);
    const totalPar = holes.reduce((sum, hole) => sum + hole.par, 0);
    return { totalScore, totalPar };
  };

  const handleSave = async () => {
    if (!courseName.trim()) {
      Alert.alert('Error', 'Please enter a course name');
      return;
    }

    if (holes.length === 0) {
      Alert.alert('Error', 'Please add at least one hole');
      return;
    }

    setLoading(true);
    try {
      const { totalScore, totalPar } = calculateTotals();

      const roundEntry: RoundEntry = {
        id: Date.now().toString(),
        type: 'round',
        title: params.title as string,
        date: params.date as string,
        location: params.location as string,
        notes: params.notes as string,
        createdAt: new Date().toISOString(),
        courseName: courseName.trim(),
        totalScore,
        totalPar,
        holes,
        weather: weather.trim() || undefined
      };

      await GolfStorage.saveJournalEntry(roundEntry);
      Alert.alert('Success', 'Round entry saved!', [
        { text: 'OK', onPress: () => router.push('/') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save round entry');
    } finally {
      setLoading(false);
    }
  };

  const { totalScore, totalPar } = calculateTotals();

  return (
    <SafeAreaView flex={1} bg="$gray50">
      <ScrollView flex={1}>
        <VStack flex={1} p="$4" space="lg">
          <VStack space="sm">
            <Heading size="xl" color="$gray900">
              Round Entry
            </Heading>
            <Text color="$gray600">
              {params.title} at {params.location}
            </Text>
          </VStack>

          <VStack space="lg">
            {/* Course Name */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Course Name *
              </Text>
              <Input bg="$white" borderColor="$gray300">
                <InputField
                  placeholder="Enter course name"
                  value={courseName}
                  onChangeText={setCourseName}
                />
              </Input>
            </VStack>

            {/* Weather */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Weather (Optional)
              </Text>
              <Input bg="$white" borderColor="$gray300">
                <InputField
                  placeholder="e.g., Sunny, 75°F"
                  value={weather}
                  onChangeText={setWeather}
                />
              </Input>
            </VStack>

            {/* Score Summary */}
            {holes.length > 0 && (
              <Card p="$4" bg="$green50" borderColor="$green200">
                <VStack space="sm">
                  <Text fontSize="$lg" fontWeight="$semibold" color="$green800">
                    Score Summary
                  </Text>
                  <HStack justifyContent="space-between">
                    <Text color="$green700">Total Score: {totalScore}</Text>
                    <Text color="$green700">Total Par: {totalPar}</Text>
                    <Text color="$green700" fontWeight="$bold">
                      {totalScore - totalPar >= 0 ? '+' : ''}{totalScore - totalPar}
                    </Text>
                  </HStack>
                </VStack>
              </Card>
            )}

            {/* Holes */}
            <VStack space="md">
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                  Holes ({holes.length})
                </Text>
                <Button onPress={addHole} size="sm" bg="$blue600">
                  <ButtonIcon as={AddIcon} />
                  <Text color="$white" ml="$2">Add Hole</Text>
                </Button>
              </HStack>

              {holes.map((hole, index) => (
                <Card key={index} p="$4" bg="$white" borderColor="$gray200">
                  <VStack space="md">
                    <HStack justifyContent="space-between" alignItems="center">
                      <Text fontSize="$md" fontWeight="$semibold" color="$gray900">
                        Hole {hole.holeNumber}
                      </Text>
                      <Pressable onPress={() => removeHole(index)}>
                        <ButtonIcon as={TrashIcon} color="$red500" />
                      </Pressable>
                    </HStack>

                    <HStack space="md">
                      <VStack flex={1} space="sm">
                        <Text fontSize="$sm" color="$gray700">Par</Text>
                        <Input size="sm" bg="$gray50">
                          <InputField
                            value={hole.par.toString()}
                            onChangeText={(text) => updateHole(index, 'par', parseInt(text) || 0)}
                            keyboardType="numeric"
                          />
                        </Input>
                      </VStack>
                      <VStack flex={1} space="sm">
                        <Text fontSize="$sm" color="$gray700">Strokes</Text>
                        <Input size="sm" bg="$gray50">
                          <InputField
                            value={hole.strokes.toString()}
                            onChangeText={(text) => updateHole(index, 'strokes', parseInt(text) || 0)}
                            keyboardType="numeric"
                          />
                        </Input>
                      </VStack>
                      <VStack justifyContent="center" alignItems="center" minWidth="$12">
                        <Text fontSize="$xs" color="$gray500">Score</Text>
                        <Text fontSize="$lg" fontWeight="$bold" color={
                          hole.strokes - hole.par === 0 ? '$gray900' :
                          hole.strokes - hole.par < 0 ? '$green600' : '$red600'
                        }>
                          {hole.strokes - hole.par >= 0 ? '+' : ''}{hole.strokes - hole.par}
                        </Text>
                      </VStack>
                    </HStack>

                    <VStack space="sm">
                      <Text fontSize="$sm" color="$gray700">Notes (Optional)</Text>
                      <Textarea size="sm" bg="$gray50">
                        <TextareaInput
                          placeholder="Notes about this hole..."
                          value={hole.notes}
                          onChangeText={(text) => updateHole(index, 'notes', text)}
                        />
                      </Textarea>
                    </VStack>
                  </VStack>
                </Card>
              ))}

              {holes.length === 0 && (
                <Card p="$6" bg="$white" borderColor="$gray200" borderStyle="dashed">
                  <VStack justifyContent="center" alignItems="center" space="md">
                    <Text color="$gray500" textAlign="center">
                      No holes added yet
                    </Text>
                    <Button onPress={addHole} size="md" bg="$blue600">
                      <ButtonIcon as={AddIcon} />
                      <Text color="$white" ml="$2">Add First Hole</Text>
                    </Button>
                  </VStack>
                </Card>
              )}
            </VStack>
          </VStack>

          {/* Action Buttons */}
          <VStack space="md" mt="$6">
            <Button
              onPress={handleSave}
              bg="$green600"
              size="lg"
              isDisabled={loading || holes.length === 0 || !courseName.trim()}
            >
              <Text color="$white" fontWeight="$semibold">
                {loading ? 'Saving...' : 'Save Round'}
              </Text>
            </Button>

            <Button
              onPress={() => router.back()}
              variant="outline"
              borderColor="$gray300"
              size="lg"
            >
              <Text color="$gray700" fontWeight="$semibold">
                Back
              </Text>
            </Button>
          </VStack>
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
