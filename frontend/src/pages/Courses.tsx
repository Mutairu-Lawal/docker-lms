import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { CourseCard } from "../components/CourseCard";
import { Empty, ErrorMessage, Loading } from "../components/States";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";
import type { Course } from "../types";

export function Courses() {
	const [query, setQuery] = useState("");
	const { data, loading, error, refresh } = useAsync(
		() => api<Course[]>("/courses"),
		[],
	);
	const filtered = useMemo(
		() =>
			(data ?? []).filter((course) =>
				`${course.title} ${course.category} ${course.description}`
					.toLowerCase()
					.includes(query.toLowerCase()),
			),
		[data, query],
	);
	return (
		<>
			<div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
				<div>
					<p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
						THE CATALOG
					</p>
					<h1 className="mt-2 text-3xl font-black text-slate-900">
						Explore courses
					</h1>
					<p className="mt-2 text-slate-500">
						Find your next skill and start learning.
					</p>
				</div>
				<label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:w-72">
					<Search size={17} className="text-slate-400" />
					<input
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="Search courses…"
						className="w-full bg-transparent text-sm outline-none"
					/>
				</label>
			</div>
			<div className="mt-8">
				{loading ? (
					<Loading />
				) : error ? (
					<ErrorMessage message={error} retry={() => void refresh()} />
				) : filtered.length ? (
					<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
						{filtered.map((course) => (
							<CourseCard key={course.id} course={course} />
						))}
					</div>
				) : (
					<Empty
						title="No courses found"
						detail="Try a different search term."
					/>
				)}
			</div>
		</>
	);
}
