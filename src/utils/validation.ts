import type {UserType} from '../models/user';

export interface UserFormValues {
  name: string;
  email?: string;
  type: UserType | '';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[A-Za-z\s]+$/;
const MAX_NAME_LENGTH = 50;

export const validateUser = (values: UserFormValues): string[] => {
  const errors: string[] = [];
  const trimmedName = values.name.trim();

  if (!trimmedName) {
    errors.push('Name is required.');
  } else {
    if (!NAME_REGEX.test(trimmedName)) {
      errors.push('Name can only contain letters and spaces.');
    }
    if (trimmedName.length > MAX_NAME_LENGTH) {
      errors.push('Name must be 50 characters or fewer.');
    }
  }

  if (!values.type) {
    errors.push('User type is required.');
  }

  if (values.email) {
    const trimmedEmail = values.email.trim();
    if (trimmedEmail.length > 0 && !EMAIL_REGEX.test(trimmedEmail)) {
      errors.push('Email is invalid.');
    }
  }

  return errors;
};
