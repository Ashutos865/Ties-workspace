import jwt from 'jsonwebtoken';

/**
 * Creates a JSON Web Token (JWT).
 * @param {object} payload The data to include in the token (e.g., user ID, role).
 * @returns {string} The generated JWT.
 */
export function createToken(payload) {
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1d', // The token will be valid for 1 day
  });
  return token;
}
