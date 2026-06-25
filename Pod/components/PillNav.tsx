import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import SymbolIcon from '@/components/SymbolIcon';
import { colors } from '@/lib/theme/tokens';

type Tab = 'home' | 'explore' | 'profile';

interface PillNavProps {
  active: Tab;
}

const ITEMS: { tab?: Tab; symbol: string; route: string }[] = [
  { tab: 'home',    symbol: 'house.fill',        route: '/(tabs)/'       },
  { tab: 'explore', symbol: 'magnifyingglass',    route: '/(tabs)/explore' },
  {                 symbol: 'plus',               route: '/pod/create'    },
  { tab: 'profile', symbol: 'person.fill',        route: '/(tabs)/profile' },
];

export default function PillNav({ active }: PillNavProps) {
  const router = useRouter();

  return (
    <View style={styles.nav} pointerEvents="box-none">
      {ITEMS.map((item, i) => {
        const isActive = item.tab === active;
        return (
          <React.Fragment key={i}>
            {i > 0 && <View style={styles.sep} />}
            <TouchableOpacity
              style={[styles.item, isActive && styles.itemActive]}
              onPress={() => router.push(item.route as any)}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            >
              <SymbolIcon
                name={item.symbol}
                size={15}
                tintColor={isActive ? '#ffffff' : '#555555'}
                resizeMode="scaleAspectFit"
              />
            </TouchableOpacity>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    bottom: 14,
    left: '50%',
    transform: [{ translateX: -98 }],
    width: 196,
    backgroundColor: colors.pillNav,
    borderRadius: 40,
    paddingVertical: 9,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.8,
    shadowRadius: 32,
    elevation: 12,
  },
  sep: { width: 1, height: 16, backgroundColor: '#333' },
  item: {
    width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  itemActive: { backgroundColor: 'rgba(255,255,255,0.12)' },
});
