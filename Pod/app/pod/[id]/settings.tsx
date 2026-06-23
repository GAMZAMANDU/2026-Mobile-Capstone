import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, Alert, Share, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, radius } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';
import { useGetPods, useUpdatePod, getGetPodsQueryKey } from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';
import { useLeavePodMember } from '@/lib/hooks/usePodMembers';

export default function PodSettingsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: podsData } = useGetPods({ id: `eq.${id}` });
  const pods = Array.isArray(podsData) ? podsData : [];
  const pod = pods[0] ?? null;

  const updateMutation = useUpdatePod({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPodsQueryKey() });
      },
    },
  });

  if (!pod) return null;

  const isOwner = pod.created_by === user?.id;
  const { leavePod } = useLeavePodMember();

  const handleTogglePublic = (value: boolean) => {
    updateMutation.mutate({ id: pod.id, data: { is_public: value } });
  };

  const handleShare = async () => {
    await Share.share({
      message: `팟에 참여해보세요! "${pod.name}" 초대 코드: ${pod.invite_code}`,
    });
  };

  const handleLeave = () => {
    Alert.alert('팟 나가기', '정말로 이 팟을 나가시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '나가기',
        style: 'destructive',
        onPress: async () => {
          await leavePod(pod.id);
          router.replace('/(tabs)');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.title}>팟 설정</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.section}>
        <Text style={styles.podTitle}>{pod.emoji} {pod.name}</Text>
      </View>

      {/* Invite Code */}
      <View style={styles.section}>
        <Text style={styles.label}>초대 코드</Text>
        <TouchableOpacity style={styles.codeCard} onPress={handleShare}>
          <Text style={styles.codeText}>{pod.invite_code}</Text>
          <Text style={styles.shareHint}>공유하기 →</Text>
        </TouchableOpacity>
      </View>

      {/* Public Toggle - owner only */}
      {isOwner && (
        <View style={[styles.section, styles.toggleRow]}>
          <View>
            <Text style={styles.label}>공개 팟</Text>
            <Text style={styles.helperText}>누구나 검색해서 참여할 수 있어요</Text>
          </View>
          <Switch
            value={pod.is_public ?? false}
            onValueChange={handleTogglePublic}
            trackColor={{ false: colors.cardLight, true: colors.amber }}
            thumbColor={colors.textPrimary}
          />
        </View>
      )}

      {/* Leave Pod */}
      <TouchableOpacity style={styles.leaveBtn} onPress={handleLeave}>
        <Text style={styles.leaveBtnText}>팟 나가기</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  backText: { color: colors.amber, fontSize: 16 },
  title: {
    fontSize: 18,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
  },
  section: { marginBottom: spacing.xl },
  podTitle: {
    fontSize: 22,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
  },
  label: { color: colors.textPrimary, fontSize: 14, fontWeight: '600', marginBottom: spacing.sm },
  helperText: { color: colors.textTertiary, fontSize: 12, marginTop: spacing.xs },
  codeCard: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codeText: { color: colors.amber, fontSize: 24, fontWeight: '700', letterSpacing: 4 },
  shareHint: { color: colors.textSecondary, fontSize: 13 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  leaveBtn: {
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  leaveBtnText: { color: colors.error, fontSize: 16, fontWeight: '600' },
});
