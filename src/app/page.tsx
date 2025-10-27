import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Baby, Calendar, Share2, Bell } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">KidDay</h1>
          <Link href="/signin">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="container flex flex-col items-center justify-center px-4 py-24 text-center">
          <div className="max-w-3xl space-y-6">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Track your child&apos;s day, together
            </h2>
            <p className="text-xl text-gray-600">
              Share daily activities, meals, sleep, and health with all caregivers.
              Simple, secure, and always in sync.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/signin">
                <Button size="lg" className="w-full sm:w-auto">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t bg-gray-50 py-24">
          <div className="container px-4">
            <h3 className="mb-12 text-center text-3xl font-bold">Features</h3>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 rounded-full bg-blue-100 p-3">
                  <Baby className="h-6 w-6 text-blue-600" />
                </div>
                <h4 className="mb-2 font-semibold">Multi-Child Support</h4>
                <p className="text-sm text-gray-600">
                  Track multiple children in one place
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 rounded-full bg-green-100 p-3">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
                <h4 className="mb-2 font-semibold">Daily Timeline</h4>
                <p className="text-sm text-gray-600">
                  View all activities in chronological order
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 rounded-full bg-purple-100 p-3">
                  <Share2 className="h-6 w-6 text-purple-600" />
                </div>
                <h4 className="mb-2 font-semibold">Easy Sharing</h4>
                <p className="text-sm text-gray-600">
                  Share access with temporary links
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 rounded-full bg-orange-100 p-3">
                  <Bell className="h-6 w-6 text-orange-600" />
                </div>
                <h4 className="mb-2 font-semibold">Smart Reminders</h4>
                <p className="text-sm text-gray-600">
                  Daily summaries and medication alerts
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="container flex flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <p className="text-sm text-gray-600">
            2025 KidDay. GDPR compliant, EU hosted.
          </p>
          <div className="flex gap-4">
            <Link href="/privacy" className="text-sm text-gray-600 hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="text-sm text-gray-600 hover:underline">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
