import { CONCEPTS } from '../config/concepts';
import { AIIMS_MONITORING_SHEET_INPUT_1_FORM_UUID } from '../config/form-uuids';
import { useFormEncounter } from '../shared/hooks/useFormEncounter';
import {
  getPatientAge,
  getPatientDisplayName,
  getPatientIvfNumber,
} from '../shared/utils/patient-attributes';
import type { PatientResource } from '../shared/types';

export interface AiimsMonitoringSheetInput1Data {
  hasData: boolean;
  encounterUuid?: string;
  encounterDatetime?: string;
  patientName?: string;
  patientAge?: string;
  ivfNo?: string;
  date?: string;
  attempt?: string;
  factor?: string;
  ivfIcsi?: string;
}

export const initialAiimsMonitoringSheetInput1Data: Readonly<AiimsMonitoringSheetInput1Data> =
  Object.freeze({
    hasData: false,
  });

export function useMonitoringSheetInput1(
  patientUuid: string | undefined,
  patientObj?: PatientResource | null,
  formUuid: string = AIIMS_MONITORING_SHEET_INPUT_1_FORM_UUID
) {
  const {
    latestEncounter,
    encounters,
    hasData: encounterHasData,
    isLoading,
    error,
    mutate,
    getOptionalObsValue,
  } = useFormEncounter(patientUuid, formUuid);

  const patientName = getPatientDisplayName(patientObj) || undefined;
  const patientAge = getPatientAge(patientObj) || undefined;
  const ivfNo = getPatientIvfNumber(patientObj) || undefined;

  let data: AiimsMonitoringSheetInput1Data = {
    ...initialAiimsMonitoringSheetInput1Data,
    patientName,
    patientAge,
    ivfNo,
  };

  if (latestEncounter && encounterHasData) {
    data = {
      hasData: true,
      encounterUuid: latestEncounter.uuid,
      encounterDatetime: latestEncounter.encounterDatetime,
      patientName,
      patientAge,
      ivfNo,
      date: getOptionalObsValue(CONCEPTS.monitoringSheetDate),
      attempt: getOptionalObsValue(CONCEPTS.monitoringSheetAttempt),
      factor: getOptionalObsValue(CONCEPTS.monitoringSheetFactor),
      ivfIcsi: getOptionalObsValue(CONCEPTS.monitoringSheetIvfIcsi),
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
