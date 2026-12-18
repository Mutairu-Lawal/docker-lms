import {
	ArrowRight,
	BadgeCheck,
	BookOpenCheck,
	Compass,
	Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { CourseCard } from "../components/CourseCard";
import { ErrorMessage, Loading } from "../components/States";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";
import type { Course } from "../types";

export function Home() {
	const { data, loading, error, refresh } = useAsync(
		() => api<Course[]>("/courses"),
		[],
	);
	return (
		<>
			<section className="relative overflow-hidden rounded-3xl bg-slate-950 px-7 py-14 text-white md:px-14 md:py-20">
				<div className="absolute -right-12 -top-24 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl" />
				<div className="relative max-w-2xl">
					<span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-indigo-200">
						<Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE
					</span>
					<h1 className="mt-6 text-4xl font-black leading-tight tracking-tight md:text-6xl">
						Learn something <span className="text-indigo-300">new.</span> Become
						something more.
					</h1>
					<p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
						Build practical skills with focused courses, bite-sized lessons, and
						a clear view of your progress.
					</p>
					<Link
						to="/courses"
						className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3.5 text-sm font-bold text-white hover:bg-indigo-400"
					>
						Explore courses <ArrowRight size={17} />
					</Link>
				</div>
			</section>
			<section className="mt-14">
				<div className="mb-6 flex items-end justify-between">
					<div>
						<p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
							START LEARNING
						</p>
						<h2 className="mt-2 text-2xl font-extrabold text-slate-900">
							Featured courses
						</h2>
					</div>
					<Link to="/courses" className="text-sm font-bold text-indigo-600">
						View all →
					</Link>
				</div>
				{loading ? (
					<Loading />
				) : error ? (
					<ErrorMessage message={error} retry={() => void refresh()} />
				) : (
					<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
						{(data ?? []).slice(0, 3).map((course) => (
							<CourseCard key={course.id} course={course} />
						))}
					</div>
				)}
			</section>
			<section className="mt-14 grid gap-4 rounded-2xl bg-indigo-50 p-7 md:grid-cols-3">
				{[
					{
						icon: Compass,
						title: "Learn at your pace",
						desc: "Work through lessons on your schedule.",
					},
					{
						icon: BookOpenCheck,
						title: "Stay on track",
						desc: "Know exactly what you have completed.",
					},
					{
						icon: BadgeCheck,
						title: "Build real skills",
						desc: "Turn focused learning into progress.",
					},
				].map((item) => (
					<div key={item.title} className="flex gap-3">
						<span className="rounded-xl bg-white p-3 text-indigo-600">
							<item.icon size={21} />
						</span>
						<div>
							<h3 className="font-bold text-slate-900">{item.title}</h3>
							<p className="mt-1 text-sm text-slate-500">{item.desc}</p>
						</div>
					</div>
				))}
			</section>
		</>
	);
}
