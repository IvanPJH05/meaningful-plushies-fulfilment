import {beforeEach,expect,it,vi} from 'vitest';
const mocks=vi.hoisted(()=>({graphql:vi.fn()}));
vi.mock('../lib/shopify-orders',()=>({shopDomain:()=> 'test.myshopify.com',shopifyGraphql:mocks.graphql}));
import {provisionVipNativeDiscounts} from '../lib/creator-vip-native-discounts';
import {vipCharmProducts,vipProductHandle,vipProductCollection,vipProgramUrl,canSelectVipProduct} from '../lib/creator-vip-products';
import {renderCharmCreatorPage} from '../lib/creator-charm-page';

beforeEach(()=>vi.resetAllMocks());
it('only permits switching speaker length within the reserved Billy family',()=>{
 expect(canSelectVipProduct('build-your-meaningful-plushie-wa-b-20s','build-your-meaningful-plushie-wa-b-5s','classics')).toBe(true);
 expect(canSelectVipProduct('hunnie-wa-order','build-your-meaningful-plushie-wa-b-5s','classics')).toBe(false);
 expect(canSelectVipProduct(vipCharmProducts.penny[5],vipCharmProducts.benny[20],'plush_charms_v1')).toBe(false);
});
it('retargets the same unused code to the new speaker price and variant while retaining shirt combinations',async()=>{
 const handle='build-your-meaningful-plushie-wa-b-5s';
 mocks.graphql.mockResolvedValueOnce({data:{productByIdentifier:{handle,variants:{nodes:[{id:'new-variant',price:'115.00'}]}}}})
 .mockResolvedValueOnce({data:{discountCodeBasicCreate:{userErrors:[{message:'Code already exists'}]}}})
 .mockResolvedValueOnce({data:{codeDiscountNodeByCode:{id:'same-discount',codeDiscount:{__typename:'DiscountCodeBasic',title:'VIP Creator Plushie - @creator - id',status:'ACTIVE',usageLimit:1,asyncUsageCount:0,combinesWith:{productDiscounts:true},customerGets:{items:{productVariants:{nodes:[{id:'old-variant'}]}}}}}}})
 .mockResolvedValueOnce({data:{discountCodeBasicUpdate:{codeDiscountNode:{id:'same-discount'}}}})
 .mockResolvedValueOnce({data:{discountCodeFreeShippingCreate:{codeDiscountNode:{id:'same-shipping'}}}});
 expect(await provisionVipNativeDiscounts({id:'id',username:'creator',discount_code:'FREE-CREATOR'},handle)).toEqual({productId:'same-discount',shippingId:'same-shipping'});
 expect(mocks.graphql.mock.calls[3][2]).toEqual({id:'same-discount',input:{customerGets:{items:{products:{productVariantsToAdd:['new-variant'],productVariantsToRemove:['old-variant']}},value:{discountAmount:{amount:'115.00',appliesOnEachItem:false}}}}});
});
it('separates the two invitation programmes and rejects other collections',()=>{
 expect(vipProductCollection(undefined)).toBe('classics');
 expect(vipProductCollection('ugc_all')).toBeNull();
 expect(vipProductHandle(vipCharmProducts.penny[10])).toBe('');
 expect(vipProductHandle('hunnie-wa-order','plush_charms_v1')).toBe('');
 expect(vipProductHandle(vipCharmProducts.benny[5],'plush_charms_v1')).toBe('b-20s-meaningful-plush-charm');
 expect(vipProgramUrl('plush_charms_v1')).toContain('/charm-creators');
 expect(vipProgramUrl()).toMatch(/\/creators$/);
});
it('caps a charm reward to one unit value and creates combinable free shipping',async()=>{
 const variant='gid://shopify/ProductVariant/48982323003463';
 mocks.graphql.mockResolvedValueOnce({data:{productByIdentifier:{handle:vipCharmProducts.penny[10],variants:{nodes:[{id:variant,price:'75.00'}]}}}})
  .mockResolvedValueOnce({data:{discountCodeBasicCreate:{codeDiscountNode:{id:'product-discount'}}}})
  .mockResolvedValueOnce({data:{discountCodeFreeShippingCreate:{codeDiscountNode:{id:'shipping-discount'}}}});
 await expect(provisionVipNativeDiscounts({id:'aabb-ccdd',username:'creator',discount_code:'FREE-CHARM-CREATOR',product_collection:'plush_charms_v1'},vipCharmProducts.penny[10]))
  .resolves.toEqual({productId:'product-discount',shippingId:'shipping-discount'});
 const product=mocks.graphql.mock.calls[1][2].input,shipping=mocks.graphql.mock.calls[2][2].input;
 expect(product.customerGets).toEqual({items:{products:{productVariantsToAdd:[variant]}},value:{discountAmount:{amount:'75.00',appliesOnEachItem:false}}});
 expect(product.usageLimit).toBe(1);expect(product.appliesOncePerCustomer).toBe(true);
 expect(product.combinesWith).toEqual({productDiscounts:false,orderDiscounts:false,shippingDiscounts:true});
 expect(shipping.destination).toEqual({all:true});expect(shipping.combinesWith.productDiscounts).toBe(true);
 expect(shipping.usageLimit).toBe(1);
});
it('rejects a plushie handle for a charm invitation before contacting Shopify',async()=>{
 await expect(provisionVipNativeDiscounts({id:'id',username:'creator',discount_code:'FREE',product_collection:'plush_charms_v1'},'hunnie-wa-order')).rejects.toThrow('not included');
 expect(mocks.graphql).not.toHaveBeenCalled();
});
it('keeps the existing plushie entitlement and discount naming',async()=>{
 mocks.graphql.mockResolvedValueOnce({data:{productByIdentifier:{handle:'hunnie-wa-order',variants:{nodes:[{id:'variant',price:'135.00'}]}}}})
 .mockResolvedValueOnce({data:{discountCodeBasicCreate:{codeDiscountNode:{id:'product'}}}})
 .mockResolvedValueOnce({data:{discountCodeFreeShippingCreate:{codeDiscountNode:{id:'shipping'}}}});
 await provisionVipNativeDiscounts({id:'existing-id',username:'old',discount_code:'FREE-OLD'},'hunnie-wa-order');
 expect(mocks.graphql.mock.calls[1][2].input.title).toBe('VIP Creator Plushie - @old - existing-id');
});
it.each([false,true])('publishes the full charm page without demo controls (Malay: %s)',ms=>{
 const html=renderCharmCreatorPage('/apps/closer/charm-creators',ms);
 expect(html).toContain(ms?'untuk satu Meaningful Plush Charm':'off one Meaningful Plush Charm');
 expect(html).toContain('name="username" readonly');
 expect(html).toContain('/apps/closer/charm-creators?lang=ms');
 for(const text of ['try-demo','Local preview','No real Shopify','Demo code','/api/demo','/customise"'])expect(html).not.toContain(text);
});
