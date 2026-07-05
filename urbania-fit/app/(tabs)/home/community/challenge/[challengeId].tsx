import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Card, Pill, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function ChallengeDetailScreen() {
  const { palette, spacing, typography } = useTheme();
  const { challengeId } = useLocalSearchParams<{ challengeId: string }>();

  const { data: challenge, isLoading } = useQuery({
    queryKey: ['challenge', challengeId],
    queryFn: () => getRepos().content.getChallengeById(challengeId!),
    enabled: !!challengeId,
  });

  if (isLoading || !challenge) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>{challenge.title}</Text>
      {challenge.isWeekly ? <Pill label={strings.community.weekly} tone="highlight" style={{ marginTop: spacing.sm }} /> : null}

      <Card style={{ marginTop: spacing.xl }}>
        <Text style={[typography.body, { color: palette.textPrimary }]}>{challenge.description}</Text>
      </Card>
    </ScreenContainer>
  );
}
