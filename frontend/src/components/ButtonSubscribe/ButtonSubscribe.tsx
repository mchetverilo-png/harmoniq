import {
  getSubscriptionIds,
  subscribe,
  unsubscribe,
} from '../../api/subscriptions';
import { useToggle } from '../../hooks/useToggle';
import { Button } from '../Button/Button';

const subscriptions = {
  name: 'subscriptions',
  getIds: getSubscriptionIds,
  add: subscribe,
  remove: unsubscribe,
  guestModal: 'subscribe-error',
} as const;

export default function ButtonSubscribe({ authorId }: { authorId: string }) {
  const { isOn, isPending, isDisabled, toggle } = useToggle(
    authorId,
    subscriptions,
  );

  return (
    <Button
      variant={isOn ? 'outline' : 'filled'}
      disabled={isDisabled}
      aria-busy={isPending}
      onClick={toggle}
    >
      {isOn ? 'Unsubscribe' : 'Subscribe'}
    </Button>
  );
}
