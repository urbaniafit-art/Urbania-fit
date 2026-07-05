import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Card, ErrorState, Pill, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function ChallengesScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();

  const { data: challenges, isLoading, error, refetch } = useQuery({
    queryKey: ['challenges'],
    queryFn: () => getRepos().content.listChallenges(),
  });

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.community.challengesTab}
      </Text>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : challenges && challenges.length > 0 ? (
          challenges.map((challenge) => (
            <Pressable
              key={challenge.id}
              onPress={() =>
                router.push({ pathname: '/(tabs)/home/community/challenge/[challengeId]', params: { challengeId: challenge.id } })
              }
            >
              <Card>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Text style={[typography.bodyStrong, { color: palette.textPrimary, flex: 1 }]}>{challenge.title}</Text>
                  {challenge.isWeekly ? <Pill label={strings.community.weekly} tone="highlight" /> : null}
                </View>
                <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]} numberOfLines={2}>
                  {challenge.description}
                </Text>
              </Card>
            </Pressable>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.community.challengeEmpty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
