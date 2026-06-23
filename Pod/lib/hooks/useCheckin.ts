import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useCreateCheckin, useGetCheckins, getGetCheckinsQueryKey } from '../api';
import { useAuth } from '../auth/context';

export function useTodayCheckin(podId: string) {
  const { user } = useAuth();
  const today = format(new Date(), 'yyyy-MM-dd');

  const { data, isLoading } = useGetCheckins(
    {
      pod_id: `eq.${podId}`,
      user_id: `eq.${user?.id ?? ''}`,
      date: `eq.${today}`,
    },
    { query: { enabled: !!user?.id && !!podId } }
  );

  return {
    hasCheckedInToday: Array.isArray(data) ? data.length > 0 : false,
    isLoading,
  };
}

export function useCheckin(podId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = format(new Date(), 'yyyy-MM-dd');

  const mutation = useCreateCheckin({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getGetCheckinsQueryKey({ pod_id: `eq.${podId}` }),
        });
      },
    },
  });

  const checkin = () => {
    if (!user?.id) throw new Error('Not authenticated');
    return mutation.mutateAsync({
      data: {
        pod_id: podId,
        user_id: user.id,
        date: today,
      },
    });
  };

  return { checkin, isPending: mutation.isPending, error: mutation.error };
}
