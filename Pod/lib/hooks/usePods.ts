import { useQueryClient } from '@tanstack/react-query';
import { useGetPods, useCreatePod, getGetPodsQueryKey } from '../api';
import { useAuth } from '../auth/context';
import { generateInviteCode } from '../utils/inviteCode';

export function useMyPods() {
  const { user } = useAuth();

  const { data, isLoading } = useGetPods(
    { order: 'created_at.desc' },
    { query: { enabled: !!user?.id } }
  );

  return { pods: Array.isArray(data) ? data : [], isLoading };
}

export function useCreateNewPod() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useCreatePod({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPodsQueryKey() });
      },
    },
  });

  const createPod = (params: {
    name: string;
    emoji: string;
    description?: string;
    isPublic: boolean;
  }) => {
    if (!user?.id) throw new Error('Not authenticated');
    return mutation.mutateAsync({
      data: {
        name: params.name,
        emoji: params.emoji,
        description: params.description ?? null,
        is_public: params.isPublic,
        invite_code: generateInviteCode(),
        created_by: user.id,
      },
    });
  };

  return { createPod, isPending: mutation.isPending, error: mutation.error };
}

export function usePublicPods(searchQuery?: string) {
  const { data, isLoading } = useGetPods(
    {
      is_public: 'eq.true',
      ...(searchQuery ? { name: `ilike.*${searchQuery}*` } : {}),
      order: 'created_at.desc',
      limit: 20,
    },
    { query: { enabled: true } }
  );

  return { pods: Array.isArray(data) ? data : [], isLoading };
}

export function usePodByInviteCode(inviteCode: string) {
  const { data, isLoading } = useGetPods(
    { invite_code: `eq.${inviteCode}` },
    { query: { enabled: inviteCode.length === 6 } }
  );

  const pods = Array.isArray(data) ? data : [];
  return { pod: pods[0] ?? null, isLoading };
}
