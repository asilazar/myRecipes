import { cookies } from "next/headers";
import { DEFAULT_UNITS, UNITS_COOKIE, isUnitSystem, type UnitSystem } from "./scale";

// The visitor's chosen units for ingredient amounts, from the "units" cookie.
export async function getUnits(): Promise<UnitSystem> {
  const store = await cookies();
  const v = store.get(UNITS_COOKIE)?.value;
  return isUnitSystem(v) ? v : DEFAULT_UNITS;
}
