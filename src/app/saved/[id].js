// Edit screen: change the note or photo of a saved recipe, open the full recipe, or delete it.
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Button from '../../components/Button';
import RecipeForm from '../../components/RecipeForm';
import StateMessage from '../../components/StateMessage';
import { useSavedRecipes } from '../../context/SavedRecipesContext';
import { keepPhoto } from '../../utils/photos';
import { spacing } from '../../theme';

export default function EditRecipeScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { getById, updateRecipe, removeRecipe, loaded } = useSavedRecipes();
  const recipe = getById(id);

  if (!loaded) return null;
  if (!recipe) return <StateMessage emoji="🤔" title="This saved recipe no longer exists" />;

  async function handleSave({ note, photoUri }) {
    const keptUri = await keepPhoto(photoUri);
    updateRecipe(recipe.id, { note, photoUri: keptUri });
    router.back();
  }

  function handleDelete() {
    const remove = () => {
      removeRecipe(recipe.id);
      router.back();
    };
    const message = `Remove “${recipe.name}” and your note and photo from My recipes?`;
    if (Platform.OS === 'web') {
      if (window.confirm(message)) remove();
      return;
    }
    Alert.alert('Delete recipe?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);
  }

  const recipeForForm = { id: recipe.mealId, name: recipe.name, thumb: recipe.thumb };

  return (
    <RecipeForm
      recipe={recipeForForm}
      initialNote={recipe.note}
      initialPhotoUri={recipe.photoUri}
      submitTitle="Save changes"
      onSubmit={handleSave}
      footer={
        <View style={styles.footer}>
          <Button
            title="View full recipe"
            icon="menu-book"
            variant="outlined"
            onPress={() => router.push(`/recipe/${recipe.mealId}`)}
          />
          <Button title="Delete from My recipes" icon="delete-outline" variant="danger" onPress={handleDelete} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
});
