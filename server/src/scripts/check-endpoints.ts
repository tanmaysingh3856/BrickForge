
import dotenv from "dotenv";
dotenv.config({ path: "../.env" });
import { prisma } from "../core/prisma.js";
import { Endpoint } from "@prisma/client";

async function main() {
    console.log("🚀 Checking Endpoints...");
    const endpoints = await prisma.endpoint.findMany();
    console.log(`Found ${endpoints.length} endpoints.`);
    endpoints.forEach((e: Endpoint) => console.log(`- [${e.id}] ${e.route} (Project: ${e.projectId})`));
}

main();
