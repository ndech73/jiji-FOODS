import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import goatChapatiImage from '../../../assets/images/kenyan-goat-chapati.jpg';
import nyamaChomaImage from '../../../assets/images/kenyan-nyama-choma.jpg';
import pilauImage from '../../../assets/images/kenyan-pilau-chapati.jpg';
import ugaliFishImage from '../../../assets/images/kenyan-ugali-fish.jpg';
import './home.css';

const foods = [
  {
    number: '01',
    category: 'FROM THE GRILL',
    name: 'Nyama choma',
    text: 'Smoky, slow-grilled goodness made for sharing.',
    image: nyamaChomaImage,
    alt: 'Kenyan nyama choma grilling over hot coals',
  },
  {
    number: '02',
    category: 'A KENYAN CLASSIC',
    name: 'Pilau, beans & chapati',
    text: 'Fragrant rice, saucy beans, and soft chapati.',
    image: pilauImage,
    alt: 'A Kenyan plate of pilau, beans and chapati',
  },
  {
    number: '03',
    category: 'A LOCAL COMFORT',
    name: 'Goat, chapati & greens',
    text: 'Tender goat, fresh greens, and chapati straight from the pan.',
    image: goatChapatiImage,
    alt: 'Fried goat served with chapati and green vegetables',
  },
  {
    number: '04',
    category: 'FROM THE COAST TO THE LAKE',
    name: 'Ugali, fish & kachumbari',
    text: 'A bright, satisfying plate with fresh Kenyan flavours.',
    image: ugaliFishImage,
    alt: 'Ugali, fried fish and kachumbari salad',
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
  const heroRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const scene = sceneRef.current;
    if (!hero || !scene) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dishes = Array.from(
      scene.querySelectorAll<HTMLElement>('.home__exploded-dish'),
    );
    let frame = 0;

    const updateAnimation = () => {
      frame = 0;
      if (motionPreference.matches) {
        hero.classList.remove('home__hero--scroll-ready');
        hero.classList.add('home__hero--reduced-motion');
        return;
      }

      hero.classList.remove('home__hero--reduced-motion');
      hero.classList.add('home__hero--scroll-ready');
      const stage = hero.firstElementChild;
      if (!(stage instanceof HTMLElement)) return;

      const scrollDistance = hero.offsetHeight - stage.offsetHeight;
      const progress =
        scrollDistance > 0
          ? Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / scrollDistance))
          : 0;
      const spread = Math.sin(progress * Math.PI);
      const hover = Math.sin(progress * Math.PI * 2);
      const sceneWidth = scene.clientWidth;
      const sceneHeight = scene.clientHeight;
      const motionScale = window.matchMedia('(max-width: 700px)').matches ? 0.72 : 1;

      dishes.forEach((dish) => {
        const x =
          Number(dish.dataset.spreadX) * sceneWidth * motionScale * spread +
          Number(dish.dataset.stackX) * (1 - spread);
        const y =
          Number(dish.dataset.spreadY) * sceneHeight * motionScale * spread +
          Number(dish.dataset.stackY) * (1 - spread) +
          Number(dish.dataset.hoverY) * sceneHeight * motionScale * hover;
        const depth =
          Number(dish.dataset.spreadDepth) * motionScale * spread +
          Number(dish.dataset.stackDepth) * (1 - spread) +
          Number(dish.dataset.hoverDepth) * motionScale * hover;
        const rotation =
          Number(dish.dataset.spreadRotation) * spread +
          Number(dish.dataset.stackRotation) * (1 - spread);
        const scale =
          1 +
          (Number(dish.dataset.spreadScale) - 1) * spread +
          (Number(dish.dataset.stackScale) - 1) * (1 - spread);

        dish.style.setProperty('--scroll-x', `${x}px`);
        dish.style.setProperty('--scroll-y', `${y}px`);
        dish.style.setProperty('--scroll-depth', `${depth}px`);
        dish.style.setProperty('--scroll-rotation', `${rotation}deg`);
        dish.style.setProperty('--scroll-scale', String(scale));
      });

      scene.style.setProperty('--burst-rotation', `${8 + progress * 48}deg`);
      scene.style.setProperty('--burst-scale', String(0.94 + spread * 0.12));
    };

    const scheduleAnimation = () => {
      if (!frame) frame = window.requestAnimationFrame(updateAnimation);
    };

    updateAnimation();
    window.addEventListener('scroll', scheduleAnimation, { passive: true });
    window.addEventListener('resize', scheduleAnimation);
    motionPreference.addEventListener('change', updateAnimation);

    return () => {
      window.removeEventListener('scroll', scheduleAnimation);
      window.removeEventListener('resize', scheduleAnimation);
      motionPreference.removeEventListener('change', updateAnimation);
      if (frame) window.cancelAnimationFrame(frame);
      hero.classList.remove('home__hero--scroll-ready');
      hero.classList.remove('home__hero--reduced-motion');
    };
  }, []);

  const pathForRole = (role: string) =>
    user ? dashboardPath(user.role) : `/register?role=${role}`;
  const homePath = user ? dashboardPath(user.role) : '/register?role=customer';
  const nearbyFoodPath =
    user?.role === 'CUSTOMER' ? '/customer/browse' : '/register?role=customer';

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
        <section className="home__hero" aria-labelledby="home-hero-title" ref={heroRef}>
          <div className="home__hero-stage">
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
                <Link className="button button--nearby" to={nearbyFoodPath}>
                  <span aria-hidden="true">⌖</span> Find nearby food joints &amp; stores
                </Link>
              </div>
              <div className="home__hero-note">
                <span className="home__hero-note-mark" aria-hidden="true">
                  ★
                </span>
                <span>Made close. Shared with heart. Delivered with care.</span>
              </div>
            </div>

            <div
              className="home__hero-exploded"
              ref={sceneRef}
              role="group"
              aria-label="Kenyan favourites from local kitchens"
            >
              <div className="home__hero-burst" aria-hidden="true" />
              <figure
                className="home__exploded-dish home__exploded-dish--nyama"
                data-spread-x="-0.22"
                data-spread-y="-0.22"
                data-spread-depth="-55"
                data-spread-rotation="-16"
                data-spread-scale="0.97"
                data-hover-y="-0.03"
                data-hover-depth="18"
                data-stack-x="-14"
                data-stack-y="-10"
                data-stack-depth="-35"
                data-stack-rotation="-4"
                data-stack-scale="0.82"
              >
                <img src={nyamaChomaImage} alt="Nyama choma grilling over hot coals" />
                <figcaption>Nyama choma</figcaption>
              </figure>
              <figure
                className="home__exploded-dish home__exploded-dish--goat"
                data-spread-x="0.07"
                data-spread-y="0.28"
                data-spread-depth="15"
                data-spread-rotation="17"
                data-spread-scale="1.04"
                data-hover-y="0.035"
                data-hover-depth="85"
                data-stack-x="0"
                data-stack-y="0"
                data-stack-depth="0"
                data-stack-rotation="2"
                data-stack-scale="0.84"
              >
                <img src={goatChapatiImage} alt="Goat served with chapati and greens" />
                <figcaption>Goat · chapati · greens</figcaption>
              </figure>
              <figure
                className="home__exploded-dish home__exploded-dish--pilau"
                data-spread-x="0.26"
                data-spread-y="-0.12"
                data-spread-depth="110"
                data-spread-rotation="-22"
                data-spread-scale="1.12"
                data-hover-y="-0.025"
                data-hover-depth="-22"
                data-stack-x="14"
                data-stack-y="10"
                data-stack-depth="35"
                data-stack-rotation="-3"
                data-stack-scale="0.82"
              >
                <img src={pilauImage} alt="Pilau served with beans and chapati" />
                <figcaption>Pilau &amp; chapati</figcaption>
              </figure>
              <div
                className="home__hero-sticker"
                aria-label="Fresh from local kitchens"
              >
                <span>FRESH FROM</span>
                <strong>LOCAL</strong>
                <span>KITCHENS</span>
              </div>
            </div>

            <Link className="home__hero-rider" to={pathForRole('rider')}>
              Want to ride with us? <strong>Join as a rider ↗</strong>
            </Link>
            <span className="home__hero-scroll-cue" aria-hidden="true">
              Scroll to watch the feast come together <span>↓</span>
            </span>
            <svg
              className="home__hero-wave"
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 1440 180"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="home-hero-wave-blend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#253b32" />
                  <stop offset="38%" stopColor="#6d7a68" />
                  <stop offset="72%" stopColor="#c8c8ad" />
                  <stop offset="100%" stopColor="#ede3d0" />
                </linearGradient>
              </defs>
              <path
                d="M0 64 C170 120 275 40 430 65 C610 94 720 150 900 108 C1090 64 1170 5 1325 47 C1370 60 1405 76 1440 83 L1440 180 L0 180 Z"
                fill="url(#home-hero-wave-blend)"
              />
            </svg>
          </div>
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
                <div className="home__food-image">
                  <img src={food.image} alt={food.alt} loading="lazy" />
                  <span className="home__food-number">{food.number}</span>
                </div>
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
            <p>Ready to discover kitchens and stores around you?</p>
            <Link className="button button--primary" to={nearbyFoodPath}>
              Browse nearby food <span aria-hidden="true">↗</span>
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
        <details className="home__photo-credits">
          <summary>Food photo credits</summary>
          <ul>
            <li>
              <a
                href="https://commons.wikimedia.org/wiki/File:Nyama_Choma_(BBQ_the_Kenyan_way).jpg"
                target="_blank"
                rel="noreferrer"
              >
                Nyama Choma — Shyqo
              </a>
              {' · '}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                target="_blank"
                rel="noreferrer"
              >
                CC BY-SA 4.0
              </a>
            </li>
            <li>
              <a
                href="https://commons.wikimedia.org/wiki/File:Fried_Goat_Chapati_Veges_Spices.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Fried goat, chapati &amp; greens — Bswitaba
              </a>
              {' · '}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                target="_blank"
                rel="noreferrer"
              >
                CC BY-SA 4.0
              </a>
            </li>
            <li>
              <a
                href="https://commons.wikimedia.org/wiki/File:Pilau,_beans_%26_chapati.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Pilau, beans &amp; chapati — Teddykip
              </a>
              {' · '}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                target="_blank"
                rel="noreferrer"
              >
                CC BY-SA 4.0
              </a>
            </li>
            <li>
              <a
                href="https://unsplash.com/photos/a-plate-of-food-sJAHun5GHMo"
                target="_blank"
                rel="noreferrer"
              >
                Ugali, fish &amp; kachumbari — Keesha&apos;s Kitchen
              </a>
              {' · '}
              <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">
                Unsplash License
              </a>
            </li>
          </ul>
          <p>Images displayed with CSS crops; source files are unmodified.</p>
        </details>
        <span>© {new Date().getFullYear()} Jiji Foods</span>
      </footer>
    </div>
  );
}
