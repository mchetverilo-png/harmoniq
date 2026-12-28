import { Button } from '../Button/Button';
import Message from '../Message/Message';

export default function ErrorPage() {
  return (
    <main>
      <Message
        title="Something went wrong"
        text="The page did not load. Check your connection and try again."
      >
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </Message>
    </main>
  );
}
