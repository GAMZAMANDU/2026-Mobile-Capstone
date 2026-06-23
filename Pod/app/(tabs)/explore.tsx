import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius } from '@/lib/theme/tokens';
import { usePublicPods } from '@/lib/hooks/usePods';
import { useCreatePodMember } from '@/lib/hooks/usePodMembers';

export default function ExploreScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { pods, isLoading } = usePublicPods(search);
  const { joinPod, isPending } = useCreatePodMember();

  const handleJoin = async (podId: string) => {
    try {
      await joinPod(podId);
      router.push(`/pod/${podId}`);
    } catch (err) {
      Alert.alert('오류', err instanceof Error ? err.message : '참여에 실패했습니다');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>둘러보기</Text>
      </View>

      <TextInput
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
        placeholder="팟 이름으로 검색"
        placeholderTextColor={colors.textTertiary}
      />

      {isLoading ? (
        <ActivityIndicator color={colors.amber} style={{ marginTop: spacing.xl }} />
      ) : (
        <FlatList
          data={pods}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.podCard} onPress={() => handleJoin(item.id)} disabled={isPending}>
              <Text style={styles.emoji}>{item.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.podName}>{item.name}</Text>
                {item.description && (
                  <Text style={styles.podDesc} numberOfLines={1}>{item.description}</Text>
                )}
              </View>
              <Text style={styles.joinHint}>참여 →</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>공개된 팟이 없습니다</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  header: { paddingTop: spacing.xl, marginBottom: spacing.lg },
  title: {
    fontSize: 28,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '300',
  },
  searchInput: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: 16,
    marginBottom: spacing.lg,
  },
  list: { gap: spacing.md, paddingBottom: spacing.xxl },
  podCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  emoji: { fontSize: 32 },
  podName: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  podDesc: { color: colors.textTertiary, fontSize: 13, marginTop: 2 },
  joinHint: { color: colors.amber, fontSize: 13, fontWeight: '600' },
  emptyText: { color: colors.textTertiary, fontSize: 14, textAlign: 'center', marginTop: spacing.xl },
});
