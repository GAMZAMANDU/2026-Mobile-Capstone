import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, spacing, radius } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {user?.user_metadata?.username || 'Welcome'}
        </Text>
        <Text style={styles.subtitle}>오늘의 목표를 완료했나요?</Text>
      </View>

      {/* Pods List Placeholder */}
      <View style={styles.podsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>나의 팟</Text>
          <TouchableOpacity
            onPress={() => router.push('/pod/create')}
            style={styles.createButton}
          >
            <Text style={styles.createButtonText}>+ 추가</Text>
          </TouchableOpacity>
        </View>

        {/* Empty State */}
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🌱</Text>
          <Text style={styles.emptyText}>아직 참여한 팟이 없습니다</Text>
          <TouchableOpacity
            onPress={() => router.push('/pod/create')}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>팟 만들기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/pod/join')}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>팟 참여</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>빠른 액션</Text>
        <TouchableOpacity style={styles.actionCard}>
          <Text style={styles.actionIcon}>🔍</Text>
          <Text style={styles.actionText}>팟 둘러보기</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xxl,
  },
  greeting: {
    fontSize: 32,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '300',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  podsSection: {
    marginBottom: spacing.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
  },
  createButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.cardLight,
    borderRadius: radius.pill,
  },
  createButtonText: {
    color: colors.amber,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 16,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: colors.amber,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  primaryButtonText: {
    color: colors.background,
    fontWeight: '600',
    fontSize: 16,
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.amber,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.amber,
    fontWeight: '600',
    fontSize: 16,
  },
  actionsSection: {
    marginBottom: spacing.xl,
  },
  actionCard: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  actionIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  actionText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
});
