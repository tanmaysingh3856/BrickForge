import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { brickService } from "@/services/brickService";
import { toast } from "sonner";
import { useEditorStore } from "@/store/useEditorStore";
import type { Brick } from "@/types";

export function useBricks(endpointId: string) {
    const queryClient = useQueryClient();
    const { setBricks, updateBrick: updateBrickInStore, removeBrick: removeBrickFromStore } = useEditorStore();

    const query = useQuery({
        queryKey: ["bricks", endpointId],
        queryFn: async () => {
            const data = await brickService.list(endpointId);
            setBricks(data); // Sync store
            return data;
        },
        enabled: !!endpointId,
    });

    const createMutation = useMutation({
        mutationFn: async ({ type, intent }: { type: string; intent: string }) => {
            return brickService.create(endpointId, type, intent);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bricks", endpointId] });
            // Ideally we'd just refetch, but to be optimistic/fast:
            toast.success("Brick created");
            // The store update happens in queryFn after refetch, or we can manually add:
            // setBricks([...(query.data || []), newBrick]); // handled by refetch usually
        },
        onError: () => toast.error("Failed to create brick"),
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<Brick> }) => {
            return brickService.update(id, data);
        },
        onSuccess: (updatedBrick) => {
            queryClient.invalidateQueries({ queryKey: ["bricks", endpointId] });
            updateBrickInStore(updatedBrick.id, updatedBrick);
            // toast.success("Brick updated"); // Too noisy for auto-save
        },
        onError: () => toast.error("Failed to update brick"),
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return brickService.delete(id);
        },
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ["bricks", endpointId] });
            removeBrickFromStore(id);
            toast.success("Brick deleted");
        },
        onError: () => toast.error("Failed to delete brick"),
    });

    const generateMutation = useMutation({
        mutationFn: async (id: string) => {
            return brickService.generate(id);
        },
        onSuccess: (updatedBrick) => {
            queryClient.invalidateQueries({ queryKey: ["bricks", endpointId] });
            updateBrickInStore(updatedBrick.id, updatedBrick);
            toast.success("Code generated successfully!");
        },
        onError: (error) => {
            console.error(error);
            toast.error("Failed to generate code");
        },
    });

    const testMutation = useMutation({
        mutationFn: async ({ id, requestPayload }: { id: string; requestPayload: Record<string, unknown> }) => {
            return brickService.test(id, requestPayload);
        },
        onError: (error) => {
            console.error(error);
            toast.error("Brick test failed to run");
        },
    });

    return {
        bricks: query.data,
        isLoading: query.isLoading,
        createBrick: createMutation.mutate,
        updateBrick: updateMutation.mutate,
        deleteBrick: deleteMutation.mutate,
        generateBrick: generateMutation.mutate,
        isGenerating: generateMutation.isPending,
        testBrick: testMutation.mutateAsync,
        isTesting: testMutation.isPending,
    };
}
