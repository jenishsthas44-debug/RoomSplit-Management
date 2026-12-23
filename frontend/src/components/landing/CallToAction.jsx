import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import householdBannerImg from "../../assets/images/household-banner.jpg";

export default function CallToAction() {
  return (
    <section className="bg-white py-14 sm:py-20">
      <Container>
        <div className="grid overflow-hidden rounded-2xl border border-stone-200 bg-brand-900 text-white lg:grid-cols-12">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-7">
            <p className="text-xs font-semibold tracking-widest text-brand-200 uppercase">
              Start Splitting Fairly
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Keep your shared flat transparent every month.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-brand-100 sm:text-base">
              Open your RoomSplit ledger in under a minute. Invite flatmates,
              upload receipts, and track every settlement without guesswork.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/register" variant="light">
                Create account
              </Button>
              <Button
                as={Link}
                to="/terms"
                variant="ghost"
                className="border border-brand-200/40 text-white hover:bg-brand-700"
              >
                Read Terms &amp; Conditions
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src={householdBannerImg}
              alt="Flat keys on a wooden tray with a green plant and ledger notebook"
              className="h-64 w-full object-cover lg:h-full"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
