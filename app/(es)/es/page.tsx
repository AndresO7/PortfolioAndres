import { Reel } from "../../components/Reel";
import { homeMetadata } from "../../lib/seo";

export const metadata = homeMetadata("es");

export default function Page() {
  return <Reel locale="es" />;
}
