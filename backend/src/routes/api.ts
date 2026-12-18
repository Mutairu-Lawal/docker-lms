import { Router } from "express";
import * as controller from "../controllers/lmsController.js";
import { prisma } from "../lib/prisma.js";

export const apiRouter = Router();
apiRouter.get("/students/demo", async (_req, res) => {
	const student = await prisma.student.findUnique({
		where: { email: "student@demo.local" },
	});
	if (!student) {
		res
			.status(404)
			.json({ error: "Demo student not found. Run npm run db:seed." });
		return;
	}
	res.json(student);
});
apiRouter.get("/health", async (_req, res) => {
	await prisma.$queryRaw`SELECT 1`;
	res.json({ status: "ok", database: "connected" });
});
apiRouter.get("/courses", controller.getCourses);
apiRouter.get("/courses/:id", controller.getCourse);
apiRouter.post("/courses", controller.postCourse);
apiRouter.patch("/courses/:id", controller.patchCourse);
apiRouter.delete("/courses/:id", controller.removeCourse);
apiRouter.get("/courses/:courseId/lessons", controller.getLessons);
apiRouter.post("/courses/:courseId/lessons", controller.postLesson);
apiRouter.get("/lessons/:id", controller.getLesson);
apiRouter.patch("/lessons/:id", controller.patchLesson);
apiRouter.delete("/lessons/:id", controller.removeLesson);
apiRouter.get("/students/:studentId/enrollments", controller.getEnrollments);
apiRouter.post("/enrollments", controller.postEnrollment);
apiRouter.get(
	"/students/:studentId/progress/:courseId",
	controller.getProgress,
);
apiRouter.patch(
	"/students/:studentId/lessons/:lessonId/progress",
	controller.patchProgress,
);
