import React from 'react';
import { Text, View } from 'react-native';

import { Card, ScreenContainer } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function SupportScreen() {
  const { palette, spacing, typography } = useTheme();

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>{strings.support.title}</Text>

      <Text style={[typography.label, { color: palette.textSecondary, marginTop: spacing.xl }]}>
        {strings.support.faqTitle}
      </Text>
      <View style={{ marginTop: spacing.md, gap: spacing.md }}>
        {strings.support.faqs.map((faq, i) => (
          <Card key={i}>
            <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{faq.q}</Text>
            <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]}>{faq.a}</Text>
          </Card>
        ))}
      </View>

      <Card style={{ marginTop: spacing.xl }}>
        <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{strings.support.contactTitle}</Text>
        <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]}>
          {strings.support.contactBody}
        </Text>
      </Card>
    </ScreenContainer>
  );
}
