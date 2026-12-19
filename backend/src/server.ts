import { app } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

const server = app.listen(env.PORT, "0.0.0.0", () =>
	console.log(`LMS API listening on http://localhost:${env.PORT}`),
);

let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
	if (shuttingDown) return;
	shuttingDown = true;
	console.log(`${signal} received; shutting down gracefully`);
	server.close(async (error) => {
		if (error) console.error("HTTP server shutdown error:", error);
		await prisma.$disconnect();
		process.exit(error ? 1 : 0);
	});
	setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
