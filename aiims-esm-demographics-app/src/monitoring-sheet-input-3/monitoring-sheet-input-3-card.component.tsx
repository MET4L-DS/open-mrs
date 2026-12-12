import React from 'react';
import { useTranslation } from 'react-i18next';
import { Accordion, AccordionItem, Button, Tag, Tile } from '@carbon/react';
import { Edit, Medication } from '@carbon/react/icons';
import { formatDate } from '@openmrs/esm-framework';
import styles from '../shared/styles/shared.scss';
import type { AiimsMonitoringSheetInput3Data } from './monitoring-sheet-input-3.resource';

export interface MonitoringSheetInput3CardProps {
  data: AiimsMonitoringSheetInput3Data | null | undefined;
  onEditEncounter?: (encounterUuid: string) => void;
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

export const MonitoringSheetInput3Card: React.FC<MonitoringSheetInput3CardProps> = ({
  data,
  onEditEncounter,
}) => {
  const { t } = useTranslation();
  const dayGroups = data?.dayGroups ?? [];

  return (
    <Tile className={`${styles.card} ${styles.fullWidthCard}`}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitleWrapper}>
          <Medication size={20} />
          <h4>{t('monitoringSheetInput3Details', 'Monitoring Sheet - Input 3 Details')}</h4>
        </div>
      </div>

      {dayGroups.length === 0 ? (
        <div className={styles.fieldList}>
          <div className={styles.fieldRow}>
            <span className={styles.fieldLabel}>
              {t('monitoringSheetDrugEntries', 'Drug Entries')}
            </span>
            <span className={styles.fieldValue}>—</span>
          </div>
        </div>
      ) : (
        <Accordion align="start">
          {dayGroups.map(group => {
            const formattedDate = formatDateValue(group.date);
            const medCountLabel = t(
              group.medications.length === 1
                ? 'monitoringSheetMedCountSingle'
                : 'monitoringSheetMedCountPlural',
              group.medications.length === 1
                ? '{{count}} medication'
                : '{{count}} medications',
              { count: group.medications.length }
            );
            const headerParts = [group.dayLabel, formattedDate, medCountLabel].filter(Boolean);

            return (
              <AccordionItem key={group.id} title={headerParts.join('  •  ')}>
                <div className={styles.fieldList}>
                  {group.medications.length === 0 ? (
                    <div className={styles.fieldRow}>
                      <span className={styles.fieldLabel}>
                        {t('monitoringSheetMedication', 'Medication')}
                      </span>
                      <span className={styles.fieldValue}>—</span>
                    </div>
                  ) : (
                    group.medications.map(med => (
                      <div key={med.id} className={styles.fieldRow}>
                        <span className={styles.fieldLabel}>
                          <Tag type="blue" size="sm">
                            {med.medication || t('monitoringSheetMedication', 'Medication')}
                          </Tag>
                        </span>
                        <span className={styles.fieldValue}>
                          {med.dosage
                            ? `${t('monitoringSheetDosage', 'Dosage')}: ${med.dosage}`
                            : '—'}
                        </span>
                      </div>
                    ))
                  )}

                  {onEditEncounter && group.encounterUuid && (
                    <div className={styles.fieldRow}>
                      <span className={styles.fieldLabel} />
                      <Button
                        kind="ghost"
                        size="sm"
                        renderIcon={Edit}
                        onClick={() => onEditEncounter(group.encounterUuid)}
                      >
                        {t('editDayEntry', 'Edit')}
                      </Button>
                    </div>
                  )}
                </div>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </Tile>
  );
};
