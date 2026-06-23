import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { colors } from '@/lib/theme/tokens';
import { GrassDay } from '@/lib/hooks/useGrassData';

interface GrassGridProps {
  data: GrassDay[];
  cellSize?: number;
  gap?: number;
  darkCard?: boolean;
}

const WEEKS = 53;
const DAYS_PER_WEEK = 7;

export default function GrassGrid({ data, cellSize = 10, gap = 2, darkCard = false }: GrassGridProps) {
  // Pad data to fill full 53 weeks (371 days), align to Sunday start
  const grid = useMemo(() => {
    // Split into 7-row columns (weeks)
    const cols: GrassDay[][] = [];
    const startPad = 365 - data.length;
    const paddedData: (GrassDay | null)[] = [
      ...Array(startPad).fill(null),
      ...data,
    ];

    // Add leading empty days to align first day to correct weekday
    const firstDate = data[0]?.date;
    let leadingEmpty = 0;
    if (firstDate) {
      const dayOfWeek = new Date(firstDate).getDay(); // 0=Sun
      leadingEmpty = dayOfWeek;
    }

    const padded = [...Array(leadingEmpty).fill(null), ...paddedData];

    for (let i = 0; i < WEEKS; i++) {
      const week: GrassDay[] = [];
      for (let j = 0; j < DAYS_PER_WEEK; j++) {
        const idx = i * DAYS_PER_WEEK + j;
        week.push(padded[idx] || { date: '', checked: false });
      }
      cols.push(week);
    }
    return cols;
  }, [data]);

  const checkedColor = darkCard ? colors.success : '#16a34a';
  const emptyColor = darkCard ? '#1a2a1a' : colors.cardDark;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.grid}>
        {grid.map((week, wIdx) => (
          <View key={wIdx} style={styles.week}>
            {week.map((day, dIdx) => (
              <View
                key={dIdx}
                style={[
                  styles.cell,
                  {
                    width: cellSize,
                    height: cellSize,
                    borderRadius: cellSize * 0.2,
                    margin: gap / 2,
                    backgroundColor: day.checked ? checkedColor : emptyColor,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: 4,
  },
  grid: {
    flexDirection: 'row',
  },
  week: {
    flexDirection: 'column',
  },
  cell: {},
});
