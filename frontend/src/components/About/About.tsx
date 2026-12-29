import friends from '../../assets/about-friends.webp';
import lotus from '../../assets/about-lotus.webp';
import meditation from '../../assets/about-meditation.webp';
import SectionTitle from '../SectionTitle/SectionTitle';
import css from './About.module.css';

export default function About() {
  return (
    <section className={`container ${css.about}`}>
      <div className={css.card}>
        <SectionTitle as="h2">About us</SectionTitle>
        <p>
          Harmoniq is a mindful publishing platform dedicated to mental health
          and well-being. We bring together writers, thinkers, and readers who
          believe that open, thoughtful stories can heal, inspire, and connect.
          Whether you&apos;re here to share your journey or learn from others -
          this is your space to slow down, reflect, and grow.
        </p>
      </div>
      <img
        src={lotus}
        alt="Lotus flower on dark water"
        loading="lazy"
        className={css.lotus}
      />
      <img
        src={friends}
        alt="Four friends hugging at sunset"
        loading="lazy"
        className={css.friends}
      />
      <img
        src={meditation}
        alt="Person meditating on a wooden terrace"
        loading="lazy"
        className={css.meditation}
      />
    </section>
  );
}
