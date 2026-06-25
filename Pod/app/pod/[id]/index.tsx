import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';
import { useGetPods, useGetPodMembers, useGetCheckins, useGetUsers } from '@/lib/api';
import { useGrassData } from '@/lib/hooks/useGrassData';
import { useTodayCheckin, useCheckin } from '@/lib/hooks/useCheckin';
import { useStreaks } from '@/lib/hooks/useStreaks';
import { format } from 'date-fns';
import SymbolIcon from '@/components/SymbolIcon';
import GrassGrid from '@/components/GrassGrid';
import { GrassGridCompact } from '@/components/GrassGrid';
import PillNav from '@/components/PillNav';

export default function PodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const { data: podsData } = useGetPods({ id: `eq.${id}` });
  const pod = (Array.isArray(podsData) ? podsData : [])[0] ?? null;

  const { data: membersData } = useGetPodMembers({ pod_id: `eq.${id}` });
  const members = Array.isArray(membersData) ? membersData : [];
  const memberIds = members.map((m) => m.user_id);

  const { data: usersData } = useGetUsers(
    { id: `in.(${memberIds.join(',')})` },
    { query: { enabled: memberIds.length > 0 } }
  );
  const usersById = new Map((Array.isArray(usersData) ? usersData : []).map((u) => [u.id, u]));

  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: todayCheckinsData } = useGetCheckins({
    pod_id: `eq.${id}`,
    date: `eq.${today}`,
    select: 'user_id',
  });
  const todayCheckins = Array.isArray(todayCheckinsData) ? todayCheckinsData : [];
  const checkedSet = new Set(todayCheckins.map((c) => c.user_id));

  const { grassData, isLoading: grassLoading } = useGrassData(id!, user?.id ?? '');
  const { hasCheckedInToday } = useTodayCheckin(id!);
  const { checkin, isPending } = useCheckin(id!);
  const { streak } = useStreaks(id!, user?.id ?? '');

  if (!pod) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.amber} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textDim }}>{pod.name?.[0]?.toUpperCase()}</Text>
          <Text style={styles.headerTitle}>{pod.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.gearBtn}
          onPress={() => router.push(`/pod/${id}/settings`)}
        >
          <SymbolIcon name="gearshape.fill" size={13} tintColor={colors.textDim} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Streak */}
        <View style={styles.streakRow}>
          <Text style={styles.streakNumber}>{streak}</Text>
          <Text style={styles.streakUnit}> day streak </Text>
          <SymbolIcon name="flame.fill" size={13} tintColor={colors.amber} />
        </View>

        {/* Check-in button */}
        <TouchableOpacity
          style={[styles.checkinBtn, hasCheckedInToday && styles.checkinBtnDone]}
          onPress={checkin}
          disabled={hasCheckedInToday || isPending}
        >
          {isPending ? (
            <ActivityIndicator color={hasCheckedInToday ? colors.success : colors.amberText} />
          ) : (
            <Text style={[styles.checkinBtnText, hasCheckedInToday && styles.checkinBtnTextDone]}>
              {hasCheckedInToday ? 'Done Today ✓' : 'Done Today!'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Today's Check-ins */}
        <Text style={styles.secLabel}>TODAY'S CHECK-INS</Text>
        {members.map((m) => {
          const isDone = checkedSet.has(m.user_id);
          const isMe = m.user_id === user?.id;
          const name = isMe ? `${usersById.get(m.user_id)?.username ?? 'me'} (me)` : (usersById.get(m.user_id)?.username ?? '멤버');
          return (
            <View key={m.user_id} style={styles.memberRow}>
              <View style={[styles.memberDot, isDone ? styles.dotDone : styles.dotOff]} />
              <Text style={styles.memberName}>{name}</Text>
              <Text style={[styles.memberStatus, !isDone && styles.memberStatusOff]}>
                {isDone ? 'Done ✓' : 'Not yet'}
              </Text>
            </View>
          );
        })}

        {/* My Progress */}
        <Text style={[styles.secLabel, { marginTop: 12 }]}>MY PROGRESS</Text>
        {grassLoading ? (
          <ActivityIndicator color={colors.amber} style={{ marginHorizontal: 18, marginBottom: 14 }} />
        ) : (
          <View style={{ marginHorizontal: 18, marginBottom: 14 }}>
            <GrassGrid data={grassData} cellSize={8} gap={2} theme="dark" />
          </View>
        )}

        {/* Members */}
        <Text style={styles.secLabel}>MEMBERS</Text>
        <View style={{ gap: 6, paddingHorizontal: 18, paddingBottom: 8 }}>
          {members
            .filter((m) => m.user_id !== user?.id)
            .map((m) => (
              <MemberMiniGrass
                key={m.user_id}
                podId={id!}
                userId={m.user_id}
                username={usersById.get(m.user_id)?.username ?? '멤버'}
              />
            ))}
        </View>
      </ScrollView>

      <PillNav active="home" />
    </View>
  );
}

function MemberMiniGrass({ podId, userId, username }: { podId: string; userId: string; username: string }) {
  const { grassData, isLoading } = useGrassData(podId, userId);

  return (
    <View style={styles.memberGrass}>
      <Text style={styles.memberGrassName}>{username.slice(0, 4)}</Text>
      {isLoading ? (
        <View style={{ flex: 1, height: 28 }} />
      ) : (
        <View style={{ flex: 1 }}>
          <GrassGridCompact data={grassData} cellSize={8} gap={2} theme="dark" cols={14} rows={3} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, paddingTop: 52, paddingBottom: 14,
  },
  backText: { fontSize: 12, color: colors.textDim },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  headerTitle: {
    fontSize: 14, fontWeight: '400', fontFamily: typography.serif, color: '#fff',
  },
  gearBtn: {
    width: 26, height: 26, borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  content: { paddingBottom: 100 },
  streakRow: {
    flexDirection: 'row', alignItems: 'baseline', gap: 4,
    paddingHorizontal: 18, marginBottom: 10,
  },
  streakNumber: {
    fontSize: 40, fontWeight: '300', color: colors.amber,
    letterSpacing: -0.5, fontFamily: typography.serif, fontStyle: 'italic',
  },
  streakUnit: { fontSize: 13, color: colors.textDim, fontWeight: '400', letterSpacing: 0.3 },
  checkinBtn: {
    backgroundColor: colors.amber,
    borderRadius: 20, paddingVertical: 14, paddingHorizontal: 18,
    marginHorizontal: 18, marginBottom: 14, alignItems: 'center',
  },
  checkinBtnDone: {
    backgroundColor: colors.surface2,
    borderWidth: 1, borderColor: colors.grassD[2],
  },
  checkinBtnText: {
    fontSize: 15, fontWeight: '900', color: colors.amberText, letterSpacing: -0.3,
  },
  checkinBtnTextDone: {
    fontSize: 13, color: colors.grassD[4],
  },
  secLabel: {
    fontSize: 9, fontWeight: '700', letterSpacing: 1.5,
    color: colors.textMuted, paddingHorizontal: 18,
    marginBottom: 6,
  },
  memberRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 18, paddingVertical: 9,
    borderBottomWidth: 1, borderBottomColor: colors.border, fontSize: 12,
  },
  memberDot: { width: 7, height: 7, borderRadius: 3.5, flexShrink: 0 },
  dotDone: { backgroundColor: colors.grassD[4] },
  dotOff: { backgroundColor: colors.textMuted },
  memberName: { flex: 1, fontWeight: '600', color: '#fff', fontSize: 12 },
  memberStatus: { fontSize: 9, color: colors.textDim },
  memberStatusOff: { color: colors.textMuted },
  memberGrass: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  memberGrassName: {
    fontSize: 9, color: colors.textDim, fontWeight: '700', width: 24, flexShrink: 0,
  },
});
