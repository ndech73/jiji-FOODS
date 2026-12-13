import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import './home.css';

const foods = [
  { name: 'Nyama choma', text: 'Roasted meat with kachumbari.' },
  { name: 'Pilau', text: 'Spiced rice, full of flavour.' },
  { name: 'Chapati and beans', text: 'Soft, filling and homemade.' },
  { name: 'Mandazi', text: 'A sweet bite for chai time.' },
];

const steps = [
  { title: 'Choose', text: 'Pick food from a kitchen near you.' },
  { title: 'Order', text: 'Add it to your cart and place the order.' },
  { title: 'Enjoy', text: 'A rider brings it to your door.' },
];

const roles = [
  { role: 'customer', title: 'Order food', text: 'Find your next favourite meal.' },
  { role: 'vendor', title: 'Sell food', text: 'Reach more people with your kitchen.' },
  { role: 'rider', title: 'Deliver food', text: 'Ride and earn with Jiji.' },
];

export function PublicHomePage() {
  const { user } = useAuth();
  const startPath = user ? dashboardPath(user.role) : '/register?role=customer';

  return (
    <div className="home">
      <header className="home__header">
        <Link className="brand" to="/">
          jiji<span>foods</span>
        </Link>
        <nav className="home__nav" aria-label="Main">
          <a href="#foods">Food</a>
          <a href="#how">How it works</a>
          <a href="#join">Join us</a>
        </nav>
        <Link className="button button--primary" to={user ? dashboardPath(user.role) : '/login'}>
          {user ? 'My dashboard' : 'Sign in'}
        </Link>
      </header>

      <main>
        <section className="home__hero">
          <div>
            <h1>
              Hungry?
              <br />
              Your jirani is cooking.
            </h1>
            <p>Local flavour, delivered.</p>
            <Link className="button button--primary" to={startPath}>
              Order food
            </Link>
          </div>
          <div className="home__plate">
            <img src="/food.jpg" alt="A plate of Kenyan food" />
          </div>
        </section>

        <section className="home__section" id="foods">
          <h2>Kenyan favourites</h2>
          <div className="home__grid home__grid--four">
            {foods.map((food) => (
              <article className="home__card" key={food.name}>
                <h3>{food.name}</h3>
                <p>{food.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="home__section" id="how">
          <h2>How it works</h2>
          <ol className="home__grid home__grid--three">
            {steps.map((step, index) => (
              <li className="home__card" key={step.title}>
                <span className="home__number">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="home__section" id="join">
          <h2>Join Jiji</h2>
          <div className="home__grid home__grid--three">
            {roles.map((item) => (
              <Link
                className="home__card home__card--dark"
                key={item.role}
                to={user ? dashboardPath(user.role) : `/register?role=${item.role}`}
              >
                <h3>{item.title} →</h3>
                <p>{item.text}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="home__footer">
        <p>Local flavour, delivered.</p>
        <p>© {new Date().getFullYear()} Jiji Foods</p>
      </footer>
    </div>
  );
}