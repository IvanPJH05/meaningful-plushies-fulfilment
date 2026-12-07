import {beforeEach,expect,it,vi} from 'vitest';
const mocks=vi.hoisted(()=>({db:vi.fn(),native:vi.fn(),sample:vi.fn(),sync:vi.fn()}));
vi.mock('../lib/mobile-api',()=>({mobileServiceClient:mocks.db}));
vi.mock('../lib/creator-vip-native-discounts',async()=>{
 const products=await import('../lib/creator-vip-products');
 return {provisionVipNativeDiscounts:mocks.native,vipProductHandle:products.vipProductHandle,vipShippingCode:()=> 'VIP-SHIP-QA'};
});
vi.mock('../lib/manual-orders',()=>({createCreatorSampleDiscountCode:mocks.sample}));
vi.mock('../lib/creator-vip-redemption',()=>({syncVipRedemptions:mocks.sync}));
import {checkVipInvite,registerVipCreator,claimVipProduct,issueVipInvite} from '../lib/creator-vip';

const invitation={id:'id',code:'VIP-AABBCCDD-11223344',username:'creator',discount_code:'FREE-CHARM-CREATOR',product_collection:'plush_charms_v1',discount_mode:'native',activated_at:'2026-12-01',sample_id:null,shipping_discount_id:null,redeemed_at:null,registered_at:'2026-12-01',name:'Creator',phone:'+60122260100',consent_version:'v1',selected_product_handle:null};
function query(result:unknown){const q:any={};for(const name of ['select','eq','is','not','or','insert','update','upsert','order','limit'])q[name]=vi.fn(()=>q);q.maybeSingle=vi.fn(async()=>result);q.single=q.maybeSingle;q.then=(resolve:any)=>Promise.resolve(result).then(resolve);return q;}
beforeEach(()=>{vi.resetAllMocks();process.env.SHOPIFY_CLIENT_SECRET='test-only-secret';mocks.sync.mockImplementation(async x=>x);});
it('reopens a submitted invitation with saved details and the same claim code',async()=>{
 mocks.db.mockReturnValue({from:()=>query({data:invitation,error:null})});
 const first=await checkVipInvite(invitation.code,'plush_charms_v1'),again=await checkVipInvite(invitation.code,'plush_charms_v1');
 expect(first).toMatchObject({username:'@creator',name:'Creator',phone:'+60122260100',discount:invitation.discount_code});
 expect(again).toEqual(first);expect(mocks.native).not.toHaveBeenCalled();
});
it('rejects the right code on the wrong programme page',async()=>{
 mocks.db.mockReturnValue({from:()=>query({data:invitation,error:null})});
 expect(await checkVipInvite(invitation.code)).toEqual({error:'invalid_invite'});
 expect(await registerVipCreator({invite:invitation.code,name:'X',phone:'+60122260100',consent:true})).toEqual({error:'invalid_invite'});
});
it('updates details without redeeming the invitation or changing its username',async()=>{
 const read=query({data:invitation,error:null}),save=query({data:invitation,error:null});
 mocks.db.mockReturnValue({from:vi.fn().mockReturnValueOnce(read).mockReturnValueOnce(save)});
 const result=await registerVipCreator({invite:invitation.code,name:'Updated',phone:'0122260100',consent:true,productCollection:'plush_charms_v1'});
 expect(result).toHaveProperty('discount',invitation.discount_code);
 expect(save.update).toHaveBeenCalledWith({name:'Updated',phone:'+60122260100',registered_at:invitation.registered_at,consent_version:'creator-marketing-v1'});
});
it('does not reopen an invitation after Shopify confirms redemption',async()=>{
 mocks.db.mockReturnValue({from:()=>query({data:invitation,error:null})});
 mocks.sync.mockResolvedValue([{...invitation,redeemed_at:'2026-12-02'}]);
 expect(await checkVipInvite(invitation.code,'plush_charms_v1')).toEqual({error:'used_invite'});
});
it('returns the same existing charm invitation without issuing another sample',async()=>{
 const read=query({data:invitation,error:null});mocks.db.mockReturnValue({from:()=>read});
 expect(await issueVipInvite('creator','plush_charms_v1')).toEqual(invitation);
 expect(read.eq).toHaveBeenCalledWith('product_collection','plush_charms_v1');
 expect(mocks.sample).not.toHaveBeenCalled();expect(mocks.native).not.toHaveBeenCalled();
});
it('rejects a full plushie selection even with a valid charm claim token',async()=>{
 mocks.db.mockReturnValue({from:()=>query({data:invitation,error:null})});
 const opened=await checkVipInvite(invitation.code,'plush_charms_v1');
 expect(await claimVipProduct({invite:invitation.code,claimToken:opened.claimToken,product:'hunnie-wa-order',productCollection:'plush_charms_v1'})).toEqual({error:'invalid_invite'});
 expect(mocks.native).not.toHaveBeenCalled();
});
it('issues one username-based charm invitation without creating a two-code bundle',async()=>{
 const lookup=query({data:null,error:null}),count=query({count:0,error:null}),insert=query({data:{...invitation,activated_at:null},error:null}),activate=query({data:invitation,error:null});
 mocks.db.mockReturnValue({from:vi.fn().mockReturnValueOnce(lookup).mockReturnValueOnce(count).mockReturnValueOnce(insert).mockReturnValueOnce(activate)});
 const result=await issueVipInvite('creator','plush_charms_v1');
 expect(result.discount_code).toBe('FREE-CHARM-CREATOR');
 expect(insert.insert).toHaveBeenCalledOnce();expect(insert.insert.mock.calls[0][0]).toMatchObject({username:'creator',product_collection:'plush_charms_v1',discount_code:'FREE-CHARM-CREATOR'});
 expect(activate.update).toHaveBeenCalledWith(expect.objectContaining({discount_mode:'native',sample_id:null}));
 expect(mocks.sample).not.toHaveBeenCalled();
});
it('pairs the selected charm discount to the same sample ledger ID used by order matching',async()=>{
 const handle='p-10s-meaningful-plush-charm-copy';
 const read=query({data:invitation,error:null}),reserve=query({data:invitation,error:null}),ledger=query({error:null}),save=query({data:{id:invitation.id},error:null}),release=query({error:null});
 mocks.db.mockReturnValue({from:vi.fn().mockReturnValueOnce(read).mockReturnValueOnce(read).mockReturnValueOnce(reserve).mockReturnValueOnce(ledger).mockReturnValueOnce(save).mockReturnValueOnce(release)});
 const opened=await checkVipInvite(invitation.code,'plush_charms_v1');
 mocks.native.mockResolvedValue({productId:'shopify-product-discount',shippingId:'shopify-shipping-discount'});
 expect(await claimVipProduct({invite:invitation.code,claimToken:opened.claimToken,product:handle,productCollection:'plush_charms_v1'})).toEqual({discount:invitation.discount_code,shippingDiscount:'VIP-SHIP-QA'});
 expect(ledger.upsert).toHaveBeenCalledWith(expect.objectContaining({id:invitation.id,sample_code:invitation.discount_code,product_collection:'plush_charms_v1',shopify_discount_id:'shopify-product-discount'}),expect.anything());
 expect(save.update).toHaveBeenCalledWith({sample_id:invitation.id,shipping_discount_id:'shopify-shipping-discount',selected_product_handle:handle});
 expect(release.update).toHaveBeenCalledWith({claim_lease_token:null,claim_lease_until:null});
});

