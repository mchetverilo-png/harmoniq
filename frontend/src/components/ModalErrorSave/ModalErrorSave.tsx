import { useModalStore } from '../../stores/modal';
import { ButtonLink } from '../Button/Button';
import Modal from '../Modal/Modal';
import ModalActions from '../Modal/ModalActions';

/** Гість спробував зберегти статтю. */
export default function ModalErrorSave() {
  const closeModal = useModalStore((state) => state.closeModal);

  return (
    <Modal title="Error while saving" onClose={closeModal}>
      <p>To save this article, you need to authorize first</p>
      <ModalActions>
        <ButtonLink to="/login" variant="outline">
          Login
        </ButtonLink>
        <ButtonLink to="/register">Register</ButtonLink>
      </ModalActions>
    </Modal>
  );
}
