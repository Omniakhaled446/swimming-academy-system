import { SwimmerProfileProvider } from "@/components/swimmer/SwimmerProfileContext";

export default function SwimmerRootLayout({ children }: { children: React.ReactNode }) {
  return <SwimmerProfileProvider>{children}</SwimmerProfileProvider>;
}