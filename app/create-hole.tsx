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
  Select,
  SelectTrigger,
  SelectInput,
  SelectIcon,
  SelectPortal,
  SelectBackdrop,
  SelectContent,
  SelectItem,
  ChevronDownIcon
} from '@gluestack-ui/themed';
import { HoleEntry } from '@/types/golf';
import { GolfStorage } from '@/utils/storage';

export default function CreateHoleScreen() {
  const params = useLocalSearchParams();
  const [holeNumber, setHoleNumber] = useState('1');
  const [par, setPar] = useState('4');
  const [strokes, setStrokes] = useState('4');
  const [clubUsed, setClubUsed] = useState('');
  const [highlights, setHighlights] = useState('');
  const [difficulties, setDifficulties] = useState('');
  const [loading, setLoading] = useState(false);

  const clubs = [
    'Driver', 'Fairway Wood', '3 Wood', '5 Wood', '7 Wood',
    'Hybrid', '3 Iron', '4 Iron', '5 Iron', '6 Iron', '7 Iron',
    '8 Iron', '9 Iron', 'Pitching Wedge', 'Sand Wedge', 'Lob Wedge', 'Putter'
  ];

  const handleSave = async () => {
    if (!holeNumber.trim() || !par.trim() || !strokes.trim()) {
      Alert.alert('Error', 'Please fill in hole number, par, and strokes');
      return;
    }

    setLoading(true);
    try {
      const holeEntry: HoleEntry = {
        id: Date.now().toString(),
        type: 'hole',
        title: params.title as string,
        date: params.date as string,
        location: params.location as string,
        notes: params.notes as string,
        createdAt: new Date().toISOString(),
        holeNumber: parseInt(holeNumber),
        par: parseInt(par),
        strokes: parseInt(strokes),
        clubUsed: clubUsed.trim() || undefined,
        highlights: highlights.trim() || undefined,
        difficulties: difficulties.trim() || undefined
      };

      await GolfStorage.saveJournalEntry(holeEntry);
      Alert.alert('Success', 'Hole entry saved!', [
        { text: 'OK', onPress: () => router.push('/') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save hole entry');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = () => {
    const score = parseInt(strokes) - parseInt(par);
    if (score < 0) return '$green600';
    if (score === 0) return '$gray900';
    return '$red600';
  };

  const getScoreText = () => {
    const score = parseInt(strokes) - parseInt(par);
    if (score === -2) return 'Eagle';
    if (score === -1) return 'Birdie';
    if (score === 0) return 'Par';
    if (score === 1) return 'Bogey';
    if (score === 2) return 'Double Bogey';
    if (score > 2) return `+${score}`;
    return `${score}`;
  };

  return (
    <SafeAreaView flex={1} bg="$gray50">
      <ScrollView flex={1}>
        <VStack flex={1} p="$4" space="lg">
          <VStack space="sm">
            <Heading size="xl" color="$gray900">
              Hole Entry
            </Heading>
            <Text color="$gray600">
              {params.title} at {params.location}
            </Text>
          </VStack>

          <VStack space="lg">
            {/* Hole Details */}
            <Card p="$4" bg="$white" borderColor="$gray200">
              <VStack space="md">
                <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                  Hole Details
                </Text>

                <HStack space="md">
                  <VStack flex={1} space="sm">
                    <Text fontSize="$sm" color="$gray700" fontWeight="$medium">Hole Number *</Text>
                    <Input bg="$gray50">
                      <InputField
                        value={holeNumber}
                        onChangeText={setHoleNumber}
                        keyboardType="numeric"
                        placeholder="1"
                      />
                    </Input>
                  </VStack>

                  <VStack flex={1} space="sm">
                    <Text fontSize="$sm" color="$gray700" fontWeight="$medium">Par *</Text>
                    <Input bg="$gray50">
                      <InputField
                        value={par}
                        onChangeText={setPar}
                        keyboardType="numeric"
                        placeholder="4"
                      />
                    </Input>
                  </VStack>

                  <VStack flex={1} space="sm">
                    <Text fontSize="$sm" color="$gray700" fontWeight="$medium">Strokes *</Text>
                    <Input bg="$gray50">
                      <InputField
                        value={strokes}
                        onChangeText={setStrokes}
                        keyboardType="numeric"
                        placeholder="4"
                      />
                    </Input>
                  </VStack>
                </HStack>

                {/* Score Display */}
                {par && strokes && (
                  <Card p="$3" bg="$gray50" borderRadius="$md">
                    <HStack justifyContent="center" alignItems="center" space="md">
                      <Text fontSize="$sm" color="$gray600">Result:</Text>
                      <Text fontSize="$lg" fontWeight="$bold" color={getScoreColor()}>
                        {getScoreText()}
                      </Text>
                      <Text fontSize="$sm" color={getScoreColor()}>
                        ({parseInt(strokes) - parseInt(par) >= 0 ? '+' : ''}{parseInt(strokes) - parseInt(par)})
                      </Text>
                    </HStack>
                  </Card>
                )}
              </VStack>
            </Card>

            {/* Club Used */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Club Used (Optional)
              </Text>
              <Select selectedValue={clubUsed} onValueChange={setClubUsed}>
                <SelectTrigger variant="outline" size="md" bg="$white">
                  <SelectInput placeholder="Select club" />
                  <SelectIcon mr="$3">
                    <ChevronDownIcon />
                  </SelectIcon>
                </SelectTrigger>
                <SelectPortal>
                  <SelectBackdrop />
                  <SelectContent>
                    <SelectItem label="None" value="" />
                    {clubs.map((club) => (
                      <SelectItem key={club} label={club} value={club} />
                    ))}
                  </SelectContent>
                </SelectPortal>
              </Select>
            </VStack>

            {/* Highlights */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Highlights (Optional)
              </Text>
              <Textarea bg="$white" borderColor="$gray300">
                <TextareaInput
                  placeholder="What went well on this hole?"
                  value={highlights}
                  onChangeText={setHighlights}
                />
              </Textarea>
            </VStack>

            {/* Difficulties */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Challenges (Optional)
              </Text>
              <Textarea bg="$white" borderColor="$gray300">
                <TextareaInput
                  placeholder="What was challenging about this hole?"
                  value={difficulties}
                  onChangeText={setDifficulties}
                />
              </Textarea>
            </VStack>
          </VStack>

          {/* Action Buttons */}
          <VStack space="md" mt="$6">
            <Button
              onPress={handleSave}
              bg="$blue600"
              size="lg"
              isDisabled={loading || !holeNumber.trim() || !par.trim() || !strokes.trim()}
            >
              <Text color="$white" fontWeight="$semibold">
                {loading ? 'Saving...' : 'Save Hole Entry'}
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
