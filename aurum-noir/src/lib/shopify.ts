import "server-only";
// Shopify Storefront API. Attivo solo con SHOPIFY_STORE_DOMAIN e SHOPIFY_STOREFRONT_TOKEN.
// Dal pannello Shopify si gestiscono prezzi, varianti (peso/formato), stock e foto; i metafield
// custom.conservazione / custom.origine / custom.cites sovrascrivono i dati d'esempio.

const VERSIONE = "2025-10";

function configurato() {
  return Boolean(process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_STOREFRONT_TOKEN);
}

async function storefront<T>(query: string, variables: Record<string, unknown> = {}, cache?: RequestInit["next"]): Promise<T> {
  const r = await fetch(`https://${process.env.SHOPIFY_STORE_DOMAIN}/api/${VERSIONE}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": process.env.SHOPIFY_STOREFRONT_TOKEN!,
    },
    body: JSON.stringify({ query, variables }),
    next: cache ?? { revalidate: 300, tags: ["shopify"] },
  });
  const json = (await r.json()) as { data?: T; errors?: { message: string }[] };
  if (!r.ok || json.errors?.length) throw new Error(`Shopify: ${json.errors?.map((e) => e.message).join("; ") ?? r.status}`);
  return json.data as T;
}

export interface ShopifyProdotto {
  handle: string;
  title: string;
  images: { url: string; altText: string | null; width: number; height: number }[];
  variants: {
    id: string;
    title: string;
    price: number;
    quantityAvailable: number | null;
    availableForSale: boolean;
    grams: number | null;
  }[];
  conservazione?: string;
  origine?: string;
  cites?: string;
}

const QUERY_PRODOTTI = /* GraphQL */ `
  query Prodotti($cursor: String) {
    products(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        handle
        title
        images(first: 8) { nodes { url altText width height } }
        variants(first: 20) {
          nodes {
            id
            title
            availableForSale
            quantityAvailable
            price { amount }
            weight
            weightUnit
          }
        }
        conservazione: metafield(namespace: "custom", key: "conservazione") { value }
        origine: metafield(namespace: "custom", key: "origine") { value }
        cites: metafield(namespace: "custom", key: "cites") { value }
      }
    }
  }
`;

type NodoProdotto = {
  handle: string;
  title: string;
  images: { nodes: ShopifyProdotto["images"] };
  variants: {
    nodes: {
      id: string;
      title: string;
      availableForSale: boolean;
      quantityAvailable: number | null;
      price: { amount: string };
      weight: number | null;
      weightUnit: "GRAMS" | "KILOGRAMS" | "OUNCES" | "POUNDS";
    }[];
  };
  conservazione: { value: string } | null;
  origine: { value: string } | null;
  cites: { value: string } | null;
};

export async function prodottiShopify(): Promise<Map<string, ShopifyProdotto> | null> {
  if (!configurato()) return null;
  const out = new Map<string, ShopifyProdotto>();
  let cursor: string | null = null;
  try {
    for (let pagina = 0; pagina < 10; pagina++) {
      const data: { products: { pageInfo: { hasNextPage: boolean; endCursor: string }; nodes: NodoProdotto[] } } = await storefront(
        QUERY_PRODOTTI,
        { cursor },
      );
      for (const n of data.products.nodes) {
        out.set(n.handle, {
          handle: n.handle,
          title: n.title,
          images: n.images.nodes,
          variants: n.variants.nodes.map((x) => ({
            id: x.id,
            title: x.title,
            price: Math.round(Number(x.price.amount) * 100),
            quantityAvailable: x.quantityAvailable,
            availableForSale: x.availableForSale,
            grams: x.weight == null ? null : x.weightUnit === "KILOGRAMS" ? x.weight * 1000 : x.weightUnit === "GRAMS" ? x.weight : null,
          })),
          conservazione: n.conservazione?.value,
          origine: n.origine?.value,
          cites: n.cites?.value,
        });
      }
      if (!data.products.pageInfo.hasNextPage) break;
      cursor = data.products.pageInfo.endCursor;
    }
    return out;
  } catch (e) {
    console.error(e);
    return null; // se Shopify non risponde il sito resta in piedi con i dati locali
  }
}

const MUTATION_CARRELLO = /* GraphQL */ `
  mutation Carrello($input: CartInput!) {
    cartCreate(input: $input) {
      cart { id checkoutUrl }
      userErrors { field message }
    }
  }
`;

export async function creaCheckoutShopify(input: {
  righe: { merchandiseId: string; quantity: number }[];
  email?: string;
  telefono?: string;
  nota?: string;
  attributi: { key: string; value: string }[];
  indirizzo?: { nome: string; via: string; cap: string; citta: string; provincia: string };
}): Promise<string | null> {
  if (!configurato()) return null;
  const data = await storefront<{
    cartCreate: { cart: { checkoutUrl: string } | null; userErrors: { message: string }[] };
  }>(
    MUTATION_CARRELLO,
    {
      input: {
        lines: input.righe,
        note: input.nota,
        attributes: input.attributi,
        buyerIdentity: {
          countryCode: "IT",
          ...(input.email ? { email: input.email } : {}),
          ...(input.telefono ? { phone: input.telefono } : {}),
          ...(input.indirizzo
            ? {
                deliveryAddressPreferences: [
                  {
                    deliveryAddress: {
                      firstName: input.indirizzo.nome.split(" ")[0],
                      lastName: input.indirizzo.nome.split(" ").slice(1).join(" "),
                      address1: input.indirizzo.via,
                      zip: input.indirizzo.cap,
                      city: input.indirizzo.citta,
                      province: input.indirizzo.provincia,
                      country: "IT",
                      ...(input.telefono ? { phone: input.telefono } : {}),
                    },
                  },
                ],
              }
            : {}),
        },
      },
    },
    { revalidate: 0 },
  );
  if (data.cartCreate.userErrors.length) throw new Error(data.cartCreate.userErrors.map((e) => e.message).join("; "));
  return data.cartCreate.cart?.checkoutUrl ?? null;
}

export const shopifyAttivo = configurato;
