// components/SavedRecipeRow.js
// One saved recipe in "My recipes": the user's photo (or the API picture), name,
// category tag + cuisine, the user's note, and a delete button.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { cardShadow, colors, fontSize, radius, spacing } from '../theme';

export default function SavedRecipeRow({ recipe, onPress, onDelete }) {
  // Show the user's own photo when they added one, otherwise the API picture.
  const imageUri = recipe.photoUri ?? `${recipe.thumb}/small`;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${recipe.name}`}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View>
        <Image source={{ uri: imageUri }} style={styles.thumb} contentFit="cover" />
        {recipe.photoUri ? (
          <View style={styles.photoBadge}>
            <MaterialIcons name="photo-camera" size={12} color={colors.white} />
          </View>
        ) : null}
      </View>

      <View style={styles.rowText}>
        <Text style={styles.name} numberOfLines={1}>
          {recipe.name}
        </Text>
        <View style={styles.metaRow}>
          {recipe.category ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{recipe.category}</Text>
            </View>
          ) : null}
          {recipe.area ? <Text style={styles.area}>{recipe.area}</Text> : null}
        </View>
        <Text style={[styles.note, !recipe.note && styles.noteEmpty]} numberOfLines={2}>
          {recipe.note || 'No note yet'}
        </Text>
      </View>

      <Pressable
        onPress={onDelete}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${recipe.name}`}
        style={({ pressed }) => [styles.delete, pressed && styles.rowPressed]}
      >
        <MaterialIcons name="delete-outline" size={24} color={colors.muted} />
      </Pressable>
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
    backgroundColor: colors.tomatoSoft,
  },
  photoBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.tomato,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  name: {
    fontSize: fontSize.body + 1,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.xs + 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xs + 2,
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
  note: {
    fontSize: fontSize.caption + 1,
    lineHeight: 19,
    color: colors.muted,
  },
  noteEmpty: {
    fontStyle: 'italic',
  },
  delete: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
});
