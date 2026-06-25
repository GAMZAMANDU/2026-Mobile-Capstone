import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius } from '@/lib/theme/tokens';
import { usePodByInviteCode, usePublicPods } from '@/lib/hooks/usePods';
import { useCreatePodMember } from '@/lib/hooks/usePodMembers';
import { isValidInviteCode } from '@/lib/utils/inviteCode';
import { useAuth } from '@/lib/auth/context';

export default function JoinPodScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [mode, setMode] = useState<'code' | 'search'>('code');
  const [code, setCode] = useState('');
  const [search, setSearch] = useState('');

  const { pod, isLoading: codeLoading } = usePodByInviteCode(code);
  const { pods: publicPods, isLoading: searchLoading } = usePublicPods(search);
  const { joinPod, isPending } = useCreatePodMember();

  const handleJoinByCode = async () => {
    if (!pod) {
      Alert.alert('초대 코드를 찾을 수 없습니다');
      return;
    }
    try {
      await joinPod(pod.id);
      router.replace(`/pod/${pod.id}`);
    } catch (err) {
      Alert.alert('오류', err instanceof Error ? err.message : '참여에 실패했습니다');
    }
  };

  const handleJoinPublic = async (podId: string) => {
    try {
      await joinPod(podId);
      router.replace(`/pod/${podId}`);
    } catch (err) {
      Alert.alert('오류', err instanceof Error ? err.message : '참여에 실패했습니다');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelText}>취소</Text>
        </TouchableOpacity>
        <Text style={styles.title}>팟 참여하기</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Mode Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, mode === 'code' && styles.tabActive]}
          onPress={() => setMode('code')}
        >
          <Text style={[styles.tabText, mode === 'code' && styles.tabTextActive]}>초대 코드</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, mode === 'search' && styles.tabActive]}
          onPress={() => setMode('search')}
        >
          <Text style={[styles.tabText, mode === 'search' && styles.tabTextActive]}>둘러보기</Text>
        </TouchableOpacity>
      </View>

      {mode === 'code' ? (
        <View style={styles.content}>
          <Text style={styles.label}>6자리 초대 코드를 입력하세요</Text>
          <TextInput
            style={styles.codeInput}
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            placeholderTextColor={colors.textTertiary}
            keyboardType="number-pad"
            maxLength={6}
          />

          {code.length === 6 && (
            codeLoading ? (
              <ActivityIndicator color={colors.amber} style={{ marginTop: spacing.lg }} />
            ) : pod ? (
              <View style={styles.foundPod}>
                <Text style={styles.foundEmoji}>{pod.name?.[0]?.toUpperCase()}</Text>
                <Text style={styles.foundName}>{pod.name}</Text>
              </View>
            ) : (
              <Text style={styles.notFound}>코드와 일치하는 팟이 없습니다</Text>
            )
          )}

          <TouchableOpacity
            style={[styles.joinBtn, (!pod || isPending) && styles.disabled]}
            onPress={handleJoinByCode}
            disabled={!pod || isPending}
          >
            {isPending ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text style={styles.joinBtnText}>참여하기</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content}>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="팟 이름으로 검색"
            placeholderTextColor={colors.textTertiary}
          />

          {searchLoading ? (
            <ActivityIndicator color={colors.amber} style={{ marginTop: spacing.lg }} />
          ) : (
            <FlatList
              data={publicPods}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ gap: spacing.md, paddingTop: spacing.lg }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.publicPodCard}
                  onPress={() => handleJoinPublic(item.id)}
                  disabled={isPending}
                >
                  <Text style={styles.foundEmoji}>{item.name?.[0]?.toUpperCase()}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.foundName}>{item.name}</Text>
                    {item.description && (
                      <Text style={styles.podDesc} numberOfLines={1}>{item.description}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.notFound}>공개된 팟이 없습니다</Text>
              }
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  cancelText: { color: colors.textSecondary, fontSize: 16 },
  title: {
    fontSize: 18,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    backgroundColor: colors.cardLight,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.lg,
  },
  tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center', borderRadius: radius.pill },
  tabActive: { backgroundColor: colors.amber },
  tabText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600' },
  tabTextActive: { color: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg },
  label: { color: colors.textPrimary, fontSize: 14, marginBottom: spacing.lg, textAlign: 'center' },
  codeInput: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.md,
    padding: spacing.lg,
    color: colors.textPrimary,
    fontSize: 32,
    textAlign: 'center',
    letterSpacing: 8,
    fontWeight: '700',
  },
  searchInput: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: 16,
  },
  foundPod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  publicPodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  foundEmoji: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: colors.cardAmber,
    fontSize: 18, fontWeight: '900', color: colors.cardText,
    textAlign: 'center', lineHeight: 40,
    flexShrink: 0,
  },
  foundName: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  podDesc: { color: colors.textTertiary, fontSize: 13, marginTop: 2 },
  notFound: { color: colors.textTertiary, fontSize: 14, textAlign: 'center', marginTop: spacing.lg },
  joinBtn: {
    backgroundColor: colors.amber,
    borderRadius: radius.pill,
    paddingVertical: spacing.md + 4,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  disabled: { opacity: 0.6 },
  joinBtnText: { color: colors.background, fontSize: 16, fontWeight: '700' },
});
