import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useModalStore } from '../../stores/modal';
import LogoutModal from '../LogoutModal/LogoutModal';

/** Показує модалку, яку просить стан застосунку. */
export default function Modals() {
  const { modal, closeModal } = useModalStore();
  const { pathname } = useLocation();

  // перехід на іншу сторінку закриває модалку
  useEffect(() => closeModal, [pathname, closeModal]);

  switch (modal) {
    case 'logout':
      return <LogoutModal />;
    default:
      return null;
  }
}
