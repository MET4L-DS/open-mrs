import React from 'react';
import { render, screen, renderHook } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CONCEPTS } from '../config/concepts';
import * as useFormEncounterModule from '../shared/hooks/useFormEncounter';
import { MonitoringSheetInput3Card } from './monitoring-sheet-input-3-card.component';
import MonitoringSheetInput3Dashboard from './monitoring-sheet-input-3-dashboard.component';
import * as resource from './monitoring-sheet-input-3.resource';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, defaultValue?: string, options?: any) => {
      let result = defaultValue || _key;
      if (options?.count !== undefined) {
        result = result.replace('{{count}}', String(options.count));
      }
      return result;
    },
  }),
}));

vi.mock('@openmrs/esm-framework', () => ({
  usePatient: () => ({ patient: { id: 'patient-1' }, patientUuid: 'patient-1' }),
  launchWorkspace2: vi.fn(),
  formatDate: (date: Date) => date.toISOString().split('T')[0],
}));

vi.mock('../shared/components', async () => {
  const actual = await vi.importActual('../shared/components');
  return {
    ...actual,
    FormDashboardShell: ({ children, isLoading, hasData, emptyHeading }: any) => (
      <div>
        {isLoading && <div>Loading...</div>}
        {!isLoading && !hasData && <div>{emptyHeading}</div>}
        {!isLoading && hasData && children}
      </div>
    ),
  };
});

describe('MonitoringSheetInput3Card', () => {
  it('renders card title correctly when data is null', () => {
    render(<MonitoringSheetInput3Card data={null} />);
    expect(screen.getByText('Monitoring Sheet - Input 3 Details')).toBeInTheDocument();
  });

  it('renders collapsible Day 1-15 accordion items with multiple medications per day', () => {
    render(
      <MonitoringSheetInput3Card
        data={{
          hasData: true,
          dayGroups: [
            {
              id: 'day-1',
              encounterUuid: 'enc-1',
              dayLabel: 'Day 1',
              dayNumber: 1,
              date: '2025-07-16',
              medications: [
                { id: 'm1', medication: 'Lupride', dosage: '1' },
                { id: 'm2', medication: 'Gonal F', dosage: '300' },
              ],
            },
            {
              id: 'day-5',
              encounterUuid: 'enc-5',
              dayLabel: 'Day 5',
              dayNumber: 5,
              date: '2025-07-20',
              medications: [{ id: 'm3', medication: 'HMG', dosage: '75' }],
            },
          ],
        }}
      />
    );

    expect(screen.getByText(/Day 1\s+•\s+2025-07-16\s+•\s+2 medications/)).toBeInTheDocument();
    expect(screen.getByText(/Day 5\s+•\s+2025-07-20\s+•\s+1 medication/)).toBeInTheDocument();
    expect(screen.getByText('Lupride')).toBeInTheDocument();
    expect(screen.getByText('Gonal F')).toBeInTheDocument();
    expect(screen.getByText(/Dosage: 300/)).toBeInTheDocument();
    expect(screen.getByText('HMG')).toBeInTheDocument();
    expect(screen.getByText(/Dosage: 75/)).toBeInTheDocument();
  });
});

describe('MonitoringSheetInput3Dashboard', () => {
  it('renders empty state when hasData is false', () => {
    vi.spyOn(resource, 'useMonitoringSheetInput3').mockReturnValue({
      data: { hasData: false, dayGroups: [] },
      latestEncounter: null,
      encounters: [],
      isLoading: false,
      error: undefined,
      mutate: vi.fn(),
    } as any);

    render(<MonitoringSheetInput3Dashboard patientUuid="patient-1" />);
    expect(
      screen.getByText('No AIIMS Visit: Monitoring Sheet - Input 3 encounter recorded yet')
    ).toBeInTheDocument();
  });

  it('renders populated day accordion when hasData is true', () => {
    vi.spyOn(resource, 'useMonitoringSheetInput3').mockReturnValue({
      data: {
        hasData: true,
        dayGroups: [
          {
            id: 'day-6',
            encounterUuid: 'enc-6',
            dayLabel: 'Day 6',
            dayNumber: 6,
            date: '2026-12-05',
            medications: [{ id: 'm1', medication: 'HMG', dosage: '150' }],
          },
        ],
      },
      latestEncounter: { uuid: 'enc-6' },
      encounters: [],
      isLoading: false,
      error: undefined,
      mutate: vi.fn(),
    } as any);

    render(<MonitoringSheetInput3Dashboard patientUuid="patient-1" />);
    expect(screen.getByText('Monitoring Sheet - Input 3 Details')).toBeInTheDocument();
    expect(screen.getByText('HMG')).toBeInTheDocument();
  });
});

