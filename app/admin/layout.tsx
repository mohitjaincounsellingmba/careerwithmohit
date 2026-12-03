import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Admin Panel | CareerWithMohit" },
  description: "Administrative dashboard and analytics.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
