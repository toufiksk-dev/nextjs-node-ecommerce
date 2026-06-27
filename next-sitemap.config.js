module.exports = {
  siteUrl: "https://phoner.in",
  generateRobotsTxt: true,
  changefreq: "daily",
  priority: 0.8,

  exclude: [
    "/admin/*",
    "/cart",
    "/checkout",
    "/orders",
    "/profile",
    "/wishlist",
    "/login",
    "/signup",
    "/forget-password",
  ],

  transform: async (config, url) => {
    return {
      loc: url,
      changefreq: "daily",
      priority: 0.8,
      lastmod: new Date().toISOString(),
    };
  },

  additionalPaths: async (config) => {
    const result = [];

    try {
      const { initializeApp, getApps, getApp } = await import("firebase/app");
      const {
        getFirestore,
        collection,
        query,
        where,
        getDocs,
      } = await import("firebase/firestore");

      const firebaseConfig = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId:
          process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      };

      const app =
        getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
      const db = getFirestore(app);

      const q = query(
        collection(db, "products"),
        where("status", "==", "published")
      );

      const snapshot = await getDocs(q);

      for (const doc of snapshot.docs) {
        const product = { id: doc.id, ...doc.data() };

        const isVariable =
          product.isVariable &&
          Array.isArray(product.variations) &&
          product.variations.length > 0;

        const variants = isVariable ? product.variations : [null];

        for (const variant of variants) {
          const url = getProductURL(product, variant, config.siteUrl);

          result.push({
            loc: url,
            changefreq: "daily",
            priority: 0.8,
            lastmod:
              product.updatedAt?.toDate?.()?.toISOString() ||
              new Date().toISOString(),
          });
        }
      }
    } catch (error) {
      console.error("Error generating dynamic sitemap paths:", error);
    }

    return result;
  },
};

/* ----------------------- Helper Function ----------------------- */

function getProductURL(product, variant = null, siteUrl) {
  const slug = product.seoSlug ? product.seoSlug : product.id;
  let url = `${siteUrl}/products/${slug}`;

  if (variant?.attributes && typeof variant.attributes === "object") {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(variant.attributes)) {
      if (!value) continue;

      params.set(String(key).toLowerCase(), String(value));
    }

    const query = params.toString();
    if (query) url += `?${query}`;
  }

  return url;
}