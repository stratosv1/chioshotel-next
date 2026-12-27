// Βοήθεια για κάθε άσκηση (κλειδί: το src, «k101» για λυμένη περίπτωση, «d1» για απλή άσκηση)
// και για κάθε ερώτηση της Μάχης (κλειδί: το id της). Αρχεία ανά πίστα.
import { BATTLE_1 } from "./battle1";
import { BATTLE_2 } from "./battle2";
import { BATTLE_3 } from "./battle3";
import { BATTLE_4 } from "./battle4";
import { BATTLE_5 } from "./battle5";
import { BATTLE_BANK } from "./battleBank";
import { EX_1 } from "./pista1";
import { EX_2 } from "./pista2";
import { EX_3 } from "./pista3";
import { EX_4 } from "./pista4";
import { EX_5 } from "./pista5";
import { EX_POLLA } from "./pollaSomata";
import type { BattleHelp, ExHelp } from "./kit";

export type { BattleHelp, ExHelp } from "./kit";
export const EX_HELP: Record<string, ExHelp> = { ...EX_1, ...EX_2, ...EX_3, ...EX_4, ...EX_5, ...EX_POLLA };
export const BATTLE_HELP: Record<string, BattleHelp> = { ...BATTLE_1, ...BATTLE_2, ...BATTLE_3, ...BATTLE_4, ...BATTLE_5, ...BATTLE_BANK };
