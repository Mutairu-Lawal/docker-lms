import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Admin } from "./pages/Admin";
import { CourseDetails } from "./pages/CourseDetails";
import { Courses } from "./pages/Courses";
import { Dashboard } from "./pages/Dashboard";
import { Home } from "./pages/Home";
import { LessonDetails } from "./pages/LessonDetails";

export default function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route element={<Layout />}>
					<Route index element={<Home />} />
					<Route path="courses" element={<Courses />} />
					<Route path="courses/:id" element={<CourseDetails />} />
					<Route path="lessons/:id" element={<LessonDetails />} />
					<Route path="dashboard" element={<Dashboard />} />
					<Route path="admin" element={<Admin />} />
					<Route
						path="*"
						element={
							<div className="py-20 text-center">
								<h1 className="text-3xl font-black">Page not found</h1>
								<a className="mt-3 inline-block text-indigo-600" href="/">
									Return home
								</a>
							</div>
						}
					/>
				</Route>
			</Routes>
		</BrowserRouter>
	);
}
