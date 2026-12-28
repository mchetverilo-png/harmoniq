import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { logOut } from '../../api/auth';
import { useModalStore } from '../../stores/modal';
import { useUserStore } from '../../stores/user';
import { Button } from '../Button/Button';
import Modal from '../Modal/Modal';
import ModalActions from '../Modal/ModalActions';

export default function LogoutModal() {
  const navigate = useNavigate();
  const closeModal = useModalStore((state) => state.closeModal);
  const clearUser = useUserStore((state) => state.clearUser);

  const { mutate, isPending } = useMutation({
    mutationFn: logOut,
    meta: { loader: true },
    // на клієнті виходимо, навіть якщо сервер відповів помилкою
    onSettled: async () => {
      await navigate('/login');
      clearUser();
      closeModal();
    },
  });

  return (
    <Modal title="Are you sure?" onClose={closeModal}>
      <p>We will miss you!</p>
      <ModalActions>
        <Button disabled={isPending} onClick={() => mutate()}>
          Log out
        </Button>
        <Button variant="outline" onClick={closeModal}>
          Cancel
        </Button>
      </ModalActions>
    </Modal>
  );
}
