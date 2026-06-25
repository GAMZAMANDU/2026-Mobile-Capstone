import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import SymbolIcon from '@/components/SymbolIcon';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '@/lib/theme/tokens';
import { useCreateNewPod } from '@/lib/hooks/usePods';

const ICONS = [
  { symbol: 'books.vertical.fill' },
  { symbol: 'figure.run' },
  { symbol: 'book.fill' },
  { symbol: 'laptopcomputer' },
  { symbol: 'music.note' },
  { symbol: 'figure.mind.and.body' },
  { symbol: 'drop.fill' },
  { symbol: 'fork.knife' },
  { symbol: 'pencil' },
  { symbol: 'target' },
  { symbol: 'figure.strengthtraining.traditional' },
  { symbol: 'leaf.fill' },
  { symbol: 'paintbrush.fill' },
  { symbol: 'moon.fill' },
];

export default function CreatePodScreen() {
  const router = useRouter();
  const { createPod, isPending } = useCreateNewPod();

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(ICONS[0].symbol);
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Pod name required');
      return;
    }
    try {
      const result = await createPod({
        name: name.trim(),
        emoji,
        description: description.trim() || undefined,
        isPublic,
      });
      const pod = Array.isArray(result) ? result[0] : result;
      router.replace(`/pod/${pod.id}`);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : '팟 생성에 실패했습니다');
    }
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Pod</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Emoji picker */}
        <Text style={styles.fieldLabel}>Choose icon</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.emojiRow}>
          {ICONS.map((item) => (
            <TouchableOpacity
              key={item.symbol}
              style={[styles.emojiPill, emoji === item.symbol && styles.emojiPillSelected]}
              onPress={() => setEmoji(item.symbol)}
            >
              <SymbolIcon
                name={item.symbol}
                size={18}
                tintColor={emoji === item.symbol ? colors.amber : colors.textDim}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Name */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Pod name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Daily English Words"
            placeholderTextColor={colors.textMuted}
            maxLength={50}
          />
        </View>

        {/* Description */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>
            Description <Text style={{ color: colors.textMuted }}>(optional)</Text>
          </Text>
          <TextInput
            style={[styles.input, styles.inputMulti]}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your pod..."
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={200}
          />
        </View>

        {/* Visibility toggle */}
        <Text style={styles.fieldLabel}>Visibility</Text>
        <TouchableOpacity style={styles.toggleRow} onPress={() => setIsPublic(!isPublic)}>
          <View>
            <Text style={styles.toggleLabel}>{isPublic ? 'Public' : 'Private'}</Text>
            <Text style={styles.toggleSub}>
              {isPublic ? 'Anyone can find and join' : 'Invite code required to join'}
            </Text>
          </View>
          <View style={[styles.toggleTrack, isPublic && styles.toggleTrackOn]}>
            <View style={[styles.toggleThumb, isPublic && styles.toggleThumbOn]} />
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom pinned button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.createBtn, isPending && { opacity: 0.6 }]}
          onPress={handleCreate}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator color={colors.amberText} />
          ) : (
            <Text style={styles.createBtnText}>Create Pod</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, paddingTop: 52, paddingBottom: 20,
  },
  cancel: { fontSize: 12, color: colors.textDim },
  headerTitle: {
    fontSize: 18, fontWeight: '300', letterSpacing: 0,
    fontFamily: typography.serif, color: '#fff',
  },
  content: { paddingHorizontal: 18, paddingBottom: 100 },
  fieldLabel: {
    fontSize: 10, fontWeight: '700', color: colors.textDim,
    letterSpacing: 0.5, marginBottom: 6,
  },
  fieldGroup: { marginBottom: 10 },
  emojiRow: { gap: 7, marginBottom: 12, paddingVertical: 2 },
  emojiPill: {
    width: 44, height: 44, borderRadius: 11,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'visible',
  },
  emojiPillSelected: {
    backgroundColor: 'rgba(245,201,0,0.1)',
    borderColor: 'rgba(245,201,0,0.35)',
  },
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11,
    color: colors.textPrimary, fontSize: 12,
  },
  inputMulti: { minHeight: 72, textAlignVertical: 'top' },
  toggleRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10,
    marginBottom: 10,
  },
  toggleLabel: { fontSize: 12, fontWeight: '600', color: '#fff' },
  toggleSub: { fontSize: 9, color: colors.textMuted, marginTop: 1 },
  toggleTrack: {
    width: 34, height: 19,
    backgroundColor: colors.surface2, borderRadius: 20, position: 'relative',
  },
  toggleTrackOn: { backgroundColor: colors.amber },
  toggleThumb: {
    width: 15, height: 15, borderRadius: 7.5,
    backgroundColor: colors.textMuted,
    position: 'absolute', top: 2, left: 2,
  },
  toggleThumbOn: { backgroundColor: colors.amberText, left: 17 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 18, paddingBottom: 32, paddingTop: 12,
    backgroundColor: colors.background,
  },
  createBtn: {
    backgroundColor: colors.amber, borderRadius: 20,
    paddingVertical: 14, alignItems: 'center',
  },
  createBtnText: { fontSize: 14, fontWeight: '900', color: colors.amberText, letterSpacing: -0.3 },
});
