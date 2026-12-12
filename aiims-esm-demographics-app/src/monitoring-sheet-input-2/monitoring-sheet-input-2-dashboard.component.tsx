import React from 'react';
import { useTranslation } from 'react-i18next';
import { FormDashboardShell } from '../shared/components';
import {
  AIIMS_MONITORING_SHEET_INPUT_2_FORM_UUID,
  AIIMS_MONITORING_SHEET_INPUT_2_FORM_NAME,
} from '../config/form-uuids';
import { useMonitoringSheetInput2 } from './monitoring-sheet-input-2.resource';
import { MonitoringSheetInput2Card } from './monitoring-sheet-input-2-card.component';

export interface MonitoringSheetInput2DashboardProps {
  patientUuid?: string;
  formUuid?: string;
}

export const MonitoringSheetInput2Dashboard: React.FC<MonitoringSheetInput2DashboardProps> = ({
  patientUuid,
  formUuid = AIIMS_MONITORING_SHEET_INPUT_2_FORM_UUID,
}) => {
  const { t } = useTranslation();
  const { data, isLoading, error, mutate } = useMonitoringSheetInput2(patientUuid, formUuid);

  return (
    <FormDashboardShell
      patientUuid={patientUuid}
      formUuid={formUuid}
      formName={AIIMS_MONITORING_SHEET_INPUT_2_FORM_NAME}
      encounterUuid={data?.encounterUuid}
      encounterDatetime={data?.encounterDatetime}
      hasData={Boolean(data?.hasData)}
      isLoading={isLoading}
      error={error}
      mutate={mutate}
      loadingDescription={t('loadingMonitoringSheetInput2', 'Loading AIIMS Visit: Monitoring Sheet - Input 2...')}
      emptyHeading={t('noRecordedMonitoringSheetInput2Encounter', 'No AIIMS Visit: Monitoring Sheet - Input 2 encounter recorded yet')}
      emptyDescription={t(
        'noMonitoringSheetInput2Body',
        'No clinical intake details have been submitted for this patient yet.'
      )}
      noRecordedText={t('noMonitoringSheetInput2Recorded', 'No AIIMS Visit: Monitoring Sheet - Input 2 recorded')}
      recordButtonText={t('recordMonitoringSheetInput2', 'Record AIIMS Visit: Monitoring Sheet - Input 2')}
      updateButtonText={t('updateMonitoringSheetInput2', 'Update AIIMS Visit: Monitoring Sheet - Input 2')}
    >
      <MonitoringSheetInput2Card data={data} />
    </FormDashboardShell>
  );
};

export default MonitoringSheetInput2Dashboard;