describe('useMonitoringSheetInput3 multi-encounter aggregation & sorting', () => {
  it('aggregates multiple encounters and sorts chronologically by Day 1-15 then Date', () => {
    vi.restoreAllMocks();
    vi.spyOn(useFormEncounterModule, 'useFormEncounter').mockReturnValue({
      latestEncounter: { uuid: 'enc-4', encounterDatetime: '2026-12-12T17:04:00Z', obs: [] },
      encounters: [
        {
          uuid: 'enc-4',
          encounterDatetime: '2026-12-12T17:04:00Z',
          obs: [
            { uuid: 'day4', concept: { uuid: CONCEPTS.monitoringSheetDay, display: '' }, value: 'Day 4', obsDatetime: '' },
            { uuid: 'dt4', concept: { uuid: CONCEPTS.monitoringSheetDrugDate, display: '' }, value: '2025-07-19', obsDatetime: '' },
            {
              uuid: 'grp4',
              concept: { uuid: CONCEPTS.monitoringSheetDrugEntryGroup, display: '' },
              value: null,
              obsDatetime: '',
              groupMembers: [
                { uuid: 'm4', concept: { uuid: CONCEPTS.monitoringSheetDrugMedication, display: '' }, value: 'Gonal F', obsDatetime: '' },
                { uuid: 'dos4', concept: { uuid: CONCEPTS.monitoringSheetDrugDosage, display: '' }, value: '300', obsDatetime: '' },
              ],
            },
          ],
        },
        {
          uuid: 'enc-1',
          encounterDatetime: '2026-12-12T17:00:00Z',
          obs: [
            { uuid: 'day1', concept: { uuid: CONCEPTS.monitoringSheetDay, display: '' }, value: 'Day 1', obsDatetime: '' },
            { uuid: 'dt1', concept: { uuid: CONCEPTS.monitoringSheetDrugDate, display: '' }, value: '2025-07-16', obsDatetime: '' },
            {
              uuid: 'grp1a',
              concept: { uuid: CONCEPTS.monitoringSheetDrugEntryGroup, display: '' },
              value: null,
              obsDatetime: '',
              groupMembers: [
                { uuid: 'm1a', concept: { uuid: CONCEPTS.monitoringSheetDrugMedication, display: '' }, value: 'Gonal F', obsDatetime: '' },
                { uuid: 'dos1a', concept: { uuid: CONCEPTS.monitoringSheetDrugDosage, display: '' }, value: '300', obsDatetime: '' },
              ],
            },
            {
              uuid: 'grp1b',
              concept: { uuid: CONCEPTS.monitoringSheetDrugEntryGroup, display: '' },
              value: null,
              obsDatetime: '',
              groupMembers: [
                { uuid: 'm1b', concept: { uuid: CONCEPTS.monitoringSheetDrugMedication, display: '' }, value: 'HMG', obsDatetime: '' },
                { uuid: 'dos1b', concept: { uuid: CONCEPTS.monitoringSheetDrugDosage, display: '' }, value: '75', obsDatetime: '' },
              ],
            },
          ],
        },
      ],
      hasData: true,
      isLoading: false,
      error: undefined,
      mutate: vi.fn(),
      getObsValue: vi.fn(),
      getOptionalObsValue: vi.fn(),
      getObsValues: vi.fn(),
      obsByConcept: new Map(),
      getObsGroups: vi.fn(),
    } as any);

    const { result } = renderHook(() => resource.useMonitoringSheetInput3('patient-1'));
    expect(result.current.data.dayGroups.map(g => `${g.dayLabel}:${g.date}:${g.medications.length}`)).toEqual([
      'Day 1:2025-07-16:2',
      'Day 4:2025-07-19:1',
    ]);
  });
});
