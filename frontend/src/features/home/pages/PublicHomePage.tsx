import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import chapatiImage from '../../../assets/images/usman-yousaf-4GDW-Rt4BVQ-unsplash.jpg';
import './home.css';

const foods = [
  {
    number: '01',
    category: 'FROM THE GRILL',
    name: 'Nyama choma',
    text: 'Smoky, slow-grilled goodness made for sharing.',
  },
  {
    number: '02',
    category: 'A KENYAN CLASSIC',
    name: 'Pilau',
    text: 'Fragrant spices, warm rice, and all the comfort.',
  },
  {
    number: '03',
    category: 'FRESH OFF THE PAN',
    name: 'Chapati',
    text: 'Soft, golden layers folded with a little love.',
  },
  {
    number: '04',
    category: 'CHAI-TIME FAVOURITE',
    name: 'Mandazi',
    text: 'A sweet, fluffy bite for the journey or the sofa.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Find your flavour',
    text: 'Explore kitchens and makers near you.',
  },
  {
    number: '02',
    title: 'Place your order',
    text: 'Choose your favourites and order in a few taps.',
  },
  {
    number: '03',
    title: 'Enjoy the good stuff',
    text: 'A local rider brings it straight to your door.',
  },
];

const roles = [
  {
    role: 'customer',
    number: '01',
    title: 'For the food lovers',
    heading: 'Your next favourite is closer than you think.',
    text: 'Find local kitchens, discover Kenyan favourites, and get good food delivered.',
    action: 'Explore food',
  },
  {
    role: 'vendor',
    number: '02',
    title: 'For the food makers',
    heading: 'Give your kitchen a bigger table.',
    text: 'Showcase your menu and connect your food business with more customers.',
    action: 'Become a seller',
  },
  {
    role: 'rider',
    number: '03',
    title: 'For the ones on the move',
    heading: 'Turn every trip into an opportunity.',
    text: 'Deliver meals around your community and earn as a Jiji Foods rider.',
    action: 'Ride with Jiji',
  },
];

