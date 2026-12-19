// @ts-nocheck
export * from "./schema";
const mockObj = new Proxy({}, {
  get: () => (...args) => Promise.resolve([])
});
export const db = new Proxy({}, {
  get: () => mockObj
});
export default db;
