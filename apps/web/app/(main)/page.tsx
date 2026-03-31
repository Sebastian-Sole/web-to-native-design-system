import { Feed } from "@/components/feed";

export default function HomePage() {
  return (
    <div className="w-full">
      <div className="sticky top-0 z-10 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-md">
        <h1 className="text-lg font-bold">Home</h1>
      </div>
      <Feed />
    </div>
  );
}
