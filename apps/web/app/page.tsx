// Redirect the root route to the dashboard.  Next.js automatically
// resolves this file as the default page at `/`.
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/dashboard');
}
