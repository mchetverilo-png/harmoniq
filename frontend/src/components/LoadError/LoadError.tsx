import { ApiError } from '../../api/http';
import NotFoundPage from '../../pages/NotFoundPage/NotFoundPage';
import { Button } from '../Button/Button';
import Message from '../Message/Message';

interface LoadErrorProps {
  error: Error;
  onRetry: () => void;
}

/** Замість сторінки, головний запис якої не завантажився. */
export default function LoadError({ error, onRetry }: LoadErrorProps) {
  if (error instanceof ApiError && error.status === 404) {
    return <NotFoundPage />;
  }

  return (
    <Message title="Something went wrong" text={error.message}>
      <Button onClick={onRetry}>Try again</Button>
    </Message>
  );
}
