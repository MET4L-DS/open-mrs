import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MonitoringSheetInput1Card } from './monitoring-sheet-input-1-card.component';
import MonitoringSheetInput1Dashboard from './monitoring-sheet-input-1-dashboard.component';
import * as resource from './monitoring-sheet-input-1.resource';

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
  usePatient: () => ({
    patient: {
      id: 'patient-1',
      name: [{ given: ['Priya'], family: 'Sharma' }],
      birthDate: '1994-05-10',
      identifier: [
        {
          type: { text: 'IVF Number' },
          value: 'IVF-2026-001',
        },
      ],
    },
    patientUuid: 'patient-1',
  }),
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

describe('MonitoringSheetInput1Card', () => {
  it('renders card title and fallback placeholders when data is null', () => {
    render(<MonitoringSheetInput1Card data={null} />);
    expect(screen.getByText('Monitoring Sheet - Input 1 Details')).toBeInTheDocument();
  });

  it('renders patient chart demographics and recorded monitoring sheet observations', () => {
    render(
      <MonitoringSheetInput1Card
        data={{
          hasData: true,
          patientName: 'Priya Sharma',
          patientAge: '32',
          ivfNo: 'IVF-2026-001',
          date: '2026-12-12',
          attempt: '2nd',
          factor: 'Tubal factor',
          ivfIcsi: 'IntraCytoplasmic Sperm Injection (ICSI)',
        }}
      />
    );

    expect(screen.getByText('Priya Sharma')).toBeInTheDocument();
    expect(screen.getByText(/32/)).toBeInTheDocument();
    expect(screen.getByText('IVF-2026-001')).toBeInTheDocument();
    expect(screen.getByText('2026-12-12')).toBeInTheDocument();
    expect(screen.getByText('2nd')).toBeInTheDocument();
    expect(screen.getByText('Tubal factor')).toBeInTheDocument();
    expect(screen.getByText('IntraCytoplasmic Sperm Injection (ICSI)')).toBeInTheDocument();
  });
});

describe('MonitoringSheetInput1Dashboard', () => {
  it('renders empty state when hasData is false', () => {
    vi.spyOn(resource, 'useMonitoringSheetInput1').mockReturnValue({
      data: { hasData: false },
      latestEncounter: null,
      encounters: [],
      isLoading: false,
      error: undefined,
      mutate: vi.fn(),
    } as any);

    render(<MonitoringSheetInput1Dashboard patientUuid="patient-1" />);
    expect(
      screen.getByText('No AIIMS Visit: Monitoring Sheet - Input 1 encounter recorded yet')
    ).toBeInTheDocument();
  });

  it('renders populated card when hasData is true', () => {
    vi.spyOn(resource, 'useMonitoringSheetInput1').mockReturnValue({
      data: {
        hasData: true,
        patientName: 'Priya Sharma',
        patientAge: '32',
        ivfNo: 'IVF-2026-001',
        date: '2026-12-12',
        attempt: '1st',
        factor: 'Male factor',
        ivfIcsi: 'In vitro Fertilisation (IVF)',
      },
      latestEncounter: { uuid: 'enc-1' },
      encounters: [],
      isLoading: false,
      error: undefined,
      mutate: vi.fn(),
    } as any);

    render(<MonitoringSheetInput1Dashboard patientUuid="patient-1" />);
    expect(screen.getByText('Monitoring Sheet - Input 1 Details')).toBeInTheDocument();
    expect(screen.getByText('Male factor')).toBeInTheDocument();
  });
});
