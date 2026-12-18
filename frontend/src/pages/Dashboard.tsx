import {
	ArrowRight,
	BookOpen,
	CheckCircle2,
	GraduationCap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Empty, ErrorMessage, Loading } from "../components/States";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";
import type { CourseProgress, Enrollment, Student } from "../types";

export function Dashboard() {
	const [student, setStudent] = useState<Student | null>(null);
	const {
		data: enrollments,
		loading,
		error,
		refresh,
	} = useAsync(async () => {
		const current = await api<Student>("/students/demo");
		setStudent(current);
		return api<Enrollment[]>(`/students/${current.id}/enrollments`);
	}, []);
	const [progress, setProgress] = useState<Record<string, CourseProgress>>({});
	useEffect(() => {
		if (!student || !enrollments) return;
		let active = true;
		Promise.all(
			enrollments.map(
				async (enrollment) =>
					[
						enrollment.courseId,
						await api<CourseProgress>(
							`/students/${student.id}/progress/${enrollment.courseId}`,
						),
					] as const,
			),
		)
			.then((results) => {
				if (active) setProgress(Object.fromEntries(results));
			})
			.catch(() => {
				if (active) setProgress({});
			});
		return () => {
			active = false;
		};
	}, [student, enrollments]);
	if (loading) return <Loading />;
	if (error)
		return <ErrorMessage message={error} retry={() => void refresh()} />;
	const totalDone = Object.values(progress).reduce(
		(sum, item) => sum + item.completedLessons,
		0,
	);
	const totalLessons = Object.values(progress).reduce(
		(sum, item) => sum + item.totalLessons,
		0,
	);
	return (
		<>
			<div className="rounded-3xl bg-slate-950 p-8 text-white md:p-10">
				<p className="text-xs font-bold uppercase tracking-widest text-indigo-300">
					STUDENT DASHBOARD
				</p>
				<h1 className="mt-3 text-3xl font-black">
					Welcome back, {student?.name ?? "Learner"}!
				</h1>
				<p className="mt-2 text-slate-400">
					Keep your momentum going. Every lesson moves you forward.
				</p>
			</div>
			<div className="mt-6 grid gap-4 sm:grid-cols-3">
				{[
					{
						label: "Enrolled courses",
						value: enrollments?.length ?? 0,
						icon: GraduationCap,
					},
					{ label: "Lessons completed", value: totalDone, icon: CheckCircle2 },
					{ label: "Total lessons", value: totalLessons, icon: BookOpen },
				].map((item) => (
					<div
						key={item.label}
						className="rounded-2xl border border-slate-200 bg-white p-5"
					>
						<item.icon className="text-indigo-600" size={21} />
						<p className="mt-4 text-3xl font-black text-slate-900">
							{item.value}
						</p>
						<p className="mt-1 text-sm text-slate-500">{item.label}</p>
					</div>
				))}
			</div>
			<section className="mt-10">
				<div className="mb-5 flex items-center justify-between">
					<h2 className="text-2xl font-extrabold">Your learning</h2>
					<Link to="/courses" className="text-sm font-bold text-indigo-600">
						Find more courses
					</Link>
				</div>
				{!enrollments?.length ? (
					<Empty
						title="Your learning journey starts here"
						detail="Enroll in a course to see it on your dashboard."
					/>
				) : (
					<div className="grid gap-4">
						{enrollments.map((enrollment) => {
							const item = progress[enrollment.courseId];
							const percentage = item?.percentage ?? 0;
							return (
								<article
									key={enrollment.id}
									className="rounded-2xl border border-slate-200 bg-white p-5"
								>
									<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
										<div>
											<span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
												{enrollment.course.category}
											</span>
											<h3 className="mt-1 text-lg font-bold">
												{enrollment.course.title}
											</h3>
											<p className="mt-1 text-sm text-slate-500">
												{item?.completedLessons ?? 0} of{" "}
												{item?.totalLessons ??
													enrollment.course._count?.lessons ??
													0}{" "}
												lessons completed
											</p>
										</div>
										<Link
											to={`/courses/${enrollment.courseId}`}
											className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600"
										>
											Continue <ArrowRight size={16} />
										</Link>
									</div>
									<div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
										<div
											className="h-full rounded-full bg-indigo-600 transition-all"
											style={{ width: `${percentage}%` }}
										/>
									</div>
									<p className="mt-2 text-right text-xs font-bold text-slate-500">
										{percentage}% complete
									</p>
								</article>
							);
						})}
					</div>
				)}
			</section>
		</>
	);
}
