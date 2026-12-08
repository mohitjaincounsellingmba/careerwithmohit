import { Suspense } from "react";
import { getSortedPostsData } from "@/lib/markdown";
import { getAllColleges } from "@/lib/colleges";
import { TOTAL_COLLEGES_COUNT } from "@/lib/collegeStats";
import { SearchResults } from "@/components/SearchResults";

export const metadata = {
  title: { absolute: "Search Colleges & Admissions Insights | CareerWithMohit" },
  description: `Search ${TOTAL_COLLEGES_COUNT} colleges, cutoffs, placements, and expert admission guidance on CareerWithMohit.`,
  alternates: { canonical: "https://www.careerwithmohit.online/search/" },
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  const posts = getSortedPostsData()
    .filter((p) => !p.noindex)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      date: p.date,
      description: p.description ? p.description.slice(0, 180) : "",
      keywords: Array.isArray(p.keywords) ? p.keywords.slice(0, 5) : [],
      category: p.category,
    }));
  const colleges = getAllColleges();

  return (
    <Suspense fallback={<main className="min-h-screen bg-slate-50 text-center py-20 font-bold text-slate-500">Loading search results…</main>}>
      <SearchResults posts={posts} colleges={colleges} />
    </Suspense>
  );
}
