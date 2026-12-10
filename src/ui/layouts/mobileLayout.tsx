import MobileNavbar from "@/ui/components/mobileNavbar";

export default function MobileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col gap-4 p-5 pb-28">
      {children}
      <MobileNavbar />
    </div>
  );
}
