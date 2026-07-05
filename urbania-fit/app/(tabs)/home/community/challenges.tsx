import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { BackButton, ErrorState, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function ChallengesScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();

  const { data: challenges, isLoading, error, refetch } = useQuery({
    queryKey: ['challenges'],
    queryFn: () => getRepos().content.listChallenges(),
  });

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.community.challengesTab}
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : challenges && challenges.length > 0 ? (
          challenges.map((challenge, i) =>
            i === 0 ? (
              <Pressable
                key={challenge.id}
                onPress={() =>
                  router.push({ pathname: '/(tabs)/home/community/challenge/[challengeId]', params: { challengeId: challenge.id } })
                }
              >
                <LinearGradient
                  colors={[palette.primary, palette.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: radii.xl, padding: spacing.xl, gap: spacing.sm }}
                >
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      borderRadius: radii.pill,
                      paddingVertical: 4,
                      paddingHorizontal: 12,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: palette.highlight }}>
                      {challenge.isWeekly ? 'SEMANAL' : 'EN CURSO'}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 22, fontWeight: '700', color: '#FFFFFF' }}>{challenge.title}</Text>
                  <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>{challenge.description}</Text>
                </LinearGradient>
              </Pressable>
            ) : (
              <Pressable
                key={challenge.id}
                onPress={() =>
                  router.push({ pathname: '/(tabs)/home/community/challenge/[challengeId]', params: { challengeId: challenge.id } })
                }
                style={{
                  backgroundColor: palette.surfaceCard,
                  borderRadius: radii.xl,
                  padding: spacing.lg,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.md,
                }}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: palette.primaryDark,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="footsteps-outline" size={24} color={palette.highlight} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{challenge.title}</Text>
                  <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]} numberOfLines={1}>
                    {challenge.description}
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: palette.surface,
                    borderWidth: 1,
                    borderColor: palette.border,
                    borderRadius: radii.pill,
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.highlight }}>Ver</Text>
                </View>
              </Pressable>
            )
          )
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.community.challengeEmpty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
