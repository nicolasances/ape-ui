/**
 * Builds an unsigned JWT carrying the given claims, for tests. Only the payload matters: nothing here checks signatures.
 *
 * @param {object} claims - The claims of the token.
 *
 * @returns {string} The token.
 */
export function fakeJwt(claims: object): string {

    const encode = (part: object) => Buffer.from(JSON.stringify(part)).toString('base64url')

    return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(claims)}.signature`
}
