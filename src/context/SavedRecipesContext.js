// Holds the user's saved recipes in memory and keeps them in sync with the phone's storage.
// Every screen that needs the list uses the useSavedRecipes() hook.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadSavedRecipes, writeSavedRecipes } from '../storage/savedRecipes';
import { deletePhoto } from '../utils/photos';

const SavedRecipesContext = createContext(null);

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function SavedRecipesProvider({ children }) {
  const [recipes, setRecipes] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Load once when the app starts.
  useEffect(() => {
    loadSavedRecipes().then((list) => {
      setRecipes(list);
      setLoaded(true);
    });
  }, []);

  // Write to storage every time the list changes (after the first load).
  useEffect(() => {
    if (loaded) writeSavedRecipes(recipes);
  }, [recipes, loaded]);

  // meal: { id, name, thumb, category, area } from TheMealDB; note and photoUri from the user.
  const addRecipe = useCallback((meal, { note, photoUri }) => {
    const now = new Date().toISOString();
    const saved = {
      id: makeId(),
      mealId: meal.id,
      name: meal.name,
      thumb: meal.thumb,
      category: meal.category ?? '',
      area: meal.area ?? '',
      note: note.trim(),
      photoUri: photoUri ?? null,
      createdAt: now,
      updatedAt: now,
    };
    setRecipes((list) => [saved, ...list]);
    return saved;
  }, []);

  const updateRecipe = useCallback(
    (id, { note, photoUri }) => {
      const current = recipes.find((r) => r.id === id);
      // If the user replaced or removed the photo, delete the old file from the phone.
      if (current?.photoUri && current.photoUri !== photoUri) deletePhoto(current.photoUri);
      setRecipes((list) =>
        list.map((r) =>
          r.id === id
            ? { ...r, note: note.trim(), photoUri: photoUri ?? null, updatedAt: new Date().toISOString() }
            : r,
        ),
      );
    },
    [recipes],
  );

  const removeRecipe = useCallback(
    (id) => {
      const current = recipes.find((r) => r.id === id);
      if (current?.photoUri) deletePhoto(current.photoUri);
      setRecipes((list) => list.filter((r) => r.id !== id));
    },
    [recipes],
  );

  const value = useMemo(
    () => ({
      recipes,
      loaded,
      addRecipe,
      updateRecipe,
      removeRecipe,
      getById: (id) => recipes.find((r) => r.id === id),
      getByMealId: (mealId) => recipes.find((r) => r.mealId === mealId),
    }),
    [recipes, loaded, addRecipe, updateRecipe, removeRecipe],
  );

  return <SavedRecipesContext.Provider value={value}>{children}</SavedRecipesContext.Provider>;
}

export function useSavedRecipes() {
  const context = useContext(SavedRecipesContext);
  if (!context) throw new Error('useSavedRecipes must be used inside SavedRecipesProvider');
  return context;
}
