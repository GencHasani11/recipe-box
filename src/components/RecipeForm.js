// components/RecipeForm.js
// Form shared by the Add and Edit screens: which recipe it is, a note field and a photo picker.

import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import Button from './Button';
import { pickPhoto, takePhoto } from '../utils/photos';
import { colors, fontSize, radius, spacing } from '../theme';

const NOTE_MAX = 500;

export default function RecipeForm({ recipe, initialNote = '', initialPhotoUri = null, submitTitle, onSubmit, footer }) {
  const [note, setNote] = useState(initialNote);
  const [photoUri, setPhotoUri] = useState(initialPhotoUri);
  const [busy, setBusy] = useState(false); // stops a double tap on Save

  async function handlePhoto(source) {
    const uri = source === 'camera' ? await takePhoto() : await pickPhoto();
    if (uri) setPhotoUri(uri);
  }

  async function handleSubmit() {
    setBusy(true);
    try {
      await onSubmit({ note, photoUri });
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Which recipe this is */}
        <View style={styles.recipeCard}>
          <Image source={{ uri: `${recipe.thumb}/small` }} style={styles.thumb} contentFit="cover" />
          <View style={styles.flex}>
            <Text style={styles.eyebrow}>RECIPE</Text>
            <Text style={styles.recipeName} numberOfLines={2}>
              {recipe.name}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Your note</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="e.g. Used less chilli, kids loved it. Next time add more garlic."
          placeholderTextColor={colors.muted}
          multiline
          maxLength={NOTE_MAX}
          textAlignVertical="top"
          style={styles.input}
          accessibilityLabel="Your note"
        />
        <Text style={styles.counter}>
          {note.length}/{NOTE_MAX}
        </Text>

        <Text style={styles.sectionTitle}>Your photo</Text>
        {photoUri ? (
          <View>
            <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
            <Button
              title="Remove"
              icon="close"
              variant="outlined"
              onPress={() => setPhotoUri(null)}
              style={styles.removePhoto}
            />
          </View>
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.placeholderEmoji}>📷</Text>
            <Text style={styles.placeholderText}>Add a picture of your own dish</Text>
          </View>
        )}
        <View style={styles.photoButtons}>
          <Button title="Camera" icon="photo-camera" variant="soft" onPress={() => handlePhoto('camera')} style={styles.flex} />
          <Button title="Gallery" icon="photo-library" variant="soft" onPress={() => handlePhoto('library')} style={styles.flex} />
        </View>

        <Button title={submitTitle} icon="check" onPress={handleSubmit} disabled={busy} style={styles.submit} />
        {footer}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  recipeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.tomatoSoft,
  },
  eyebrow: {
    fontSize: fontSize.caption - 1,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.tomato,
  },
  recipeName: {
    fontSize: fontSize.title,
    fontWeight: '700',
    color: colors.ink,
  },
  sectionTitle: {
    fontSize: fontSize.title,
    fontWeight: '800',
    color: colors.ink,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  input: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    fontSize: fontSize.body,
    lineHeight: 22,
    color: colors.ink,
    outlineStyle: 'none', // web only: hide the browser's focus outline
  },
  counter: {
    alignSelf: 'flex-end',
    fontSize: fontSize.caption - 1,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  photo: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.lg,
    backgroundColor: colors.tomatoSoft,
  },
  removePhoto: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  photoPlaceholder: {
    aspectRatio: 4 / 3,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  placeholderEmoji: {
    fontSize: 36,
  },
  placeholderText: {
    fontSize: fontSize.body,
    color: colors.muted,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  submit: {
    marginTop: spacing.xl,
  },
});
