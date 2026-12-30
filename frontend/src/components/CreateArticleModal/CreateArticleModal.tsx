import { useRef } from 'react';
import { useModalStore } from '../../stores/modal';
import ArticleForm from '../ArticleForm/ArticleForm';
import Modal from '../Modal/Modal';
import css from './CreateArticleModal.module.css';

export default function CreateArticleModal() {
  const closeModal = useModalStore((state) => state.closeModal);
  const isEdited = useRef(false);

  return (
    <Modal
      title="Create an article"
      className={css.modal}
      onClose={() => {
        // випадковий клік по фону не має стерти довгий текст
        if (
          !isEdited.current ||
          window.confirm('Close the form? Your article will not be saved')
        ) {
          closeModal();
        }
      }}
    >
      <ArticleForm
        onEdit={() => {
          isEdited.current = true;
        }}
      />
    </Modal>
  );
}
