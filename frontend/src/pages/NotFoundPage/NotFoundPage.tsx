import { ButtonLink } from '../../components/Button/Button';
import Message from '../../components/Message/Message';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Page not found');

  return (
    <Message title="Page not found" text="There is nothing at this address.">
      <ButtonLink to="/">Go to the main page</ButtonLink>
    </Message>
  );
}
