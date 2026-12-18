import { ArrowLeft, BookOpen, CheckCircle2, Circle, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";
import type { Course, Student } from "../types";
import { ErrorMessage, Loading } from "../components/States";
import { useState } from "react";

export function CourseDetails() {
	const { id = "" } = useParams();
	const {
		data: course,
		loading,
		error,
		refresh,
	} = useAsync(() => api<Course>(`/courses/${id}`), [id]);
	const [notice, setNotice] = useState("");
	const [busy, setBusy] = useState(false);
	async function enroll() {
		setBusy(true);
		setNotice("");
		try {
			const student = await api<Student>("/students/demo");
			await api("/enrollments", {
				method: "POST",
				body: JSON.stringify({ studentId: student.id, courseId: id }),
			});
			setNotice("You are enrolled! Your course is now in My learning.");
		} catch (cause: unknown) {
			setNotice(cause instanceof Error ? cause.message : "Could not enroll.");
		} finally {
			setBusy(false);
		}
	}
	if (loading) return <Loading />;
	if (error || !course)
		return (
			<ErrorMessage
				message={error ?? "Course not found"}
				retry={() => void refresh()}
			/>
		);
	return (
		<>
			<Link
				to="/courses"
				className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600"
			>
				<ArrowLeft size={16} /> All courses
			</Link>
			<div className="mt-5 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-violet-700 to-slate-900 p-8 text-white md:p-12">
				<span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
					{course.category}
				</span>
				<h1 className="mt-5 max-w-3xl text-3xl font-black md:text-5xl">
					{course.title}
				</h1>
				<p className="mt-4 max-w-2xl leading-7 text-indigo-100">
					{course.description}
				</p>
				<div className="mt-6 flex flex-wrap gap-5 text-sm text-indigo-100">
					<span className="flex items-center gap-2">
						<BookOpen size={16} />
						{course.lessons?.length ?? 0} lessons
					</span>
					<span className="flex items-center gap-2">
						<Users size={16} />
						{course._count?.enrollments ?? 0} enrolled
					</span>
				</div>
				<button
					onClick={() => void enroll()}
					disabled={busy}
					className="mt-8 rounded-xl bg-white px-5 py-3 font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
				>
					{busy ? "Enrolling…" : "Enroll in this course"}
				</button>
				{notice && <p className="mt-3 text-sm text-white">{notice}</p>}
			</div>
			<section className="mt-10">
				<h2 className="text-2xl font-extrabold">Course curriculum</h2>
				<div className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
					{(course.lessons ?? []).map((lesson) => (
						<Link
							key={lesson.id}
							to={`/lessons/${lesson.id}`}
							className="flex items-center gap-4 p-5 hover:bg-slate-50"
						>
							<span className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
								<Circle size={19} />
							</span>
							<div className="min-w-0 flex-1">
								<p className="font-bold text-slate-800">
									{lesson.position}. {lesson.title}
								</p>
								<p className="mt-1 truncate text-sm text-slate-500">
									{lesson.content}
								</p>
							</div>
							<CheckCircle2 className="text-slate-300" size={19} />
						</Link>
					))}
				</div>
			</section>
		</>
	);
}
