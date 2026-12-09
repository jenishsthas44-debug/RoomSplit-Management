import Container from "../layout/Container";

const steps = [
  {
    title: "Create an account",
    text: "Sign up with your full name and email. Passwords are always hashed securely.",
  },
  {
    title: "Create or join a room",
    text: "Start a household like Flat 4B - Baneshwor or join with a 6-character code.",
  },
  {
    title: "Log bills & settle fairly",
    text: "Record expenses in NPR, split automatically, and track every settlement.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 bg-slate-50 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          How RoomSplit works
        </h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white">
                {index + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
