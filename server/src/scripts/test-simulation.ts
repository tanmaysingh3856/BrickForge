import { SimulationService } from "../modules/simulation/simulation.service.js";

async function main() {
    const service = new SimulationService();
    // Use a known endpoint ID or mock one if service allows (it requires DB access so we need a real ID)
    // For now, we'll just check if it instantiates and runs with a dummy ID (which might fail gracefully)

    console.log("Instantiating SimulationService...");

    try {
        const result = await service.run({
            endpointId: "dummy-id",
            requestPayload: { test: true }
        });
        console.log("Result:", JSON.stringify(result, null, 2));
    } catch (e: any) {
        console.log("Run failed (as expected if no bricks):", e.message);
    }
}

main();
