import React, { useMemo } from 'react';
import { View, ScrollView } from 'react-native';
import { colors } from '@/lib/theme/tokens';
import type { GrassDay } from '@/lib/hooks/useGrassData';

interface GrassGridProps {
  data: GrassDay[];
  cellSize?: number;
  gap?: number;
  theme?: 'light' | 'dark';
  // compact: render as flat wrapped grid (no scroll), for mini cards
  compact?: boolean;
  cols?: number;  // columns in compact mode (default 14)
  rows?: number;  // rows in compact mode (default 3)
}

function grassColor(checked: boolean, theme: 'light' | 'dark', intensity: number): string {
  const palette = theme === 'light' ? colors.grassL : colors.grassD;
  if (!checked) return palette[0];
  if (intensity < 0.3) return palette[1];
  if (intensity < 0.65) return palette[2];
  if (intensity < 0.88) return palette[3];
  return palette[4];
}

// Compact: flat wrapped grid showing last cols×rows days
export function GrassGridCompact({ data, cellSize = 10, gap = 2, theme = 'dark', cols = 14, rows = 3 }: GrassGridProps) {
  const cells = useMemo(() => {
    const total = cols * rows;
    const slice = data.slice(-total);
    const pad = total - slice.length;
    return [
      ...Array(pad).fill({ date: '', checked: false } as GrassDay),
      ...slice,
    ];
  }, [data, cols, rows]);

  const cellWidth = cellSize;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {cells.map((day, i) => (
        <View
          key={i}
          style={{
            width: cellWidth,
            height: cellWidth,
            borderRadius: 2,
            backgroundColor: day.checked ? grassColor(true, theme, 0.5) : (theme === 'light' ? colors.grassL[0] : colors.grassD[0]),
          }}
        />
      ))}
    </View>
  );
}

// Full scrollable 365-day weekly grid
export default function GrassGrid({ data, cellSize = 10, gap = 2, theme = 'dark' }: GrassGridProps) {
  const WEEKS = 53;
  const DAYS = 7;

  const grid = useMemo(() => {
    const pad = 365 - data.length;
    const padded: (GrassDay | null)[] = [...Array(pad).fill(null), ...data];
    const firstDate = data[0]?.date;
    let leading = 0;
    if (firstDate) leading = new Date(firstDate).getDay();
    const all = [...Array(leading).fill(null), ...padded];

    const cols: (GrassDay | null)[][] = [];
    for (let w = 0; w < WEEKS; w++) {
      const week: (GrassDay | null)[] = [];
      for (let d = 0; d < DAYS; d++) {
        week.push(all[w * DAYS + d] ?? null);
      }
      cols.push(week);
    }
    return cols;
  }, [data]);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', gap }}>
        {grid.map((week, wi) => (
          <View key={wi} style={{ flexDirection: 'column', gap }}>
            {week.map((day, di) => (
              <View
                key={di}
                style={{
                  width: cellSize,
                  height: cellSize,
                  borderRadius: 2,
                  backgroundColor: day?.checked
                    ? grassColor(true, theme, 0.5)
                    : (theme === 'light' ? colors.grassL[0] : colors.grassD[0]),
                }}
              />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
