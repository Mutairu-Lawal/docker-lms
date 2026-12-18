import {
	ArrowLeft,
	CheckCircle2,
	Circle,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";
import type { CourseProgress, Lesson, Student } from "../types";
import { ErrorMessage, Loading } from "../components/States";
import { useEffect, useState } from "react";

export function LessonDetails() {
	const { id = "" } = useParams();
	const {
		data: lesson,
		loading,
		error,
		refresh,
	} = useAsync(
		() =>
			api<Lesson & { course: { id: string; title: string } }>(`/lessons/${id}`),
		[id],
	);
	const [completed, setCompleted] = useState(false);
	useEffect(() => {
		if (!lesson) return;
		let active = true;
		setCompleted(false);
		void api<Student>("/students/demo")
			.then((student) =>
				api<CourseProgress>(
					`/students/${student.id}/progress/${lesson.courseId}`,
				),
			)
			.then((progress) => {
				if (active)
					setCompleted(
						progress.lessons.some((item) => item.id === id && item.completed),
					);
			})
			.catch(() => {
				if (active) setCompleted(false);
			});
		return () => {
			active = false;
		};
	}, [lesson, id]);
	const [message, setMessage] = useState("");
	const [saving, setSaving] = useState(false);
	async function toggleProgress() {
		setSaving(true);
		setMessage("");
		try {
			const student = await api<Student>("/students/demo");
			const next = !completed;
			await api(`/students/${student.id}/lessons/${id}/progress`, {
				method: "PATCH",
				body: JSON.stringify({ completed: next }),
			});
			setCompleted(next);
			setMessage(
				next ? "Lesson marked complete!" : "Lesson marked incomplete.",
			);
		} catch (cause: unknown) {
			setMessage(
				cause instanceof Error ? cause.message : "Could not update progress.",
			);
		} finally {
			setSaving(false);
		}
	}
	if (loading) return <Loading />;
	if (error || !lesson)
		return (
			<ErrorMessage
				message={error ?? "Lesson not found"}
				retry={() => void refresh()}
			/>
		);
	return (
		<div className="mx-auto max-w-3xl">
			<Link
				to={`/courses/${lesson.courseId}`}
				className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"
			>
				<ArrowLeft size={16} /> {lesson.course.title}
			</Link>
			<div className="mt-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm md:p-10">
				<p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
					LESSON {lesson.position}
				</p>
				<h1 className="mt-3 text-3xl font-black text-slate-900">
					{lesson.title}
				</h1>
				<div className="prose prose-slate mt-8 max-w-none whitespace-pre-wrap leading-8 text-slate-600">
					{lesson.content}
				</div>
				<div className="mt-10 border-t border-slate-100 pt-6">
					<button
						onClick={() => void toggleProgress()}
						disabled={saving}
						className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold ${completed ? "bg-emerald-50 text-emerald-700" : "bg-indigo-600 text-white hover:bg-indigo-500"} disabled:opacity-60`}
					>
						{completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
						{saving
							? "Saving…"
							: completed
								? "Mark as incomplete"
								: "Mark as complete"}
					</button>
					{message && <p className="mt-3 text-sm text-slate-600">{message}</p>}
				</div>
			</div>
			<div className="mt-5 flex justify-between text-sm font-semibold text-slate-500">
				<span className="inline-flex items-center gap-1">
					<ChevronLeft size={16} /> Lesson {Math.max(1, lesson.position - 1)}
				</span>
				<span className="inline-flex items-center gap-1">
					Next lesson <ChevronRight size={16} />
				</span>
			</div>
		</div>
	);
}
