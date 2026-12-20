// components/MealRow.js
// One meal in the Browse list (same card as Meal Finder):
// thumbnail, name, category tag + cuisine, and a chevron (or a bookmark if it's saved).

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { cardShadow, colors, fontSize, radius, spacing } from '../theme';

export default function MealRow({ meal, category, saved, onPress }) {
  // filter.php doesn't send a category, so the Browse screen passes the selected one.
  const tag = meal.category || category;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[meal.name, tag, meal.area, saved ? 'saved' : ''].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      {/* TheMealDB serves a small copy of every picture at "<url>/small" */}
      <Image source={{ uri: `${meal.thumb}/small` }} style={styles.thumb} contentFit="cover" transition={150} />

      <View style={styles.rowText}>
        <Text style={styles.mealName} numberOfLines={2}>
          {meal.name}
        </Text>
        <View style={styles.metaRow}>
          {tag ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ) : null}
          {meal.area ? <Text style={styles.area}>{meal.area}</Text> : null}
        </View>
      </View>

      {saved ? (
        <MaterialIcons name="bookmark" size={24} color={colors.tomato} style={styles.end} />
      ) : (
        <Text style={styles.chevron}>›</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...cardShadow,
  },
  rowPressed: {
    opacity: 0.7,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.tomatoSoft, // shows while the image loads
  },
  rowText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  mealName: {
    fontSize: fontSize.body + 1,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    backgroundColor: colors.basilSoft,
    borderRadius: radius.pill,
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
  },
  tagText: {
    fontSize: fontSize.caption,
    fontWeight: '700',
    color: colors.basil,
  },
  area: {
    fontSize: fontSize.caption,
    color: colors.muted,
  },
  chevron: {
    fontSize: 28,
    color: colors.border,
    marginLeft: spacing.sm,
  },
  end: {
    marginLeft: spacing.sm,
  },
});
