import { getHomeContent } from "@/lib/content";
import { StudioWorkspace } from "@/components/studio-workspace";
export default function HomePage() {
  const { metadata, markdown } = getHomeContent();
  return <StudioWorkspace metadata={metadata} initialMarkdown={markdown} />;
}
