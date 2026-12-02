import { HackathonHeader } from "@/components/HackathonHeader";
import { ProblemSelectionPortal } from "@/components/ProblemSelectionPortal";

export default function HomePage() {
  return (
    <div
      className="flex min-h-screen flex-col bg-[#0B120E] text-[#E6EFEA]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.12) 0%, transparent 45%)",
      }}
    >
      <HackathonHeader />
      <ProblemSelectionPortal />
    </div>
  );
}
