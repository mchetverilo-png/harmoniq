import About from '../../components/About/About';
import Hero from '../../components/Hero/Hero';
import PopularArticles from '../../components/PopularArticles/PopularArticles';
import TopCreators from '../../components/TopCreators/TopCreators';
import { usePageTitle } from '../../hooks/usePageTitle';
import css from './HomePage.module.css';

export default function HomePage() {
  usePageTitle();

  return (
    <div className={css.page}>
      <Hero />
      <About />
      <PopularArticles />
      <TopCreators />
    </div>
  );
}
