// Adapted from MC2 UI (Generating Orb) by M. Taha / MC2 UI (mc2ui.dev)
// Source: https://www.mc2ui.dev/components/generating-orb
// Provenance/permission: credited; redistribution license not explicitly confirmed (see docs/THIRD_PARTY_LICENSES.md)
import * as React from "react";
import { GeneratingOrbCanvas } from "./generating-orb-utils/generating-orb-canvas";
import { GeneratingOrbCss } from "./generating-orb-utils/generating-orb-css";
import type { GeneratingOrbProps } from "./generating-orb-utils/types";

export * from "./generating-orb-utils/types";
export { GeneratingOrbCanvas, GeneratingOrbCss };

export function GeneratingOrb({
  renderer = "css",
  ...props
}: GeneratingOrbProps) {
  if (renderer === "canvas") {
    return <GeneratingOrbCanvas {...props} />;
  }
  return <GeneratingOrbCss {...props} />;
}

export default GeneratingOrb;
