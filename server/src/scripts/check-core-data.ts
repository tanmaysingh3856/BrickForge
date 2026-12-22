
import dotenv from "dotenv";
dotenv.config({ path: "../.env" });
import { prisma } from "../core/prisma.js";
import { User, Project } from "@prisma/client";

async function main() {
    console.log("🚀 Checking Core Data...");

    const users = await prisma.user.findMany();
    console.log(`Found ${users.length} users.`);
    users.forEach((u: User) => console.log(`- User: ${u.id} (${u.email})`));

    const projects = await prisma.project.findMany();
    console.log(`Found ${projects.length} projects.`);
    projects.forEach((p: Project) => console.log(`- Project: ${p.id} (${p.name}) User: ${p.userId}`));

    const endpoints = await prisma.endpoint.findMany();
    console.log(`Found ${endpoints.length} endpoints.`);
}

main();
