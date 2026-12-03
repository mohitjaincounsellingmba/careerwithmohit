import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: { absolute: "Free Duolingo Mock Test 2027 | CareerWithMohit" },
  alternates: {
    canonical: "https://www.careerwithmohit.online/tools/duolingo-mock-test/",
  },
  };

export default function MockTestRedirectPage() {
  redirect("/tools/duolingo-mock-test/");
}
