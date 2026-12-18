import { useCallback, useEffect, useRef, useState } from "react";

export function useAsync<T>(
	load: () => Promise<T>,
	dependencies: readonly unknown[] = [],
) {
	const [data, setData] = useState<T | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const loadRef = useRef(load);
	loadRef.current = load;

	const refresh = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			setData(await loadRef.current());
		} catch (cause: unknown) {
			setError(cause instanceof Error ? cause.message : "Something went wrong");
		} finally {
			setLoading(false);
		}
	}, []);

	// eslint-disable-next-line react-hooks/exhaustive-deps
	useEffect(() => {
		refresh();
	}, [refresh, ...dependencies]);
	return { data, loading, error, refresh };
}
