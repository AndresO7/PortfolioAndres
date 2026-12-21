import { SceneMissing } from "../../components/SceneMissing";

export const metadata = { title: "404", robots: { index: false } };

export default function NotFound() {
  return <SceneMissing locale="es" />;
}
