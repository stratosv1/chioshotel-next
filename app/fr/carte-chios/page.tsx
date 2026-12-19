import type { Metadata } from "next";
import { buildChiosMapMetadata, ChiosMapPage } from "@/components/chios/ChiosMapPage";
import "../../chios/chios-map/chios-map.css";

export function generateMetadata(): Metadata {
  return buildChiosMapMetadata("fr");
}

export default function Page() {
  return <ChiosMapPage locale="fr" />;
}
