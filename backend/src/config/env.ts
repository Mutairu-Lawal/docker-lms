import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
	PORT: z.coerce.number().int().positive().default(5000),
	DATABASE_URL: z.string().min(1),
	FRONTEND_URL: z.string().url().default("http://localhost:5173"),
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
	console.error(
		"Invalid environment configuration:",
		parsed.error.flatten().fieldErrors,
	);
	throw new Error("Invalid environment configuration");
}
export const env = parsed.data;