it('changes a reserved Billy speaker without changing its invitation, sample or shipping code',async()=>{
 const billy={...invitation,product_collection:'classics',discount_code:'FREE-CREATOR',selected_product_handle:'build-your-meaningful-plushie-wa-b-20s',sample_id:'id',shipping_discount_id:'shipping'};
 const read=query({data:billy,error:null}),lease=query({data:billy,error:null}),ledger=query({error:null}),save=query({data:{id:'id'},error:null}),release=query({error:null});
 mocks.db.mockReturnValue({from:vi.fn().mockReturnValueOnce(read).mockReturnValueOnce(read).mockReturnValueOnce(lease).mockReturnValueOnce(ledger).mockReturnValueOnce(save).mockReturnValueOnce(release)});
 const opened=await checkVipInvite(billy.code);
 mocks.native.mockResolvedValue({productId:'same-discount-id',shippingId:'shipping'});
 expect(await claimVipProduct({invite:billy.code,claimToken:opened.claimToken,product:'build-your-meaningful-plushie-wa-b-5s'})).toEqual({discount:'FREE-CREATOR',shippingDiscount:'VIP-SHIP-QA'});
 expect(save.update).toHaveBeenCalledWith({sample_id:'id',shipping_discount_id:'shipping',selected_product_handle:'build-your-meaningful-plushie-wa-b-5s'});
 expect(ledger.upsert.mock.calls[0][0]).toMatchObject({id:'id',sample_code:'FREE-CREATOR',shopify_discount_id:'same-discount-id'});
});

it('does not race another speaker claim while its reservation is held',async()=>{
 const read=query({data:invitation,error:null}),busy=query({data:null,error:null});
 mocks.db.mockReturnValue({from:vi.fn().mockReturnValueOnce(read).mockReturnValueOnce(read).mockReturnValueOnce(busy)});
 const opened=await checkVipInvite(invitation.code,'plush_charms_v1');
 expect(await claimVipProduct({invite:invitation.code,claimToken:opened.claimToken,product:'p-10s-meaningful-plush-charm-copy',productCollection:'plush_charms_v1'})).toEqual({error:'claim_in_progress'});
 expect(mocks.native).not.toHaveBeenCalled();
});

it('releases the speaker reservation if Shopify cannot prepare the discount',async()=>{
 const read=query({data:invitation,error:null}),release=query({error:null});
 mocks.db.mockReturnValue({from:vi.fn().mockReturnValueOnce(read).mockReturnValueOnce(read).mockReturnValueOnce(read).mockReturnValueOnce(release)});
 const opened=await checkVipInvite(invitation.code,'plush_charms_v1');mocks.native.mockRejectedValue(new Error('Shopify unavailable'));
 await expect(claimVipProduct({invite:invitation.code,claimToken:opened.claimToken,product:'p-10s-meaningful-plush-charm-copy',productCollection:'plush_charms_v1'})).rejects.toThrow('Shopify unavailable');
 expect(release.update).toHaveBeenCalledWith({claim_lease_token:null,claim_lease_until:null});
});
