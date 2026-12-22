import { create } from "zustand";
import type { Brick, BrickType, Endpoint } from "@/types";

interface EditorState {
    // Current endpoint being edited
    activeEndpoint: Endpoint | null;
    setActiveEndpoint: (endpoint: Endpoint | null) => void;

    // Bricks in the current endpoint
    bricks: Brick[];
    setBricks: (bricks: Brick[]) => void;
    addBrick: (type: BrickType) => void;
    removeBrick: (brickId: string) => void;
    reorderBricks: (fromIndex: number, toIndex: number) => void;
    updateBrick: (brickId: string, updates: Partial<Brick>) => void;

    // Selected brick for config panel
    selectedBrickId: string | null;
    setSelectedBrickId: (id: string | null) => void;

    // Editor UI state
    isDirty: boolean;
    setIsDirty: (dirty: boolean) => void;
    isSaving: boolean;
    setIsSaving: (saving: boolean) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
    activeEndpoint: null,
    setActiveEndpoint: (endpoint) => set({ activeEndpoint: endpoint }),

    bricks: [],
    setBricks: (bricks) => set({ bricks }),

    addBrick: (type) =>
        set((state) => ({
            bricks: [
                ...state.bricks,
                {
                    id: crypto.randomUUID(),
                    endpointId: state.activeEndpoint?.id ?? "",
                    type,
                    orderIndex: state.bricks.length,
                    intent: "",
                    inputSchema: { type: "object", properties: {} },
                    outputSchema: { type: "object", properties: {} },
                    aiPrompt: "",
                    generatedCode: null,
                    isLocked: false,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                },
            ],
            isDirty: true,
        })),

    removeBrick: (brickId) =>
        set((state) => ({
            bricks: state.bricks
                .filter((b) => b.id !== brickId)
                .map((b, i) => ({ ...b, orderIndex: i })),
            isDirty: true,
            selectedBrickId:
                state.selectedBrickId === brickId ? null : state.selectedBrickId,
        })),

    reorderBricks: (fromIndex, toIndex) =>
        set((state) => {
            const updated = [...state.bricks];
            const [moved] = updated.splice(fromIndex, 1);
            updated.splice(toIndex, 0, moved);
            return {
                bricks: updated.map((b, i) => ({ ...b, orderIndex: i })),
                isDirty: true,
            };
        }),

    updateBrick: (brickId, updates) =>
        set((state) => ({
            bricks: state.bricks.map((b) =>
                b.id === brickId ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
            ),
            isDirty: true,
        })),

    selectedBrickId: null,
    setSelectedBrickId: (id) => set({ selectedBrickId: id }),

    isDirty: false,
    setIsDirty: (dirty) => set({ isDirty: dirty }),
    isSaving: false,
    setIsSaving: (saving) => set({ isSaving: saving }),
}));
