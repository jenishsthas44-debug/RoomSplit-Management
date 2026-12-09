import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By creating an account or using RoomSplit, you agree to these Terms and Conditions. RoomSplit is designed to help roommates record, split, and track shared household expenses transparently.",
  },
  {
    title: "2. User Accounts & Security",
    body: "You must provide accurate registration details (full name and valid email address). Passwords are stored in hashed form and never saved as plain text. You are responsible for keeping your login credentials and session secure.",
  },
  {
    title: "3. Shared Rooms & Roles",
    body: "When you create a room, RoomSplit generates a unique 6-character room code and assigns you as the Room Admin. Only share your room code with trusted housemates. Room Admins may manage room expenses, categories, bill reminders, and room membership.",
  },
  {
    title: "4. Expense Splitting & Settlements",
    body: "RoomSplit automatically calculates equal or custom shares and tracks who owes whom in NPR. Settlement records (such as Cash, eSewa, or Khalti) are logged for transparency between roommates—RoomSplit does not directly process bank or digital wallet transfers.",
  },
  {
    title: "5. Fair Use & Data Accuracy",
    body: "All household members are expected to enter honest expense amounts, dates, and payment confirmations. Disputed entries should be reviewed and resolved directly among roommates or by the Room Admin.",
  },
];

export default function Terms() {
  return (
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
            RoomSplit Policy
          </span>
          <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Last updated: December 2026 &middot; Roommate Expense Management
            Website
          </p>
        </div>

        <div className="space-y-4">
          {sections.map((section) => (
            <Card key={section.title}>
              <h2 className="text-lg font-semibold text-slate-900">
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {section.body}
              </p>
            </Card>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button as={Link} to="/register">
            Back to Register
          </Button>
          <Button as={Link} to="/" variant="outline">
            Back to Home
          </Button>
        </div>
      </div>
    </Container>
  );
}
