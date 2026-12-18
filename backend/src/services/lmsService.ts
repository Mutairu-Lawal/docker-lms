import { type Course, type Lesson, Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../middlewares/errorHandler.js";

export const courseInclude = {
	lessons: { orderBy: { position: "asc" as const } },
	_count: { select: { enrollments: true, lessons: true } },
};

export async function listCourses() {
	return prisma.course.findMany({
		where: { published: true },
		include: courseInclude,
		orderBy: { createdAt: "desc" },
	});
}
export async function getCourse(id: string) {
	const course = await prisma.course.findUnique({
		where: { id },
		include: courseInclude,
	});
	if (!course) throw new AppError(404, "Course not found");
	return course;
}
export async function createCourse(
	data: Pick<Course, "title" | "description" | "category" | "published">,
) {
	return prisma.course.create({ data, include: courseInclude });
}
export async function updateCourse(
	id: string,
	data: Partial<
		Pick<Course, "title" | "description" | "category" | "published">
	>,
) {
	await getCourse(id);
	return prisma.course.update({ where: { id }, data, include: courseInclude });
}
export async function deleteCourse(id: string) {
	await getCourse(id);
	await prisma.course.delete({ where: { id } });
}
export async function listLessons(courseId: string) {
	await getCourse(courseId);
	return prisma.lesson.findMany({
		where: { courseId },
		orderBy: { position: "asc" },
	});
}
export async function getLesson(id: string) {
	const lesson = await prisma.lesson.findUnique({
		where: { id },
		include: { course: true },
	});
	if (!lesson) throw new AppError(404, "Lesson not found");
	return lesson;
}
export async function createLesson(
	courseId: string,
	data: Pick<Lesson, "title" | "content"> & { position?: number },
) {
	await getCourse(courseId);
	const position =
		data.position ??
		((
			await prisma.lesson.aggregate({
				where: { courseId },
				_max: { position: true },
			})
		)._max.position ?? 0) + 1;
	return prisma.lesson.create({
		data: { title: data.title, content: data.content, position, courseId },
	});
}
export async function updateLesson(
	id: string,
	data: Partial<Pick<Lesson, "title" | "content" | "position">>,
) {
	await getLesson(id);
	return prisma.lesson.update({ where: { id }, data });
}
export async function deleteLesson(id: string) {
	await getLesson(id);
	await prisma.lesson.delete({ where: { id } });
}
export async function enroll(studentId: string, courseId: string) {
	const [student, course] = await Promise.all([
		prisma.student.findUnique({ where: { id: studentId } }),
		prisma.course.findUnique({ where: { id: courseId } }),
	]);
	if (!student) throw new AppError(404, "Student not found");
	if (!course) throw new AppError(404, "Course not found");
	try {
		return await prisma.enrollment.create({
			data: { studentId, courseId },
			include: { course: { include: courseInclude } },
		});
	} catch (error: unknown) {
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === "P2002"
		)
			throw new AppError(409, "Student is already enrolled in this course");
		throw error;
	}
}
export async function studentEnrollments(studentId: string) {
	const student = await prisma.student.findUnique({ where: { id: studentId } });
	if (!student) throw new AppError(404, "Student not found");
	return prisma.enrollment.findMany({
		where: { studentId },
		include: { course: { include: courseInclude } },
		orderBy: { createdAt: "desc" },
	});
}
export async function courseProgress(studentId: string, courseId: string) {
	const [student, course, enrollment] = await Promise.all([
		prisma.student.findUnique({ where: { id: studentId } }),
		prisma.course.findUnique({
			where: { id: courseId },
			include: { lessons: { orderBy: { position: "asc" } } },
		}),
		prisma.enrollment.findUnique({
			where: { studentId_courseId: { studentId, courseId } },
		}),
	]);
	if (!student) throw new AppError(404, "Student not found");
	if (!course) throw new AppError(404, "Course not found");
	if (!enrollment)
		throw new AppError(403, "Enroll in this course to view progress");
	const progress = await prisma.lessonProgress.findMany({
		where: { studentId, lesson: { courseId } },
	});
	const completedIds = new Set(
		progress.filter((item) => item.completed).map((item) => item.lessonId),
	);
	const total = course.lessons.length;
	const completed = completedIds.size;
	return {
		courseId,
		totalLessons: total,
		completedLessons: completed,
		percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
		lessons: course.lessons.map((lesson) => ({
			...lesson,
			completed: completedIds.has(lesson.id),
		})),
	};
}
export async function setLessonProgress(
	studentId: string,
	lessonId: string,
	completed: boolean,
) {
	const [student, lesson] = await Promise.all([
		prisma.student.findUnique({ where: { id: studentId } }),
		getLesson(lessonId),
	]);
	if (!student) throw new AppError(404, "Student not found");
	const enrollment = await prisma.enrollment.findUnique({
		where: { studentId_courseId: { studentId, courseId: lesson.courseId } },
	});
	if (!enrollment)
		throw new AppError(403, "Enroll in this course before updating progress");
	return prisma.lessonProgress.upsert({
		where: { studentId_lessonId: { studentId, lessonId } },
		create: {
			studentId,
			lessonId,
			completed,
			completedAt: completed ? new Date() : null,
		},
		update: { completed, completedAt: completed ? new Date() : null },
	});
}
