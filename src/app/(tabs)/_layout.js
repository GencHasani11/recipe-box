// Bottom tab bar with the two main screens. Each tab draws its own big header (ScreenHeader).
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSavedRecipes } from '../../context/SavedRecipesContext';
import { colors } from '../../theme';

export default function TabLayout() {
  const { recipes } = useSavedRecipes();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tomato,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Browse',
          tabBarIcon: ({ color, size }) => <MaterialIcons name="restaurant-menu" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="my-recipes"
        options={{
          title: 'My recipes',
          // Small number on the tab showing how many recipes are saved.
          tabBarBadge: recipes.length > 0 ? recipes.length : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.tomato, color: colors.white },
          tabBarIcon: ({ color, size }) => <MaterialIcons name="bookmarks" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
