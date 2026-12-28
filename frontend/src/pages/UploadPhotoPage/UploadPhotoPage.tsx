import SectionTitle from '../../components/SectionTitle/SectionTitle';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function UploadPhotoPage() {
  usePageTitle('Upload your photo');

  return (
    <section className="container">
      <SectionTitle>Upload your photo</SectionTitle>
    </section>
  );
}
