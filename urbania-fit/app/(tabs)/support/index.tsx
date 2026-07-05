import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function SupportScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const [expanded, setExpanded] = useState(0);

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary }]}>{strings.support.title}</Text>

      <Text style={[typography.h3, { color: palette.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm }]}>
        {strings.support.faqTitle}
      </Text>
      <View style={{ gap: spacing.sm }}>
        {strings.support.faqs.map((faq, i) => {
          const isOpen = expanded === i;
          return (
            <Pressable
              key={i}
              onPress={() => setExpanded(isOpen ? -1 : i)}
              style={{
                backgroundColor: palette.surfaceCard,
                borderRadius: radii.xl,
                padding: spacing.lg,
                gap: spacing.sm,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary, flex: 1 }]}>{faq.q}</Text>
                <Ionicons
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={isOpen ? palette.accent : palette.textMuted}
                />
              </View>
              {isOpen ? (
                <Text style={[typography.body, { color: palette.textSecondary, lineHeight: 22 }]}>{faq.a}</Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <LinearGradient
        colors={[palette.primary, palette.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: radii.xl, padding: spacing.xl, marginTop: spacing.xl, gap: spacing.md }}
      >
        <View style={{ gap: 4 }}>
          <Text style={[typography.h3, { color: '#FFFFFF' }]}>{strings.support.contactTitle}</Text>
          <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>{strings.support.contactBody}</Text>
        </View>
        <Pressable
          onPress={() => Linking.openURL('mailto:soporte@urbaniafit.com')}
          style={{
            height: 52,
            borderRadius: 14,
            backgroundColor: palette.highlight,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.xs,
          }}
        >
          <Ionicons name="mail-outline" size={18} color={palette.background} />
          <Text style={{ fontSize: 16, fontWeight: '700', color: palette.background }}>Contactar soporte</Text>
        </Pressable>
      </LinearGradient>
    </ScreenContainer>
  );
}
