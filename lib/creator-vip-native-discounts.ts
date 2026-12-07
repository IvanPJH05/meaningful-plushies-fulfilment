import { shopDomain, shopifyGraphql } from "./shopify-orders";
import { vipProductHandle, type VipProductCollection } from "./creator-vip-products";
export { vipProductHandle } from "./creator-vip-products";

export function vipShippingCode(inviteId: string) {
  return `VIP-SHIP-${inviteId.replaceAll("-", "").slice(0, 20).toUpperCase()}`;
}

const getProduct = `query VipCreatorPlushie($identifier: ProductIdentifierInput!) {
  productByIdentifier(identifier: $identifier) { handle variants(first: 2) { nodes { id price } } }
}`;
const getDiscount = `query VipCreatorNativeDiscount($code: String!) {
  codeDiscountNodeByCode(code: $code) {
    id
    codeDiscount {
      __typename
      ... on DiscountCodeBasic {
        title status usageLimit asyncUsageCount combinesWith { productDiscounts }
        customerGets { items { ... on DiscountProducts { productVariants(first: 10) { nodes { id } } } } }
      }
      ... on DiscountCodeFreeShipping { title status usageLimit }
    }
  }
}`;
const createProduct = `mutation VipCreatorProductDiscount($input: DiscountCodeBasicInput!) {
  discountCodeBasicCreate(basicCodeDiscount: $input) {
    codeDiscountNode { id }
    userErrors { message }
  }
}`;
const createShipping = `mutation VipCreatorShippingDiscount($input: DiscountCodeFreeShippingInput!) {
  discountCodeFreeShippingCreate(freeShippingCodeDiscount: $input) {
    codeDiscountNode { id }
    userErrors { message }
  }
}`;
const changeSpeaker = `mutation VipCreatorChangeSpeaker($id: ID!, $input: DiscountCodeBasicInput!) {
  discountCodeBasicUpdate(id: $id, basicCodeDiscount: $input) {
    codeDiscountNode { id }
    userErrors { message }
  }
}`;

type MutationResult = {
  codeDiscountNode?: { id: string };
  userErrors?: { message: string }[];
};

async function ensureDiscount<T extends { code: string; title: string }>(domain: string, kind: "product" | "shipping", input: T) {
  const result = await shopifyGraphql<{
    data?: { discountCodeBasicCreate?: MutationResult; discountCodeFreeShippingCreate?: MutationResult };
    errors?: { message: string }[];
  }>(domain, kind === "product" ? createProduct : createShipping, { input });
  const created = result?.data?.discountCodeBasicCreate ?? result?.data?.discountCodeFreeShippingCreate;
  if (created?.codeDiscountNode?.id) return created.codeDiscountNode.id;

  const lookup = await shopifyGraphql<{
    data?: { codeDiscountNodeByCode?: {
      id: string;
      codeDiscount: {
        __typename: string; title: string; status: string; usageLimit: number; asyncUsageCount?: number;
        customerGets?: { items: { productVariants?: { nodes: { id: string }[] } } };
      };
    } };
  }>(domain, getDiscount, { code: input.code });
  const record = lookup?.data?.codeDiscountNodeByCode;
  const expectedType = kind === "product" ? "DiscountCodeBasic" : "DiscountCodeFreeShipping";
  if (record?.codeDiscount.__typename === expectedType && record.codeDiscount.title === input.title &&
      record.codeDiscount.status === "ACTIVE" && record.codeDiscount.usageLimit === 1) {
    if (kind === "product") {
      if ((record.codeDiscount.asyncUsageCount ?? 0) > 0) throw new Error("The creator discount has already been redeemed.");
      const productInput = input as T & { customerGets: { items: { products: { productVariantsToAdd: string[] } }; value: unknown } };
      const existing = record.codeDiscount.customerGets?.items.productVariants?.nodes;
      if (!existing || existing.length !== 1) throw new Error("The creator discount's product could not be verified.");
      const expected = productInput.customerGets.items.products.productVariantsToAdd;
      const updated = await shopifyGraphql<{
        data?: { discountCodeBasicUpdate?: MutationResult }; errors?: { message: string }[];
      }>(domain, changeSpeaker, { id: record.id, input: {
        customerGets: {
          ...productInput.customerGets,
          items: { products: { productVariantsToAdd: expected, productVariantsToRemove: existing.map(item => item.id).filter(id => !expected.includes(id)) } },
        },
      } });
      const changed = updated?.data?.discountCodeBasicUpdate;
      if (!changed?.codeDiscountNode?.id || changed.userErrors?.length || updated?.errors?.length) {
        throw new Error(changed?.userErrors?.[0]?.message ?? updated?.errors?.[0]?.message ?? "The selected speaker discount could not be updated.");
      }
    }
    return record.id;
  }
  const reason = created?.userErrors?.[0]?.message ?? result?.errors?.[0]?.message ?? "Shopify did not confirm the discount.";
  throw new Error(reason);
}

