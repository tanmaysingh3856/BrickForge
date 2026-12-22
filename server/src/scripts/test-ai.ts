
import dotenv from "dotenv";
dotenv.config({ path: "../.env" });
import { aiService } from "../services/ai.service.js";

async function main() {
    console.log("🚀 Testing AI Service...");
    try {
        const result = await aiService.generate({
            task: "Create a function that adds two numbers",
            inputSchema: { type: "object", properties: { a: { type: "number" }, b: { type: "number" } } },
            outputSchema: { type: "object", properties: { sum: { type: "number" } } },
            constraints: ["Use TypeScript"],
        });
        console.log("✅ AI Response:");
        console.log(result.code);
    } catch (error) {
        console.error("❌ AI Service failed:", error);
    }
}

main();
