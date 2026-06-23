import { useMemo } from 'react';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { useGetCheckins } from '../api';

export interface GrassDay {
  date: string;
  checked: boolean;
}

export function useGrassData(podId: string, userId: string) {
  const today = new Date();
  const start = subDays(today, 364);
  const startDate = format(start, 'yyyy-MM-dd');

  const { data, isLoading } = useGetCheckins(
    {
      pod_id: `eq.${podId}`,
      user_id: `eq.${userId}`,
      date: `gte.${startDate}`,
      order: 'date.asc',
      limit: 365,
    },
    { query: { enabled: !!podId && !!userId } }
  );

  const grassData: GrassDay[] = useMemo(() => {
    const checkins = Array.isArray(data) ? data : [];
    const checkinSet = new Set(checkins.map((c) => c.date));

    return eachDayOfInterval({ start, end: today }).map((day) => ({
      date: format(day, 'yyyy-MM-dd'),
      checked: checkinSet.has(format(day, 'yyyy-MM-dd')),
    }));
  }, [data]);

  return { grassData, isLoading };
}
