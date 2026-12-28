import { Navigate } from 'react-router';
import AuthCard from '../../components/AuthCard/AuthCard';
import UploadForm from '../../components/UploadForm/UploadForm';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useRegistrationStore } from '../../stores/registration';

export default function UploadPhotoPage() {
  usePageTitle('Upload your photo');
  const values = useRegistrationStore((state) => state.values);

  // без даних з першого кроку реєструвати нікого
  if (!values) return <Navigate to="/register" replace />;

  return (
    <AuthCard title="Upload your photo" closeTo="/register">
      <UploadForm values={values} />
    </AuthCard>
  );
}
