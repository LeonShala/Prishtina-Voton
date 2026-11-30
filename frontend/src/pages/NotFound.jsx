import { Link } from "react-router-dom";
import useTitle from "../lib/useTitle";

export default function NotFound() {
  useTitle("Faqja nuk u gjet");
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="display text-7xl text-brand-200">404</p>
      <h1 className="mt-4 display-medium text-2xl">Faqja nuk u gjet</h1>
      <Link to="/" className="mt-6 inline-block font-bold text-brand-700 underline underline-offset-4">
        Kthehu në ballinë
      </Link>
    </div>
  );
}
