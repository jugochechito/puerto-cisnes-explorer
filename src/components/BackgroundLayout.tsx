import heroImg from "@/assets/hero-cisnes.jpg";

export default function BackgroundLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen relative">
      <img
        src={heroImg}
        alt=""
        className="fixed inset-0 w-full h-full object-cover z-0"
        aria-hidden="true"
      />
      <div className="fixed inset-0 bg-background/75 z-0" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
