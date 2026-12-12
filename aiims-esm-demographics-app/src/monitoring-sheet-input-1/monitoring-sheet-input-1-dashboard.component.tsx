import React from 'react';
import { useTranslation } from 'react-i18next';
import { usePatient } from '@openmrs/esm-framework';
import { FormDashboardShell } from '../shared/components';
import {
  AIIMS_MONITORING_SHEET_INPUT_1_FORM_UUID,
  AIIMS_MONITORING_SHEET_INPUT_1_FORM_NAME,
} from '../config/form-uuids';
import type { PatientResource } from '../shared/types';
import { useMonitoringSheetInput1 } from './monitoring-sheet-input-1.resource';
import { MonitoringSheetInput1Card } from './monitoring-sheet-input-1-card.component';

export interface MonitoringSheetInput1DashboardProps {
  patientUuid?: string;
  formUuid?: string;
}

export const MonitoringSheetInput1Dashboard: React.FC<MonitoringSheetInput1DashboardProps> = ({
  patientUuid: propPatientUuid,
  formUuid = AIIMS_MONITORING_SHEET_INPUT_1_FORM_UUID,
}) => {
  const { t } = useTranslation();
  const { patient, patientUuid: contextPatientUuid } = usePatient(propPatientUuid);
  const patientUuid = propPatientUuid || contextPatientUuid;

  const { data, isLoading, error, mutate } = useMonitoringSheetInput1(
    patientUuid,
    patient as PatientResource | null,
    formUuid
  );

  return (
    <FormDashboardShell
      patientUuid={patientUuid}
      formUuid={formUuid}
      formName={AIIMS_MONITORING_SHEET_INPUT_1_FORM_NAME}
      encounterUuid={data?.encounterUuid}
      encounterDatetime={data?.encounterDatetime}
      hasData={Boolean(data?.hasData)}
      isLoading={isLoading}
      error={error}
      mutate={mutate}
      loadingDescription={t(
        'loadingMonitoringSheetInput1',
        'Loading Monitoring Sheet - Input 1...'
      )}
      emptyHeading={t(
        'noRecordedMonitoringSheetInput1Encounter',
        'No AIIMS Visit: Monitoring Sheet - Input 1 encounter recorded yet'
      )}
      emptyDescription={t(
        'noMonitoringSheetInput1Body',
        'No clinical intake details have been submitted for this patient yet.'
      )}
      noRecordedText={t(
        'noMonitoringSheetInput1Recorded',
        'No Monitoring Sheet - Input 1 recorded'
      )}
      recordButtonText={t('recordMonitoringSheetInput1', 'Record Monitoring Sheet - Input 1')}
      updateButtonText={t('updateMonitoringSheetInput1', 'Update Monitoring Sheet - Input 1')}
    >
      <MonitoringSheetInput1Card data={data} />
    </FormDashboardShell>
  );
};

export default MonitoringSheetInput1Dashboard;
