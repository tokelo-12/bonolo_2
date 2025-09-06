import { KhulumaClient } from '@/app/khuluma-client';

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-dvh p-4 sm:p-6 md:p-8">
      <KhulumaClient />
    </main>
  );
}
