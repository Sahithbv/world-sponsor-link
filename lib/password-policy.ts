const MINIMUM_PASSWORD_LENGTH = 8;

export function isStrongPassword(password: string): boolean {
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialCharacter = [...password].some(
    (character) =>
      character >= "!" &&
      character <= "~" &&
      !/[A-Za-z0-9]/.test(character)
  );

  return (
    password.length >= MINIMUM_PASSWORD_LENGTH &&
    hasLowercase &&
    hasUppercase &&
    hasNumber &&
    hasSpecialCharacter
  );
}
