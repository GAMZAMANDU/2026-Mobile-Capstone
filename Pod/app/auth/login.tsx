import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, typography, spacing, radius } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';

export default function LoginScreen() {
  const { signInWithKakao, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const handleKakaoLogin = async () => {
    try {
      setError(null);
      await signInWithKakao();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Logo/Title */}
        <Text style={styles.title}>팟</Text>
        <Text style={styles.subtitle}>친구와 함께하는 목표 달성</Text>

        {/* Description */}
        <Text style={styles.description}>
          매일의 작은 습관이 모여,{'\n'}
          큰 변화를 만드세요.
        </Text>

        {/* Kakao Login Button */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleKakaoLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <>
              <Text style={styles.kakaoIcon}>☀️</Text>
              <Text style={styles.buttonText}>카카오로 시작하기</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Error Message */}
        {error && (
          <Text style={styles.error}>
            {error === 'Kakao auth not yet configured'
              ? 'Kakao 로그인이 아직 설정되지 않았습니다.\nKakao OAuth 자격증명을 설정한 후 다시 시도해주세요.'
              : error}
          </Text>
        )}

        {/* Note */}
        <Text style={styles.note}>
          🔐 Kakao OAuth 설정 필요:{'\n'}
          1. Kakao Developers에서 앱 생성{'\n'}
          2. App ID & Secret 복사{'\n'}
          3. .env 파일에 설정{'\n'}
          4. Supabase에서 Kakao OAuth 공급자 활성화
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  content: {
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontSize: 64,
    fontWeight: '300',
    color: colors.textPrimary,
    marginBottom: spacing.md,
    fontFamily: 'Instrument Serif',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  description: {
    fontSize: 18,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
    lineHeight: 24,
    fontFamily: 'Instrument Serif',
    fontWeight: '300',
  },
  button: {
    width: '100%',
    backgroundColor: colors.amber,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  kakaoIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  error: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  note: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: 'left',
    lineHeight: 18,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.cardLight,
    width: '100%',
    paddingHorizontal: spacing.md,
  },
});