export async function provisionVipNativeDiscounts(invite: { id: string; username: string; discount_code: string; product_collection?: VipProductCollection }, handle: string) {
  const collection = invite.product_collection ?? "classics";
  if (!vipProductHandle(handle, collection)) throw new Error("This product is not included in the invitation.");
  const domain = shopDomain();
  if (!domain) throw new Error("Shopify shop domain is not configured.");
  const lookup = await shopifyGraphql<{
    data?: { productByIdentifier?: { handle: string; variants: { nodes: { id: string; price: string }[] } } };
  }>(domain, getProduct, { identifier: { handle } });
  const product = lookup?.data?.productByIdentifier;
  const variant = product?.variants.nodes[0];
  if (product?.handle !== handle || product.variants.nodes.length !== 1 || !variant?.id ||
      !/^[0-9]+(?:\.[0-9]{1,2})?$/.test(variant.price) || Number(variant.price) <= 0) {
    throw new Error("The selected plushie variant or price could not be verified.");
  }

  const base = {
    context: { all: "ALL" },
    usageLimit: 1,
    appliesOncePerCustomer: true,
    startsAt: new Date().toISOString(),
  };
  const suffix = `@${invite.username} - ${invite.id}`;
  const productId = await ensureDiscount(domain, "product", {
    ...base,
    code: invite.discount_code,
    title: `VIP Creator ${collection === "plush_charms_v1" ? "Plush Charm" : "Plushie"} - ${suffix}`,
    combinesWith: { productDiscounts: false, orderDiscounts: false, shippingDiscounts: true },
    customerGets: {
      items: { products: { productVariantsToAdd: [variant.id] } },
      value: { discountAmount: { amount: variant.price, appliesOnEachItem: false } },
    },
  });
  const shippingId = await ensureDiscount(domain, "shipping", {
    ...base,
    code: vipShippingCode(invite.id),
    title: `VIP Creator Shipping - ${suffix}`,
    combinesWith: { productDiscounts: true, orderDiscounts: false, shippingDiscounts: false },
    destination: { all: true },
  });
  return { productId, shippingId };
}

const updateProduct = `mutation VipCreatorCombineProductDiscount($id: ID!, $input: DiscountCodeBasicInput!) {
  discountCodeBasicUpdate(id: $id, basicCodeDiscount: $input) {
    codeDiscountNode { id }
    userErrors { message }
  }
}`;
const getShirtVariant = `query VipCreatorShirt($id: ID!) { productVariant(id: $id) { id price } }`;
const shirtVariantId = "gid://shopify/ProductVariant/50099395887175";
const shirtCombinations = { productDiscounts: true, orderDiscounts: false, shippingDiscounts: true };
const vipPlushieTitle = (invite: { id: string; username: string }) => `VIP Creator Plushie - @${invite.username} - ${invite.id}`;


export async function provisionVipShirtDiscount(invite: { id: string; username: string; discount_code: string }) {
  const domain = shopDomain();
  if (!domain) throw new Error("Shopify shop domain is not configured.");
  const [product, shirt] = await Promise.all([
    shopifyGraphql<{ data?: { codeDiscountNodeByCode?: {
      id: string; codeDiscount: { __typename: string; title: string; status: string; usageLimit: number; combinesWith?: { productDiscounts: boolean } };
    } } }>(domain, getDiscount, { code: invite.discount_code }),
    shopifyGraphql<{ data?: { productVariant?: { id: string; price: string } } }>(domain, getShirtVariant, { id: shirtVariantId }),
  ]);
  const discount = product?.data?.codeDiscountNodeByCode;
  const existing = discount?.codeDiscount;
  const variant = shirt?.data?.productVariant;
  if (!discount || existing?.__typename !== "DiscountCodeBasic" || existing.title !== vipPlushieTitle(invite) ||
      existing.status !== "ACTIVE" || existing.usageLimit !== 1) {
    throw new Error("The Billy VIP discount could not be verified.");
  }
  if (variant?.id !== shirtVariantId || !/^[0-9]+(?:\.[0-9]{1,2})?$/.test(variant.price) || Number(variant.price) <= 0) {
    throw new Error("The VIP shirt variant or price could not be verified.");
  }
  if (!existing.combinesWith?.productDiscounts) {
    const updated = await shopifyGraphql<{ data?: { discountCodeBasicUpdate?: MutationResult }; errors?: { message: string }[] }>(
      domain, updateProduct, { id: discount.id, input: { combinesWith: shirtCombinations } },
    );
    if (updated?.data?.discountCodeBasicUpdate?.codeDiscountNode?.id !== discount.id) {
      throw new Error(updated?.data?.discountCodeBasicUpdate?.userErrors?.[0]?.message ?? updated?.errors?.[0]?.message ?? "The Billy and shirt discounts could not be combined.");
    }
  }
  const code = `VIP-SHIRT-${invite.id.replaceAll("-", "").toUpperCase()}`;
  await ensureDiscount(domain, "product", {
    code,
    title: `VIP Creator Shirt - @${invite.username} - ${invite.id}`,
    context: { all: "ALL" },
    startsAt: new Date().toISOString(),
    usageLimit: 1,
    appliesOncePerCustomer: true,
    combinesWith: shirtCombinations,
    customerGets: {
      items: { products: { productVariantsToAdd: [shirtVariantId] } },
      value: { discountAmount: { amount: variant.price, appliesOnEachItem: false } },
    },
  });
  return code;
}
