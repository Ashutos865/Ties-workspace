// server/src/utils/generateToken.js
import jwt from 'jsonwebtoken';

// Function to generate a JWT token for a user ID
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d', // Token expires in 30 days
  });
};

export default generateToken;
