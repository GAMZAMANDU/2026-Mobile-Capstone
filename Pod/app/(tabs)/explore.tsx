import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '@/lib/theme/tokens';
import { usePublicPods } from '@/lib/hooks/usePods';
import { useCreatePodMember } from '@/lib/hooks/usePodMembers';
import PillNav from '@/components/PillNav';

const CATEGORIES = ['All', 'Study', 'Fitness', 'Reading', 'Language', 'Hobbies'];
const CARD_THEMES = [
  { bg: colors.cardAmber, textColor: colors.cardText },
  { bg: colors.cardGray, textColor: colors.cardText },
  { bg: colors.cardGreen, textColor: colors.cardText },
];

export default function ExploreScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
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
    <View style={styles.root}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Status */}
        <View style={styles.statusRow}>
          <Text style={styles.statusTime}>9:41</Text>
        </View>

        <Text style={styles.pageTitle}>Explore</Text>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Pod name..."
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {/* Category chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, activeCategory === cat && styles.chipActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {isLoading ? (
          <ActivityIndicator color={colors.amber} style={{ marginTop: spacing.xl }} />
        ) : (
          <>
            {/* Trending carousel */}
            {pods.length > 0 && (
              <>
                <Text style={styles.secTitle}>Trending Pods</Text>
                <ScrollView
                  horizontal showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.carousel}
                >
                  {pods.slice(0, 5).map((pod, i) => (
                    <TouchableOpacity
                      key={pod.id}
                      style={[styles.trendCard, { backgroundColor: CARD_THEMES[i % 3].bg }]}
                      onPress={() => handleJoin(pod.id)}
                    >
                      <View style={{ padding: 12, flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        <Text style={{ fontSize: 18, fontWeight: '900', color: CARD_THEMES[i % 3].textColor }}>{pod.name?.[0]?.toUpperCase()}</Text>
                        <Text style={[styles.trendName, { color: CARD_THEMES[i % 3].textColor }]} numberOfLines={2}>
                          {pod.name}
                        </Text>
                      </View>
                      <View style={styles.trendBot}>
                        <Text style={[styles.trendMeta, { color: CARD_THEMES[i % 3].textColor === colors.cardText ? 'rgba(0,0,0,0.5)' : colors.cardDim }]}>
                          Public
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            {/* All list */}
            <Text style={[styles.secTitle, { marginTop: pods.length > 0 ? 8 : 0 }]}>All</Text>
            {pods.length === 0 ? (
              <Text style={styles.emptyText}>공개된 팟이 없습니다</Text>
            ) : (
              pods.map((pod, i) => (
                <View key={pod.id} style={[styles.expRow, i === pods.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={[styles.expThumb, { backgroundColor: CARD_THEMES[i % 3].bg }]}>
                    <Text style={{ fontSize: 18, fontWeight: '900', color: colors.cardText }}>{pod.name?.[0]?.toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.expName}>{pod.name}</Text>
                    <Text style={styles.expMeta}>
                      {pod.description ? pod.description.slice(0, 40) : 'Public pod'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.joinBtn}
                    onPress={() => handleJoin(pod.id)}
                    disabled={isPending}
                  >
                    <Text style={styles.joinBtnText}>Join</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      <PillNav active="explore" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 100 },
  statusRow: { paddingHorizontal: 22, paddingTop: 52, paddingBottom: 8 },
  statusTime: { fontSize: 9, fontWeight: '700', color: '#555' },
  pageTitle: {
    fontSize: 32, fontWeight: '300', letterSpacing: -0.5,
    color: '#fff', paddingHorizontal: 18, marginBottom: 14, lineHeight: 35,
    fontFamily: typography.serif,
  },
  searchBar: {
    marginHorizontal: 18, marginBottom: 10,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, paddingHorizontal: 13, paddingVertical: 9,
    flexDirection: 'row', alignItems: 'center', gap: 7,
  },
  searchIcon: { fontSize: 12 },
  searchInput: { flex: 1, fontSize: 11, color: colors.textPrimary },
  chips: { paddingHorizontal: 18, gap: 6, marginBottom: 12, paddingVertical: 2 },
  chip: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 20, paddingHorizontal: 11, paddingVertical: 5,
  },
  chipActive: {
    backgroundColor: 'rgba(245,201,0,0.1)',
    borderColor: 'rgba(245,201,0,0.35)',
  },
  chipText: { fontSize: 10, color: colors.textDim, fontWeight: '600' },
  chipTextActive: { color: colors.amber },
  secTitle: {
    fontSize: 20, fontWeight: '400', letterSpacing: -0.2,
    color: '#fff', paddingHorizontal: 18, marginBottom: 10,
    fontFamily: typography.serif,
  },
  carousel: { paddingHorizontal: 18, gap: 10, paddingBottom: 8, paddingTop: 2 },
  trendCard: { width: 152, height: 168, borderRadius: 22, overflow: 'hidden', flexShrink: 0 },
  trendName: { fontSize: 11, fontWeight: '800', textAlign: 'center', lineHeight: 15 },
  trendBot: {
    paddingHorizontal: 12, paddingVertical: 7,
    borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.07)',
    backgroundColor: 'rgba(0,0,0,0.04)',
    flexDirection: 'row', justifyContent: 'space-between',
  },
  trendMeta: { fontSize: 9, fontWeight: '600' },
  expRow: {
    flexDirection: 'row', alignItems: 'center', gap: 11,
    paddingHorizontal: 18, paddingVertical: 9,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  expThumb: {
    width: 52, height: 52, borderRadius: 16, flexShrink: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  expName: { fontSize: 13, fontWeight: '700', color: '#fff', marginBottom: 2 },
  expMeta: { fontSize: 10, color: colors.textDim },
  joinBtn: {
    backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, flexShrink: 0,
  },
  joinBtnText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  emptyText: { color: colors.textMuted, fontSize: 14, textAlign: 'center', marginTop: spacing.xl, paddingHorizontal: 18 },
});
