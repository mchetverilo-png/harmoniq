import { lazy, Suspense, useEffect } from 'react';
import { useLocation } from 'react-router';
import { useModalStore } from '../../stores/modal';
import { Spinner } from '../Loader/Loader';
import LogoutModal from '../LogoutModal/LogoutModal';
import ModalErrorSave from '../ModalErrorSave/ModalErrorSave';

// форми з перевірками важкі, а потрібні не всім
const CreateArticleModal = lazy(
  () => import('../CreateArticleModal/CreateArticleModal'),
);

const UserModal = lazy(() => import('../UserModal/UserModal'));

function CurrentModal() {
  const modal = useModalStore((state) => state.modal);

  switch (modal) {
    case 'logout':
      return <LogoutModal />;
    case 'save-error':
      return <ModalErrorSave />;
    case 'subscribe-error':
      return (
        <ModalErrorSave
          title="Error while subscribing"
          text="To follow this author, you need to authorize first"
        />
      );
    case 'create-article':
      return <CreateArticleModal />;
    case 'profile':
      return <UserModal />;
    default:
      return null;
  }
}

/** Показує модалку, яку просить стан застосунку. */
export default function Modals() {
  const closeModal = useModalStore((state) => state.closeModal);
  const { pathname } = useLocation();

  // перехід на іншу сторінку закриває модалку
  useEffect(() => closeModal, [pathname, closeModal]);

  return (
    <Suspense fallback={<Spinner />}>
      <CurrentModal />
    </Suspense>
  );
}
