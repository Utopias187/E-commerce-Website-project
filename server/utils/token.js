const { createSecretKey } = require('crypto');
const { SignJWT, jwtVerify } = require('jose');

const ALGORITHM = 'HS256';
const LIFETIME = '7d';

const key = () => createSecretKey(process.env.JWT_SECRET, 'utf8');

/* The role only decides what the site shows. The server checks the database instead. */
exports.signToken = user =>
  new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(LIFETIME)
    .sign(key());

/* Returns the user id. Throws if the token is forged, damaged or expired. */
exports.readUserId = async token => {
  const { payload } = await jwtVerify(token, key(), { algorithms: [ALGORITHM] });
  return payload.sub;
};
