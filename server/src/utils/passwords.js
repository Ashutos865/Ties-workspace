import bcrypt from 'bcryptjs';

// The 'salt' is a random string that gets mixed with the password before hashing.
// This ensures that even if two users have the same password, their hashes will be different.
// 10 is a good balance of security and performance.
const SALT_ROUNDS = 10;

/**
 * Hashes a plain-text password.
 * @param {string} password The plain-text password.
 * @returns {Promise<string>} The hashed password.
 */
export async function hashPassword(password) {
  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  return hash;
}

/**
 * Compares a plain-text password with a stored hash.
 * @param {string} password The plain-text password from the user login attempt.
 * @param {string} storedHash The hash stored in the database.
 * @returns {Promise<boolean>} True if the passwords match, false otherwise.
 */
export async function comparePasswords(password, storedHash) {
  const isMatch = await bcrypt.compare(password, storedHash);
  return isMatch;
}
