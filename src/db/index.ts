// @ts-nocheck
export * from "./schema";

const dummyList = [{
  id: "1",
  name: "🌸 Goddess Secret Lounge",
  subscribers: "128.4K",
  unread: 3,
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
  isPrivate: true,
  lastPost: "New files uploaded! ✨",
  time: "10:45 AM",
  title: "🌸 Goddess Secret Lounge",
  text: "Welcome to our exclusive lounge! All media & files ready. ✨",
  mediaUrl: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=800",
  type: "image",
  size: "2.4 MB",
  views: "14.2K",
  likes: 1240,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}];

function chainable() {
  const handler = {
    get(t, p) {
      if (p === "then") return (fn) => Promise.resolve(dummyList).then(fn);
      if (p === "catch") return (fn) => Promise.resolve(dummyList).catch(fn);
      if (p === Symbol.iterator) return () => dummyList[Symbol.iterator]();
      if (p === "length") return dummyList.length;
      return (...args) => new Proxy(() => {}, handler);
    },
    apply() {
      return new Proxy(() => {}, handler);
    }
  };
  return new Proxy(() => {}, handler);
}

export const db = new Proxy({}, {
  get(t, prop) {
    if (prop === "query") {
      return new Proxy({}, {
        get: () => new Proxy({}, {
          get: () => (...args) => Promise.resolve(dummyList)
        })
      });
    }
    if (prop === "transaction") return async (cb) => cb(db);
    return (...args) => chainable();
  }
});
export default db;
