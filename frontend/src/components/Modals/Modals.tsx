import { lazy, Suspense, useEffect } from 'react';
import { useLocation } from 'react-router';
import { useModalStore } from '../../stores/modal';
import { Spinner } from '../Loader/Loader';
import LogoutModal from '../LogoutModal/LogoutModal';
import ModalErrorSave from '../ModalErrorSave/ModalErrorSave';

// форма з перевірками важка, а потрібна не всім
const CreateArticleModal = lazy(
  () => import('../CreateArticleModal/CreateArticleModal'),
);

/** Показує модалку, яку просить стан застосунку. */
export default function Modals() {
  const { modal, closeModal } = useModalStore();
  const { pathname } = useLocation();

  // перехід на іншу сторінку закриває модалку
  useEffect(() => closeModal, [pathname, closeModal]);

  switch (modal) {
    case 'logout':
      return <LogoutModal />;
    case 'save-error':
      return <ModalErrorSave />;
    case 'create-article':
      return (
        <Suspense fallback={<Spinner />}>
          <CreateArticleModal />
        </Suspense>
      );
    default:
      return null;
  }
}
