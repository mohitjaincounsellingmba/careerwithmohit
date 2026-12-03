import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: { absolute: "Free MAT Mock Test 2027 | CareerWithMohit" },
  alternates: {
    canonical: "https://www.careerwithmohit.online/tools/mat-mock-test/",
  },
  };

export default function MockTestRedirectPage() {
  redirect("/tools/mat-mock-test/");
}
