import { Reel } from "../components/Reel";
import { homeMetadata } from "../lib/seo";

export const metadata = homeMetadata("en");

export default function Page() {
  return <Reel locale="en" />;
}
