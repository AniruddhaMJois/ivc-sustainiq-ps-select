import { HackathonHeader } from "@/components/HackathonHeader";
import { ProblemSelectionPortal } from "@/components/ProblemSelectionPortal";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <HackathonHeader />
      <ProblemSelectionPortal />
    </div>
  );
}
