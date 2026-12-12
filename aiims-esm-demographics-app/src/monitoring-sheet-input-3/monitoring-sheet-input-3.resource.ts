import { CONCEPTS } from '../config/concepts';
import { AIIMS_MONITORING_SHEET_INPUT_3_FORM_UUID } from '../config/form-uuids';
import { formatObsValue, useFormEncounter } from '../shared/hooks/useFormEncounter';
import type { ObsItem } from '../shared/types';

export interface MonitoringSheetDrugEntry {
  id: string;
  medication?: string;
  dosage?: string;
  date?: string;
  day?: string;
}

export interface MonitoringSheetDayGroup {
  id: string;
  encounterUuid: string;
  dayLabel: string;
  dayNumber: number;
  date?: string;
  medications: MonitoringSheetDrugEntry[];
}

export interface AiimsMonitoringSheetInput3Data {
  hasData: boolean;
  encounterUuid?: string;
  encounterDatetime?: string;
  dayGroups: MonitoringSheetDayGroup[];
}

export const initialAiimsMonitoringSheetInput3Data: Readonly<AiimsMonitoringSheetInput3Data> =
  Object.freeze({
    hasData: false,
    dayGroups: [],
  });

function parseDayNumber(dayLabel?: string): number {
  if (!dayLabel) return Number.POSITIVE_INFINITY;
  const match = dayLabel.match(/(\d+)/);
  if (!match) return Number.POSITIVE_INFINITY;
  const parsed = Number(match[1]);
  return Number.isNaN(parsed) ? Number.POSITIVE_INFINITY : parsed;
}

function findObsValue(obsList: ObsItem[], conceptUuid: string): string | undefined {
  const obs = obsList.find(o => o.concept?.uuid === conceptUuid);
  const val = obs ? formatObsValue(obs.value) : '';
  return val && val.trim().length > 0 ? val : undefined;
}

export function useMonitoringSheetInput3(
  patientUuid: string | undefined,
  formUuid: string = AIIMS_MONITORING_SHEET_INPUT_3_FORM_UUID
) {
  const {
    latestEncounter,
    encounters,
    hasData: encounterHasData,
    isLoading,
    error,
    mutate,
  } = useFormEncounter(patientUuid, formUuid);

  let data: AiimsMonitoringSheetInput3Data = { ...initialAiimsMonitoringSheetInput3Data };

  if (latestEncounter && encounterHasData && encounters.length > 0) {
    const groupMap = new Map<string, MonitoringSheetDayGroup>();

    for (const enc of encounters) {
      const obsList = enc.obs ?? [];
      const topLevelDay =
        findObsValue(obsList, CONCEPTS.monitoringSheetDay) ||
        findObsValue(obsList, CONCEPTS.monitoringSheetDrugDay);
      const topLevelDate = findObsValue(obsList, CONCEPTS.monitoringSheetDrugDate);

      const groupObsList = obsList.filter(
        o =>
          o.concept?.uuid === CONCEPTS.monitoringSheetDrugEntryGroup &&
          Array.isArray(o.groupMembers) &&
          o.groupMembers.length > 0
      );

      for (let idx = 0; idx < groupObsList.length; idx++) {
        const groupObs = groupObsList[idx];
        const members = groupObs.groupMembers ?? [];
        const medication = findObsValue(members, CONCEPTS.monitoringSheetDrugMedication);
        const dosage = findObsValue(members, CONCEPTS.monitoringSheetDrugDosage);
        const memberDate = findObsValue(members, CONCEPTS.monitoringSheetDrugDate);
        const memberDay =
          findObsValue(members, CONCEPTS.monitoringSheetDay) ||
          findObsValue(members, CONCEPTS.monitoringSheetDrugDay);

        const resolvedDayRaw = topLevelDay || memberDay;
        const dayNumber = parseDayNumber(resolvedDayRaw);
        const dayLabel = resolvedDayRaw
          ? /^day\s+/i.test(resolvedDayRaw)
            ? resolvedDayRaw
            : `Day ${resolvedDayRaw}`
          : 'Day';
        const resolvedDate = topLevelDate || memberDate;

        const groupKey = `${dayNumber}-${resolvedDate || ''}-${enc.uuid}`;
        let group = groupMap.get(groupKey);
        if (!group) {
          group = {
            id: groupKey,
            encounterUuid: enc.uuid,
            dayLabel,
            dayNumber,
            date: resolvedDate,
            medications: [],
          };
          groupMap.set(groupKey, group);
        }

        group.medications.push({
          id: groupObs.uuid || `${enc.uuid}-med-${idx}`,
          medication,
          dosage,
          date: resolvedDate,
          day: resolvedDayRaw,
        });
      }

      // Handle encounters where Day/Date were recorded without medication rows
      if (groupObsList.length === 0 && (topLevelDay || topLevelDate)) {
        const dayNumber = parseDayNumber(topLevelDay);
        const dayLabel = topLevelDay
          ? /^day\s+/i.test(topLevelDay)
            ? topLevelDay
            : `Day ${topLevelDay}`
          : 'Day';
        const groupKey = `${dayNumber}-${topLevelDate || ''}-${enc.uuid}`;
        if (!groupMap.has(groupKey)) {
          groupMap.set(groupKey, {
            id: groupKey,
            encounterUuid: enc.uuid,
            dayLabel,
            dayNumber,
            date: topLevelDate,
            medications: [],
          });
        }
      }
    }

    const dayGroups = Array.from(groupMap.values()).sort((a, b) => {
      if (a.dayNumber !== b.dayNumber) {
        return a.dayNumber - b.dayNumber;
      }
      const timeA = a.date ? new Date(a.date).getTime() : Number.POSITIVE_INFINITY;
      const timeB = b.date ? new Date(b.date).getTime() : Number.POSITIVE_INFINITY;
      const validA = Number.isNaN(timeA) ? Number.POSITIVE_INFINITY : timeA;
      const validB = Number.isNaN(timeB) ? Number.POSITIVE_INFINITY : timeB;
      return validA - validB;
    });

    data = {
      hasData: true,
      encounterUuid: latestEncounter.uuid,
      encounterDatetime: latestEncounter.encounterDatetime,
      dayGroups,
    };
  }

  return {
    data,
    latestEncounter,
    encounters,
    isLoading,
    error,
    mutate,
  };
}
