// components/Button.js
// The app's button in four looks:
//   "filled"   -> tomato background, the main action on a screen (Save)
//   "soft"     -> light tomato background, secondary actions (Camera, YouTube)
//   "outlined" -> white with a border, quiet actions (View full recipe)
//   "danger"   -> red outline, for deleting

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, fontSize, radius, spacing } from '../theme';

const VARIANTS = {
  filled: { bg: colors.tomato, fg: colors.white, border: colors.tomato },
  soft: { bg: colors.tomatoSoft, fg: colors.tomato, border: colors.tomatoSoft },
  outlined: { bg: colors.surface, fg: colors.ink, border: colors.border },
  danger: { bg: colors.surface, fg: colors.danger, border: colors.danger },
};

export default function Button({ title, icon, onPress, variant = 'filled', disabled = false, style }) {
  const v = VARIANTS[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: v.bg, borderColor: v.border, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      <View style={styles.content}>
        {icon ? <MaterialIcons name={icon} size={20} color={v.fg} /> : null}
        <Text style={[styles.label, { color: v.fg }]}>{title}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  label: {
    fontSize: fontSize.body,
    fontWeight: '700',
  },
});
