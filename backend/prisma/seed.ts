import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
	const student = await prisma.student.upsert({
		where: { email: "student@demo.local" },
		update: { name: "Alex Morgan" },
		create: { name: "Alex Morgan", email: "student@demo.local" },
	});

	const courseData = [
		{
			title: "TypeScript Fundamentals",
			description:
				"Learn the foundations of TypeScript, types, interfaces, and safer JavaScript development.",
			category: "Development",
			lessons: [
				{
					title: "Why TypeScript?",
					content:
						"TypeScript adds static types to JavaScript and helps catch mistakes before your code runs.",
				},
				{
					title: "Primitive Types and Arrays",
					content:
						"Explore string, number, boolean, arrays, and typed collections.",
				},
				{
					title: "Interfaces and Type Aliases",
					content:
						"Model the shape of your application data with interfaces and type aliases.",
				},
			],
		},
		{
			title: "Web Development Essentials",
			description:
				"Understand the building blocks of the modern web: HTML, CSS, HTTP, and browser basics.",
			category: "Web",
			lessons: [
				{
					title: "How the Web Works",
					content:
						"Browsers and servers communicate using HTTP requests and responses.",
				},
				{
					title: "HTML Structure",
					content:
						"Use semantic HTML elements to give content meaningful structure.",
				},
				{
					title: "CSS Layout Basics",
					content: "Build page layouts with modern CSS layout tools.",
				},
			],
		},
		{
			title: "Introduction to Databases",
			description:
				"Get comfortable with relational data, SQL queries, and database relationships.",
			category: "Data",
			lessons: [
				{
					title: "Tables and Records",
					content:
						"Relational databases organize data into tables, rows, and columns.",
				},
				{
					title: "Writing SQL Queries",
					content:
						"Use SELECT, INSERT, UPDATE, and DELETE to work with records.",
				},
			],
		},
	];

	for (const item of courseData) {
		const course = await prisma.course.upsert({
			where: { id: `seed-${item.title.toLowerCase().replaceAll(" ", "-")}` },
			update: {
				title: item.title,
				description: item.description,
				category: item.category,
			},
			create: {
				id: `seed-${item.title.toLowerCase().replaceAll(" ", "-")}`,
				title: item.title,
				description: item.description,
				category: item.category,
			},
		});
		for (const [index, lesson] of item.lessons.entries()) {
			await prisma.lesson.upsert({
				where: {
					courseId_position: { courseId: course.id, position: index + 1 },
				},
				update: lesson,
				create: { ...lesson, courseId: course.id, position: index + 1 },
			});
		}
	}
	const firstCourse = await prisma.course.findFirst({
		where: { title: "TypeScript Fundamentals" },
	});
	if (firstCourse)
		await prisma.enrollment.upsert({
			where: {
				studentId_courseId: { studentId: student.id, courseId: firstCourse.id },
			},
			update: {},
			create: { studentId: student.id, courseId: firstCourse.id },
		});
	console.log(`Seeded demo student: ${student.name} (${student.id})`);
}
main()
	.catch((error: unknown) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(async () => prisma.$disconnect());
