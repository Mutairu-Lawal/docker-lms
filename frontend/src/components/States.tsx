import { AlertCircle, LoaderCircle } from "lucide-react";
export function Loading() {
	return (
		<div className="flex items-center justify-center gap-2 py-20 text-sm font-medium text-slate-500">
			<LoaderCircle className="animate-spin" size={20} /> Loading your learning
			space…
		</div>
	);
}
export function ErrorMessage({
	message,
	retry,
}: {
	message: string;
	retry?: () => void;
}) {
	return (
		<div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
			<div className="flex items-center gap-2 font-semibold">
				<AlertCircle size={17} />
				{message}
			</div>
			{retry && (
				<button
					type="button"
					onClick={retry}
					className="mt-2 font-bold underline"
				>
					Try again
				</button>
			)}
		</div>
	);
}
export function Empty({ title, detail }: { title: string; detail: string }) {
	return (
		<div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
			<p className="font-bold text-slate-800">{title}</p>
			<p className="mt-2 text-sm text-slate-500">{detail}</p>
		</div>
	);
}
