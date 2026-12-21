import { notFound } from "next/navigation";

/** Any address nothing else matched: render this language's 404. */
export default function Rest() {
  notFound();
}
