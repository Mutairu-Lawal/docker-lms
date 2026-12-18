import type { Request } from "express";

declare global {
	namespace Express {
		interface Request {
			validatedBody?: unknown;
		}
	}
}
export type TypedRequest = Request;
