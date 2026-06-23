import { useMemo } from 'react';
import { format, subDays, differenceInDays, parseISO } from 'date-fns';
import { useGetCheckins } from '../api';

export function useStreaks(podId: string, userId: string) {
  const { data, isLoading } = useGetCheckins(
    {
      pod_id: `eq.${podId}`,
      user_id: `eq.${userId}`,
      order: 'date.desc',
      limit: 365,
    },
    { query: { enabled: !!podId && !!userId } }
  );

  const streak = useMemo(() => {
    const checkins = Array.isArray(data) ? data : [];
    if (!checkins.length) return 0;

    const dates = checkins.map((c) => c.date).sort().reverse();
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

    if (dates[0] !== today && dates[0] !== yesterday) return 0;

    let count = 1;
    for (let i = 1; i < dates.length; i++) {
      const diff = differenceInDays(parseISO(dates[i - 1]), parseISO(dates[i]));
      if (diff === 1) count++;
      else break;
    }
    return count;
  }, [data]);

  return { streak, isLoading };
}
