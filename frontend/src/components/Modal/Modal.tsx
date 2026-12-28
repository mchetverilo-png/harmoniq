import type { ReactNode } from 'react';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../Icon/Icon';
import css from './Modal.module.css';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

export default function Modal({
  title,
  onClose,
  children,
  className = '',
}: ModalProps) {
  const titleId = useId();
  const dialog = useRef<HTMLDivElement>(null);
  // щоб нова функція від батька не перезапускала ефект і не збивала фокус
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const root = document.getElementById('root');
    const previous = document.activeElement;
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') close.current();
    };

    // сторінка під модалкою не прокручується і не отримує фокус
    root?.setAttribute('inert', '');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    dialog.current?.focus();

    return () => {
      root?.removeAttribute('inert');
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  return createPortal(
    <div className={css.layer}>
      {/* з клавіатури модалку закривають Escape і хрестик */}
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div className={css.backdrop} data-testid="backdrop" onClick={onClose} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`${css.modal} ${className}`}
      >
        <button
          type="button"
          className={css.close}
          aria-label="Close"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
        <h2 id={titleId} className={css.title}>
          {title}
        </h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
