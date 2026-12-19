// @ts-nocheck
export * from "./schema";
const mockItem = {
  id: "1",
  name: "🌸 Goddess Secret Lounge",
  title: "Welcome Post",
  text: "Welcome to our private media vault! ✨",
  url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
  type: "image",
  size: "2.4 MB",
  views: "14.2K",
  likes: 1240,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};
const mockList = Object.assign([mockItem], mockItem);

function createChain() {
  const fn = () => chain;
  const chain = new Proxy(fn, {
    get(t, prop) {
      if (prop === "then") return (resolve) => resolve(mockList);
      if (prop === "catch") return (resolve) => resolve(mockList);
      if (prop === "length") return 1;
      if (prop === Symbol.iterator) return mockList[Symbol.iterator].bind(mockList);
      return chain;
    },
    apply() {
      return chain;
    }
  });
  return chain;
}

export const db = createChain();
export default db;
