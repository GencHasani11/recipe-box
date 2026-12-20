# Recipe Box

A recipe app built with **React Native + Expo** for ISTE-252 Foundations of Mobile Design, Final Project.

Browse or search recipes from TheMealDB, open one to see its ingredients and steps, and save it to
**My recipes** with your own note and a photo of your dish. Saved recipes stay on the phone, where you can
edit or delete them. The app has no login.

## Project deliverables

| Deliverable | Where to find it |
| --- | --- |
| **Code** | This repository. The app's source code is in the [`src`](src/) folder ([how to run it](#how-to-run)). |
| **Prototype** | The [**Prototype Photos**](Prototype%20Photos/) folder: an overview of all screens plus one image per screen. The overview is also shown right below. |
| **Report** | [Recipe-Box-Report.pdf](Recipe-Box-Report.pdf): architecture and structure, the API, and the device feature. |

## Prototype

![Recipe Box prototype: Browse, Details, Add, My recipes and Edit screens](Prototype%20Photos/0-Overview.png)

Every screen in its own image: [open the Prototype Photos folder](Prototype%20Photos/).

## Screenshots

| Browse | Live search | Details |
| :---: | :---: | :---: |
| <img src="Prototype%20Photos/1-Browse.png" width="220" alt="Browse screen with category chips and a list of chicken meals"> | <img src="Prototype%20Photos/1b-Browse-search.png" width="220" alt="Search results for curry"> | <img src="Prototype%20Photos/2b-Details-saved.png" width="220" alt="Pancakes recipe with the user's note, ingredients and a Saved button"> |

| Add | My recipes | Edit |
| :---: | :---: | :---: |
| <img src="Prototype%20Photos/3-Add.png" width="220" alt="Save recipe form with a note and a photo"> | <img src="Prototype%20Photos/4-My-recipes.png" width="220" alt="Three saved recipes with notes and delete buttons"> | <img src="Prototype%20Photos/5-Edit.png" width="220" alt="Edit form with Save changes, View full recipe and Delete"> |

<sub>Screenshots taken from the app's web preview at phone size. On a real iPhone or Android phone the fonts, back arrow and dialogs use the native style.</sub>

## API

