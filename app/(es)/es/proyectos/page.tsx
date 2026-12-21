import { IndexPage } from "../../../components/pages/IndexPage";
import { pageMetadata } from "../../../lib/seo";

export const metadata = pageMetadata("es", "index");

export default function Page() {
  return <IndexPage locale="es" />;
}
