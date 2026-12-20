// My recipes: the user's saved list, read from the phone. Tap a card to edit, bin icon to delete.
import { Alert, FlatList, Platform, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import SavedRecipeRow from '../../components/SavedRecipeRow';
import ScreenHeader from '../../components/ScreenHeader';
import StateMessage, { LoadingView } from '../../components/StateMessage';
import { useSavedRecipes } from '../../context/SavedRecipesContext';
import { colors, spacing } from '../../theme';

export default function MyRecipesScreen() {
  const router = useRouter();
  const { recipes, loaded, removeRecipe } = useSavedRecipes();

  function confirmDelete(recipe) {
    const message = `Remove “${recipe.name}” and your note and photo from My recipes?`;
    // Alert with buttons is not supported on web, so use the browser dialog there.
    if (Platform.OS === 'web') {
      if (window.confirm(message)) removeRecipe(recipe.id);
      return;
    }
    Alert.alert('Delete recipe?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeRecipe(recipe.id) },
    ]);
  }

  const subtitle =
    recipes.length === 0
      ? 'Recipes you save show up here'
      : `${recipes.length} saved ${recipes.length === 1 ? 'recipe' : 'recipes'}`;

  function renderBody() {
    if (!loaded) return <LoadingView />;
    if (recipes.length === 0) {
      return (
        <StateMessage
          emoji="🔖"
          title="No saved recipes yet"
          message="Open a recipe in Browse and tap “Save to My recipes” to keep it here with your own note and photo."
          actionLabel="Browse recipes"
          onAction={() => router.navigate('/')}
        />
      );
    }
    return (
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        renderItem={({ item }) => (
          <SavedRecipeRow
            recipe={item}
            onPress={() => router.push(`/saved/${item.id}`)}
            onDelete={() => confirmDelete(item)}
          />
        )}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title="My recipes" subtitle={subtitle} />
      <View style={styles.body}>{renderBody()}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
});
