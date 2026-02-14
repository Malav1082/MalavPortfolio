import SceneLoader from "@/components/3d/SceneLoader";
import Overlay from "@/components/ui/Overlay";
import ScrollDriver from "@/components/ScrollDriver";

const SCROLL_JOURNEY_VH = 1000;

export default function Home() {
  return (
    <>
      <ScrollDriver />
      <main
        className="relative w-full"
        style={{ height: `${SCROLL_JOURNEY_VH}vh` }}
      >
        <div className="fixed inset-0 w-full h-screen z-0">
          <SceneLoader />
        </div>
        <div className="fixed inset-0 w-full h-screen z-10">
          <Overlay />
        </div>
      </main>
    </>
  );
}
