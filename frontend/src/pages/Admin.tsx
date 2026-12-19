import { AlertTriangle, BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { ErrorMessage, Loading } from "../components/States";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";
import type { Course, Lesson } from "../types";

export function Admin() {
	const {
		data: courses,
		loading,
		error,
		refresh,
	} = useAsync(() => api<Course[]>("/courses"), []);
	const [selected, setSelected] = useState("");
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [category, setCategory] = useState("Development");
	const [lessonTitle, setLessonTitle] = useState("");
	const [lessonContent, setLessonContent] = useState("");
	const [editingLesson, setEditingLesson] = useState("");
	const [lessonPosition, setLessonPosition] = useState("1");
	const [notice, setNotice] = useState("");
	const [busy, setBusy] = useState(false);
	const [editId, setEditId] = useState("");
	const current = courses?.find((course) => course.id === selected);

	async function saveCourse(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setBusy(true);
		setNotice("");
		try {
			await api(editId ? `/courses/${editId}` : "/courses", {
				method: editId ? "PATCH" : "POST",
				body: JSON.stringify({ title, description, category }),
			});
			setTitle("");
			setDescription("");
			setEditId("");
			await refresh();
			setNotice("Course saved successfully.");
		} catch (cause: unknown) {
			setNotice(
				cause instanceof Error ? cause.message : "Could not save course.",
			);
		} finally {
			setBusy(false);
		}
	}

	async function addLesson(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!selected) return;
		setBusy(true);
		setNotice("");
		try {
			await api(`/courses/${selected}/lessons`, {
				method: "POST",
				body: JSON.stringify({ title: lessonTitle, content: lessonContent }),
			});
			setLessonTitle("");
			setLessonContent("");
			await refresh();
			setNotice("Lesson added.");
		} catch (cause: unknown) {
			setNotice(
				cause instanceof Error ? cause.message : "Could not add lesson.",
			);
		} finally {
			setBusy(false);
		}
	}

	async function removeCourse(id: string) {
		if (
			!window.confirm(
				"Delete this course and its lessons, enrollments, and progress?",
			)
		)
			return;
		try {
			await api(`/courses/${id}`, { method: "DELETE" });
			if (selected === id) setSelected("");
			await refresh();
			setNotice("Course deleted.");
		} catch (cause: unknown) {
			setNotice(
				cause instanceof Error ? cause.message : "Could not delete course.",
			);
		}
	}

	async function updateLesson(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!editingLesson) return;
		setBusy(true);
		setNotice("");
		try {
			await api(`/lessons/${editingLesson}`, {
				method: "PATCH",
				body: JSON.stringify({
					title: lessonTitle,
					content: lessonContent,
					position: Number(lessonPosition),
				}),
			});
			setEditingLesson("");
			setLessonTitle("");
			setLessonContent("");
			await refresh();
			setNotice("Lesson updated.");
		} catch (cause: unknown) {
			setNotice(
				cause instanceof Error ? cause.message : "Could not update lesson.",
			);
		} finally {
			setBusy(false);
		}
	}

	async function removeLesson(id: string) {
		try {
			await api(`/lessons/${id}`, { method: "DELETE" });
			await refresh();
			setNotice("Lesson deleted.");
		} catch (cause: unknown) {
			setNotice(
				cause instanceof Error ? cause.message : "Could not delete lesson.",
			);
		}
	}

	function editLesson(lesson: Lesson) {
		setEditingLesson(lesson.id);
		setLessonTitle(lesson.title);
		setLessonContent(lesson.content);
		setLessonPosition(String(lesson.position));
	}

	function editCourse(course: Course) {
		setEditId(course.id);
		setTitle(course.title);
		setDescription(course.description);
		setCategory(course.category);
		window.scrollTo({ top: 0, behavior: "smooth" });
	}

	if (loading) return <Loading />;

	if (error) return <ErrorMessage message={error} retry={() => refresh()} />;

	return (
		<>
			<div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
				<div className="flex items-center gap-2 font-bold">
					<AlertTriangle size={18} /> Development-only admin
				</div>
				<p className="mt-1">
					This interface has no authentication or authorization. Do not expose
					it on a public production deployment.
				</p>
			</div>
			<div className="mt-7">
				<p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
					CONTENT MANAGEMENT
				</p>
				<h1 className="mt-2 text-3xl font-black">Admin dashboard</h1>
			</div>
			<div className="mt-7 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
				<form
					onSubmit={(event) => saveCourse(event)}
					className="h-fit rounded-2xl border border-slate-200 bg-white p-6"
				>
					<h2 className="text-lg font-extrabold">
						{editId ? "Edit course" : "Create a course"}
					</h2>
					<div className="mt-5 grid gap-4">
						<label className="grid gap-1.5 text-sm font-semibold">
							Course title
							<input
								required
								minLength={2}
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								className="rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-indigo-500"
								placeholder="e.g. Intro to TypeScript"
							/>
						</label>
						<label className="grid gap-1.5 text-sm font-semibold">
							Description
							<textarea
								required
								minLength={5}
								rows={4}
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								className="rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-indigo-500"
								placeholder="What will students learn?"
							/>
						</label>
						<label className="grid gap-1.5 text-sm font-semibold">
							Category
							<input
								required
								value={category}
								onChange={(e) => setCategory(e.target.value)}
								className="rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-indigo-500"
							/>
						</label>
						<div className="flex gap-2">
							<button
								type="button"
								disabled={busy}
								className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-60"
							>
								<Plus size={17} />
								{busy ? "Saving…" : editId ? "Update course" : "Create course"}
							</button>
							{editId && (
								<button
									type="button"
									onClick={() => {
										setEditId("");
										setTitle("");
										setDescription("");
									}}
									className="rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold"
								>
									Cancel
								</button>
							)}
						</div>
					</div>
				</form>
				<section className="rounded-2xl border border-slate-200 bg-white p-6">
					<h2 className="text-lg font-extrabold">Manage courses</h2>
					<div className="mt-4 divide-y divide-slate-100">
						{courses?.map((course) => (
							<div key={course.id} className="flex items-center gap-3 py-3">
								<button
									type="button"
									onClick={() => setSelected(course.id)}
									className={`min-w-0 flex-1 text-left ${selected === course.id ? "text-indigo-700" : ""}`}
								>
									<p className="truncate text-sm font-bold">{course.title}</p>
									<p className="mt-1 text-xs text-slate-500">
										{course._count?.lessons ?? 0} lessons
									</p>
								</button>
								<button
									type="button"
									onClick={() => editCourse(course)}
									aria-label="Edit course"
									className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
								>
									<Pencil size={16} />
								</button>
								<button
									type="button"
									onClick={() => removeCourse(course.id)}
									aria-label="Delete course"
									className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
								>
									<Trash2 size={16} />
								</button>
							</div>
						))}
					</div>
				</section>
			</div>
			{current && (
				<section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
					<h2 className="text-xl font-extrabold">Lessons · {current.title}</h2>
					<form
						onSubmit={(event) =>
							editingLesson ? updateLesson(event) : addLesson(event)
						}
						className="mt-5 grid gap-3 md:grid-cols-[1fr_2fr_90px_auto]"
					>
						<input
							required
							value={lessonTitle}
							onChange={(e) => setLessonTitle(e.target.value)}
							placeholder="Lesson title"
							className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
						/>
						<input
							required
							value={lessonContent}
							onChange={(e) => setLessonContent(e.target.value)}
							placeholder="Lesson content"
							className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
						/>
						<input
							required
							type="number"
							min="1"
							value={lessonPosition}
							onChange={(e) => setLessonPosition(e.target.value)}
							title="Lesson order"
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
						/>
						<div className="flex gap-2">
							<button
								type="button"
								disabled={busy}
								className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white"
							>
								{editingLesson ? "Save" : "Add lesson"}
							</button>
							{editingLesson && (
								<button
									type="button"
									onClick={() => {
										setEditingLesson("");
										setLessonTitle("");
										setLessonContent("");
									}}
									className="rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-bold"
								>
									Cancel
								</button>
							)}
						</div>
					</form>
					<div className="mt-5 divide-y divide-slate-100">
						{(current.lessons ?? []).map((lesson: Lesson) => (
							<div key={lesson.id} className="flex items-center gap-3 py-3">
								<BookOpen size={17} className="text-indigo-500" />
								<span className="flex-1 text-sm font-semibold">
									{lesson.position}. {lesson.title}
								</span>
								<button
									type="button"
									onClick={() => editLesson(lesson)}
									aria-label="Edit lesson"
									className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
								>
									<Pencil size={16} />
								</button>
								<button
									type="button"
									onClick={() => removeLesson(lesson.id)}
									aria-label="Delete lesson"
									className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
								>
									<Trash2 size={16} />
								</button>
							</div>
						))}
					</div>
				</section>
			)}
			{notice && (
				<p
					role="status"
					className="mt-5 rounded-xl bg-indigo-50 p-3 text-sm font-medium text-indigo-800"
				>
					{notice}
				</p>
			)}
		</>
	);
}
