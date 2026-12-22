// ============================================
// BrickForge – Role-Aware Entrypoint
// ============================================
// One start command, two processes. ROLE=worker boots BullMQ workers;
// anything else boots the Express API. Lets a single Railway image
// power both `web` and `worker` services without per-service start
// command overrides.

const role = process.env.ROLE ?? "web";

async function main() {
    if (role === "worker") {
        console.log("[Bootstrap] ROLE=worker → starting worker process");
        await import("./workers/main.js");
    } else {
        console.log(`[Bootstrap] ROLE=${role} → starting API server`);
        await import("./server.js");
    }
}

main().catch((err) => {
    console.error("[Bootstrap] Fatal error:", err);
    process.exit(1);
});
