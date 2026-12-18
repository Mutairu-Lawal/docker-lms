import type { RequestHandler } from "express";
import { z } from "zod";
import * as service from "../services/lmsService.js";

const courseSchema = z.object({
	title: z.string().trim().min(2).max(120),
	description: z.string().trim().min(5),
	category: z.string().trim().min(2).default("General"),
	published: z.boolean().default(true),
});
const coursePatchSchema = courseSchema
	.partial()
	.refine((data) => Object.keys(data).length > 0, "Provide at least one field");
const lessonSchema = z.object({
	title: z.string().trim().min(2).max(120),
	content: z.string().trim().min(1),
	position: z.number().int().positive().optional(),
});
const lessonPatchSchema = lessonSchema
	.partial()
	.refine((data) => Object.keys(data).length > 0, "Provide at least one field");
const enrollmentSchema = z.object({
	studentId: z.string().min(1),
	courseId: z.string().min(1),
});
const progressSchema = z.object({ completed: z.boolean() });

export const getCourses: RequestHandler = async (_req, res) => {
	res.json(await service.listCourses());
};
export const getCourse: RequestHandler<{ id: string }> = async (req, res) => {
	res.json(await service.getCourse(req.params.id));
};
export const postCourse: RequestHandler = async (req, res) => {
	res
		.status(201)
		.json(await service.createCourse(courseSchema.parse(req.body)));
};
export const patchCourse: RequestHandler<{ id: string }> = async (req, res) => {
	res.json(
		await service.updateCourse(
			req.params.id,
			coursePatchSchema.parse(req.body),
		),
	);
};
export const removeCourse: RequestHandler<{ id: string }> = async (
	req,
	res,
) => {
	await service.deleteCourse(req.params.id);
	res.status(204).send();
};
export const getLessons: RequestHandler<{ courseId: string }> = async (
	req,
	res,
) => {
	res.json(await service.listLessons(req.params.courseId));
};
export const getLesson: RequestHandler<{ id: string }> = async (req, res) => {
	res.json(await service.getLesson(req.params.id));
};
export const postLesson: RequestHandler<{ courseId: string }> = async (
	req,
	res,
) => {
	res
		.status(201)
		.json(
			await service.createLesson(
				req.params.courseId,
				lessonSchema.parse(req.body),
			),
		);
};
export const patchLesson: RequestHandler<{ id: string }> = async (req, res) => {
	res.json(
		await service.updateLesson(
			req.params.id,
			lessonPatchSchema.parse(req.body),
		),
	);
};
export const removeLesson: RequestHandler<{ id: string }> = async (
	req,
	res,
) => {
	await service.deleteLesson(req.params.id);
	res.status(204).send();
};
export const getEnrollments: RequestHandler<{ studentId: string }> = async (
	req,
	res,
) => {
	res.json(await service.studentEnrollments(req.params.studentId));
};
export const postEnrollment: RequestHandler = async (req, res) => {
	const body = enrollmentSchema.parse(req.body);
	res.status(201).json(await service.enroll(body.studentId, body.courseId));
};
export const getProgress: RequestHandler<{
	studentId: string;
	courseId: string;
}> = async (req, res) => {
	res.json(
		await service.courseProgress(req.params.studentId, req.params.courseId),
	);
};
export const patchProgress: RequestHandler<{
	studentId: string;
	lessonId: string;
}> = async (req, res) => {
	const body = progressSchema.parse(req.body);
	res.json(
		await service.setLessonProgress(
			req.params.studentId,
			req.params.lessonId,
			body.completed,
		),
	);
};
