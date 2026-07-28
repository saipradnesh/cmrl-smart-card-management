import * as yup from 'yup';
import type { CardType, CustomerCategory, Gender, IdType } from '../../types';

/**
 * Typed form values for the Issue Card wizard.
 * Shared by all three tabs (NoKYC, EForm, NewCustomer).
 */
export interface IssueCardFormValues {
  cardReferenceNumber: string;
  cardType: CardType | '';
  title: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  gender: Gender | '';
  dateOfBirth: string;
  customerCategory: CustomerCategory | '';
  pan: string;
  ovdType: IdType | '';
  ovdNumber: string;
}

/** Default empty state — resets the entire form */
export const defaultFormValues: IssueCardFormValues = {
  cardReferenceNumber: '',
  cardType:            '',
  title:               '',
  firstName:           '',
  lastName:            '',
  mobileNumber:        '',
  gender:              '',
  dateOfBirth:         '',
  customerCategory:    '',
  pan:                 '',
  ovdType:             '',
  ovdNumber:           '',
};

/** Full yup schema for the New Customer tab (most restrictive) */
export const newCustomerSchema = yup.object({
  cardReferenceNumber: yup
    .string()
    .required('Click "Read Card" to generate a card reference number'),

  cardType: yup
    .string()
    .oneOf(['REGULAR','STUDENT','SENIOR_CITIZEN','DIFFERENTLY_ABLED','CORPORATE','TOURIST'])
    .required('Card type is required'),

  title: yup.string().required('Title is required'),

  firstName: yup
    .string()
    .required('First name is required')
    .max(80, 'First name must not exceed 80 characters')
    .matches(/^[A-Za-z\s]+$/, 'First name must contain only letters'),

  lastName: yup
    .string()
    .max(80, 'Last name must not exceed 80 characters')
    .optional(),

  mobileNumber: yup
    .string()
    .required('Mobile number is required')
    .matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),

  gender: yup
    .string()
    .oneOf(['MALE','FEMALE','OTHER','PREFER_NOT_TO_SAY'])
    .required('Gender is required'),

  dateOfBirth: yup
    .string()
    .required('Date of birth is required')
    .test('past', 'Date of birth must be in the past', (val) => {
      if (!val) return false;
      return new Date(val) < new Date();
    })
    .test('age', 'Customer must be at least 5 years old', (val) => {
      if (!val) return false;
      const dob   = new Date(val);
      const today = new Date();
      const age   = today.getFullYear() - dob.getFullYear();
      return age >= 5;
    }),

  customerCategory: yup
    .string()
    .oneOf(['GENERAL','STUDENT','SENIOR_CITIZEN','DIFFERENTLY_ABLED',
            'DEFENCE_PERSONNEL','CORPORATE','TOURIST'])
    .required('Customer category is required'),

  pan: yup
    .string()
    .optional()
    .test('pan-format', 'Enter a valid PAN number (e.g. ABCDE1234F)', (val) => {
      if (!val) return true;   // optional
      return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(val);
    }),

  ovdType: yup
    .string()
    .oneOf(['AADHAAR','PAN_CARD','PASSPORT','VOTER_ID','DRIVING_LICENSE','EMPLOYEE_ID'])
    .required('OVD type is required'),

  ovdNumber: yup
    .string()
    .required('OVD number is required')
    .max(50, 'OVD number must not exceed 50 characters'),
});

/** Relaxed schema for the No-KYC tab */
export const noKycSchema = yup.object({
  cardReferenceNumber: yup
    .string()
    .required('Click "Read Card" to generate a card reference number'),

  cardType: yup
    .string()
    .oneOf(['REGULAR','TOURIST'])
    .required('Card type is required'),

  firstName: yup
    .string()
    .required('Name / alias is required')
    .max(80),

  mobileNumber: yup
    .string()
    .required('Mobile number is required')
    .matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),

  // remaining fields optional in no-kyc
  lastName:         yup.string().optional(),
  title:            yup.string().optional(),
  gender:           yup.string().optional(),
  dateOfBirth:      yup.string().optional(),
  customerCategory: yup.string().optional(),
  pan:              yup.string().optional(),
  ovdType:          yup.string().optional(),
  ovdNumber:        yup.string().optional(),
});
