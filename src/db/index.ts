// @ts-nocheck
export * from "./schema";

const dummyList = [
  {
    id: "1",
    name: "🌸 Goddess Secret Lounge",
    subscribers: "128.4K",
    unread: 3,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop",
    isPrivate: true,
    lastPost: "New voice note & photo pack uploaded! ✨",
    time: "10:45 AM",
    title: "🌸 Goddess Secret Lounge",
    text: "Welcome to our exclusive lounge! All files & media are ready. ✨",
    mediaUrl: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=800&auto=format&fit=crop",
    type: "image",
    size: "2.4 MB",
    views: "14.2K",
    likes: 1240,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

function createQueryChain() {
  const chain = {
    from: () => chain,
    where: () => chain,
    limit: () => chain,
    offset: () => chain,
    orderBy: () => chain,
    values: () => chain,
    set: () => chain,
    returning: () => chain,
    then: (resolve) => resolve(dummyList),
    catch: (resolve) => resolve(dummyList),
    [Symbol.iterator]: () => dummyList[Symbol.iterator]()
  };
  return chain;
}

export const db = {
  select: () => createQueryChain(),
  insert: () => createQueryChain(),
  update: () => createQueryChain(),
  delete: () => createQueryChain(),
  query: new Proxy({}, {
    get: () => ({
      findMany: () => Promise.resolve(dummyList),
      findFirst: () => Promise.resolve(dummyList[0])
    })
  }),
  execute: () => Promise.resolve(dummyList),
  transaction: async (cb) => cb(db)
};

export default db;
