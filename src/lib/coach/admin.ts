// Data that will come from the Admin. These are temporary values until then.

import { GROUPS } from "@/components/swimmer/swimmerData";

// TODO (database): the coach must only see the groups assigned to them,
// i.e. training_groups where coach_id = the logged-in coach.
// Until then every group is returned.
export const ADMIN_GROUP_IDS = GROUPS.map((group) => group.id);

// TODO (database): read this from academy_settings (price of one hour in EGP).
// Hardcoded until then.
// NOTE: Data model v2.1 pays coaches per completed session, not per hour.
// Confirm the final rule with the leader.
export const HOURLY_RATE = 100;

export const myGroups = GROUPS.filter((g) => ADMIN_GROUP_IDS.includes(g.id));