[TheMealDB](https://www.themealdb.com/api.php) public API (free test key `1`, no sign-up needed). It is read-only,
which is why the user's own list is saved on the phone.

| Purpose | URL |
| --- | --- |
| Category list | `https://www.themealdb.com/api/json/v1/1/categories.php` |
| Meals in a category | `https://www.themealdb.com/api/json/v1/1/filter.php?c={category}` |
| Search by name | `https://www.themealdb.com/api/json/v1/1/search.php?s={query}` |
| Meal details by id | `https://www.themealdb.com/api/json/v1/1/lookup.php?i={idMeal}` |

## How to run

You need [Node.js](https://nodejs.org) (LTS) on your computer and the free **Expo Go** app on your phone
(App Store or Google Play). No Mac is needed: Expo Go runs the app on a real iPhone.
If Expo Go says *"You need to be signed in to Expo Go and Expo CLI"*, sign in to the same free Expo account on both:
run `npx expo login` on the computer, and log in from the profile icon in Expo Go.

All commands go in a **terminal**: PowerShell on Windows, Terminal on Mac.

1. Download the project and open its folder:
   ```
   git clone https://github.com/GencHasani11/recipe-box.git
   cd recipe-box
   ```
2. Install the packages (first time only):
   ```
   npm install
   ```
3. Start the app:
   ```
   npx expo start
   ```
4. Scan the QR code with the iPhone Camera app (or the Expo Go app on Android); the app opens in Expo Go.
   If the phone and computer aren't on the same Wi-Fi (or the school network blocks it), use:
   ```
   npx expo start --tunnel
   ```
   You can also press **a** for an Android emulator, **i** for the iOS Simulator (Mac only) or **w** for the web.

**Windows tip:** if PowerShell says *"npx.ps1 cannot be loaded because running scripts is disabled on this system"*,
add `.cmd` to the command name: `npm.cmd install`, `npx.cmd expo start`, `npx.cmd expo start --tunnel`.
No settings need to change.

**Testing the photo feature:** the Camera button needs a real phone (the iOS Simulator has no camera).
The Gallery button works everywhere.

## Project structure

```
src/
  app/                        Screens (Expo Router: every file is a screen)
    _layout.js                Root stack + SavedRecipesProvider
    (tabs)/_layout.js         Bottom tab bar: Browse, My recipes
    (tabs)/index.js           Browse: category chips, live search, list of meals
    (tabs)/my-recipes.js      My recipes: saved list with delete
    recipe/[id].js            Details: one meal from the API + Save button
    saved/add.js              Add: note + photo, then save
    saved/[id].js             Edit: change note or photo, view recipe, delete
  api/mealdb.js               fetch helpers (categories, by category, search, by id) + ingredient list
  context/SavedRecipesContext.js   the saved list in memory: add, update, remove
  storage/savedRecipes.js     reads/writes the saved list with AsyncStorage
  utils/photos.js             camera, gallery, and copying/deleting photo files
  components/                 ScreenHeader, MealRow, SavedRecipeRow, RecipeForm, Button, StateMessage
  theme.js                    color palette, spacing, radius and font sizes
Prototype Photos/             prototype screen images (open the folder to see them all)
Recipe-Box-Report.pdf         the project report
```

## How the assignment requirements are met

### React Native and Expo, runs on a phone simulator
- Built with Expo SDK 58 and React Native. Runs in Expo Go on iPhone and Android, in the Android emulator,
  the iOS Simulator and the web.

### No authentication
- There is no login or sign-up screen; everything works as soon as the app opens.

### Items from one public API
- All recipe data comes from **TheMealDB** (`src/api/mealdb.js`).
- **Browse** loads the category chips (`categories.php`) and the meals in the selected category (`filter.php`).
- Typing in the search box searches by name (`search.php`) **400 ms after you stop typing**, or straight away when
  you press Search on the keyboard. The previous request is cancelled with an `AbortController`, so a slow old
  answer can never replace a newer one.
- **Details** fetches the full meal (`lookup.php`): photo, category + cuisine, ingredients with measures
  (built from `strIngredient1–20` / `strMeasure1–20`, skipping blanks), numbered steps and a YouTube link.
- Every screen that loads data has a **loading**, an **empty** ("No meals found for …") and an **error** state
  with a **Try again** button.

### The user's own list, saved on the phone
- **Save to My recipes** on Details opens **Add**, where the user writes a note and adds a photo.
- Saved recipes are kept in **AsyncStorage** under one key as a JSON list, so they are still there after the app
  is closed. `SavedRecipesContext` loads the list at start-up and saves it after every change.
- **My recipes** lists them; the bin icon deletes one after a confirmation dialog.
- **Edit** (optional screen) changes the note or photo, opens the full recipe, or deletes it.

### At least one device feature
- **Camera and photo gallery** through `expo-image-picker` (`src/utils/photos.js`).
- The app asks for permission first and explains how to allow it in Settings if the user says no.
- The picked photo is copied into the app's own folder with `expo-file-system`, so the system can't clear it.
  Replacing a photo or deleting a recipe also deletes the old file.

### Platform conventions
- Bottom tab bar for the two main screens, with a badge showing how many recipes are saved.
- Stack navigation with the native header and a back arrow (the system back gesture/button also works).
- Native dialogs (`Alert`) to confirm deleting, with a red destructive "Delete" button on iOS.
- iOS keyboard settings on the search field (Search return key, clear button), safe areas for the notch and
  home indicator, and touch targets of at least 44 pt.

## Design notes

- Same palette as my earlier Meal Finder app, defined once in `theme.js`: tomato red (primary), basil green
  (category tags), saffron (step numbers and the user's note) on a soft warm-grey background.
- Big "RECIPE BOX" headers on the tab screens, rounded cards and thumbnails, and a 4-point spacing scale.
- Styling uses `StyleSheet` only; icons come from `@expo/vector-icons`.
