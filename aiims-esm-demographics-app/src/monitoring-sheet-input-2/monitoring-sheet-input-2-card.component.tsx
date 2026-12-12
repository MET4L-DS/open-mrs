import React from 'react';
import { useTranslation } from 'react-i18next';
import { Tag } from '@carbon/react';
import { ReportData } from '@carbon/react/icons';
import { formatDate } from '@openmrs/esm-framework';
import { ObservationCard, type ObservationRow } from '../shared/components';
import type { AiimsMonitoringSheetInput2Data } from './monitoring-sheet-input-2.resource';

export interface MonitoringSheetInput2CardProps {
  data: AiimsMonitoringSheetInput2Data | null | undefined;
}

function formatDateValue(value?: string): string | undefined {
  if (!value) return undefined;
  const dateObj = new Date(value);
  if (Number.isNaN(dateObj.getTime())) {
    return value;
  }
  try {
    return formatDate(dateObj, { time: false });
  } catch {
    return value;
  }
}

export const MonitoringSheetInput2Card: React.FC<MonitoringSheetInput2CardProps> = ({ data }) => {
  const { t } = useTranslation();

  const formattedLmp = React.useMemo(() => formatDateValue(data?.lmp), [data?.lmp]);
  const formattedPac = React.useMemo(() => formatDateValue(data?.pacDate), [data?.pacDate]);

  const rows: ObservationRow[] = React.useMemo(() => {
    const renderYesNoTag = (val?: string) => {
      if (!val) return undefined;
      const isYes = val.toLowerCase() === 'yes';
      return (
        <Tag type={isYes ? 'green' : 'cool-gray'} size="sm">
          {val}
        </Tag>
      );
    };

    const renderConsentTag = (val?: string) => {
      if (!val) return undefined;
      const isDone = val.toLowerCase() === 'done';
      return (
        <Tag type={isDone ? 'green' : 'warm-gray'} size="sm">
          {val}
        </Tag>
      );
    };

    return [
      {
        id: 'lmp',
        label: t('monitoringSheetLmp', 'LMP (Last Menstrual Period)'),
        value: formattedLmp,
        emptyPlaceholder: '—',
      },
      {
        id: 'ocp',
        label: t('monitoringSheetOcp', 'OCP'),
        value: renderYesNoTag(data?.ocp),
        emptyPlaceholder: '—',
      },
      {
        id: 'bmi',
        label: t('monitoringSheetBmi', 'BMI'),
        value: data?.bmi,
        unit: data?.bmi ? ` ${t('kgPerMSq', 'kg/m²')}` : undefined,
        emptyPlaceholder: '—',
      },
      {
        id: 'medical-illness',
        label: t('monitoringSheetMedicalIllness', 'Medical Illness'),
        value: renderYesNoTag(data?.medicalIllness),
        emptyPlaceholder: '—',
      },
      {
        id: 'tb',
        label: t('monitoringSheetTb', 'TB'),
        value: renderYesNoTag(data?.tb),
        emptyPlaceholder: '—',
      },
      {
        id: 'indn',
        label: t('monitoringSheetIndn', 'INDN'),
        value: data?.indn,
        emptyPlaceholder: '—',
      },
      {
        id: 'agonist-antagonist',
        label: t('monitoringSheetAgonistAntagonist', 'AGONIST/ANTAGONIST'),
        value: data?.agonistAntagonist ? (
          <Tag type="blue" size="sm">
            {data.agonistAntagonist}
          </Tag>
        ) : undefined,
        emptyPlaceholder: '—',
      },
      {
        id: 'consent',
        label: t('monitoringSheetConsent', 'Consent'),
        value: renderConsentTag(data?.consent),
        emptyPlaceholder: '—',
      },
      {
        id: 'pac-date',
        label: t('monitoringSheetPacDate', 'PAC (Date)'),
        value: formattedPac,
        emptyPlaceholder: '—',
      },
    ];
  }, [data, formattedLmp, formattedPac, t]);

  return (
    <ObservationCard
      title={t('monitoringSheetInput2Details', 'Monitoring Sheet - Input 2 Details')}
      icon={ReportData}
      columns={2}
      rows={rows}
    />
  );
};
