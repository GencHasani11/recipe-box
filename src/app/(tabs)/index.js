// Browse screen: recipes from TheMealDB.
// - Pick a category chip to see every meal in it (default: Chicken).
// - Or type in the search box: it searches by name 400 ms after you stop typing
//   (or straight away when you press Search on the keyboard).
// `status` decides what is shown under the header: 'loading' | 'success' | 'empty' | 'error'.

import { useEffect, useState } from 'react';
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import MealRow from '../../components/MealRow';
import ScreenHeader from '../../components/ScreenHeader';
import StateMessage, { LoadingView } from '../../components/StateMessage';
import { getCategories, getMealsByCategory, searchMeals } from '../../api/mealdb';
import { useSavedRecipes } from '../../context/SavedRecipesContext';
import { colors, fontSize, radius, spacing } from '../../theme';

const DEFAULT_CATEGORY = 'Chicken';
const DEBOUNCE_MS = 400; // wait this long after the last keystroke before searching

export default function BrowseScreen() {
  const router = useRouter();
  const { getByMealId } = useSavedRecipes();

  // ----- State -----
  const [categories, setCategories] = useState([]); // chips
  const [category, setCategory] = useState(DEFAULT_CATEGORY); // selected chip
  const [query, setQuery] = useState(''); // what is typed in the search box
  const [activeTerm, setActiveTerm] = useState(''); // the term actually searched ('' = show category)
  const [meals, setMeals] = useState([]);
  const [status, setStatus] = useState('loading');
  const [reloadKey, setReloadKey] = useState(0); // bump to fetch again ("Try again", pull to refresh)
  const [refreshing, setRefreshing] = useState(false);

  // Categories for the chip row (loaded once).
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Debounce: every time the text changes, wait 400 ms, then make it the active search.
  // If the user keeps typing, the cleanup clears the old timer, so only the final text is searched.
  // Clearing the box goes back to the category list right away.
  useEffect(() => {
    const term = query.trim();
    if (term === activeTerm) return;
    const timer = setTimeout(
      () => {
        setStatus('loading');
        setActiveTerm(term);
      },
      term ? DEBOUNCE_MS : 0,
    );
    return () => clearTimeout(timer);
  }, [query, activeTerm]);

  // Load meals whenever the search, the category or the reload key changes.
  // The AbortController cancels the old request, so a slow old answer can't overwrite a newer one.
  useEffect(() => {
    const controller = new AbortController();
    const request = activeTerm
      ? searchMeals(activeTerm, controller.signal)
      : getMealsByCategory(category, controller.signal);

    request
      .then((list) => {
        if (controller.signal.aborted) return;
        setMeals(list);
        // TheMealDB answers { meals: null } when nothing matches: that's "empty", not an error.
        setStatus(list.length > 0 ? 'success' : 'empty');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      })
      .finally(() => {
        if (!controller.signal.aborted) setRefreshing(false);
      });

    return () => controller.abort();
  }, [activeTerm, category, reloadKey]);

  // ----- Actions -----

  // Keyboard "Search" key: search now instead of waiting for the debounce.
  function submitSearch() {
    const term = query.trim();
    if (term === activeTerm) return;
    setStatus('loading');
    setActiveTerm(term);
  }

  // Tapping a chip clears the search and shows that category.
  function selectCategory(name) {
    if (name === category && !activeTerm && !query) return;
    setStatus('loading');
    setQuery('');
    setActiveTerm('');
    setCategory(name);
  }

  function clearSearch() {
    setQuery('');
  }

  function retry() {
    setStatus('loading');
    setReloadKey((key) => key + 1);
  }

  function refresh() {
    setRefreshing(true);
    setReloadKey((key) => key + 1);
  }

  // ----- Pieces of UI -----

  const resultLabel = activeTerm
    ? `${meals.length} ${meals.length === 1 ? 'recipe' : 'recipes'} for “${activeTerm}”`
    : `${meals.length} ${category.toLowerCase()} recipes`;

  // Picks what to show under the chips, based on `status`.
  function renderBody() {
    switch (status) {
      case 'loading':
        return <LoadingView label={activeTerm ? `Searching for “${activeTerm}”…` : 'Loading recipes…'} />;
      case 'empty':
        return (
          <StateMessage
            emoji="🥄"
            title={`No meals found for “${activeTerm}”`}
            message="Check the spelling or try a broader word, like “beef” or “soup”."
          />
        );
      case 'error':
        return (
          <StateMessage
            emoji="📡"
            title="Couldn’t load recipes"
            message="Something went wrong. Check your internet connection and try again."
            actionLabel="Try again"
            onAction={retry}
          />
        );
      default: // 'success'
        return (
          <FlatList
            data={meals}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MealRow
                meal={item}
                category={activeTerm ? '' : category}
                saved={!!getByMealId(item.id)}
                onPress={() => router.push(`/recipe/${item.id}`)}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
            ListHeaderComponent={<Text style={styles.resultCount}>{resultLabel}</Text>}
            contentContainerStyle={styles.listContent}
            refreshing={refreshing}
            onRefresh={refresh}
            keyboardShouldPersistTaps="handled" // a tap on a row works even with the keyboard open
            keyboardDismissMode="on-drag" // scrolling hides the keyboard
          />
        );
    }
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title="What are we cooking today?">
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={22} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={submitSearch}
            placeholder="Search meals, e.g. lasagne"
            placeholderTextColor={colors.muted}
            style={styles.input}
            // Keyboard settings suited to a search field:
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing" // iOS "x" button to clear the text
            accessibilityLabel="Search meals"
          />
          {/* Android/web have no built-in clear button, so draw one */}
          {query && Platform.OS !== 'ios' ? (
            <Pressable onPress={clearSearch} hitSlop={8} accessibilityLabel="Clear search">
              <MaterialIcons name="close" size={20} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </ScreenHeader>

      {/* Category chips (scroll sideways) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {categories.map((item) => {
          const selected = !activeTerm && !query && item.name === category;
          return (
            <Pressable
              key={item.id}
              onPress={() => selectCategory(item.name)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{item.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.body}>{renderBody()}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: fontSize.body,
    color: colors.ink,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    outlineStyle: 'none', // web only: hide the browser's focus outline (the box already has a border)
  },
  chipScroll: {
    flexGrow: 0,
    flexShrink: 0, // keep the chip row its natural height above the list
  },
  chips: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chipSelected: {
    backgroundColor: colors.tomato,
    borderColor: colors.tomato,
  },
  chipText: {
    fontSize: fontSize.body - 1,
    fontWeight: '600',
    color: colors.tomato,
  },
  chipTextSelected: {
    color: colors.white,
  },
  pressed: {
    opacity: 0.7,
  },
  body: {
    flex: 1,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  resultCount: {
    fontSize: fontSize.caption,
    fontWeight: '600',
    color: colors.muted,
    marginBottom: spacing.md,
  },
});
