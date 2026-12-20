// Root of the app: shared saved-recipes state plus a stack navigator.
// The two tabs (Browse, My recipes) live in (tabs); Details, Add and Edit open on top of them.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SavedRecipesProvider } from '../context/SavedRecipesContext';
import { colors } from '../theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SavedRecipesProvider>
        {/* Dark status bar text, because our backgrounds are light */}
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.tomato, // back arrow color
            headerTitleStyle: { color: colors.ink, fontWeight: '700' },
            headerBackButtonDisplayMode: 'minimal', // just the arrow, no "Back" or "(tabs)" text
            headerTransparent: false, // iOS 26 makes headers see-through by default; keep ours solid
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          {/* The tabs draw their own big headers, so hide the stack header here */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Recipes' }} />
          <Stack.Screen name="recipe/[id]" options={{ title: 'Recipe' }} />
          <Stack.Screen name="saved/add" options={{ title: 'Save recipe' }} />
          <Stack.Screen name="saved/[id]" options={{ title: 'Edit recipe' }} />
        </Stack>
      </SavedRecipesProvider>
    </SafeAreaProvider>
  );
}
