// Details screen: one meal loaded from TheMealDB by its id (same layout as Meal Finder),
// with a button at the bottom to save it to My recipes.

import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../../components/Button';
import StateMessage, { LoadingView } from '../../components/StateMessage';
import { getMealById } from '../../api/mealdb';
import { useSavedRecipes } from '../../context/SavedRecipesContext';
import { colors, fontSize, radius, spacing } from '../../theme';

// Splits the instructions into steps and removes "Step 1:" / "1." prefixes.
function toSteps(instructions = '') {
  return instructions
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^(step\s*\d+\s*[.:)\-–]?\s*|\d+[.)]\s+)/i, ''))
    .filter((line) => line.length > 2);
}

export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getByMealId } = useSavedRecipes();

  const [meal, setMeal] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'notFound' | 'error'
  const [reloadKey, setReloadKey] = useState(0); // bump this to fetch again ("Try again")

  useEffect(() => {
    const controller = new AbortController();
    getMealById(id, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setMeal(result);
        setStatus(result ? 'success' : 'notFound');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    // If the screen closes before the fetch finishes, cancel it.
    return () => controller.abort();
  }, [id, reloadKey]);

  if (status === 'loading') return <LoadingView label="Getting the recipe…" />;
  if (status === 'error') {
    return (
      <StateMessage
        emoji="📡"
        title="Couldn’t load this recipe"
        message="Check your internet connection and try again."
        actionLabel="Try again"
        onAction={() => {
          setStatus('loading');
          setReloadKey((key) => key + 1);
        }}
      />
    );
  }
  if (status === 'notFound') return <StateMessage emoji="🤔" title="Recipe not found" />;

  const saved = getByMealId(meal.id);
  const steps = toSteps(meal.instructions);

  return (
    <View style={styles.screen}>
      {/* Header title = the meal's name */}
      <Stack.Screen options={{ title: meal.name }} />

      <ScrollView contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}>
        <Image source={{ uri: meal.thumb }} style={styles.hero} contentFit="cover" transition={200} />

        {/* Rounded "sheet" that overlaps the photo a little */}
        <View style={styles.sheet}>
          <Text style={styles.name}>{meal.name}</Text>

          <View style={styles.tags}>
            {meal.category ? (
              <View style={[styles.tag, styles.categoryTag]}>
                <Text style={[styles.tagText, { color: colors.basil }]}>{meal.category}</Text>
              </View>
            ) : null}
            {meal.area ? (
              <View style={[styles.tag, styles.areaTag]}>
                <Text style={[styles.tagText, { color: colors.tomato }]}>{meal.area}</Text>
              </View>
            ) : null}
          </View>

          {/* The user's own note, if this recipe is saved */}
          {saved?.note ? (
            <View style={styles.noteBox}>
              <Text style={styles.noteLabel}>YOUR NOTE</Text>
              <Text style={styles.noteText}>{saved.note}</Text>
            </View>
          ) : null}

          {meal.youtube ? (
            <Button
              title="Watch on YouTube"
              icon="play-arrow"
              variant="soft"
              onPress={() => Linking.openURL(meal.youtube)}
              style={styles.youtube}
            />
          ) : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            <Text style={styles.sectionCount}>{meal.ingredients.length} items</Text>
          </View>
          <View style={styles.card}>
            {meal.ingredients.map((item, index) => (
              <View key={`${item.name}-${index}`} style={[styles.ingredientRow, index > 0 && styles.ingredientDivider]}>
                <View style={styles.dot} />
                <Text style={styles.ingredientName}>{item.name}</Text>
                <Text style={styles.measure}>{item.measure}</Text>
              </View>
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Instructions</Text>
          </View>
          {steps.map((step, index) => (
            <View key={index} style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Save button stays at the bottom while scrolling */}
      <View style={[styles.bottomBar, { paddingBottom: spacing.md + insets.bottom }]}>
        {saved ? (
          <Button
            title="Saved · Edit note & photo"
            icon="bookmark"
            variant="soft"
            onPress={() => router.push(`/saved/${saved.id}`)}
          />
        ) : (
          <Button
            title="Save to My recipes"
            icon="bookmark-add"
            onPress={() => router.push({ pathname: '/saved/add', params: { mealId: meal.id } })}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Photo + sheet
  hero: {
    width: '100%',
    height: 300,
    backgroundColor: colors.tomatoSoft,
  },
  sheet: {
    marginTop: -spacing.xl, // overlap the photo a little
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg + 4,
    borderTopRightRadius: radius.lg + 4,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  name: {
    fontSize: fontSize.display - 2,
    lineHeight: 34,
    fontWeight: '800',
    color: colors.ink,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  tag: {
    borderRadius: radius.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  categoryTag: {
    backgroundColor: colors.basilSoft,
  },
  areaTag: {
    backgroundColor: colors.tomatoSoft,
  },
  tagText: {
    fontSize: fontSize.caption + 1,
    fontWeight: '700',
  },
  noteBox: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.saffronSoft,
    borderLeftWidth: 4,
    borderLeftColor: colors.saffron,
  },
  noteLabel: {
    fontSize: fontSize.caption - 1,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.muted,
    marginBottom: spacing.xs,
  },
  noteText: {
    fontSize: fontSize.body,
    lineHeight: 22,
    color: colors.ink,
  },
  youtube: {
    marginTop: spacing.lg,
  },

  // Sections
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.heading,
    fontWeight: '800',
    color: colors.ink,
  },
  sectionCount: {
    fontSize: fontSize.caption,
    fontWeight: '600',
    color: colors.muted,
  },

  // Ingredients
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  ingredientDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.basil,
    marginRight: spacing.md,
  },
  ingredientName: {
    flex: 1,
    fontSize: fontSize.body,
    color: colors.ink,
    textTransform: 'capitalize',
  },
  measure: {
    maxWidth: '45%',
    textAlign: 'right',
    fontSize: fontSize.body - 1,
    fontWeight: '600',
    color: colors.muted,
    marginLeft: spacing.md,
  },

  // Steps
  step: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.saffron,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: fontSize.caption + 1,
    fontWeight: '800',
    color: colors.ink,
  },
  stepText: {
    flex: 1,
    fontSize: fontSize.body,
    lineHeight: 24,
    color: colors.ink,
  },

  // Bottom bar
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
