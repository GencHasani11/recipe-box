// Add screen: save a meal to My recipes with the user's own note and photo.
import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import RecipeForm from '../../components/RecipeForm';
import StateMessage, { LoadingView } from '../../components/StateMessage';
import { getMealById } from '../../api/mealdb';
import { useSavedRecipes } from '../../context/SavedRecipesContext';
import { keepPhoto } from '../../utils/photos';

export default function AddRecipeScreen() {
  const { mealId } = useLocalSearchParams();
  const router = useRouter();
  const { addRecipe, getByMealId } = useSavedRecipes();

  const [meal, setMeal] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    getMealById(mealId)
      .then((result) => {
        setMeal(result);
        setStatus(result ? 'ready' : 'missing');
      })
      .catch(() => setStatus('error'));
  }, [mealId]);

  if (status === 'loading') return <LoadingView />;
  if (status !== 'ready') {
    return <StateMessage emoji="📡" title="Couldn’t load this recipe" message="Go back and try again." />;
  }

  const existing = getByMealId(meal.id);
  if (existing) {
    return (
      <StateMessage
        emoji="🔖"
        title="Already in My recipes"
        message="You saved this recipe before. You can change its note and photo instead."
        actionLabel="Edit saved recipe"
        onAction={() => router.replace(`/saved/${existing.id}`)}
      />
    );
  }

  async function handleSave({ note, photoUri }) {
    const keptUri = await keepPhoto(photoUri);
    addRecipe(meal, { note, photoUri: keptUri });
    // Go back to the details screen, which now shows the recipe as saved.
    router.back();
  }

  return <RecipeForm recipe={meal} submitTitle="Save recipe" onSubmit={handleSave} />;
}
