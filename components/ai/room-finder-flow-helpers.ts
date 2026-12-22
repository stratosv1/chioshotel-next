export type TurnPace = "normal" | "quick";

// A reacted-to message: the like lands, then the typing dots, then the reply.
export const REACTION_TIMING = { min: 900, spread: 400, beforeDots: 200, dots: 500 };

export const TURN_TIMING: Record<TurnPace, { reaction: number; after: number }> = {
  normal: { reaction: 650, after: 170 },
  quick: { reaction: 420, after: 130 },
};
