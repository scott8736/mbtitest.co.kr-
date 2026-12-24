import type { TestSeedCopy } from "../trend-tests";
import { seeds as c1 } from "./c1";
import { seeds as c2 } from "./c2";
import { seeds as c3 } from "./c3";
import { seeds as c4 } from "./c4";
import { seeds as c5 } from "./c5";
import { seeds as c6 } from "./c6";
import { seeds as c7 } from "./c7";
import { seeds as c8 } from "./c8";
import { seeds as c9 } from "./c9";

/** meta.ts 의 표와 같은 순서. tests/scheduled-tests.test.mjs 가 어긋남을 막는다 */
export const scheduledSeeds: TestSeedCopy[] = [...c1, ...c2, ...c3, ...c4, ...c5, ...c6, ...c7, ...c8, ...c9];
