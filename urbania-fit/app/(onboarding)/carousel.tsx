import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Dimensions, FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

const { width } = Dimensions.get('window');

const SLIDES = [
  { title: strings.onboarding.slide1Title, body: strings.onboarding.slide1Body },
  { title: strings.onboarding.slide2Title, body: strings.onboarding.slide2Body },
  { title: strings.onboarding.slide3Title, body: strings.onboarding.slide3Body },
  { title: strings.onboarding.slide4Title, body: strings.onboarding.slide4Body },
];

export default function OnboardingCarouselScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const markOnboarded = useAuthStore((s) => s.markOnboarded);
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);

  const isLast = index === SLIDES.length - 1;

  async function finish() {
    await markOnboarded();
    router.replace('/(auth)/login');
  }

  function onScrollEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(newIndex);
  }

  function goNext() {
    if (isLast) {
      void finish();
      return;
    }
    listRef.current?.scrollToIndex({ index: index + 1 });
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <View style={{ position: 'absolute', top: 64, right: 20, zIndex: 1 }}>
        <Pressable
          onPress={finish}
          style={{
            backgroundColor: palette.overlay,
            borderWidth: 1,
            borderColor: palette.border,
            borderRadius: 999,
            paddingVertical: 9,
            paddingHorizontal: 18,
          }}
        >
          <Text style={[typography.bodyStrong, { color: palette.textPrimary, fontSize: 15 }]}>
            {strings.common.skip}
          </Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        renderItem={({ item }) => (
          <View style={{ width, flex: 1, justifyContent: 'center', paddingHorizontal: spacing.xl }}>
            <Text
              style={[
                typography.label,
                { color: palette.highlight, letterSpacing: 2, textAlign: 'center', marginBottom: spacing.md },
              ]}
            >
              URBANIA FIT
            </Text>
            <Text style={[typography.h2, { color: palette.textPrimary, fontSize: 32, textAlign: 'center' }]}>
              {item.title}
            </Text>
            <Text
              style={[
                typography.body,
                { color: palette.textSecondary, textAlign: 'center', marginTop: spacing.md },
              ]}
            >
              {item.body}
            </Text>
          </View>
        )}
      />

      <View style={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs }}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === index ? 28 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: i === index ? palette.highlight : palette.border,
              }}
            />
          ))}
        </View>

        <Button label={isLast ? strings.onboarding.getStarted : strings.common.continue} onPress={goNext} />
      </View>
    </View>
  );
}
