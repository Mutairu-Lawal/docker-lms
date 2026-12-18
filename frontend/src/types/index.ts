export interface Lesson {
	id: string;
	title: string;
	content: string;
	position: number;
	courseId: string;
	completed?: boolean;
}
export interface Course {
	id: string;
	title: string;
	description: string;
	category: string;
	published: boolean;
	lessons?: Lesson[];
	_count?: { lessons: number; enrollments: number };
}
export interface Student {
	id: string;
	name: string;
	email: string;
}
export interface Enrollment {
	id: string;
	studentId: string;
	courseId: string;
	course: Course;
	createdAt: string;
}

export interface LessonProgress {
	id: string;
	studentId: string;
	lessonId: string;
	completed: boolean;
	completedAt: string | null;
}
export interface CourseProgress {
	courseId: string;
	totalLessons: number;
	completedLessons: number;
	percentage: number;
	lessons: Lesson[];
}
