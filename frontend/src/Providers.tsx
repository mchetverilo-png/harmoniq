import type { QueryClient } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Toaster } from 'react-hot-toast';
import Loader from './components/Loader/Loader';

interface ProvidersProps {
  queryClient: QueryClient;
  children: ReactNode;
}

export default function Providers({ queryClient, children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* поза #root, бо модалка робить його неактивним */}
      {createPortal(
        <>
          <Loader />
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: 'var(--color-page)',
                color: 'var(--color-text)',
              },
              success: { iconTheme: iconTheme('var(--color-accent)') },
              error: { iconTheme: iconTheme('var(--color-error)') },
            }}
          />
        </>,
        document.body,
      )}
    </QueryClientProvider>
  );
}

const iconTheme = (primary: string) => ({
  primary,
  secondary: 'var(--color-page)',
});
