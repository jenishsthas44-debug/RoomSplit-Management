import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <Container className="flex flex-col items-center justify-between gap-4 text-center text-sm text-slate-600 sm:flex-row sm:text-left">
        <div>
          <p className="font-semibold text-brand-700">RoomSplit</p>
          <p className="text-xs text-slate-500">
            Roommate Expense Management Website — Simple. Fair. Transparent.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-sm">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <Link to="/login" className="hover:text-brand-700">
            Log in
          </Link>
          <Link to="/register" className="hover:text-brand-700">
            Register
          </Link>
          <Link to="/terms" className="hover:text-brand-700">
            Terms &amp; Conditions
          </Link>
        </div>

        <p className="text-xs text-slate-500">
          &copy; {year} RoomSplit. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