export function PublicHomePage() {
  const { user } = useAuth();
  const pathForRole = (role: string) =>
    user ? dashboardPath(user.role) : `/register?role=${role}`;
  const homePath = user ? dashboardPath(user.role) : '/register?role=customer';

  return (
    <div className="home">
      <header className="home__header">
        <Link className="brand" to="/" aria-label="Jiji Foods home">
          jiji<span>foods</span>
        </Link>
        <nav className="home__nav" aria-label="Main navigation">
          <a href="#foods">The food</a>
          <a href="#how">How it works</a>
          <a href="#join">Join Jiji</a>
        </nav>
        <div className="home__header-actions">
          {user ? (
            <Link className="button button--primary" to={dashboardPath(user.role)}>
              My dashboard
            </Link>
          ) : (
            <>
              <Link className="home__signin" to="/login">
                Sign in
              </Link>
              <Link className="button button--primary" to="/register?role=customer">
                Get started
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="home__hero" aria-labelledby="home-hero-title">
          <div className="home__hero-copy">
            <span className="home__eyebrow">
              <span aria-hidden="true">✳</span> Local kitchens. Kenyan flavour.
            </span>
            <h1 id="home-hero-title">
              Kenya, your
              <br />
              table is <em>ready.</em>
            </h1>
            <p>
              From smoky nyama choma to soft, fresh chapati — discover the local food
              you love, made by people in your community.
            </p>
            <div className="home__hero-actions">
              <Link className="button button--primary" to={pathForRole('customer')}>
                Find your next meal <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button--light" to={pathForRole('vendor')}>
                Sell with Jiji
              </Link>
            </div>
            <div className="home__hero-note">
              <span className="home__hero-note-mark" aria-hidden="true">
                ★
              </span>
              <span>Made close. Shared with heart. Delivered with care.</span>
            </div>
          </div>

          <div className="home__hero-visual">
            <div className="home__hero-halo" />
            <figure className="home__hero-photo">
              <img src={chapatiImage} alt="Freshly made Kenyan chapati" />
            </figure>
            <div className="home__hero-sticker" aria-label="Fresh from local kitchens">
              <span>FRESH FROM</span>
              <strong>LOCAL</strong>
              <span>KITCHENS</span>
            </div>
            <div className="home__hero-caption">
              <span>THE JIJI TABLE</span>
              <strong>Good things are cooking.</strong>
            </div>
          </div>

          <Link className="home__hero-rider" to={pathForRole('rider')}>
            Want to ride with us? <strong>Join as a rider ↗</strong>
          </Link>
        </section>

        <section
          className="home__food-section"
          id="foods"
          aria-labelledby="foods-title"
        >
          <div className="home__section-heading">
            <div>
              <span className="home__eyebrow home__eyebrow--dark">
                A little taste of home
              </span>
              <h2 id="foods-title">
                Kenyan favourites,
                <br />
                <em>made for your moment.</em>
              </h2>
            </div>
            <p>
              Comfort food, something new, or a treat just because. Your local kitchens
              are ready when you are.
            </p>
          </div>

          <div className="home__food-grid">
            {foods.map((food) => (
              <article className="home__food-card" key={food.name}>
                <span className="home__food-number">{food.number}</span>
                <span className="home__food-category">{food.category}</span>
                <h3>{food.name}</h3>
                <p>{food.text}</p>
                <Link to={pathForRole('customer')} aria-label={`Order ${food.name}`}>
                  Order this <span aria-hidden="true">↗</span>
                </Link>
              </article>
            ))}
          </div>

          <div className="home__food-cta">
            <p>Feeling hungry already?</p>
            <Link className="button button--primary" to={pathForRole('customer')}>
              Find food near you <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        <section className="home__how" id="how" aria-labelledby="how-title">
          <div className="home__how-intro">
            <span className="home__eyebrow">Good food, no fuss</span>
            <h2 id="how-title">
              From their kitchen
              <br />
              <em>to your table.</em>
            </h2>
            <p>
              Three simple steps between you and the meal you have been thinking about.
            </p>
            <Link className="home__text-link" to={pathForRole('customer')}>
              Start exploring <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <ol className="home__steps">
            {steps.map((step) => (
              <li className="home__step" key={step.number}>
                <span className="home__step-number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="home__join" id="join" aria-labelledby="join-title">
          <div className="home__join-heading">
            <span className="home__eyebrow home__eyebrow--dark">
              There is a place for you
            </span>
            <h2 id="join-title">
              One community.
              <br />
              <em>Three ways to belong.</em>
            </h2>
            <p>
              Bring your appetite, your kitchen, or your wheels. Let’s make good things
              happen.
            </p>
          </div>
          <div className="home__role-grid">
            {roles.map((item) => (
              <article className="home__role-card" key={item.role}>
                <span className="home__role-number">{item.number}</span>
                <span className="home__role-label">{item.title}</span>
                <h3>{item.heading}</h3>
                <p>{item.text}</p>
                <Link className="home__role-link" to={pathForRole(item.role)}>
                  {item.action} <span aria-hidden="true">↗</span>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="home__final-cta" aria-labelledby="final-cta-title">
          <div>
            <span className="home__eyebrow">Your neighbourhood is cooking</span>
            <h2 id="final-cta-title">
              Come hungry.
              <br />
              Leave <em>happy.</em>
            </h2>
          </div>
          <div className="home__final-actions">
            <Link className="button button--primary" to={homePath}>
              Order with Jiji <span aria-hidden="true">↗</span>
            </Link>
            <Link className="home__final-link" to={pathForRole('vendor')}>
              Open your kitchen to more people
            </Link>
            <Link className="home__final-link" to={pathForRole('rider')}>
              Earn on the road with Jiji
            </Link>
          </div>
        </section>
      </main>

      <footer className="home__footer">
        <Link className="brand brand--light" to="/" aria-label="Jiji Foods home">
          jiji<span>foods</span>
        </Link>
        <p>Local flavour, delivered with care.</p>
        <span>© {new Date().getFullYear()} Jiji Foods</span>
      </footer>
    </div>
  );
}
