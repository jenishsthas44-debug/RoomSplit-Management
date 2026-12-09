import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Secure login",
    description:
      "Register and log in safely with hashed passwords and protected JWT sessions.",
  },
  {
    title: "Create / Join room",
    description:
      "Set up your shared flat and invite roommates with a unique 6-character room code.",
  },
  {
    title: "Add expenses",
    description:
      "Record rent, electricity, groceries, Wi-Fi, and water tanker bills in one place.",
  },
  {
    title: "Auto splitting",
    description:
      "Split every bill equally across roommates or enter custom shares for each person.",
  },
  {
    title: "Balance dashboard",
    description:
      "See monthly household spending, what you are owed, and who owes whom at a glance.",
  },
  {
    title: "Settle & track",
    description:
      "Mark debts as paid via Cash, eSewa, or Khalti and keep a clear payment record.",
  },
  {
    title: "History & filters",
    description:
      "Browse past expenses and filter by date, roommate, or spending category.",
  },
  {
    title: "Reports & reminders",
    description:
      "View monthly spending charts and get reminders before recurring bills are due.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 bg-white py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            RoomSplit key features
          </h2>
          <p className="mt-3 text-slate-600">
            Everything roommates need to keep shared house finances simple,
            automatic, and fair.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              number={index + 1}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
