import { CONCEPTS } from '../config/concepts';
import { AIIMS_MONITORING_SHEET_INPUT_2_FORM_UUID } from '../config/form-uuids';
import { useFormEncounter } from '../shared/hooks/useFormEncounter';

export interface AiimsMonitoringSheetInput2Data {
  hasData: boolean;
  encounterUuid?: string;
  encounterDatetime?: string;
  lmp?: string;
  ocp?: string;
  bmi?: string;
  medicalIllness?: string;
  tb?: string;
  indn?: string;
  agonistAntagonist?: string;
  consent?: string;
  pacDate?: string;
}

export const initialAiimsMonitoringSheetInput2Data: Readonly<AiimsMonitoringSheetInput2Data> =
  Object.freeze({
    hasData: false,
  });

export function useMonitoringSheetInput2(
  patientUuid: string | undefined,
  formUuid: string = AIIMS_MONITORING_SHEET_INPUT_2_FORM_UUID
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

  let data: AiimsMonitoringSheetInput2Data = { ...initialAiimsMonitoringSheetInput2Data };

  if (latestEncounter && encounterHasData) {
    data = {
      hasData: true,
      encounterUuid: latestEncounter.uuid,
      encounterDatetime: latestEncounter.encounterDatetime,
      lmp: getOptionalObsValue(CONCEPTS.lastMenstrualPeriod),
      ocp: getOptionalObsValue(CONCEPTS.monitoringSheetOcp),
      bmi: getOptionalObsValue(CONCEPTS.patientBmi),
      medicalIllness: getOptionalObsValue(CONCEPTS.monitoringSheetMedicalIllness),
      tb: getOptionalObsValue(CONCEPTS.monitoringSheetTb),
      indn: getOptionalObsValue(CONCEPTS.monitoringSheetIndn),
      agonistAntagonist: getOptionalObsValue(CONCEPTS.monitoringSheetAgonistAntagonist),
      consent: getOptionalObsValue(CONCEPTS.monitoringSheetConsent),
      pacDate: getOptionalObsValue(CONCEPTS.monitoringSheetPacDate),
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
