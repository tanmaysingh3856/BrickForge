// ============================================
// BrickForge – Simulation Service
// ============================================
// Runs a full endpoint simulation by executing all bricks in sequence.

import { BrickRunner, type BrickDefinition } from "../core/brick-runner.js";
import { createExecutionContext, type ExecutionContext } from "../core/execution-context.js";

export class SimulationServiceImpl {
    private brickRunner: BrickRunner;

    constructor() {
        this.brickRunner = new BrickRunner();
    }

    /**
     * Simulate an endpoint by running all its bricks sequentially.
     */
    async simulate(
        bricks: BrickDefinition[],
        requestPayload: Record<string, unknown>
    ): Promise<ExecutionContext> {
        const context = createExecutionContext(requestPayload);
        return this.brickRunner.run(bricks, context);
    }
}
