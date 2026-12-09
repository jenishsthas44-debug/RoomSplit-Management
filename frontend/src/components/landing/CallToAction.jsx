import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <Container>
        <div className="rounded-3xl bg-brand-600 px-6 py-12 text-center sm:px-12">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to keep your flat fair?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-brand-100 sm:text-base">
            Create your free RoomSplit account, set up your shared room in
            seconds, and say goodbye to awkward money talks.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button as={Link} to="/register" variant="light">
              Create an account
            </Button>
            <Button
              as={Link}
              to="/terms"
              variant="ghost"
              className="border border-brand-200/40 text-white hover:bg-brand-700"
            >
              Terms &amp; Conditions
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
