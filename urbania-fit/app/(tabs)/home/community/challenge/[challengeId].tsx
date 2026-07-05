import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { BackButton, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function ChallengeDetailScreen() {
  const { palette, spacing, typography, radii } = useTheme();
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

  const totalDays = Math.max(
    1,
    Math.round((new Date(challenge.endsAt).getTime() - new Date(challenge.startsAt).getTime()) / 86400000)
  );

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          Reto
        </Text>
      </View>

      <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
        <View
          style={{
            alignSelf: 'flex-start',
            backgroundColor: palette.primaryDark,
            borderRadius: radii.pill,
            paddingVertical: 5,
            paddingHorizontal: 12,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '700', color: palette.highlight }}>
            {challenge.isWeekly ? strings.community.weekly.toUpperCase() : 'RETO'}
          </Text>
        </View>
        <Text style={[typography.h2, { color: palette.textPrimary }]}>{challenge.title}</Text>
      </View>

      <View style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.lg, marginTop: spacing.lg, gap: spacing.md }}>
        <Text style={[typography.body, { color: palette.textSecondary, lineHeight: 24 }]}>{challenge.description}</Text>
        <View style={{ backgroundColor: palette.surface, borderRadius: radii.md, padding: spacing.md, alignItems: 'center' }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: palette.textPrimary }}>{totalDays}</Text>
          <Text style={[typography.caption, { color: palette.textSecondary }]}>días</Text>
        </View>
      </View>
    </ScreenContainer>
  );
}
