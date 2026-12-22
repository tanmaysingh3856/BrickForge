
import { prisma } from "../core/prisma.js"; // Adjust path if needed
import { bricksService } from "../modules/bricks/bricks.service.js"; // Adjust path
import { BrickType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

async function main() {
    console.log("🚀 Starting AI Flow Test...");

    // 1. Create Dummy User
    const user = await prisma.user.upsert({
        where: { email: "test-ai@example.com" },
        update: {},
        create: {
            email: "test-ai@example.com",
            password: await bcrypt.hash(randomBytes(24).toString("hex"), 12),
            name: "AI Tester",
        },
    });
    console.log(`👤 User created: ${user.id}`);

    // 2. Create Dummy Project
    const project = await prisma.project.create({
        data: {
            userId: user.id,
            name: "AI Test Project",
        },
    });
    console.log(`wd Project created: ${project.id}`);

    // 3. Create Dummy Endpoint
    const endpoint = await prisma.endpoint.create({
        data: {
            projectId: project.id,
            route: "/ai-test",
            method: "POST",
        },
    });
    console.log(`🔌 Endpoint created: ${endpoint.id}`);

    // 4. Create Dummy Brick
    const brick = await bricksService.create({
        endpointId: endpoint.id,
        type: BrickType.LOGIC,
        intent: "Calculate the fibonacci sequence for a given number 'n'",
        orderIndex: 0,
    });

    // Update schema for the brick
    await bricksService.update(brick.id, {
        inputSchema: { n: "number" },
        outputSchema: { sequence: "number[]" }
    });

    console.log(`🧱 Brick created: ${brick.id}`);

    // 5. Generate Code
    console.log("🤖 Generating code... (Calling Raiden AI)");
    try {
        const updatedBrick = await bricksService.generate(brick.id);
        console.log("✅ Generation Successful!");
        console.log("--- Generated Code ---");
        console.log(updatedBrick.generatedCode);
        console.log("----------------------");
    } catch (error) {
        console.error("❌ Generation Failed:", error);
    }

    // Cleanup
    await prisma.project.delete({ where: { id: project.id } });
    await prisma.user.delete({ where: { id: user.id } }); // Optional
    console.log("🧹 Cleanup done.");
}

main();
