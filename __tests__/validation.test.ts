import {validateUser} from '../src/utils/validation';

describe('validateUser', () => {
  it('fails when name is empty', () => {
    const errors = validateUser({name: '   ', email: '', type: 'ADMIN'});
    expect(errors).toContain('Name is required.');
  });

  it('fails when name has special characters', () => {
    const errors = validateUser({name: 'John@Doe', email: '', type: 'ADMIN'});
    expect(errors).toContain('Name can only contain letters and spaces.');
  });

  it('fails when name is longer than 50 characters', () => {
    const longName = 'A'.repeat(51);
    const errors = validateUser({name: longName, email: '', type: 'ADMIN'});
    expect(errors).toContain('Name must be 50 characters or fewer.');
  });

  it('fails when email is invalid', () => {
    const errors = validateUser({
      name: 'Jane Doe',
      email: 'invalid-email',
      type: 'MANAGER',
    });
    expect(errors).toContain('Email is invalid.');
  });

  it('passes for a valid user', () => {
    const errors = validateUser({
      name: 'Jane Doe',
      email: 'jane@example.com',
      type: 'MANAGER',
    });
    expect(errors).toHaveLength(0);
  });
});
