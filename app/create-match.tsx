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
  ChevronDownIcon,
  Radio,
  RadioGroup,
  RadioIcon,
  RadioIndicator,
  RadioLabel,
  CircleIcon
} from '@gluestack-ui/themed';
import { MatchEntry } from '@/types/golf';
import { GolfStorage } from '@/utils/storage';

export default function CreateMatchScreen() {
  const params = useLocalSearchParams();
  const [opponent, setOpponent] = useState('');
  const [yourScore, setYourScore] = useState('');
  const [opponentScore, setOpponentScore] = useState('');
  const [format, setFormat] = useState('');
  const [result, setResult] = useState<'won' | 'lost' | 'tied'>('won');
  const [loading, setLoading] = useState(false);

  const matchFormats = [
    'Match Play',
    'Stroke Play',
    'Best Ball',
    'Scramble',
    'Alternate Shot',
    'Skins Game',
    'Nassau',
    'Other'
  ];

  const handleSave = async () => {
    if (!opponent.trim() || !format.trim()) {
      Alert.alert('Error', 'Please fill in opponent and match format');
      return;
    }

    if (!yourScore.trim() || !opponentScore.trim()) {
      Alert.alert('Error', 'Please enter both scores');
      return;
    }

    setLoading(true);
    try {
      const matchEntry: MatchEntry = {
        id: Date.now().toString(),
        type: 'match',
        title: params.title as string,
        date: params.date as string,
        location: params.location as string,
        notes: params.notes as string,
        createdAt: new Date().toISOString(),
        opponent: opponent.trim(),
        result,
        yourScore: parseInt(yourScore),
        opponentScore: parseInt(opponentScore),
        format: format.trim()
      };

      await GolfStorage.saveJournalEntry(matchEntry);
      Alert.alert('Success', 'Match entry saved!', [
        { text: 'OK', onPress: () => router.push('/') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save match entry');
    } finally {
      setLoading(false);
    }
  };

  const getResultColor = () => {
    switch (result) {
      case 'won': return '$green600';
      case 'lost': return '$red600';
      case 'tied': return '$yellow600';
      default: return '$gray600';
    }
  };

  const getResultText = () => {
    const yourScoreNum = parseInt(yourScore) || 0;
    const opponentScoreNum = parseInt(opponentScore) || 0;

    if (yourScoreNum < opponentScoreNum) return 'Won';
    if (yourScoreNum > opponentScoreNum) return 'Lost';
    return 'Tied';
  };

  // Auto-calculate result based on scores
  React.useEffect(() => {
    if (yourScore && opponentScore) {
      const yourScoreNum = parseInt(yourScore);
      const opponentScoreNum = parseInt(opponentScore);

      if (yourScoreNum < opponentScoreNum) {
        setResult('won');
      } else if (yourScoreNum > opponentScoreNum) {
        setResult('lost');
      } else {
        setResult('tied');
      }
    }
  }, [yourScore, opponentScore]);

  return (
    <SafeAreaView flex={1} bg="$gray50">
      <ScrollView flex={1}>
        <VStack flex={1} p="$4" space="lg">
          <VStack space="sm">
            <Heading size="xl" color="$gray900">
              Match Entry
            </Heading>
            <Text color="$gray600">
              {params.title} at {params.location}
            </Text>
          </VStack>

          <VStack space="lg">
            {/* Opponent */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Opponent *
              </Text>
              <Input bg="$white" borderColor="$gray300">
                <InputField
                  placeholder="Enter opponent name"
                  value={opponent}
                  onChangeText={setOpponent}
                />
              </Input>
            </VStack>

            {/* Match Format */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Match Format *
              </Text>
              <Select selectedValue={format} onValueChange={setFormat}>
                <SelectTrigger variant="outline" size="md" bg="$white">
                  <SelectInput placeholder="Select match format" />
                  <SelectIcon mr="$3">
                    <ChevronDownIcon />
                  </SelectIcon>
                </SelectTrigger>
                <SelectPortal>
                  <SelectBackdrop />
                  <SelectContent>
                    {matchFormats.map((fmt) => (
                      <SelectItem key={fmt} label={fmt} value={fmt} />
                    ))}
                  </SelectContent>
                </SelectPortal>
              </Select>
            </VStack>

            {/* Scores */}
            <Card p="$4" bg="$white" borderColor="$gray200">
              <VStack space="md">
                <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                  Scores
                </Text>

                <HStack space="md">
                  <VStack flex={1} space="sm">
                    <Text fontSize="$sm" color="$gray700" fontWeight="$medium">Your Score *</Text>
                    <Input bg="$gray50">
                      <InputField
                        value={yourScore}
                        onChangeText={setYourScore}
                        keyboardType="numeric"
                        placeholder="75"
                      />
                    </Input>
                  </VStack>

                  <VStack flex={1} space="sm">
                    <Text fontSize="$sm" color="$gray700" fontWeight="$medium">Opponent Score *</Text>
                    <Input bg="$gray50">
                      <InputField
                        value={opponentScore}
                        onChangeText={setOpponentScore}
                        keyboardType="numeric"
                        placeholder="78"
                      />
                    </Input>
                  </VStack>
                </HStack>

                {/* Result Display */}
                {yourScore && opponentScore && (
                  <Card p="$3" bg="$gray50" borderRadius="$md">
                    <HStack justifyContent="center" alignItems="center" space="md">
                      <Text fontSize="$sm" color="$gray600">Result:</Text>
                      <Text fontSize="$lg" fontWeight="$bold" color={getResultColor()}>
                        {getResultText()}
                      </Text>
                      <Text fontSize="$sm" color="$gray600">
                        by {Math.abs(parseInt(yourScore) - parseInt(opponentScore))} stroke{Math.abs(parseInt(yourScore) - parseInt(opponentScore)) !== 1 ? 's' : ''}
                      </Text>
                    </HStack>
                  </Card>
                )}
              </VStack>
            </Card>

            {/* Manual Result Override */}
            <VStack space="sm">
              <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
                Result
              </Text>
              <RadioGroup value={result} onChange={setResult}>
                <HStack space="lg" flexWrap="wrap">
                  <HStack space="sm" alignItems="center">
                    <Radio value="won" size="md">
                      <RadioIndicator mr="$2">
                        <RadioIcon as={CircleIcon} />
                      </RadioIndicator>
                      <RadioLabel>Won</RadioLabel>
                    </Radio>
                  </HStack>
                  <HStack space="sm" alignItems="center">
                    <Radio value="lost" size="md">
                      <RadioIndicator mr="$2">
                        <RadioIcon as={CircleIcon} />
                      </RadioIndicator>
                      <RadioLabel>Lost</RadioLabel>
                    </Radio>
                  </HStack>
                  <HStack space="sm" alignItems="center">
                    <Radio value="tied" size="md">
                      <RadioIndicator mr="$2">
                        <RadioIcon as={CircleIcon} />
                      </RadioIndicator>
                      <RadioLabel>Tied</RadioLabel>
                    </Radio>
                  </HStack>
                </HStack>
              </RadioGroup>
            </VStack>

            {/* Match Summary */}
            {opponent && format && (
              <Card p="$4" bg="$orange50" borderColor="$orange200">
                <VStack space="sm">
                  <Text fontSize="$lg" fontWeight="$semibold" color="$orange800">
                    Match Summary
                  </Text>
                  <VStack space="xs">
                    <Text color="$orange700">
                      <Text fontWeight="$semibold">Format:</Text> {format}
                    </Text>
                    <Text color="$orange700">
                      <Text fontWeight="$semibold">Opponent:</Text> {opponent}
                    </Text>
                    {yourScore && opponentScore && (
                      <Text color="$orange700">
                        <Text fontWeight="$semibold">Final Score:</Text> You {yourScore}, {opponent} {opponentScore}
                      </Text>
                    )}
                  </VStack>
                </VStack>
              </Card>
            )}
          </VStack>

          {/* Action Buttons */}
          <VStack space="md" mt="$6">
            <Button
              onPress={handleSave}
              bg="$orange600"
              size="lg"
              isDisabled={loading || !opponent.trim() || !format.trim() || !yourScore.trim() || !opponentScore.trim()}
            >
              <Text color="$white" fontWeight="$semibold">
                {loading ? 'Saving...' : 'Save Match Entry'}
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
