import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { colors, radius, spacing } from '@/lib/theme/tokens';

interface CompleteButtonProps {
  onPress: () => void;
  done: boolean;
  loading?: boolean;
}

export default function CompleteButton({ onPress, done, loading }: CompleteButtonProps) {
  if (done) {
    return (
      <View style={[styles.button, styles.doneButton]}>
        <Text style={styles.doneIcon}>✓</Text>
        <Text style={styles.doneText}>오늘 완료!</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.button, styles.activeButton]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color={colors.background} />
      ) : (
        <Text style={styles.activeText}>완료</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    borderRadius: radius.pill,
    paddingVertical: spacing.md + 4,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  activeButton: {
    backgroundColor: colors.amber,
  },
  doneButton: {
    backgroundColor: colors.cardLight,
    borderWidth: 1,
    borderColor: colors.success,
  },
  activeText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  doneIcon: {
    color: colors.success,
    fontSize: 18,
    marginRight: spacing.sm,
  },
  doneText: {
    color: colors.success,
    fontSize: 16,
    fontWeight: '600',
  },
});
