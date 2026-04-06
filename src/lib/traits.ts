import type { TraitProfile } from "@/lib/types";

export const traitAxes = [
  {
    key: "kindToCold",
    label: "Kind to cold",
    leftLabel: "Kind",
    rightLabel: "Cold",
  },
  {
    key: "emotionalToLogical",
    label: "Emotional to logical",
    leftLabel: "Emotional",
    rightLabel: "Logical",
  },
  {
    key: "confidentToInsecure",
    label: "Confident to insecure",
    leftLabel: "Confident",
    rightLabel: "Insecure",
  },
] as const satisfies ReadonlyArray<{
  key: keyof TraitProfile;
  label: string;
  leftLabel: string;
  rightLabel: string;
}>;

function clampTrait(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function defaultTraitProfile(): TraitProfile {
  return {
    kindToCold: 50,
    emotionalToLogical: 50,
    confidentToInsecure: 50,
  };
}

export function normalizeTraitProfile(
  traits?: Partial<TraitProfile> | null,
): TraitProfile {
  const defaults = defaultTraitProfile();

  return {
    kindToCold: clampTrait(traits?.kindToCold ?? defaults.kindToCold),
    emotionalToLogical: clampTrait(
      traits?.emotionalToLogical ?? defaults.emotionalToLogical,
    ),
    confidentToInsecure: clampTrait(
      traits?.confidentToInsecure ?? defaults.confidentToInsecure,
    ),
  };
}

export function describeTraitBalance(
  value: number,
  leftLabel: string,
  rightLabel: string,
) {
  if (value <= 35) {
    return leftLabel;
  }

  if (value >= 65) {
    return rightLabel;
  }

  return "Balanced";
}
