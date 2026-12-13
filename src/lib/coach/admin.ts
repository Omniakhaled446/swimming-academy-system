// Data that will come from the Admin. These are temporary values until then.

import { GROUPS } from "@/components/swimmer/swimmerData";

// The groups the Admin assigned to the coach (currently all of them)
export const ADMIN_GROUP_IDS = GROUPS.map((group) => group.id);

// Price of one hour in EGP (temporary)
export const HOURLY_RATE = 100;

export const myGroups = GROUPS.filter((g) => ADMIN_GROUP_IDS.includes(g.id));
