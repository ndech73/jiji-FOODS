import { PageHeading } from '../../../components/shared/PageHeading';
import { UnavailableFeature } from '../../../components/shared/Notice';

export function RiderOverviewPage() {
  return (
    <>
      <PageHeading
        eyebrow="On the move"
        title="Rider dispatch"
        description="Your delivery workspace, designed to keep the route clear."
      />
      <section className="rider-dispatch-card">
        <span className="eyebrow">Your next delivery</span>
        <h2>Assignments will appear here.</h2>
        <p>
          Delivery requests, pickup details, and route updates need rider APIs before
          they can be shown.
        </p>
        <span className="dispatch-route" aria-hidden="true">
          ● ─ ─ ─ ◉
        </span>
      </section>
      <div className="rider-quick-links">
        <article>
          <span>01</span>
          <strong>Set your availability</strong>
          <p>Availability controls need a backend workflow.</p>
        </article>
        <article>
          <span>02</span>
          <strong>Review your earnings</strong>
          <p>Delivery and payout records need a backend workflow.</p>
        </article>
      </div>
    </>
  );
}

export function RiderAvailabilityPage() {
  return (
    <>
      <PageHeading
        eyebrow="Your schedule"
        title="Availability"
        description="Control when you are ready to receive delivery requests."
      />
      <UnavailableFeature feature="Rider availability and dispatch preferences" />
    </>
  );
}

export function RiderDeliveriesPage() {
  return (
    <>
      <PageHeading
        eyebrow="The journey"
        title="Deliveries"
        description="Review assignments, pickup details, and completed deliveries."
      />
      <UnavailableFeature feature="Delivery requests, acceptance, and status updates" />
    </>
  );
}

export function RiderEarningsPage() {
  return (
    <>
      <PageHeading
        eyebrow="Your work, accounted for"
        title="Earnings"
        description="A clear view of completed trips and payouts."
      />
      <UnavailableFeature feature="Delivery history and rider earnings" />
    </>
  );
}
