import type { Metadata } from "next";
import { buildChiosMapMetadata, ChiosMapPage } from "@/components/chios/ChiosMapPage";
import "./chios-map.css";

export function generateMetadata(): Metadata {
  return buildChiosMapMetadata("en");
}

export default function Page() {
  return <ChiosMapPage locale="en" />;
}
