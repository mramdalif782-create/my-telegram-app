// @ts-nocheck
export * from './schema';
const createMock = () => new Proxy(() => Promise.resolve([]), {
  get(t, p) {
    if (p === 'then') return (r) => r([]);
    if (p === 'catch') return () => Promise.resolve([]);
    return createMock();
  },
  apply: () => createMock()
});
export const db = createMock();
export default db;
