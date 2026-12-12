import React from 'react';
import { useTranslation } from 'react-i18next';
import { Tag } from '@carbon/react';
import { ReportData } from '@carbon/react/icons';
import { formatDate } from '@openmrs/esm-framework';
import { ObservationCard, type ObservationRow } from '../shared/components';
import type { AiimsMonitoringSheetInput1Data } from './monitoring-sheet-input-1.resource';

export interface MonitoringSheetInput1CardProps {
  data: AiimsMonitoringSheetInput1Data | null | undefined;
}

export const MonitoringSheetInput1Card: React.FC<MonitoringSheetInput1CardProps> = ({ data }) => {
  const { t } = useTranslation();

  const formattedDate = React.useMemo(() => {
    if (!data?.date) return undefined;
    const dateObj = new Date(data.date);
    if (Number.isNaN(dateObj.getTime())) {
      return data.date;
    }
    try {
      return formatDate(dateObj, { time: false });
    } catch {
      return data.date;
    }
  }, [data?.date]);

  const rows: ObservationRow[] = React.useMemo(() => {
    return [
      {
        id: 'patient-name',
        label: t('name', 'Name'),
        value: data?.patientName,
        emptyPlaceholder: '—',
      },
      {
        id: 'patient-age',
        label: t('age', 'Age'),
        value: data?.patientAge,
        unit: data?.patientAge ? ` ${t('years', 'years')}` : undefined,
        emptyPlaceholder: '—',
      },
      {
        id: 'ivf-no',
        label: t('ivfNumber', 'IVF No.'),
        value: data?.ivfNo,
        emptyPlaceholder: '—',
      },
      {
        id: 'monitoring-sheet-date',
        label: t('monitoringSheetDate', 'Date'),
        value: formattedDate,
        emptyPlaceholder: '—',
      },
      {
        id: 'monitoring-sheet-attempt',
        label: t('monitoringSheetAttempt', 'Attempt'),
        value: data?.attempt,
        emptyPlaceholder: '—',
      },
      {
        id: 'monitoring-sheet-factor',
        label: t('monitoringSheetFactor', 'Factor'),
        value: data?.factor,
        emptyPlaceholder: '—',
      },
      {
        id: 'monitoring-sheet-ivf-icsi',
        label: t('monitoringSheetIvfIcsi', 'IVF/ICSI'),
        value: data?.ivfIcsi ? (
          <Tag type="blue" size="sm">
            {data.ivfIcsi}
          </Tag>
        ) : undefined,
        emptyPlaceholder: '—',
      },
    ];
  }, [data, formattedDate, t]);

  return (
    <ObservationCard
      title={t('monitoringSheetInput1Details', 'Monitoring Sheet - Input 1 Details')}
      icon={ReportData}
      columns={2}
      rows={rows}
    />
  );
};
