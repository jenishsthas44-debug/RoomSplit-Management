import Container from "../layout/Container";

const workflow = [
  {
    step: "Step 1",
    title: "Create your account",
    text: "Register as a Roommate (with mandatory profile picture) or Room Admin, then sign in to your workspace.",
  },
  {
    step: "Step 2",
    title: "Set up or join a room",
    text: "Create a shared flat to receive a 6-character code, or enter a roommate's code to join their household.",
  },
  {
    step: "Step 3",
    title: "Log bills, receipts & settle",
    text: "Record expenses, upload bill receipts, review live balances, and mark eSewa or Cash settlements as paid.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 bg-sand/50 py-14 sm:py-20">
      <Container>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
            How It Works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            From move-in day to monthly settlement
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {workflow.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-stone-200 bg-white p-6"
            >
              <span className="font-mono text-xs font-bold text-amber-700 uppercase">
                {item.step}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-stone-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
