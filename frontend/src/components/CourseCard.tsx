import { ArrowUpRight, BookOpen, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { Course } from "../types";

export function CourseCard({ course }: { course: Course }) {
	return (
		<article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
			<div className="flex h-36 items-end bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 p-5">
				<span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white backdrop-blur">
					{course.category}
				</span>
				<BookOpen className="ml-auto text-white/80" size={34} />
			</div>
			<div className="p-5">
				<h3 className="text-lg font-bold text-slate-900">{course.title}</h3>
				<p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-slate-500">
					{course.description}
				</p>
				<div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
					<span className="flex items-center gap-1.5">
						<BookOpen size={14} />
						{course._count?.lessons ?? course.lessons?.length ?? 0} lessons
					</span>
					<span className="flex items-center gap-1.5">
						<Users size={14} />
						{course._count?.enrollments ?? 0} students
					</span>
				</div>
				<Link
					to={`/courses/${course.id}`}
					className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-bold text-indigo-700 transition group-hover:bg-indigo-50"
				>
					Explore course <ArrowUpRight size={17} />
				</Link>
			</div>
		</article>
	);
}
