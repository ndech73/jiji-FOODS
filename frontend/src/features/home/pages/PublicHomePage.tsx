import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath, roleLoginPaths } from '../../../app/routes';
import heroImage from '../../../assets/images/andy-chilton-oljL3vFlV2g-unsplash.jpg';
import featuredImage from '../../../assets/images/usman-yousaf-4GDW-Rt4BVQ-unsplash.jpg';
import dessertImage from '../../../assets/images/tamanna-rumee-p-8A8Joo-Rc-unsplash.jpg';
import deliveryImage from '../../../assets/images/markus-spiske-4iP2b9dZ7fo-unsplash.jpg';
import groceryImage from '../../../assets/images/grocery-8885334_1280.jpg';
import './home.css';

export function PublicHomePage() {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <header className="home-header">
        <Link className="brand" to="/" aria-label="Jiji Foods home">
          jiji<span>foods</span>
        </Link>
        <nav className="home-nav" aria-label="Main navigation">
          <a href="#discover">Discover</a>
          <a href="#how-it-works">How it works</a>
          <a href="#partners">Our community</a>
        </nav>
        <div className="home-header__actions">
          {user ? (
            <Link className="button button--outline" to={dashboardPath(user.role)}>
              My dashboard
            </Link>
          ) : (
            <>
              <Link className="home-login" to="/login">
                Sign in
              </Link>
              <Link className="button button--primary" to="/register">
                Join Jiji
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="home-hero">
          <div className="home-hero__copy">
            <span className="eyebrow">A seat at your local table</span>
            <h1>
              Good food.
              <br />
              <em>Good company.</em>
            </h1>
            <p>
              Meet the kitchens and makers bringing your neighbourhood to life. Find a
              new favourite, right around the corner.
            </p>
            <div className="home-hero__actions">
              <Link
                className="button button--cream"
                to={user ? dashboardPath(user.role) : '/register'}
              >
                Discover Jiji Foods <span aria-hidden="true">↗</span>
              </Link>
              <a className="text-link text-link--light" href="#how-it-works">
                How it works
              </a>
            </div>
            <div className="hero-note">
              <span className="hero-note__mark">✳</span>
              <span>Independent kitchens. A little more heart in every order.</span>
            </div>
          </div>
          <div className="home-hero__image-wrap">
            <img
              className="home-hero__image"
              src={heroImage}
              alt="A freshly prepared meal ready to share"
            />
            <div className="hero-stamp">
              <span>MADE WITH</span>
              <strong>♥</strong>
              <span>LOCALLY</span>
            </div>
          </div>
        </section>

        <section className="home-intro section-wrap" id="discover">
          <div>
            <span className="eyebrow">The Jiji feeling</span>
            <h2>
              More than a meal.
              <br />
              <em>A neighbourhood ritual.</em>
            </h2>
          </div>
          <p>
            From your first bite to the last-mile handoff, we bring customers,
            independent food businesses, and delivery riders together.
          </p>
        </section>

        <section
          className="home-feature-grid section-wrap"
          aria-label="Explore Jiji Foods"
        >
          <article className="home-feature home-feature--large">
            <img src={featuredImage} alt="A colourful freshly made meal" />
            <div className="home-feature__content">
              <span className="eyebrow">For curious appetites</span>
              <h3>
                Find your next
                <br />
                favourite flavour.
              </h3>
              <Link className="text-link" to="/register?role=customer">
                Explore as a customer <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>
          <article className="home-feature home-feature--warm">
            <span className="feature-mark" aria-hidden="true">
              ✳
            </span>
            <span className="eyebrow">For the makers</span>
            <h3>
              Your kitchen
              <br />
              has a bigger table.
            </h3>
            <p>Give your food business a new way to meet its people.</p>
            <Link className="text-link" to="/register?role=vendor">
              Grow with Jiji <span aria-hidden="true">↗</span>
            </Link>
          </article>
          <article className="home-feature home-feature--photo">
            <img src={deliveryImage} alt="A meal prepared for delivery" />
            <div className="home-feature__content">
              <span className="eyebrow">For the ones on the move</span>
              <h3>
                Deliver a little
                <br />
                happiness.
              </h3>
              <Link className="text-link text-link--light" to="/register?role=rider">
                Ride with Jiji <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>
          <article className="home-feature home-feature--photo home-feature--dessert">
            <img src={dessertImage} alt="A freshly prepared sweet treat" />
            <div className="home-feature__content">
              <span className="eyebrow">A sweet little something</span>
              <h3>
                Always save
                <br />
                room for dessert.
              </h3>
            </div>
          </article>
          <article className="home-feature home-feature--note">
            <img src={groceryImage} alt="" aria-hidden="true" />
            <div>
              <span className="eyebrow">The good stuff is close</span>
              <p>Local flavour, familiar faces, and a fresh reason to gather.</p>
            </div>
          </article>
        </section>

        <section className="home-steps" id="how-it-works">
          <div className="section-wrap">
            <div className="section-heading">
              <span className="eyebrow">Simple by nature</span>
              <h2>
                Good things,
                <br />
                <em>in three little steps.</em>
              </h2>
            </div>
            <div className="steps-grid">
              <article>
                <span>01</span>
                <h3>Find your people</h3>
                <p>Browse local food businesses and discover what is cooking nearby.</p>
              </article>
              <article>
                <span>02</span>
                <h3>Make it yours</h3>
                <p>Choose your favourites and place an order when you are ready.</p>
              </article>
              <article>
                <span>03</span>
                <h3>Enjoy the moment</h3>
                <p>Your meal makes its way from a local kitchen to your table.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="home-community section-wrap" id="partners">
          <div>
            <span className="eyebrow">A community with good taste</span>
            <h2>
              There is a place
              <br />
              for you at our table.
            </h2>
          </div>
          <div className="community-actions">
            <Link to={roleLoginPaths.CUSTOMER}>
              I love good food <span>↗</span>
            </Link>
            <Link to={roleLoginPaths.VENDOR}>
              I make good food <span>↗</span>
            </Link>
            <Link to={roleLoginPaths.RIDER}>
              I deliver good food <span>↗</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <Link className="brand brand--light" to="/">
          jiji<span>foods</span>
        </Link>
        <p>Local flavour, delivered with care.</p>
        <span>© {new Date().getFullYear()} Jiji Foods</span>
      </footer>
    </div>
  );
}
