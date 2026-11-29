import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-200">404</p>
      <h1 className="mt-4 text-2xl font-bold text-brand-900">Faqja nuk u gjet</h1>
      <Link to="/" className="mt-6 inline-block font-semibold text-brand-700 hover:underline">
        Kthehu në ballinë
      </Link>
    </div>
  );
}
