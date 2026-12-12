import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MonitoringSheetInput2Card } from './monitoring-sheet-input-2-card.component';
import MonitoringSheetInput2Dashboard from './monitoring-sheet-input-2-dashboard.component';
import * as resource from './monitoring-sheet-input-2.resource';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, defaultValue?: string, options?: any) => {
      const result = defaultValue || _key;
      if (options?.value !== undefined && options?.unit !== undefined) {
        return `${options.value} ${options.unit}`;
      }
      return result;
    },
  }),
}));

vi.mock('@openmrs/esm-framework', () => ({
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

describe('MonitoringSheetInput2Card', () => {
  it('renders card title correctly when data is null', () => {
    render(<MonitoringSheetInput2Card data={null} />);
    expect(screen.getByText('Monitoring Sheet - Input 2 Details')).toBeInTheDocument();
  });

  it('renders all 9 Monitoring Sheet - Input 2 observations', () => {
    render(
      <MonitoringSheetInput2Card
        data={{
          hasData: true,
          lmp: '2026-12-01',
          ocp: 'Yes',
          bmi: '23.4',
          medicalIllness: 'No',
          tb: 'No',
          indn: 'Tubal factor',
          agonistAntagonist: 'Antagonist',
          consent: 'Done',
          pacDate: '2026-12-10',
        }}
      />
    );

    expect(screen.getByText('2026-12-01')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText(/23.4/)).toBeInTheDocument();
    expect(screen.getAllByText('No')).toHaveLength(2);
    expect(screen.getByText('Tubal factor')).toBeInTheDocument();
    expect(screen.getByText('Antagonist')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
    expect(screen.getByText('2026-12-10')).toBeInTheDocument();
  });
});

describe('MonitoringSheetInput2Dashboard', () => {
  it('renders empty state when hasData is false', () => {
    vi.spyOn(resource, 'useMonitoringSheetInput2').mockReturnValue({
      data: { hasData: false },
      latestEncounter: null,
      encounters: [],
      isLoading: false,
      error: undefined,
      mutate: vi.fn(),
    } as any);

    render(<MonitoringSheetInput2Dashboard patientUuid="patient-1" />);
    expect(
      screen.getByText('No AIIMS Visit: Monitoring Sheet - Input 2 encounter recorded yet')
    ).toBeInTheDocument();
  });

  it('renders populated card when hasData is true', () => {
    vi.spyOn(resource, 'useMonitoringSheetInput2').mockReturnValue({
      data: {
        hasData: true,
        lmp: '2026-12-01',
        agonistAntagonist: 'Agonist',
        consent: 'Not done',
      },
      latestEncounter: { uuid: 'enc-2' },
      encounters: [],
      isLoading: false,
      error: undefined,
      mutate: vi.fn(),
    } as any);

    render(<MonitoringSheetInput2Dashboard patientUuid="patient-1" />);
    expect(screen.getByText('Monitoring Sheet - Input 2 Details')).toBeInTheDocument();
    expect(screen.getByText('Agonist')).toBeInTheDocument();
    expect(screen.getByText('Not done')).toBeInTheDocument();
  });
});
