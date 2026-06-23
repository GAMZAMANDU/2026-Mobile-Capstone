import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Switch, ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius } from '@/lib/theme/tokens';
import { useCreateNewPod } from '@/lib/hooks/usePods';

const EMOJI_OPTIONS = ['🏃', '📚', '💧', '🧘', '🥗', '✍️', '🎯', '💪', '🌱', '🎨', '🧹', '😴'];

export default function CreatePodScreen() {
  const router = useRouter();
  const { createPod, isPending } = useCreateNewPod();

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_OPTIONS[0]);
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('이름을 입력해주세요');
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
      Alert.alert('오류', err instanceof Error ? err.message : '팟 생성에 실패했습니다');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelText}>취소</Text>
        </TouchableOpacity>
        <Text style={styles.title}>새 팟 만들기</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Emoji Picker */}
      <View style={styles.section}>
        <Text style={styles.label}>이모지</Text>
        <View style={styles.emojiGrid}>
          {EMOJI_OPTIONS.map((e) => (
            <TouchableOpacity
              key={e}
              onPress={() => setEmoji(e)}
              style={[styles.emojiOption, emoji === e && styles.emojiSelected]}
            >
              <Text style={styles.emojiText}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Name */}
      <View style={styles.section}>
        <Text style={styles.label}>팟 이름</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="예: 매일 30분 운동"
          placeholderTextColor={colors.textTertiary}
          maxLength={50}
        />
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.label}>설명 (선택)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="이 팟에 대해 설명해주세요"
          placeholderTextColor={colors.textTertiary}
          multiline
          maxLength={200}
        />
      </View>

      {/* Public Toggle */}
      <View style={[styles.section, styles.toggleRow]}>
        <View>
          <Text style={styles.label}>공개 팟</Text>
          <Text style={styles.helperText}>누구나 검색해서 참여할 수 있어요</Text>
        </View>
        <Switch
          value={isPublic}
          onValueChange={setIsPublic}
          trackColor={{ false: colors.cardLight, true: colors.amber }}
          thumbColor={colors.textPrimary}
        />
      </View>

      {/* Create Button */}
      <TouchableOpacity
        style={[styles.createBtn, isPending && styles.disabled]}
        onPress={handleCreate}
        disabled={isPending}
      >
        {isPending ? (
          <ActivityIndicator color={colors.background} />
        ) : (
          <Text style={styles.createBtnText}>팟 만들기</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  cancelText: { color: colors.textSecondary, fontSize: 16 },
  title: {
    fontSize: 18,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
  },
  section: { marginBottom: spacing.xl },
  label: { color: colors.textPrimary, fontSize: 14, fontWeight: '600', marginBottom: spacing.sm },
  helperText: { color: colors.textTertiary, fontSize: 12, marginTop: spacing.xs },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  emojiOption: {
    width: 48, height: 48, borderRadius: radius.md,
    backgroundColor: colors.cardLight,
    justifyContent: 'center', alignItems: 'center',
  },
  emojiSelected: { backgroundColor: colors.amber + '33', borderWidth: 2, borderColor: colors.amber },
  emojiText: { fontSize: 24 },
  input: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: 16,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  createBtn: {
    backgroundColor: colors.amber,
    borderRadius: radius.pill,
    paddingVertical: spacing.md + 4,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  disabled: { opacity: 0.6 },
  createBtnText: { color: colors.background, fontSize: 16, fontWeight: '700' },
});
