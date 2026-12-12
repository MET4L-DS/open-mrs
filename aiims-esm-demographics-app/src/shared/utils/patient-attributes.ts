import { TELEPHONE_ATTRIBUTE_TYPE_UUID } from '../../constants';
import type { PatientResource } from '../types';

export const IVF_NUMBER_IDENTIFIER_TYPE_UUID = 'b5b8c9d0-0002-4000-8000-000000000002';

/**
 * Extracts patient age safely from patient object, with birthDate fallback.
 */
export function getPatientAge(patient?: PatientResource | null): string {
  if (!patient) return '';
  if (patient.person?.age !== undefined && patient.person?.age !== null) {
    return String(patient.person.age);
  }
  if (patient.birthDate) {
    const birth = new Date(patient.birthDate);
    if (!Number.isNaN(birth.getTime())) {
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      if (age >= 0) {
        return String(age);
      }
    }
  }
  return '';
}

/**
 * Extracts IVF Number identifier from FHIR Patient identifiers.
 */
export function getPatientIvfNumber(patient?: PatientResource | null): string {
  if (!patient?.identifier?.length) return '';

  const ivfIdentifier = patient.identifier.find(ident => {
    const text = ident.type?.text?.toLowerCase();
    const system = ident.system?.toLowerCase();
    const codingMatch = ident.type?.coding?.some(
      c =>
        c.code === IVF_NUMBER_IDENTIFIER_TYPE_UUID ||
        c.display?.toLowerCase() === 'ivf number'
    );
    return (
      text === 'ivf number' ||
      Boolean(system?.includes(IVF_NUMBER_IDENTIFIER_TYPE_UUID)) ||
      Boolean(codingMatch)
    );
  });

  return ivfIdentifier?.value?.trim() || '';
}

/**
 * Extracts telephone number safely from patient person attributes or telecom array.
 */
export function getPatientPhoneNumber(patient?: PatientResource | null): string {
  if (!patient) return '';

  const phoneAttr = patient.person?.attributes?.find(
    attr => attr.attributeType?.uuid === TELEPHONE_ATTRIBUTE_TYPE_UUID
  );

  if (phoneAttr?.value !== undefined && phoneAttr?.value !== null && phoneAttr?.value !== '') {
    return String(phoneAttr.value);
  }

  const phoneTelecom = patient.telecom?.find(t => t.system === 'phone');
  if (phoneTelecom?.value) {
    return phoneTelecom.value;
  }

  return '';
}

/**
 * Formats full patient display name from given and family names.
 */
export function getPatientDisplayName(patient?: PatientResource | null): string {
  if (!patient?.name?.[0]) return '';
  const first = patient.name[0].given?.join(' ') ?? '';
  const last = patient.name[0].family ?? '';
  return `${first} ${last}`.trim();
}
