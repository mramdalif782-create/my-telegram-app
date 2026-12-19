// @ts-nocheck
export * from "./schema";

const sampleItem = {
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
};

const mockData = Object.assign([sampleItem], sampleItem);

function createChain() {
  const fn = function() { return proxy; };
  const proxy = new Proxy(fn, {
    get(t, prop) {
      if (prop === "then") return (res) => res(mockData);
      if (prop === "catch") return (res) => res(mockData);
      if (prop === "length") return 1;
      if (prop === Symbol.iterator) return mockData[Symbol.iterator].bind(mockData);
      return proxy;
    },
    apply() {
      return proxy;
    }
  });
  return proxy;
}

export const db = createChain();
export default db;
