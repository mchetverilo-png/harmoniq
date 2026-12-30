import { useModalStore } from '../../stores/modal';
import { ButtonLink } from '../Button/Button';
import Modal from '../Modal/Modal';
import ModalActions from '../Modal/ModalActions';

interface ModalErrorSaveProps {
  title?: string;
  text?: string;
}

/** Гість спробував зробити те, для чого потрібен акаунт. */
export default function ModalErrorSave({
  title = 'Error while saving',
  text = 'To save this article, you need to authorize first',
}: ModalErrorSaveProps) {
  const closeModal = useModalStore((state) => state.closeModal);

  return (
    <Modal title={title} onClose={closeModal}>
      <p>{text}</p>
      <ModalActions>
        <ButtonLink to="/login" variant="outline">
          Login
        </ButtonLink>
        <ButtonLink to="/register">Register</ButtonLink>
      </ModalActions>
    </Modal>
  );
}
