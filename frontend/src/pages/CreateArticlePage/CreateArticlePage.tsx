import ArticleForm from '../../components/ArticleForm/ArticleForm';
import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';
import css from './CreateArticlePage.module.css';

export default function CreateArticlePage() {
  usePageTitle('Create an article');

  return (
    <section className={`container ${css.page}`}>
      <SectionTitle>Create an article</SectionTitle>
      <ArticleForm />
    </section>
  );
}
