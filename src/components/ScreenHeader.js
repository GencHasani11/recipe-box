// components/ScreenHeader.js
// The big header used on the two tab screens (same design as Meal Finder):
// a small red "eyebrow", a large title, and optional content underneath (e.g. the search box).
// paddingTop keeps it below the notch / status bar.

import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontSize, radius, spacing } from '../theme';

export default function ScreenHeader({ title, subtitle, children }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
      <Text style={styles.eyebrow}>RECIPE BOX</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    // soft shadow under the header (iOS) + elevation (Android)
    shadowColor: colors.ink,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    zIndex: 1,
  },
  eyebrow: {
    fontSize: fontSize.caption,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.tomato,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: fontSize.display,
    lineHeight: 36,
    fontWeight: '800',
    color: colors.ink,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: fontSize.body,
    color: colors.muted,
  },
});
