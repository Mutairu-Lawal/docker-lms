import {
	BookOpen,
	GraduationCap,
	LayoutDashboard,
	Menu,
	ShieldCheck,
	X,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

const links = [
	{ to: "/", label: "Home", icon: GraduationCap },
	{ to: "/courses", label: "Courses", icon: BookOpen },
	{ to: "/dashboard", label: "My learning", icon: LayoutDashboard },
	{ to: "/admin", label: "Admin", icon: ShieldCheck },
];
export function Layout() {
	const [open, setOpen] = useState(false);
	return (
		<div className="min-h-screen">
			<header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
				<div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
					<Link
						to="/"
						className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900"
					>
						<span className="rounded-xl bg-indigo-600 p-2 text-white">
							<GraduationCap size={20} />
						</span>
						learnspace
					</Link>
					<nav className="hidden items-center gap-7 md:flex">
						{links.map(({ to, label }) => (
							<NavLink
								key={to}
								to={to}
								end={to === "/"}
								className={({ isActive }) =>
									`text-sm font-semibold transition ${isActive ? "text-indigo-600" : "text-slate-500 hover:text-slate-900"}`
								}
							>
								{label}
							</NavLink>
						))}
					</nav>
					<div className="hidden items-center gap-3 md:flex">
						<div className="h-9 w-9 rounded-full bg-indigo-100 text-center text-sm font-bold leading-9 text-indigo-700">
							A
						</div>
						<span className="text-sm font-semibold text-slate-700">
							Alex Morgan
						</span>
					</div>
					<button
						type="button"
						className="rounded-lg p-2 md:hidden"
						onClick={() => setOpen(!open)}
						aria-label="Toggle navigation"
					>
						{open ? <X /> : <Menu />}
					</button>
				</div>
				{open && (
					<nav className="grid gap-1 border-t p-3 md:hidden">
						{links.map(({ to, label }) => (
							<NavLink
								onClick={() => setOpen(false)}
								key={to}
								to={to}
								className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-slate-100"
							>
								{label}
							</NavLink>
						))}
					</nav>
				)}
			</header>
			<main className="mx-auto max-w-7xl px-5 py-9">
				<Outlet />
			</main>
			<footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
				Learnspace · A TypeScript learning project
			</footer>
		</div>
	);
}
