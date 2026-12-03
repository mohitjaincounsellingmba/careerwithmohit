import { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Admin Leads Dashboard | CareerWithMohit" },
  robots: {
    index: false,
    follow: false,
  }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
