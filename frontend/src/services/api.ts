const API_URL = (
	import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export class ApiError extends Error {
	constructor(
		message: string,
		public status: number,
	) {
		super(message);
		this.name = "ApiError";
	}
}

export async function api<T>(
	path: string,
	options: RequestInit = {},
): Promise<T> {
	let response: Response;
	try {
		response = await fetch(`${API_URL}/api${path}`, {
			...options,
			headers: { "Content-Type": "application/json", ...options.headers },
		});
	} catch {
		throw new ApiError(
			"Could not connect to the API. Check that the backend is running.",
			0,
		);
	}
	if (!response.ok) {
		let message = `Request failed (${response.status})`;
		try {
			const body: { error?: string } = (await response.json()) as {
				error?: string;
			};
			message = body.error ?? message;
		} catch {
			/* response did not contain JSON */
		}
		throw new ApiError(message, response.status);
	}
	if (response.status === 204) return undefined as T;
	return response.json() as Promise<T>;
}
