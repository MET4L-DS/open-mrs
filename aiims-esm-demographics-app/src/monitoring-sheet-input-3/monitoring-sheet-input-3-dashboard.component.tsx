import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { launchWorkspace2, usePatient } from '@openmrs/esm-framework';
import { FormDashboardShell } from '../shared/components';
import {
  AIIMS_MONITORING_SHEET_INPUT_3_FORM_UUID,
  AIIMS_MONITORING_SHEET_INPUT_3_FORM_NAME,
} from '../config/form-uuids';
import { useMonitoringSheetInput3 } from './monitoring-sheet-input-3.resource';
import { MonitoringSheetInput3Card } from './monitoring-sheet-input-3-card.component';

export interface MonitoringSheetInput3DashboardProps {
  patientUuid?: string;
  formUuid?: string;
}

export const MonitoringSheetInput3Dashboard: React.FC<MonitoringSheetInput3DashboardProps> = ({
  patientUuid: propPatientUuid,
  formUuid = AIIMS_MONITORING_SHEET_INPUT_3_FORM_UUID,
}) => {
  const { t } = useTranslation();
  const { patient, patientUuid: contextPatientUuid } = usePatient(propPatientUuid);
  const patientUuid = propPatientUuid || contextPatientUuid;

  const { data, isLoading, error, mutate } = useMonitoringSheetInput3(patientUuid, formUuid);

  const handleEditEncounter = useCallback(
    (encounterUuid: string) => {
      launchWorkspace2('patient-form-entry-workspace', {
        workspaceTitle: AIIMS_MONITORING_SHEET_INPUT_3_FORM_NAME,
        form: {
          uuid: formUuid,
          name: AIIMS_MONITORING_SHEET_INPUT_3_FORM_NAME,
          display: AIIMS_MONITORING_SHEET_INPUT_3_FORM_NAME,
        },
        encounterUuid,
        patientUuid,
        patient,
        additionalProps: {
          mode: 'edit',
          formSessionIntent: '*',
          openClinicalFormsWorkspaceOnFormClose: false,
        },
      });
    },
    [formUuid, patientUuid, patient]
  );

  return (
    <FormDashboardShell
      patientUuid={patientUuid}
      formUuid={formUuid}
      formName={AIIMS_MONITORING_SHEET_INPUT_3_FORM_NAME}
      encounterUuid={data?.encounterUuid}
      encounterDatetime={data?.encounterDatetime}
      hasData={Boolean(data?.hasData)}
      isLoading={isLoading}
      error={error}
      mutate={mutate}
      allowAddNew={true}
      loadingDescription={t(
        'loadingMonitoringSheetInput3',
        'Loading Monitoring Sheet - Input 3...'
      )}
      emptyHeading={t(
        'noRecordedMonitoringSheetInput3Encounter',
        'No AIIMS Visit: Monitoring Sheet - Input 3 encounter recorded yet'
      )}
      emptyDescription={t(
        'noMonitoringSheetInput3Body',
        'No clinical intake details have been submitted for this patient yet.'
      )}
      noRecordedText={t(
        'noMonitoringSheetInput3Recorded',
        'No Monitoring Sheet - Input 3 recorded'
      )}
      recordButtonText={t('addMonitoringSheetInput3Entry', 'Add Entry')}
      updateButtonText={t(
        'updateMonitoringSheetInput3',
        'Update Monitoring Sheet - Input 3'
      )}
    >
      <MonitoringSheetInput3Card data={data} onEditEncounter={handleEditEncounter} />
    </FormDashboardShell>
  );
};

export default MonitoringSheetInput3Dashboard;
