import { useQueryClient } from '@tanstack/react-query';
import { useJoinPod, useLeavePod, useGetPodMembers, getGetPodMembersQueryKey } from '../api';
import { useAuth } from '../auth/context';

export function useCreatePodMember() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useJoinPod({
    mutation: {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getGetPodMembersQueryKey({ pod_id: `eq.${variables.data.pod_id}` }),
        });
      },
    },
  });

  const joinPod = (podId: string) => {
    if (!user?.id) throw new Error('Not authenticated');
    return mutation.mutateAsync({
      data: {
        pod_id: podId,
        user_id: user.id,
        is_admin: false,
      },
    });
  };

  return { joinPod, isPending: mutation.isPending, error: mutation.error };
}

export function useLeavePodMember() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useLeavePod({
    mutation: {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getGetPodMembersQueryKey({ pod_id: variables.params?.pod_id }),
        });
      },
    },
  });

  const leavePod = (podId: string) => {
    if (!user?.id) throw new Error('Not authenticated');
    return mutation.mutateAsync({
      params: { pod_id: `eq.${podId}`, user_id: `eq.${user.id}` },
    });
  };

  return { leavePod, isPending: mutation.isPending };
}

export function usePodMembers(podId: string) {
  const { data, isLoading } = useGetPodMembers(
    { pod_id: `eq.${podId}` },
    { query: { enabled: !!podId } }
  );

  return { members: Array.isArray(data) ? data : [], isLoading };
}
