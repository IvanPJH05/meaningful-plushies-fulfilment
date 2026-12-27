"use client";
import { ShirtCustomisationWorkspace } from "../components/shirt-customisation-workspace";
import "./shirt-workspace.css";
import { OrderDeliverySection } from "../components/order-delivery-section";
import { OrderPackingVideos } from "../components/order-packing-videos";
import { productionBatchLabel } from "@/lib/production-tracking";
import { TikTokTutorialSettings } from "@/components/tiktok-tutorial-settings";
import { useLanguage, LanguageProvider, LanguageSwitcher, WorkspaceLoading } from "../components/dashboard-language";
import { NotificationBar, NotificationMessage, NotificationProvider } from "../components/notification-bar";
import { LoadingIndicator } from "../components/loading-indicator";

import "./settings.css";
import { CreatorSheetLink } from "../components/creator-sheet-link";
import { CreatorVipInvitations } from "../components/creator-vip-invitations";
import { probeNfcHelper, waitForNfcHelper } from "../lib/nfc-helper";

import dynamic from "next/dynamic";
import { isUgcOrder } from "../lib/marketing-ugc";
const MarketingUgcWorkspace = dynamic(() => import("../components/marketing-ugc-workspace").then(module => module.MarketingUgcWorkspace), { loading: () => <WorkspaceLoading /> });
import { compactOrderLabel, normalizeTableLayout, tableColumns, type TableColumn, type TableLayouts, type TableView } from "../lib/table-layout";
const TableLayoutEditor = dynamic(() => import("../components/table-layout-editor"));
import { OrderTableRow } from "../components/order-table-row";
import { TikTokCustomisationQueue } from "../components/tiktok-customisation-queue";
import { TikTokShippingPanel } from "../components/tiktok-shipping-panel";
const NfcCardWorkspace = dynamic(() => import("../components/nfc-card-workspace").then(module => module.NfcCardWorkspace), { loading: () => <WorkspaceLoading /> });
import { VirtualOrderTable, VirtualPackingList } from "../components/virtual-order-list";
import { saveImportedOrders } from "../lib/order-import-save";
import { SocialMediaManager } from "../components/social-media-manager";
import { WorkspaceDataCache, sharedTablesForWorkspace } from "../lib/workspace-data";

import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, DragEvent, FormEvent, SVGProps } from "react";
import { applyTikTokDetailEntries, detectCsvKind, fulfilledOrdersCsv, importShopifyData, importTikTokShopData, normalizePaymentProcessor, parseTikTokDetailsBlock, tikTokCertificateJson, tikTokDetailsToText } from "../lib/importer";
import { parseBankStatementCsv } from "../lib/bank-statements";
import { buildSalesReportRows, isCreatorFreeOrder, isCreatorSampleOrder, manualOrderFor, summarizeSales, type SalesReportRow, type SalesSummary } from "../lib/sales";
import { stockCharacters, summarizeStock } from "../lib/stock";
import { mediaFileExtension, voiceBackupFileName } from "../lib/voice-file-name";
import { isRemovedFromQueue } from "../lib/order-queue";
import { productionPrintNextStatus, shouldAdvanceAfterProductionPrint } from "../lib/fulfilment-transitions";
import { matchBatchLabel } from "../lib/fulfilment-batches";
import { mergeRefreshedOrder } from "../lib/order-refresh";
import { canJoinBatch } from "../lib/fulfilment-batches";
import { isPlushCharmOrder } from "../lib/plush-charm";
import {
  createDashboardAccount,
  createAccountingDocumentSignedUrl,
  deleteSalesConsumptionMapping,
  deleteContentIdea,
  deleteContentPlanItem,
  deleteDashboardAccount,
  deleteCreatorFreeSample,
  deleteAccountingDocument,
  deleteAccountingTransaction,
  deleteAccountingBankStatementLine,
  ensurePaymentProcessors,
  fetchAccountingCategories,
  fetchAccountingBankStatementLines,
  fetchAccountingDocuments,
  fetchAccountingLedgerEntries,
  fetchAccountingTransactions,
  fetchAiAccountantReviews,
  fetchContentIdeas,
  fetchContentPlanItems,
  fetchCreatorCommissions,
  fetchCreatorFreeSamples,
  fetchCreatorFreeSampleCodes,
  fetchCreatorPayouts,
  fetchCreatorProfiles,
  fetchEnvelopePrintSettings,
  fetchMetaCapiLogs,
  fetchMetaCapiSettings,
  fetchManualOrders,
  fetchWhatsAppLeads,
  fetchSalesConsumptionMappings,
  fetchSharedActivity,
  fetchSharedOrderById,
  fetchSharedOrderSummaryChangesSince,
  fetchSharedOrderSummaryPage,
  fetchDashboardAccounts,
  fetchPaymentProcessorSettings,
  fetchSalesFeeSettings,
  fetchStockSettings,
  insertSharedActivity,
  loginDashboardAccount,
  refreshDashboardSession,
  importCreatorFreeSample,
  saveAccountingDocument,
  saveAccountingBankStatementLine,
  saveAccountingBankStatementLines,
  saveAccountingCategory,
  saveAccountingLedgerEntries,
  saveAccountingTransaction,
  saveAiAccountantReviews,
  saveContentIdea,
  saveContentPlanItem,
  saveCreatorPayout,
  saveCreatorFreeSample,
  saveCreatorPayoutInfo,
  saveCreatorProfile,
  saveEnvelopePrintSettings,
  saveMetaCapiSettings,
  saveSalesConsumptionMapping,
  saveStockSetting,
  saveWhatsAppLeads,
  savePaymentProcessorSetting,
  saveSalesFeeSettings,
  subscribeToSharedData,
  syncCreatorCommissions,
  syncFulfilmentSalesToMonthlyJournal,
  supabaseConfigured,
  updateDashboardAccount,
  updateCreatorCommissionStatus,
  updateWhatsAppLead,
  uploadAccountingDocumentFile,
  type DashboardSession,
} from "../lib/supabase";
import { manualOrderCharactersForProduct, manualOrderProductFamily, manualOrderProducts } from "../lib/manual-order-products";
import { orderStatuses, type AccountingBankStatementLine, type AccountingCategory, type AccountingDocument, type AccountingLedgerEntry, type AccountingTransaction, type AiAccountantReview, type CommissionStatus, type ContentIdeaItem, type ContentIdeaReference, type ContentPlanItem, type CreatorCommission, type CreatorPayout, type CreatorProfile, type CreatorStatus, type CreatorTier, type DashboardAccount, type EnvelopePrintSettings, type ManualOrder, type MetaCapiLog, type MetaCapiSettings, type Order, type OrderStatus, type PaymentProcessorSetting, type SalesConsumptionMapping, type SalesFeeSetting, type StockSetting, type UserRole, type WhatsAppLead, type WhatsAppLeadStatus } from "../lib/types";
const MonthlyJournalWorkspace = dynamic(() => import("../components/monthly-journal-workspace").then((module) => module.MonthlyJournalWorkspace), { loading: () => <WorkspaceLoading /> });
const ShopifyAppWorkspace = dynamic(() => import("../components/shopify-app-workspace").then((module) => module.ShopifyAppWorkspace), { loading: () => <WorkspaceLoading /> });
const BatchFulfilmentWorkspace = dynamic(() => import("../components/batch-fulfilment-workspace").then(module => module.BatchFulfilmentWorkspace), { loading: () => <WorkspaceLoading /> });
const BatchAssignment = dynamic(() => import("../components/batch-fulfilment-workspace").then(module => module.BatchAssignment), { ssr: false });
const CertificateSyncStatus = dynamic(() => import("../components/certificate-sync-status"), { ssr: false });
const ProductionScannerWorkspace = dynamic(() => import("../components/production-scanner-workspace").then(module => module.ProductionScannerWorkspace), { loading: () => <WorkspaceLoading /> });
const AudioScannerWorkspace = dynamic(() => import("../components/audio-scanner-workspace").then((module) => module.AudioScannerWorkspace), { loading: () => <WorkspaceLoading /> });
import { OrderBarcode, packingItemBarcodeValue } from "../components/order-barcode";
import { ManualOrderIntakeRecords } from "../components/manual-order-intake-records";

type Session = DashboardSession;
const CreatorProfilesContext = createContext<CreatorProfile[]>([]);
const FreeCreatorSampleCodesContext = createContext<string[]>([]);
const UgcCodesContext = createContext<string[]>([]);
const DailyProductionAssistant = dynamic(() => import("../components/daily-production-assistant").then(module => module.DailyProductionAssistant), { loading: () => <WorkspaceLoading /> });
const SpeakerWorkspace = dynamic(() => import("../components/speaker-workspace").then(module => module.SpeakerWorkspace), { loading: () => <WorkspaceLoading /> });
const ProductionTrackingWorkspace = dynamic(() => import("../components/production-tracking-workspace").then(module => module.ProductionTrackingWorkspace), { loading: () => <WorkspaceLoading /> });
const ProductionOrderTracking = dynamic(() => import("../components/production-order-tracking").then(module => module.ProductionOrderTracking), { loading: () => <WorkspaceLoading /> });

type View =
  | "orders" | "fulfilment" | "packing_slips" | "shirt_customisation" | "print_envelope" | "nfc_card" | "import" | "tiktok_shop" | "fulfilled" | "history" | "settings" | "meta_capi" | "stock" | "sales_report"
  | "accounting_dashboard" | "accounting_documents" | "accounting_transactions" | "accounting_csv_import" | "accounting_profit_loss" | "accounting_balance_sheet"
  | "accounting_cash_flow" | "accounting_owner_equity" | "accounting_operating_costs" | "accounting_general_ledger" | "accounting_trial_balance" | "accounting_payable" | "accounting_receivable"
  | "accounting_other_income"
  | "accounting_bank_reconciliation" | "accounting_product_profitability" | "accounting_marketing_profitability" | "accounting_cash_position"
  | "accounting_tax_reports" | "accounting_settings" | "accounting_files" | "accounting_general_journal" | "accounting_t_accounts" | "accounting_unit_costs" | "accounting_financial_reports"
  | "monthly_journal_inbox" | "monthly_journal_import" | "monthly_journal_shopee" | "monthly_journal_shortcuts" | "monthly_journal_source_documents" | "monthly_journal_general_journal" | "monthly_journal_reports" | "monthly_journal_accounts" | "monthly_journal_account_activity"
  | "content_dashboard" | "content_plan" | "content_ideas"
  | "manual_orders_dashboard" | "manual_orders_preorders" | "manual_orders_leads"
  | "marketing_ugc" | "creator_dashboard" | "creator_accounts" | "creator_sales" | "creator_commissions" | "creator_payouts" | "creator_analytics" | "creator_free_samples" | "plush_charm_orders" | "shopify_app" | "audio_scanner" | "batch_fulfilment" | "production_tracking" | "production_batches" | "production_orders" | "production_speakers" | "production_scanner" | "social_media_manager";
type Workspace = "marketing" | "batch_fulfilment" | "fulfilment" | "manual_orders" | "accounting" | "formal_accounting" | "monthly_journal" | "creator" | "inventory" | "reports" | "content" | "settings" | "shopify_app" | "audio_scanner" | "production_tracking" | "social_media_manager";
type SalesRange = "active" | "today" | "7d" | "30d" | "lifetime";
type SortKey = "orderNumber" | "importedAt" | "updatedAt";
type SortDirection = "asc" | "desc";
type SortChoice = `${SortKey}:${SortDirection}`;
type SourceFilter = "all" | "shopify" | "tiktok" | "whatsapp";
type PackingProductFilter = "all" | "classic_plushies" | "plush_charms";
type CollectedMetric = "bankTransfer" | "stripeCollected" | "xenditCollected" | "totalCollected";
type DiscountMetric = "productDiscounted" | "shippingDiscounted";
type FeeMetric = "processingFees" | "shopifyFees" | "totalFees";
type FinancialReportType = "income_statement" | "balance_sheet" | "cash_summary";
type AccountingPeriodMode = "this_month" | "lifetime" | "custom";
type CashFlowActivity = "operating" | "investing" | "financing";
type BankStatementSection = "unmatched" | "in_progress" | "shopee" | "accounts" | "payment_processors" | "sales" | "transfers" | "ignored";
type TikTokCertificatePayload = ReturnType<typeof tikTokCertificateJson>;
type TikTokDetailFormEntry = {
  id: string;
  identifier: string;
  details: string;
  username: string;
  plushName: string;
  gender: string;
  birthDate: string;
  birthPlace: string;
  favouritePerson: string;
  belongsTo: string;
  meaningfulNote: string;
  fileDataUrl: string;
  fileName: string;
  fileType: string;
};
type FreeCreatorSample = {
  id: string;
  creatorName: string;
  creatorUrl: string;
  sampleCode: string;
  productCollection?: "classics" | "plush_charms_v1";
  shopifyDiscountId?: string;
  orderNumber?: string;
  givenAt: string;
  notes: string;
};
type FreeCreatorSampleBundle = {
  key: string;
  creatorName: string;
  creatorUrl: string;
  productCollection: "classics" | "plush_charms_v1";
  baseCode: string;
  givenAt: string;
  notes: string;
  samples: FreeCreatorSample[];
};
type StoredUiPreferences = {
  view?: View;
  query?: string;
  statusFilter?: "all" | OrderStatus;
  packingStatusFilter?: "all" | OrderStatus;
  packingProductFilter?: PackingProductFilter;
  envelopeStatusFilter?: "all" | OrderStatus;
  tikTokStatusFilter?: "all" | OrderStatus;
  sourceFilter?: SourceFilter;
  dashboardStatus?: OrderStatus | "total";
  dashboardStatusTwo?: OrderStatus | "total";
  salesRange?: SalesRange;
  collectedMetric?: CollectedMetric;
  discountMetric?: DiscountMetric;
  feeMetric?: FeeMetric;
  sortKey?: SortKey;
  sortDirection?: SortDirection;
  reportStartDate?: string;
  reportEndDate?: string;
  reportSourceFilter?: SourceFilter;
  fulfilmentStartDate?: string;
  fulfilmentEndDate?: string;
};
type ActivityEvent = {
  id: string;
  orderNumber?: string;
  action: string;
  detail: string;
  actor: string;
  createdAt: string;
};
type AccountingDocumentForm = {
  name: string;
  supplier: string;
  description: string;
  documentDate: string;
  amount: string;
  categoryId: string;
  transactionType: "income" | "expense";
  taxTreatment: string;
  notes: string;
};
type AccountingTransactionForm = {
  businessEvent: string;
  transactionDate: string;
  description: string;
  accountName: string;
  amount: string;
  categoryId: string;
  transactionType: "income" | "expense" | "transfer";
  paymentStatus: "paid_in_full" | "deposit_paid" | "on_credit";
  paymentMethod: string;
  supplier: string;
  quantity: string;
  unitCost: string;
  depositAmount: string;
  invoiceNumber: string;
  dueDate: string;
  supplierTerms: string;
  taxTreatment: string;
  notes: string;
};
type OtherIncomeSaleLine = {
  character: string;
  quantity: string;
  unitPrice: string;
};
type AccountingAccountForm = {
  id: string;
  name: string;
  accountType: AccountingCategory["accountType"];
  reportSection: string;
  parentId: string;
  dataSourceType: AccountingCategory["dataSourceType"];
  sourceModule: string;
  sourceEntity: string;
  postingTrigger: string;
  allowSubAccounts: boolean;
  active: boolean;
};
type BookkeepingSectionKey = "inventory" | "expense" | "asset" | "marketing" | "otherIncome" | "ownerEquity";
type BookkeepingCategoryForm = {
  section: BookkeepingSectionKey;
  name: string;
};
type SalesConsumptionMappingForm = {
  sku: string;
  inventoryItem: string;
  quantityPerSale: string;
};
type OperatingCostReleaseForm = {
  transactionDate: string;
  amount: string;
  description: string;
};
type BookkeepingCsvImportRow = {
  id: string;
  rowNumber: number;
  transactionDate: string;
  description: string;
  businessEvent: (typeof businessEvents)[number]["value"];
  categoryName: string;
  supplier: string;
  amount: number;
  quantity: number;
  unitCost: number;
  paymentStatus: AccountingTransactionForm["paymentStatus"];
  paymentMethod: string;
  depositAmount: number;
  invoiceNumber: string;
  notes: string;
  warnings: string[];
};
type AiImportAction = "create_transaction" | "match_existing" | "ignore" | "internal_transfer" | "manual_required";
type AiImportGroup = "ready" | "matched" | "internal" | "ignored" | "manual" | "duplicate" | "error";
type AiAccountantCsvRow = {
  id: string;
  rowNumber: number;
  raw: Record<string, string>;
  importAction: AiImportAction | "";
  existingTransactionId: string;
  bankStatementId: string;
  bankTransactionId: string;
  bankAccountName: string;
  bankName: string;
  statementMonth: string;
  bankDate: string;
  bankDescription: string;
  bankReference: string;
  bankAmount: number;
  bankDirection: "money_in" | "money_out" | "";
  businessEvent: string;
  account: string;
  counterparty: string;
  description: string;
  amount: number;
  paymentStatus: AccountingTransactionForm["paymentStatus"];
  paymentMethod: string;
  sourcePlatform: string;
  sourceReference: string;
  quantity: number;
  unitCost: number;
  documentReference: string;
  duplicateCheckKey: string;
  matchedTransactionId: string;
  internalTransferGroup: string;
  aiConfidence: number;
  aiReason: string;
  reviewRequired: boolean;
  notes: string;
  group: AiImportGroup;
  errors: string[];
  warnings: string[];
  duplicateCandidateId: string;
};
type BankStatementMatchForm = {
  businessEvent: string;
  accountName: string;
  notes: string;
};
type EnvelopeSlot = {
  order: Order | null;
  manualName: string;
  name: string;
};
type ContentPlanForm = {
  title: string;
  plannedDate: string;
  platform: string;
  contentType: string;
  notes: string;
};
type ContentIdeaForm = {
  title: string;
  idea: string;
  references: ContentIdeaReference[];
  referenceName: string;
  referenceUrl: string;
};
type InventoryCostField = "unitCost" | "quantity" | "amount";
type AccountOption = {
  value: string;
  label: string;
};

const salesRanges: { value: SalesRange; label: string }[] = [
  { value: "active", label: "Active orders" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Past 7 days" },
  { value: "30d", label: "Past 30 days" },
  { value: "lifetime", label: "Lifetime" },
];

const dashboardSelectableStatuses: { value: OrderStatus | "total"; label: string }[] = [
  { value: "total", label: "Total orders" },
  { value: "new_order", label: "New orders" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "issue", label: "Issues" },
];

const sourceModules = ["Shopify", "TikTok Shop", "Fulfilment", "Inventory", "Payment Processor", "Tax Engine", "Depreciation Engine", "Manual Transactions", "Subscription Engine", "Payroll Engine"];
const postingTriggers = ["Manual Entry", "Order Created", "Payment Received", "Order Fulfilled", "Order Packed", "Payout Received", "Inventory Adjusted", "Bill Created"];
const paymentAccounts = ["Bank Account", "Shopee Pay"];
const stockPurchaseAccounts = [
  "Billy Plush Skin",
  "Tootsie Plush Skin",
  "Hunnie Plush Skin",
  "Dragon Warrior Plush Skin",
  "Speakers",
  "Boxes",
  "NFC Chips",
] as const;
const bookkeepingInventoryStockKeys = ["BILLY", "TOOTSIE", "HUNNIE", "DRAGON WARRIOR", "PACKAGING", "BOXES", "BUBBLE WRAP", "CARRIAGE INWARD", "WAX SEAL"];
const newAssetOptionValue = "__new_asset__";
const bookkeepingSectionConfigs: Record<BookkeepingSectionKey, {
  label: string;
  singularLabel: string;
  reportSection: string;
  accountType: AccountingCategory["accountType"];
  parentAccount: string;
  sourceEntity: string;
  defaults: readonly string[];
}> = {
  inventory: {
    label: "Inventory items",
    singularLabel: "Inventory item",
    reportSection: "Bookkeeping Inventory",
    accountType: "asset",
    parentAccount: "Inventory",
    sourceEntity: "Inventory item",
    defaults: ["BILLY", "TOOTSIE", "HUNNIE", "DRAGON WARRIOR", "Packaging", "Carton Box", "Bubble wrap", "Carriage Inward", "Wax seal"],
  },
  expense: {
    label: "Expense categories",
    singularLabel: "Expense category",
    reportSection: "Bookkeeping Expenses",
    accountType: "expense",
    parentAccount: "Expenses",
    sourceEntity: "Expense category",
    defaults: ["Labour", "Samples", "JnT (Carriage Outwards)"],
  },
  asset: {
    label: "Assets",
    singularLabel: "Asset",
    reportSection: "Bookkeeping Assets",
    accountType: "asset",
    parentAccount: "Equipment",
    sourceEntity: "Asset",
    defaults: [],
  },
  marketing: {
    label: "Marketing categories",
    singularLabel: "Marketing category",
    reportSection: "Bookkeeping Marketing",
    accountType: "expense",
    parentAccount: "Marketing Expenses",
    sourceEntity: "Marketing category",
    defaults: ["Meta ads", "TikTok ads"],
  },
  otherIncome: {
    label: "Other income accounts",
    singularLabel: "Other income account",
    reportSection: "Revenue",
    accountType: "revenue",
    parentAccount: "Revenue",
    sourceEntity: "Other income sale",
    defaults: ["Offline sales"],
  },
  ownerEquity: {
    label: "Owner's equity accounts",
    singularLabel: "Owner's equity account",
    reportSection: "Equity",
    accountType: "equity",
    parentAccount: "Equity",
    sourceEntity: "Owner equity movement",
    defaults: ["Owner Capital", "Owner Drawings"],
  },
};
const prepaidOperatingCostAccountName = "Pre-paid Operating Cost";
const legacyPrepaidOperatingCostAccountNames = ["Prepaid Operating Expense", "Operating Costs"];
function isPrepaidOperatingCostAccountName(name: string) {
  return [prepaidOperatingCostAccountName, ...legacyPrepaidOperatingCostAccountNames].some((accountName) => accountName.toLowerCase() === name.toLowerCase());
}
function displayAccountingAccountName(name: string) {
  return isPrepaidOperatingCostAccountName(name) ? prepaidOperatingCostAccountName : name;
}
const businessEvents = [
  { group: "Money out", value: "inventory_purchase", label: "Inventory", transactionLabel: "Inventory Purchase", accountingMapping: "Inventory", accounts: ["BILLY", "TOOTSIE", "HUNNIE", "DRAGON WARRIOR", "Packaging", "Carton Box", "Bubble wrap", "Carriage Inward", "Wax seal"] },
  { group: "Money out", value: "expense", label: "Expenses", transactionLabel: "Expense", accountingMapping: "Expenses", accounts: ["Labour", "Samples", "JnT (Carriage Outwards)"] },
  { group: "Money out", value: "asset_purchase", label: "Assets", transactionLabel: "Asset Purchase", accountingMapping: "Assets", accounts: ["New asset"] },
  { group: "Money out", value: "marketing_expense", label: "Marketing", transactionLabel: "Marketing Expense", accountingMapping: "Marketing", accounts: ["Meta ads", "TikTok ads"] },
  { group: "Money in", value: "payment_processor_paid", label: "Cash", transactionLabel: "Cash", accountingMapping: "Cash", accounts: ["Bank Transfer", "Stripe", "Xendit", "TikTok", "Payment Processing Fees", "Owner's Equity", "Drawings"] },
  { group: "Money in", value: "other_income", label: "Other Income", transactionLabel: "Other Income", accountingMapping: "Other Income", accounts: ["Offline sales"] },
  { group: "Money out", value: "operating_cost", label: "Operating Cost", transactionLabel: "Operating Cost", accountingMapping: prepaidOperatingCostAccountName, accounts: [prepaidOperatingCostAccountName] },
  { group: "Equity", value: "owner_contribution", label: "Owner Capital", transactionLabel: "Owner Capital Injection", accountingMapping: "Owner's Equity", accounts: ["Owner Capital"] },
  { group: "Equity", value: "owner_drawings", label: "Owner Drawings", transactionLabel: "Owner Drawings", accountingMapping: "Owner's Equity", accounts: ["Owner Drawings"] },
] as const;
const aiAccountantRequiredColumns = [
  "import_action",
  "existing_transaction_id",
  "bank_statement_id",
  "bank_transaction_id",
  "bank_account_name",
  "bank_name",
  "statement_month",
  "bank_date",
  "bank_description",
  "bank_reference",
  "bank_amount",
  "bank_direction",
  "business_event",
  "account",
  "counterparty",
  "description",
  "amount",
  "payment_status",
  "payment_method",
  "source_platform",
  "source_reference",
  "quantity",
  "unit_cost",
  "document_reference",
  "duplicate_check_key",
  "matched_transaction_id",
  "internal_transfer_group",
  "ai_confidence",
  "ai_reason",
  "review_required",
  "notes",
] as const;
const aiImportActions: readonly AiImportAction[] = ["create_transaction", "match_existing", "ignore", "internal_transfer", "manual_required"];
const aiBusinessEvents = [
  "inventory_purchase",
  "expense",
  "asset_purchase",
  "marketing_expense",
  "payment_processor_paid",
  "owner_contribution",
  "owner_drawings",
  "operating_cost",
  "other_income",
  "inventory_rejected",
  "settle_payment",
  "operating_cost_release",
  "bank_statement_match",
  "bookkeeping_csv_import",
] as const;
const rejectedInventoryOption = "Rejected Inventory";
const bookkeepingEventByView: Partial<Record<View, (typeof businessEvents)[number]["value"]>> = {
  accounting_transactions: "inventory_purchase",
  accounting_documents: "expense",
  accounting_balance_sheet: "asset_purchase",
  accounting_profit_loss: "marketing_expense",
  accounting_cash_flow: "payment_processor_paid",
  accounting_other_income: "other_income",
  accounting_operating_costs: "operating_cost",
};

const accountingPresetAccounts: Omit<AccountingCategory, "id" | "parentId" | "active">[] = [
  { name: "Bank Account", accountType: "asset", reportSection: "Current Assets", dataSourceType: "system_generated", sourceModule: "Payment Processor", sourceEntity: "Payouts", postingTrigger: "Payout Received", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Shopee Pay", accountType: "asset", reportSection: "Current Assets", dataSourceType: "manual", sourceModule: "Book Keeping", sourceEntity: "Shopee Pay wallet", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Accounts Receivable", accountType: "asset", reportSection: "Current Assets", dataSourceType: "system_generated", sourceModule: "Shopify", sourceEntity: "Orders", postingTrigger: "Order Paid", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Payment Processors", accountType: "asset", reportSection: "Current Assets", dataSourceType: "system_generated", sourceModule: "Payment Processor", sourceEntity: "Processor Balances", postingTrigger: "Payment Received", allowSubAccounts: true, allowedTransactionTypes: [] },
  { name: "Inventory", accountType: "asset", reportSection: "Current Assets", dataSourceType: "hybrid", sourceModule: "Inventory", sourceEntity: "Inventory Items", postingTrigger: "Inventory Purchased", allowSubAccounts: true, allowedTransactionTypes: [] },
  { name: "Prepaid Expenses", accountType: "asset", reportSection: "Current Assets", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: prepaidOperatingCostAccountName, accountType: "asset", reportSection: "Current Assets", dataSourceType: "manual", sourceModule: "Book Keeping", sourceEntity: "Operating cost purchases", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Equipment", accountType: "asset", reportSection: "Non Current Assets", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Accumulated Depreciation", accountType: "asset", reportSection: "Non Current Assets", dataSourceType: "system_generated", sourceModule: "Depreciation Engine", sourceEntity: "Equipment", postingTrigger: "Depreciation Run", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Accounts Payable", accountType: "liability", reportSection: "Liabilities", dataSourceType: "hybrid", sourceModule: "Manual Transactions", sourceEntity: "Supplier Bills", postingTrigger: "Bill Created", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Tax Payable", accountType: "liability", reportSection: "Liabilities", dataSourceType: "system_generated", sourceModule: "Tax Engine", sourceEntity: "Tax Payable", postingTrigger: "Tax Calculated", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Accrued Expenses", accountType: "liability", reportSection: "Liabilities", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Customer Deposits", accountType: "liability", reportSection: "Liabilities", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Loan", accountType: "liability", reportSection: "Long Term Liabilities", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Owner Capital", accountType: "equity", reportSection: "Equity", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Owner Drawings", accountType: "equity", reportSection: "Equity", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Retained Earnings", accountType: "equity", reportSection: "Equity", dataSourceType: "system_generated", sourceModule: "Accounting", sourceEntity: "Closed Earnings", postingTrigger: "Year Closed", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Current Year Earnings", accountType: "equity", reportSection: "Equity", dataSourceType: "system_generated", sourceModule: "Accounting", sourceEntity: "Current Profit", postingTrigger: "Report Generated", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Shopify Sales", accountType: "revenue", reportSection: "Revenue", dataSourceType: "system_generated", sourceModule: "Shopify", sourceEntity: "Orders", postingTrigger: "Payment Received", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "TikTok Shop Sales", accountType: "revenue", reportSection: "Revenue", dataSourceType: "system_generated", sourceModule: "TikTok Shop", sourceEntity: "Orders", postingTrigger: "Payment Received", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Shipping Revenue", accountType: "revenue", reportSection: "Revenue", dataSourceType: "system_generated", sourceModule: "Shopify", sourceEntity: "Shipping Charges", postingTrigger: "Payment Received", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Meta Advertising", accountType: "expense", reportSection: "Marketing Expenses", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "TikTok Advertising", accountType: "expense", reportSection: "Marketing Expenses", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Influencer Marketing", accountType: "expense", reportSection: "Marketing Expenses", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Affiliate Commissions", accountType: "expense", reportSection: "Marketing Expenses", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Content Creation", accountType: "expense", reportSection: "Marketing Expenses", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Payment Processor Fees", accountType: "expense", reportSection: "Admin Fees", dataSourceType: "system_generated", sourceModule: "Payment Processor", sourceEntity: "Processor Fees", postingTrigger: "Payment Received", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Operating Expense", accountType: "expense", reportSection: "Admin Fees", dataSourceType: "system_generated", sourceModule: "Fulfilment", sourceEntity: "Sales consumption mappings", postingTrigger: "Payment Received", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "Income Tax Expense", accountType: "expense", reportSection: "Tax", dataSourceType: "system_generated", sourceModule: "Tax Engine", sourceEntity: "Profit Tax", postingTrigger: "Tax Calculated", allowSubAccounts: false, allowedTransactionTypes: [] },
  { name: "SST Expense", accountType: "expense", reportSection: "Tax", dataSourceType: "system_generated", sourceModule: "Tax Engine", sourceEntity: "SST", postingTrigger: "Tax Calculated", allowSubAccounts: false, allowedTransactionTypes: [] },
];
const manualExpenseAccounts = [
  ["Rejected Inventory", "Expense", false],
  ["Software Expenses", "Expense", true],
  ["Shopify Subscription", "Software Expenses", false],
  ["ChatGPT Subscription", "Software Expenses", false],
  ["Canva Subscription", "Software Expenses", false],
  ["Upload Lift", "Software Expenses", false],
  ["Domain & Hosting", "Software Expenses", false],
  ["Other Software", "Software Expenses", false],
  ["Professional Fees", "Admin Fees", false],
  ["Bank Charges", "Admin Fees", false],
  ["Office Expenses", "Admin Fees", false],
  ["Samples & Testing", "Admin Fees", false],
  ["Miscellaneous Expenses", "Admin Fees", false],
  ["Salary Expense", "Salary", false],
  ["Tax Penalties", "Tax", false],
] as const;
const softwareExpenseAccountNames = manualExpenseAccounts
  .filter(([, section]) => section === "Software Expenses")
  .map(([name]) => name);
const expenseOptionReportSections = [
  bookkeepingSectionConfigs.expense.reportSection,
  "Software Expenses",
  "Admin Fees",
  "Salary",
  "Tax",
];
const cogsAccounts = ["Plushie Cost", "Speaker Cost", "Packaging Cost", "Shipping Cost", "Labour Cost", "NFC Cost", "Other Direct Costs"] as const;

const salesConsumptionMappingFormDefaults: SalesConsumptionMappingForm = {
  sku: "BILLY",
  inventoryItem: "",
  quantityPerSale: "1",
};
const defaultOtherIncomeSaleLines = (): OtherIncomeSaleLine[] => stockCharacters.map((character) => ({ character, quantity: "", unitPrice: "" }));

function normalizeAccountingItem(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, " ");
}

function inventoryAccountKey(value: string) {
  const normalized = normalizeAccountingItem(value);
  if (normalized === "PLUSH TOY") return "";
  const aliases: Record<string, string> = {
    "PLUSHIE SPEAKER": "SPEAKER",
    SPEAKERS: "SPEAKER",
    "NFC CARDS": "NFC CARD",
    "NFC CHIPS": "NFC CARD",
    BOXES: "CARTON BOX",
  };
  if (aliases[normalized]) return aliases[normalized];
  const character = stockCharacters.find((item) => normalized === item || normalized.includes(item));
  const isPlushSkinName = /\bPLUSH(?:IE)?\b/.test(normalized) || /\bSKIN\b/.test(normalized);
  if (character && (normalized === character || isPlushSkinName)) return character;
  const withoutPlushSkinWords = normalized.replace(/\bPLUSH(?:IE)?\b/g, "").replace(/\bSKIN\b/g, "").replace(/\s+/g, " ").trim();
  if (aliases[withoutPlushSkinWords]) return aliases[withoutPlushSkinWords];
  const exactCharacter = stockCharacters.find((item) => withoutPlushSkinWords === item);
  return exactCharacter ?? withoutPlushSkinWords;
}

function cogsAccountForInventoryItem(itemName: string) {
  const normalized = inventoryAccountKey(itemName);
  if (normalized.includes("SPEAKER") || normalized.includes("VOICE")) return "Speaker Cost";
  if (normalized.includes("NFC")) return "NFC Cost";
  if (normalized.includes("PACK") || normalized.includes("BOX") || normalized.includes("BUBBLE") || normalized.includes("WAX")) return "Packaging Cost";
  if (normalized.includes("SHIPPING") || normalized.includes("CARRIAGE")) return "Shipping Cost";
  if (normalized.includes("LABOUR") || normalized.includes("LABOR")) return "Labour Cost";
  if (stockCharacters.includes(normalized as (typeof stockCharacters)[number]) || normalized.includes("PLUSH")) return "Plushie Cost";
  return "Other Direct Costs";
}
const processorAccounts = ["Xendit", "Stripe", "TikTok"] as const;

const fulfilmentViews: readonly View[] = ["orders", "fulfilment", "packing_slips", "shirt_customisation", "print_envelope", "nfc_card", "import", "tiktok_shop", "fulfilled"];
const accountingViews: readonly View[] = [
  "accounting_dashboard",
  "accounting_bank_reconciliation",
  "accounting_transactions",
  "accounting_csv_import",
  "accounting_payable",
  "accounting_files",
  "accounting_documents",
  "accounting_balance_sheet",
  "accounting_profit_loss",
  "accounting_cash_flow",
  "accounting_owner_equity",
  "accounting_other_income",
  "accounting_operating_costs",
  "accounting_settings",
];
const formalAccountingViews: readonly View[] = ["accounting_general_journal", "accounting_t_accounts", "accounting_unit_costs", "accounting_financial_reports"];
const monthlyJournalViews: readonly View[] = ["monthly_journal_inbox", "monthly_journal_import", "monthly_journal_shopee", "monthly_journal_shortcuts", "monthly_journal_source_documents", "monthly_journal_general_journal", "monthly_journal_reports", "monthly_journal_account_activity", "monthly_journal_accounts"];
const contentViews: readonly View[] = ["content_dashboard", "content_plan", "content_ideas"];
const manualOrderViews: readonly View[] = ["manual_orders_dashboard", "manual_orders_preorders", "manual_orders_leads"];
const manualOrderCharacters = ["Billy", "Tootsie", "Hunnie", "Dragon Warrior"] as const;
const creatorViews: readonly View[] = ["creator_dashboard", "creator_accounts", "creator_sales", "creator_commissions", "creator_payouts", "creator_analytics", "creator_free_samples"];
const creatorAdminViews: readonly View[] = ["creator_accounts", "creator_sales", "creator_commissions", "creator_payouts", "creator_analytics", "creator_free_samples"];
const dashboardViews: readonly View[] = ["social_media_manager", "production_tracking", "production_batches", "production_orders", "production_speakers", "production_scanner", "marketing_ugc","batch_fulfilment", ...fulfilmentViews, "history", "settings", "meta_capi", "stock", "sales_report", "plush_charm_orders", "shopify_app", "audio_scanner", ...manualOrderViews, ...accountingViews, ...formalAccountingViews, ...monthlyJournalViews, ...contentViews, ...creatorViews];
const adminOnlyViews = new Set<View>(["social_media_manager", "marketing_ugc","history", "settings", "meta_capi", "stock", "sales_report", "shopify_app", "audio_scanner", ...manualOrderViews, ...accountingViews, ...formalAccountingViews, ...monthlyJournalViews, ...contentViews, ...creatorAdminViews]);
const workspaceDefaultViews: Record<Workspace, View> = {
  social_media_manager: "social_media_manager",
  production_tracking: "production_tracking",
  marketing: "marketing_ugc",
  batch_fulfilment: "batch_fulfilment",
  fulfilment: "orders",
  manual_orders: "manual_orders_dashboard",
  accounting: "accounting_dashboard",
  formal_accounting: "accounting_general_journal",
  monthly_journal: "monthly_journal_inbox",
  creator: "creator_dashboard",
  inventory: "stock",
  reports: "sales_report",
  content: "content_dashboard",
  settings: "settings",
  shopify_app: "plush_charm_orders",
  audio_scanner: "audio_scanner",
};
const workspaceLabels: Record<Workspace, string> = {
  social_media_manager: "Social Media Manager",
  production_tracking: "Daily Production",
  marketing: "Marketing",
  batch_fulfilment: "Batch Fulfilment",
  fulfilment: "Fulfilment",
  manual_orders: "Manual Orders",
  accounting: "Book Keeping",
  formal_accounting: "Accounting",
  monthly_journal: "Monthly Journal",
  creator: "Creator Program",
  inventory: "Inventory",
  reports: "Reports",
  content: "Content Plan",
  settings: "Settings",
  shopify_app: "Our Link",
  audio_scanner: "Audio Scanner",
};
const orderStatusFilterValues = ["all", ...orderStatuses] as const;
const sourceFilterValues = ["all", "shopify", "tiktok", "whatsapp"] as const;
const packingProductFilterValues = ["all", "classic_plushies", "plush_charms"] as const;
const dashboardMetricValues = ["total", ...orderStatuses] as const;
const salesRangeValues = ["active", "today", "7d", "30d", "lifetime"] as const;
const collectedMetricValues = ["bankTransfer", "stripeCollected", "xenditCollected", "totalCollected"] as const;
const discountMetricValues = ["productDiscounted", "shippingDiscounted"] as const;
const feeMetricValues = ["processingFees", "shopifyFees", "totalFees"] as const;
const sortKeyValues = ["orderNumber", "importedAt", "updatedAt"] as const;
const sortDirectionValues = ["asc", "desc"] as const;
const sortChoiceLabels: Record<SortChoice, string> = {
  "orderNumber:asc": "Order number, ascending",
  "orderNumber:desc": "Order number, descending",
  "importedAt:asc": "Last added, oldest first",
  "importedAt:desc": "Last added, newest first",
  "updatedAt:asc": "Last edited, oldest first",
  "updatedAt:desc": "Last edited, newest first",
};
const sessionStorageKey = "meaningful-plushies-dashboard-session";
const uiStorageKey = "meaningful-plushies-ui-preferences";
const ordersCacheStorageKey = "meaningful-plushies-orders-cache-v2";
const envelopeSettingsStorageKey = "meaningful-plushies-envelope-print-settings";
const freeCreatorSamplesStorageKey = "meaningful-plushies-free-creator-samples";
const freeCreatorSampleProductLinks = {
  classics: "https://meaningfulplushies.com/products/meaningful-plushie",
  plush_charms_v1: "https://meaningfulplushies.com/products/meaningful-plush-charm",
} as const;
const freeCreatorSampleCollectionLabels = {
  classics: "Meaningful Plushies (Classics)",
  plush_charms_v1: "Meaningful Plush Charms V1",
} as const;
const defaultMetaCapiSettings: MetaCapiSettings = { enabled: false, purchaseMode: "manual_only", testEventCode: "", pixelId: "", browserPixelEnabled: false, trackingNotes: "" };
const shopifyStorefrontUrl = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_URL || "https://meaningfulplushies.com";
const influencerOrderPagePath = process.env.NEXT_PUBLIC_INFLUENCER_ORDER_PAGE_PATH || "/products/build-your-meaningful-plushie";
const defaultEnvelopePrintSettings: EnvelopePrintSettings = {
  fontName: "",
  fontBase64: "",
  fontSize: 56,
  minFontSize: 34,
  boldness: 0,
  letterSpacing: 2.5,
  lineHeight: 0.96,
  textBoxWidth: 300,
  textBoxHeight: 150,
  topX: 301.8,
  topY: 1564.2,
  bottomX: 301.8,
  bottomY: 135.6,
};

type StoredOrdersCache = {
  checkedAt: string;
  orders: Order[];
};

function creatorFreeOrderCode(profile: CreatorProfile) {
  const base = (profile.discountCode || profile.email || profile.displayName || "CREATOR")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base.startsWith("FREE-") ? base : `FREE-${base || "CREATOR"}`;
}

function creatorFreeOrderLink(profile: CreatorProfile) {
  const store = shopifyStorefrontUrl.replace(/\/+$/, "") || "https://meaningfulplushies.com";
  const path = influencerOrderPagePath.startsWith("/") ? influencerOrderPagePath : `/${influencerOrderPagePath}`;
  const redirect = `${path}${path.includes("?") ? "&" : "?"}creator=${encodeURIComponent(profile.discountCode || profile.email || profile.displayName)}`;
  const url = new URL(`/discount/${encodeURIComponent(creatorFreeOrderCode(profile))}`, store);
  url.searchParams.set("redirect", redirect);
  return url.toString();
}

function emptyTikTokDetailEntry(): TikTokDetailFormEntry {
  return {
    id: crypto.randomUUID(),
    identifier: "",
    details: "",
    username: "",
    plushName: "",
    gender: "",
    birthDate: "",
    birthPlace: "",
    favouritePerson: "",
    belongsTo: "",
    meaningfulNote: "",
    fileDataUrl: "",
    fileName: "",
    fileType: "",
  };
}

const collectedMetricLabels: Record<CollectedMetric, string> = {
  bankTransfer: "Bank transfer collected",
  stripeCollected: "Stripe collected",
  xenditCollected: "Xendit collected",
  totalCollected: "Total collected",
};

const discountMetricLabels: Record<DiscountMetric, string> = {
  productDiscounted: "Product discounts",
  shippingDiscounted: "Shipping discounts",
};

const feeMetricLabels: Record<FeeMetric, string> = {
  processingFees: "Payment processing fees",
  shopifyFees: "Shopify fees",
  totalFees: "Total fees",
};

const statusLabels: Record<OrderStatus, string> = {
  awaiting_customisation: "Awaiting Customisation",
  new_order: "New Order",
  uploading_audio: "Uploading Audio",
  sent_for_sewing: "Sent for Sewing",
  packed: "Packed",
  shipped: "Shipped",
  issue: "Issue",
};

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  awaiting_customisation: "new_order",
  new_order: "uploading_audio",
  uploading_audio: "sent_for_sewing",
  sent_for_sewing: "packed",
  packed: "shipped",
};

const legacyStatus: Record<string, OrderStatus> = {
  awaiting_voice: "uploading_audio",
  ready_to_make: "sent_for_sewing",
  making: "sent_for_sewing",
  ready_to_pack: "sent_for_sewing",
  fulfilled: "shipped",
};

type FulfilmentColumn = "orderNumber" | "meaningfulMessage" | "plushName" | "character" | "idWebsiteLink" | "customerName" | "phone";


type NavItem = { view: View; label: string; icon: IconName };

const fulfilmentNavItems: NavItem[] = [
  { view: "orders", label: "Orders", icon: "orders" },
  { view: "fulfilment", label: "Fulfilment", icon: "fulfilment" },
  { view: "packing_slips", label: "Packing Slips", icon: "packing" },
  { view: "shirt_customisation", label: "Shirt Customisation", icon: "packing" },
  { view: "print_envelope", label: "Print Envelope", icon: "envelope" },
  { view: "nfc_card", label: "NFC Card", icon: "report" },
  { view: "import", label: "CSV Import", icon: "import" },
  { view: "tiktok_shop", label: "TikTok Shop", icon: "report" },
];

const fulfilmentAdminNavItems: NavItem[] = [
  { view: "sales_report", label: "Sales Report", icon: "report" },
];
const audioScannerNavItems: NavItem[] = [{ view: "audio_scanner", label: "Scan & Play", icon: "report" }];

const accountingNavItems: NavItem[] = [
  { view: "accounting_dashboard", label: "Book Keeping Book", icon: "ledger" },
  { view: "accounting_payable", label: "Unsettled Payments", icon: "cash" },
  { view: "accounting_files", label: "Files", icon: "documents" },
  { view: "accounting_bank_reconciliation", label: "Bank Statement", icon: "cash" },
  { view: "accounting_csv_import", label: "CSV Import", icon: "import" },
  { view: "accounting_transactions", label: "Inventory", icon: "stock" },
  { view: "accounting_documents", label: "Expenses", icon: "documents" },
  { view: "accounting_balance_sheet", label: "Assets", icon: "accounting" },
  { view: "accounting_profit_loss", label: "Marketing", icon: "report" },
  { view: "accounting_cash_flow", label: "Cash", icon: "cash" },
  { view: "accounting_owner_equity", label: "Owner's Equity", icon: "ledger" },
  { view: "accounting_other_income", label: "Other Income", icon: "cash" },
  { view: "accounting_operating_costs", label: "Operating Cost", icon: "ledger" },
  { view: "accounting_settings", label: "Book Keeping Settings", icon: "settings" },
];
const formalAccountingNavItems: NavItem[] = [
  { view: "accounting_general_journal", label: "General Journal", icon: "ledger" },
  { view: "accounting_t_accounts", label: "T Accounts", icon: "accounting" },
  { view: "accounting_unit_costs", label: "Unit Costs", icon: "stock" },
  { view: "accounting_financial_reports", label: "Financial Reports", icon: "report" },
];
const monthlyJournalNavItems: NavItem[] = [
  { view: "monthly_journal_inbox", label: "Bank Statement Inbox", icon: "ledger" },
  { view: "monthly_journal_import", label: "Import PDF Statement", icon: "import" },
  { view: "monthly_journal_shopee", label: "Shopee PayLater", icon: "cash" },
  { view: "monthly_journal_shortcuts", label: "Shortcuts", icon: "settings" },
  { view: "monthly_journal_source_documents", label: "Add Source Document", icon: "import" },
  { view: "monthly_journal_general_journal", label: "General Journal", icon: "ledger" },
  { view: "monthly_journal_reports", label: "Reports", icon: "report" },
  { view: "monthly_journal_account_activity", label: "Accounts", icon: "accounting" },
  { view: "monthly_journal_accounts", label: "Chart of Accounts", icon: "accounting" },
];

const creatorNavItems: NavItem[] = [
  { view: "creator_dashboard", label: "Creator Dashboard", icon: "creator" },
];

const creatorAdminNavItems: NavItem[] = [
  { view: "creator_dashboard", label: "Overview", icon: "creator" },
  { view: "creator_accounts", label: "Creator Accounts", icon: "creator" },
  { view: "creator_sales", label: "Creator Sales", icon: "report" },
  { view: "creator_commissions", label: "Commissions", icon: "cash" },
  { view: "creator_payouts", label: "Payouts", icon: "cash" },
  { view: "creator_free_samples", label: "Free Creator Sample", icon: "report" },
  { view: "creator_analytics", label: "Analytics", icon: "ledger" },
];

const inventoryNavItems: NavItem[] = [{ view: "stock", label: "Stock Count", icon: "stock" }];
const reportsNavItems: NavItem[] = [{ view: "sales_report", label: "Sales Report", icon: "report" }];
const contentNavItems: NavItem[] = [
  { view: "content_dashboard", label: "Dashboard", icon: "report" },
  { view: "content_plan", label: "Planned Content", icon: "calendar" },
  { view: "content_ideas", label: "Idea Brainstorming", icon: "idea" },
];
const shopifyAppNavItems: NavItem[] = [
  { view: "plush_charm_orders", label: "Plush Charm Orders", icon: "fulfilment" },
  { view: "shopify_app", label: "Our Link Settings", icon: "settings" },
];
const shopifyCharmStaffNavItems: NavItem[] = [{ view: "plush_charm_orders", label: "Plush Charm Orders", icon: "fulfilment" }];
const manualOrderNavItems: NavItem[] = [
  { view: "manual_orders_dashboard", label: "Manual Orders", icon: "orders" },
  { view: "manual_orders_preorders", label: "Preorders", icon: "cash" },
  { view: "manual_orders_leads", label: "Leads", icon: "report" },
];
const settingsNavItems: NavItem[] = [
  { view: "settings", label: "Fulfilment Settings", icon: "settings" },
  { view: "meta_capi", label: "Meta CAPI", icon: "report" },
  { view: "history", label: "History", icon: "history" },
];

function formatDate(value: string, withTime = false) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-MY", withTime
    ? { dateStyle: "medium", timeStyle: "short" }
    : { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function normalizeMalaysiaPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  let normalized = digits;
  if (digits.startsWith("0")) normalized = `6${digits}`;
  if (digits.startsWith("60")) normalized = digits;
  if (digits.startsWith("1") && digits.length >= 9) normalized = `60${digits}`;
  return /^60\d{8,11}$/.test(normalized) ? normalized : "";
}

function parseSimpleCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function csvKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function csvValue(row: Record<string, string>, keys: string[]) {
  for (const key of keys) {
    const value = row[csvKey(key)];
    if (value) return value;
  }
  return "";
}

function parseWhatsAppLeadCsv(text: string, existingLeads: WhatsAppLead[]) {
  const rows = parseSimpleCsv(text);
  if (rows.length < 2) throw new Error("CSV needs a header row and at least one lead row.");
  const headers = rows[0].map(csvKey);
  const existingByPhone = new Map(existingLeads.map((lead) => [lead.phoneNormalized, lead]));
  const leadsByPhone = new Map<string, WhatsAppLead>();
  const warnings: string[] = [];
  const now = new Date().toISOString();
  rows.slice(1).forEach((cells, rowIndex) => {
    const row = headers.reduce<Record<string, string>>((result, header, index) => {
      result[header] = cells[index] ?? "";
      return result;
    }, {});
    const phoneOriginal = csvValue(row, ["phone", "phone_number", "mobile", "whatsapp", "whatsapp_phone", "number"]);
    const phoneNormalized = normalizeMalaysiaPhone(phoneOriginal);
    if (!phoneNormalized) {
      warnings.push(`Row ${rowIndex + 2}: skipped because phone number is missing or invalid.`);
      return;
    }
    const existing = existingByPhone.get(phoneNormalized);
    leadsByPhone.set(phoneNormalized, {
      id: existing?.id ?? crypto.randomUUID(),
      name: csvValue(row, ["name", "customer", "customer_name", "profile_name"]) || existing?.name || "",
      phoneOriginal: phoneOriginal || existing?.phoneOriginal || phoneNormalized,
      phoneNormalized,
      source: csvValue(row, ["source", "lead_source"]) || existing?.source || "",
      campaign: csvValue(row, ["campaign", "campaign_name"]) || existing?.campaign || "",
      adName: csvValue(row, ["ad", "ad_name", "adname"]) || existing?.adName || "",
      firstMessageDate: csvValue(row, ["first_message_date", "date", "created", "messaged_at"]) || existing?.firstMessageDate || "",
      status: existing?.status ?? "open",
      notes: csvValue(row, ["notes", "note"]) || existing?.notes || "",
      importedAt: existing?.importedAt || now,
      updatedAt: now,
    });
  });
  return { leads: Array.from(leadsByPhone.values()), warnings };
}

function dateKey(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthStartKey(date = new Date()) {
  return localDateKey(new Date(date.getFullYear(), date.getMonth(), 1));
}

function monthEndKey(date = new Date()) {
  return localDateKey(new Date(date.getFullYear(), date.getMonth() + 1, 0));
}

function formatMonthLabel(value: string) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return value || "this month";
  return new Intl.DateTimeFormat("en-MY", { month: "long", year: "numeric" }).format(date);
}

function formatMoney(value: number, currency = "MYR") {
  return new Intl.NumberFormat("en-MY", { style: "currency", currency }).format(value);
}

function marketingAdAccountName(value: string) {
  const text = value.toLowerCase();
  if (text.includes("tiktok") || text.includes("tik tok")) return "TikTok Ads";
  if (text.includes("meta") || text.includes("facebook") || text.includes("facebk")) return "Meta Ads";
  return value.trim();
}

function isMonthlyMarketingAdAccount(value: string) {
  return ["Meta Ads", "TikTok Ads"].includes(marketingAdAccountName(value));
}

function monthKey(value: string) {
  const key = dateKey(value);
  return key ? key.slice(0, 7) : "";
}

function formatFileSize(size: number) {
  if (!Number.isFinite(size) || size <= 0) return "-";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function readableError(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") return error.message;
  return fallback;
}

function parseLooseCsv(text: string) {
  const rows: string[][] = [];
  let cell = "";
  let row: string[] = [];
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function parseCsvAmount(value: string) {
  const cleaned = value.replace(/[^\d.,()-]/g, "").replace(/,/g, "");
  if (!cleaned) return 0;
  const negative = cleaned.includes("(") && cleaned.includes(")");
  const amount = Number(cleaned.replace(/[()]/g, ""));
  return Number.isFinite(amount) ? Math.abs(amount) * (negative ? -1 : 1) : 0;
}

function csvColumn(row: Record<string, string>, aliases: string[]) {
  for (const alias of aliases) {
    const value = row[normalizeHeader(alias)];
    if (value !== undefined && value !== "") return value.trim();
  }
  return "";
}

function inferBookkeepingEvent(category: string, type: string): (typeof businessEvents)[number]["value"] {
  const text = `${category} ${type}`.toLowerCase();
  if (text.includes("asset") || text.includes("equipment") || text.includes("printer") || text.includes("machine") || text.includes("camera")) return "asset_purchase";
  if (text.includes("marketing") || text.includes("meta") || text.includes("tiktok ad") || text.includes("advertis") || text.includes("influencer")) return "marketing_expense";
  if (text.includes("cash") || text.includes("stripe") || text.includes("xendit") || text.includes("payout") || text.includes("bank transfer") || text.includes("owner")) return "payment_processor_paid";
  if (text.includes("inventory") || text.includes("plush") || text.includes("speaker") || text.includes("nfc") || text.includes("packaging") || text.includes("box") || text.includes("wax") || text.includes("bubble")) return "inventory_purchase";
  return "expense";
}

function parseBookkeepingPaymentStatus(value: string): AccountingTransactionForm["paymentStatus"] {
  const text = value.toLowerCase();
  if (text.includes("deposit")) return "deposit_paid";
  if (text.includes("credit") || text.includes("unpaid") || text.includes("pay later") || text.includes("outstanding")) return "on_credit";
  return "paid_in_full";
}

function formatCalculatorNumber(value: number, decimals = 2) {
  if (!Number.isFinite(value) || value <= 0) return "";
  return Number(value.toFixed(decimals)).toString();
}

function calculateInventoryCostFields(
  current: AccountingTransactionForm,
  changed: Partial<Pick<AccountingTransactionForm, "unitCost" | "quantity" | "amount">>,
  manualFields: InventoryCostField[],
) {
  const next = { ...current, ...changed };
  const unitCost = Number(next.unitCost);
  const quantity = Number(next.quantity);
  const amount = Number(next.amount);
  const hasUnitCost = Number.isFinite(unitCost) && unitCost > 0;
  const hasQuantity = Number.isFinite(quantity) && quantity > 0;
  const hasAmount = Number.isFinite(amount) && amount > 0;
  const manual = new Set(manualFields);
  if (manual.has("unitCost") && manual.has("quantity") && hasUnitCost && hasQuantity) return { ...changed, amount: formatCalculatorNumber(unitCost * quantity) };
  if (manual.has("amount") && manual.has("quantity") && hasAmount && hasQuantity) return { ...changed, unitCost: formatCalculatorNumber(amount / quantity, 4) };
  if (manual.has("amount") && manual.has("unitCost") && hasAmount && hasUnitCost) return { ...changed, quantity: formatCalculatorNumber(amount / unitCost, 4) };
  return changed;
}

function printView(className: "print-packing" | "print-sales-report" | "print-financial-report" | "print-bank-statement" | "print-bookkeeping-ledger") {
  document.body.classList.add(className);
  const cleanup = () => document.body.classList.remove(className);
  window.addEventListener("afterprint", cleanup, { once: true });
  window.print();
}

function whatsappLink(order: Order) {
  const digits = order.phone.replace(/\D/g, "");
  const phone = digits.startsWith("60") ? digits : digits.startsWith("0") ? `60${digits.slice(1)}` : `60${digits}`;
  const tracking = order.trackingNumber ? `Tracking number: ${order.trackingNumber}` : "We will share your tracking number soon.";
  return `https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${order.customerName}, your Meaningful Plushie ${order.plushName} is being prepared. ${tracking}`)}`;
}

function orderLabel(order: Order) {
  if (order.salesChannel === "tiktok" && order.tikTokLineItemId) return compactOrderLabel(order);
  return `#${order.orderNumber}${order.setIndicator ? ` ${order.setIndicator}` : ""}`;
}

function tikTokShortOrderLabel(order: Order) {
  if (order.tikTokLineItemId) return compactOrderLabel(order);
  const match = order.orderNumber.match(/\b(TT\d+)\b\s+(\d+)/i);
  if (!match) return orderLabel(order);
  return `${match[1].toUpperCase()} ${match[2].slice(-4)}`;
}

function packingSlipOrderLabel(order: Order) {
  return order.salesChannel === "tiktok" ? tikTokShortOrderLabel(order) : orderLabel(order);
}

function meaningfulMessageLink(order: Order) {
  if (order.salesChannel !== "tiktok") {
    const link = order.meaningfulMessage || "";
    if (link.startsWith("supabase-storage:")) {
      const path = link.slice("supabase-storage:".length);
      if (!path) return "";
      const fileName = voiceBackupFileName(order, mediaFileExtension(path));
      return `/api/customisation/audio-download?path=${encodeURIComponent(path)}&filename=${encodeURIComponent(fileName)}`;
    }
    const downloadName = meaningfulMessageDownloadName(order);
    if (!link || !downloadName) return link;
    try {
      const downloadUrl = new URL(link);
      // The audio endpoint uses this parameter for Content-Disposition. Updating
      // it here renames existing files too, not only newly uploaded ones.
      downloadUrl.searchParams.set("filename", downloadName);
      return downloadUrl.toString();
    } catch {
      return link;
    }
  }
  if (!order.tikTokFileDataUrl && !order.tikTokFileName) return "";
  return `/api/tiktok/attachment?orderId=${encodeURIComponent(order.id)}`;
}

function tikTokAttachmentNeedsReupload(order: Order) {
  return order.salesChannel === "tiktok" && Boolean(order.tikTokFileName) && !order.tikTokFileDataUrl;
}

function meaningfulMessageDownloadName(order: Order) {
  if (order.salesChannel === "tiktok") {
    if (!order.tikTokFileDataUrl && !order.tikTokFileName) return undefined;
    return voiceBackupFileName(order, mediaFileExtension(order.tikTokFileName, order.tikTokFileType, order.tikTokFileDataUrl));
  }
  const storedMessage = order.meaningfulMessage || "";
  if (storedMessage.startsWith("supabase-storage:")) {
    return voiceBackupFileName(order, mediaFileExtension(storedMessage.slice("supabase-storage:".length)));
  }
  if (!/^https?:\/\//i.test(storedMessage)) return undefined;
  try {
    const messageUrl = new URL(order.meaningfulMessage);
    const uploadedName = messageUrl.searchParams.get("filename") || messageUrl.pathname.split("/").at(-1) || "";
    return voiceBackupFileName(order, mediaFileExtension(uploadedName));
  } catch {
    return voiceBackupFileName(order);
  }
}

function normalizedOrderNumber(value: string) {
  return value.replace(/[^a-z0-9]/gi, "").toUpperCase();
}

function manualOrderForFulfilmentOrder(order: Order, manualOrders: ManualOrder[]) {
  const orderNumber = normalizedOrderNumber(order.orderNumber);
  const discountCodes = new Set([...(order.discountCodes ?? []), order.discountCodeUsed ?? ""].map((value) => value.trim().toUpperCase()).filter(Boolean));
  return manualOrders.find((manualOrder) => {
    const manualOrderNumbers = [manualOrder.shopifyOrderId, manualOrder.shopifyOrderName]
      .map(normalizedOrderNumber)
      .filter(Boolean);
    return manualOrderNumbers.includes(orderNumber)
      || discountCodes.has(manualOrder.productDiscountCode.trim().toUpperCase())
      || discountCodes.has(manualOrder.shippingDiscountCode.trim().toUpperCase());
  });
}

function isCollectionWhatsAppOrder(order: Order) {
  // Older collection orders can exist without their supporting Manual Orders
  // dashboard row. Shopify's note remains on the imported order, so it is a
  // durable fallback for showing their real source to fulfilment staff.
  return /created from manual order collection/i.test(order.remark || "");
}

function fulfilmentSource(order: Order, manualOrders: ManualOrder[]) {
  if (order.salesChannel === "tiktok") return "tiktok" as const;
  return manualOrderForFulfilmentOrder(order, manualOrders) || isCollectionWhatsAppOrder(order) ? "whatsapp" as const : "shopify" as const;
}

function fulfilmentSourceLabel(order: Order, manualOrders: ManualOrder[]) {
  const source = fulfilmentSource(order, manualOrders);
  return source === "tiktok" ? "TikTok Shop" : source === "whatsapp" ? "WhatsApp" : "Shopify";
}

function isCodFulfilmentOrder(order: Order, manualOrders: ManualOrder[]) {
  // TikTok Shop collects marketplace payments itself. COD collection only
  // applies to orders that came through the WhatsApp/manual-order flow.
  if (fulfilmentSource(order, manualOrders) !== "whatsapp") return false;
  const payment = order.paymentProcessor.toLowerCase();
  return Boolean(manualOrderForFulfilmentOrder(order, manualOrders)?.isCod)
    || /\bcod\b|cash\s*on\s*delivery/.test(payment)
    || /\bcod\b|cash\s*on\s*delivery/.test(order.remark || "");
}

function codCollectionAmount(order: Order, manualOrders: ManualOrder[]) {
  const manualOrder = manualOrderForFulfilmentOrder(order, manualOrders);
  const itemPrice = order.subtotalAmount > 0
    ? order.subtotalAmount
    : Math.max(0, order.totalAmount - order.shippingAmount);
  return itemPrice + (manualOrder?.shippingRegion === "EAST" ? 20 : 10);
}

function isInfluencerFulfilmentOrder(order: Order, creatorProfiles: CreatorProfile[], freeCreatorSampleCodes: string[]) {
  return isCreatorSampleOrder(order, creatorProfiles, freeCreatorSampleCodes);
}

function packingSlipRemark(order: Order) {
  return order.remark?.trim() || "-";
}

function isPlushCharm(order: Pick<Order, "product" | "productType" | "remark">) {
  if (["plush_charm", "snowy_charm"].includes(String(order.productType || "").toLowerCase())) return true;
  // Existing orders were created before the explicit marker existed. Their
  // Shopify line title remains a dependable way to keep them separated.
  return /\b(?:snowy\s+)?plush\s*charm\b/i.test(`${order.product || ""} ${order.remark || ""}`);
}

function plushCharmCharacter(order: Pick<Order, "product" | "productType" | "remark" | "character">) {
  if (!isPlushCharm(order)) return "";
  // The leading code belongs to the Plush Charm product only. Resolve it
  // before using saved data so P/R/B can never turn a charm into Billy.
  const code = order.product.match(/^\s*\(\s*([PRB])\s*,\s*\d+\s*S\s*\)/i)?.[1]?.toUpperCase();
  if (code === "P") return "PENNY";
  if (code === "R") return "RENNY";
  if (code === "B") return "BENNY";
  return order.character || "";
}

function displayedCharacter(order: Pick<Order, "product" | "productType" | "remark" | "character">) {
  return plushCharmCharacter(order) || order.character || "";
}

function packingProductMatches(order: Order, filter: PackingProductFilter) {
  if (filter === "all") return true;
  return filter === "plush_charms" ? isPlushCharm(order) : !isPlushCharm(order);
}

function OrderMarkers({ order, manualOrders }: { order: Order; manualOrders: ManualOrder[] }) {
  const { t } = useLanguage();
  const creatorProfiles = useContext(CreatorProfilesContext);
  const freeCreatorSampleCodes = useContext(FreeCreatorSampleCodesContext);
  const source = fulfilmentSource(order, manualOrders);
  const ugcCodes = useContext(UgcCodesContext);
  if (isUgcOrder(order, ugcCodes)) return <span className="order-marker ugc">UGC</span>;
  const unrecordedManualOrder = source === "shopify" && order.totalAmount === 0 && !isInfluencerFulfilmentOrder(order, creatorProfiles, freeCreatorSampleCodes);
  if (isInfluencerFulfilmentOrder(order, creatorProfiles, freeCreatorSampleCodes)) return <span className="order-marker influencer">{t("Influencer")}</span>;
  return <>
    <span className={`source-badge ${source}`}>{fulfilmentSourceLabel(order, manualOrders)}</span>
    {unrecordedManualOrder && <span className="order-marker legacy-manual">{t("Manual (legacy)")}</span>}
    {isCodFulfilmentOrder(order, manualOrders) && <span className="order-marker cod" title={t("Collect payment when this order is delivered")}>{t("COD — COLLECT ON DELIVERY")}</span>}
    {isInfluencerFulfilmentOrder(order, creatorProfiles, freeCreatorSampleCodes) && <span className="order-marker influencer">{t("Influencer")}</span>}
    {isExpressShipping(order) && <span className="shipping-badge">{t("Express")}</span>}
  </>;
}

function orderSourceMatches(order: Order, source: SourceFilter, manualOrders: ManualOrder[]) {
  if (source === "all") return true;
  return fulfilmentSource(order, manualOrders) === source;
}

function certificateLink(order: Order, includeProtocol = true) {
  // A Plush Charm has an Our Link rather than a birth certificate. Prefer its
  // saved Our Link even if an older import left a legacy certificate code.
  const link = isPlushCharm(order)
    ? order.idWebsiteLink.replace(/^https?:\/\//i, "")
    : order.certificateCode
    ? `meaningfulplushies.com/pages/certificate/${order.certificateCode.trim()}`
    : order.idWebsiteLink.replace(/^https?:\/\//i, "");
  return includeProtocol && link ? `https://${link}` : link;
}

function splitShipmentSortValue(order: Pick<Order, "orderNumber" | "setIndicator">) {
  const text = `${order.orderNumber} ${order.setIndicator ?? ""}`;
  const match = text.match(/(?:set\s*)?(\d+)\s*(?:[,./]|\bof\b)\s*(\d+)/i);
  if (!match) return { part: 0, total: 0 };
  return { part: Number(match[1]) || 0, total: Number(match[2]) || 0 };
}

function compareSplitShipmentOrder(a: Pick<Order, "orderNumber" | "setIndicator">, b: Pick<Order, "orderNumber" | "setIndicator">) {
  const aSplit = splitShipmentSortValue(a);
  const bSplit = splitShipmentSortValue(b);
  return aSplit.part - bSplit.part || aSplit.total - bSplit.total;
}

function orderSortNumber(value: string) {
  const tikTokMatch = value.match(/\bTT(\d+)\b/i);
  if (tikTokMatch) return Number(tikTokMatch[1]);
  const digits = value.match(/\d+/)?.[0] ?? "";
  return digits ? Number(digits) : 0;
}

function sortOrderRecords<T extends Pick<Order, "orderNumber" | "importedAt" | "updatedAt" | "setIndicator">>(
  records: T[], key: SortKey, direction: SortDirection,
) {
  const multiplier = direction === "asc" ? 1 : -1;
  return [...records].sort((a, b) => {
    if (key === "orderNumber") {
      const orderComparison = multiplier * (orderSortNumber(a.orderNumber) - orderSortNumber(b.orderNumber));
      return orderComparison || compareSplitShipmentOrder(a, b);
    }
    const dateComparison = multiplier * (new Date(a[key]).getTime() - new Date(b[key]).getTime());
    return dateComparison || compareSplitShipmentOrder(a, b);
  });
}

function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Browser storage can fill up with files attached to orders. Saving a local
    // convenience cache must never make a successful database request look failed.
    return false;
  }
}

function removeStored(key: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
}

function readStoredSession() {
  const session = readJson<Session>(sessionStorageKey);
  if (!session?.token || !session.username || !session.displayName || !["admin", "staff", "creator"].includes(session.role)) return null;
  return session;
}

function readStoredUi() {
  return readJson<StoredUiPreferences>(uiStorageKey) ?? {};
}

function readStoredOrdersCache(): StoredOrdersCache | null {
  const cached = readJson<StoredOrdersCache>(ordersCacheStorageKey);
  if (!cached || !Array.isArray(cached.orders) || typeof cached.checkedAt !== "string") return null;
  return cached;
}

function isInlineFile(value: string | undefined) {
  return Boolean(value && /^data:/i.test(value));
}

function orderCacheCopy(order: Order): Order {
  return {
    ...order,
    // Store only the lightweight order list locally. Full-size TikTok files and
    // photos remain safely in Supabase and are never written into browser storage.
    photoDataUrl: isInlineFile(order.photoDataUrl) ? "" : order.photoDataUrl,
    tikTokFileDataUrl: isInlineFile(order.tikTokFileDataUrl) ? "" : order.tikTokFileDataUrl,
    meaningfulMessage: isInlineFile(order.meaningfulMessage) ? "" : order.meaningfulMessage,
  };
}

function writeOrdersCache(checkedAt: string, orders: Order[]) {
  return writeJson(ordersCacheStorageKey, { checkedAt, orders: orders.map(orderCacheCopy) });
}

function readStoredEnvelopeSettings(): EnvelopePrintSettings {
  return { ...defaultEnvelopePrintSettings, ...(readJson<Partial<EnvelopePrintSettings>>(envelopeSettingsStorageKey) ?? {}) };
}

function choice<T extends string>(value: unknown, fallback: T, allowed: readonly T[]) {
  return typeof value === "string" && allowed.includes(value as T) ? value as T : fallback;
}


function permittedView(value: unknown, role?: UserRole) {
  const view = choice(value, "orders" as View, dashboardViews);
  if (role === "creator") return creatorNavItems.some((item) => item.view === view) ? view : "creator_dashboard";
  return role === "staff" && adminOnlyViews.has(view) ? "orders" : view;
}

function workspaceForView(view: View): Workspace {
  if (view === "social_media_manager") return "social_media_manager";
  if (["production_tracking", "production_batches", "production_orders", "production_speakers", "production_scanner"].includes(view)) return "production_tracking";
  if (view === "marketing_ugc") return "marketing";
  if (view === "batch_fulfilment") return "batch_fulfilment";
  if (creatorViews.includes(view)) return "creator";
  if (contentViews.includes(view)) return "content";
  if (manualOrderViews.includes(view)) return "manual_orders";
  if (formalAccountingViews.includes(view)) return "formal_accounting";
  if (monthlyJournalViews.includes(view)) return "monthly_journal";
  if (accountingViews.includes(view)) return "accounting";
  if (view === "stock") return "inventory";
  if (view === "sales_report") return "reports";
  if (view === "plush_charm_orders" || view === "shopify_app") return "shopify_app";
  if (view === "audio_scanner") return "audio_scanner";
  if (view === "history" || view === "settings" || view === "meta_capi") return "settings";
  return "fulfilment";
}

function navItemsForWorkspace(workspace: Workspace, role: UserRole): NavItem[] {
  if (workspace === "production_tracking" && role !== "creator") return [{view:"production_tracking",label:"Batch Fulfilment",icon:"orders"},{view:"production_speakers",label:"Speaker recording",icon:"speaker"},{view:"production_scanner",label:"Barcode Scanner",icon:"report"},{view:"production_batches",label:"Batches & history",icon:"orders"},{view:"production_orders",label:"Order tracking",icon:"orders"}];
  if (workspace === "batch_fulfilment") return [{view: "batch_fulfilment", label: "Batch Fulfilment", icon: "orders"}];
  if (role === "creator") return creatorNavItems;
  if (role !== "admin") return workspace === "shopify_app" ? shopifyCharmStaffNavItems : fulfilmentNavItems;
  if (workspace === "accounting") return accountingNavItems;
  if (workspace === "formal_accounting") return formalAccountingNavItems;
  if (workspace === "monthly_journal") return monthlyJournalNavItems;
  if (workspace === "creator") return creatorAdminNavItems;
  if (workspace === "social_media_manager") return [{ view: "social_media_manager", label: "Social Media Manager", icon: "report" }];
  if (workspace === "marketing") return [{ view: "marketing_ugc", label: "Customer UGC", icon: "report" }];
  if (workspace === "inventory") return inventoryNavItems;
  if (workspace === "reports") return reportsNavItems;
  if (workspace === "content") return contentNavItems;
  if (workspace === "shopify_app") return shopifyAppNavItems;
  if (workspace === "audio_scanner") return audioScannerNavItems;
  if (workspace === "manual_orders") return manualOrderNavItems;
  if (workspace === "settings") return settingsNavItems;
  return [...fulfilmentNavItems, ...fulfilmentAdminNavItems];
}

function viewTitle(view: View) {
  const titleOverrides: Partial<Record<View, string>> = {
    production_tracking: "Batch Fulfilment", production_speakers: "Speaker recording", production_scanner: "Barcode Scanner", production_batches: "Batches & history", production_orders: "Order tracking",
    marketing_ugc: "Customer UGC",
    social_media_manager: "Social Media Manager",
    batch_fulfilment: "Batch Fulfilment",
    orders: "Orders Dashboard",
    import: "Import Shopify Orders",
    tiktok_shop: "TikTok Shop",
    fulfilled: "Shipped Orders",
    history: "Activity History",
    meta_capi: "Meta Conversions API",
    content_dashboard: "Content Dashboard",
    content_plan: "Planned Content",
    content_ideas: "Idea Brainstorming",
    manual_orders_dashboard: "Manual Orders",
    manual_orders_preorders: "Preorders",
    manual_orders_leads: "Leads",
    plush_charm_orders: "Plush Charm Orders",
    shopify_app: "Our Link Settings",
  };
  if (titleOverrides[view]) return titleOverrides[view]!;
  const item = [...fulfilmentNavItems, ...fulfilmentAdminNavItems, ...audioScannerNavItems, ...shopifyAppNavItems, ...manualOrderNavItems, ...accountingNavItems, ...formalAccountingNavItems, ...monthlyJournalNavItems, ...creatorAdminNavItems, ...inventoryNavItems, ...reportsNavItems, ...contentNavItems, ...settingsNavItems]
    .find((navItem) => navItem.view === view);
  if (item) return item.label;
  return "Orders Dashboard";
}

export default function Dashboard() {
  // Session, cached orders and layout preferences belong to this browser.
  // Match the server's first render before mounting their stateful workspace.
  const [browserReady, setBrowserReady] = useState(false);
  useEffect(() => { setBrowserReady(true); }, []);
  return <LanguageProvider>{browserReady ? <NotificationProvider><Home /></NotificationProvider> : <WorkspaceLoading />}</LanguageProvider>;
}

function Home() {
  const { t } = useLanguage();
  const [storedSession] = useState(readStoredSession);
  const [storedUi] = useState(readStoredUi);
  const [layoutEditorView, setLayoutEditorView] = useState<TableView | null>(null);
  const [tableLayouts, setTableLayouts] = useState<TableLayouts>(() => {
    const saved = readJson<Partial<TableLayouts>>("mp-table-layouts-v1");
    return { orders: normalizeTableLayout(saved?.orders, "orders"), fulfilment: normalizeTableLayout(saved?.fulfilment, "fulfilment") };
  });
  function saveTableLayouts(value: TableLayouts) {
    const normalized = { orders: normalizeTableLayout(value.orders, "orders"), fulfilment: normalizeTableLayout(value.fulfilment, "fulfilment") };
    setTableLayouts(normalized);
    if (!writeJson("mp-table-layouts-v1", normalized)) setNotice("Layout changed, but browser storage could not save it.");
  }
  const [storedEnvelopeSettings] = useState(readStoredEnvelopeSettings);
  const [initialOrdersCache] = useState(readStoredOrdersCache);
  const hasOrdersCache = useRef(Boolean(initialOrdersCache));
  const ordersCacheCheckedAt = useRef(initialOrdersCache?.checkedAt ?? "");
  const [session, setSession] = useState<Session | null>(() => storedSession);
  const [view, setView] = useState<View>(() => permittedView(storedUi.view, storedSession?.role));
  const [orders, setOrders] = useState<Order[]>(() => initialOrdersCache?.orders ?? []);
  const [hasMoreOrderSummaries, setHasMoreOrderSummaries] = useState(() => Boolean(initialOrdersCache?.orders.length && initialOrdersCache.orders.length % 100 === 0));
  const [loadingMoreOrderSummaries, setLoadingMoreOrderSummaries] = useState(false);
  const nextOrderSummaryOffset = useRef(initialOrdersCache?.orders.length ?? 0);
  const hydratedOrderIds = useRef(new Set<string>());
  const orderSummaryLoadMoreSentinel = useRef<HTMLDivElement | null>(null);
  const skipNextEnvelopeSettingsSave = useRef(false);
  const [manualOrders, setManualOrders] = useState<ManualOrder[]>([]);
  const [whatsAppLeads, setWhatsAppLeads] = useState<WhatsAppLead[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [batchSelectedOrder, setBatchSelectedOrder] = useState<Order | null>(null);
  // Search is temporary: restoring an old query can silently hide orders.
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>(() => choice(storedUi.statusFilter, "all", orderStatusFilterValues));
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [assigningBatch, setAssigningBatch] = useState(false);
  const [activeBatchId, setActiveBatchId] = useState("");
  const batchSelectionReady = useMemo(() => {
    if (!selectedOrders.length || selectedOrders.length > 200) return false;
    const ids = new Set(selectedOrders), selected = orders.filter(order => ids.has(order.id));
    return selected.length === ids.size && selected.every(order => canJoinBatch(order.status));
  }, [orders, selectedOrders]);
  const [packingSelection, setPackingSelection] = useState<string[]>([]);
  const [shippingLabelImporting, setShippingLabelImporting] = useState(false);
  const [documentTask, setDocumentTask] = useState("");
  const documentOperation = useRef(false);
  const [shippingLabelSummary, setShippingLabelSummary] = useState("");
  const [envelopeSelection, setEnvelopeSelection] = useState<string[]>([]);
  const [packingStatusFilter, setPackingStatusFilter] = useState<"all" | OrderStatus>(() => choice(storedUi.packingStatusFilter, "all", orderStatusFilterValues));
  const [packingProductFilter, setPackingProductFilter] = useState<PackingProductFilter>(() => choice(storedUi.packingProductFilter, "all", packingProductFilterValues));
  const [envelopeStatusFilter, setEnvelopeStatusFilter] = useState<"all" | OrderStatus>(() => choice(storedUi.envelopeStatusFilter, "all", orderStatusFilterValues));
  const [productionCustomisationDirty, setProductionCustomisationDirty] = useState(false);
  const [tikTokStatusFilter, setTikTokStatusFilter] = useState<"all" | OrderStatus>(() => choice(storedUi.tikTokStatusFilter, "all", orderStatusFilterValues));
  const [influencerOnly, setInfluencerOnly] = useState(false);
  const [removingOrders, setRemovingOrders] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>(() => choice(storedUi.sourceFilter, "all", sourceFilterValues));
  const [dashboardStatus, setDashboardStatus] = useState<OrderStatus | "total">(() => choice(storedUi.dashboardStatus, "packed", dashboardMetricValues));
  const [dashboardStatusTwo, setDashboardStatusTwo] = useState<OrderStatus | "total">(() => choice(storedUi.dashboardStatusTwo, "issue", dashboardMetricValues));
  const [salesRange, setSalesRange] = useState<SalesRange>(() => choice(storedUi.salesRange, "active", salesRangeValues));
  const [collectedMetric, setCollectedMetric] = useState<CollectedMetric>(() => choice(storedUi.collectedMetric, "totalCollected", collectedMetricValues));
  const [discountMetric, setDiscountMetric] = useState<DiscountMetric>(() => choice(storedUi.discountMetric, "productDiscounted", discountMetricValues));
  const [feeMetric, setFeeMetric] = useState<FeeMetric>(() => choice(storedUi.feeMetric, "totalFees", feeMetricValues));
  const [sortKey, setSortKey] = useState<SortKey>(() => choice(storedUi.sortKey, "orderNumber", sortKeyValues));
  const [sortDirection, setSortDirection] = useState<SortDirection>(() => choice(storedUi.sortDirection, "asc", sortDirectionValues));
  const [reportSelectedOrders, setReportSelectedOrders] = useState<string[]>([]);
  const [reportStartDate, setReportStartDate] = useState(() => storedUi.reportStartDate ?? "");
  const [reportEndDate, setReportEndDate] = useState(() => storedUi.reportEndDate ?? "");
  const [reportSourceFilter, setReportSourceFilter] = useState<SourceFilter>(() => choice(storedUi.reportSourceFilter, "all", sourceFilterValues));
  const [fulfilmentStartDate, setFulfilmentStartDate] = useState(() => storedUi.fulfilmentStartDate ?? "");
  const [fulfilmentEndDate, setFulfilmentEndDate] = useState(() => storedUi.fulfilmentEndDate ?? "");
  const [processorSettings, setProcessorSettings] = useState<PaymentProcessorSetting[]>([]);
  const [salesFeeSettings, setSalesFeeSettings] = useState<SalesFeeSetting>({ shopifyPercentage: 0 });
  const [metaCapiSettings, setMetaCapiSettings] = useState<MetaCapiSettings>(defaultMetaCapiSettings);
  const [metaCapiLogs, setMetaCapiLogs] = useState<MetaCapiLog[]>([]);
  const [metaCapiEnvironment, setMetaCapiEnvironment] = useState({ pixelConfigured: false, tokenConfigured: false, tokenMasked: "", testEventCodeConfigured: false });
  const [metaCapiRetryOrders, setMetaCapiRetryOrders] = useState("");
  const [metaCapiBusy, setMetaCapiBusy] = useState("");
  const [manualOrderForm, setManualOrderForm] = useState<{
    customerName: string;
    phone: string;
    character: string;
    productKey: string;
    shippingRegion: "WEST" | "EAST";
    isCod: boolean;
  }>({
    customerName: "",
    phone: "",
    character: manualOrderCharacters[0],
    productKey: manualOrderProducts[0]?.key ?? "",
    shippingRegion: "WEST" as "WEST" | "EAST",
    isCod: false,
  });
  const [manualOrderQuery, setManualOrderQuery] = useState("");
  const [whatsAppLeadQuery, setWhatsAppLeadQuery] = useState("");
  const [whatsAppLeadCsvName, setWhatsAppLeadCsvName] = useState("");
  const [whatsAppLeadBusy, setWhatsAppLeadBusy] = useState("");
  const [whatsAppLeadNoteDrafts, setWhatsAppLeadNoteDrafts] = useState<Record<string, string>>({});
  const [manualOrderBusy, setManualOrderBusy] = useState("");
  const [manualOrderReceiptFiles, setManualOrderReceiptFiles] = useState<File[]>([]);
  const [lastManualOrderId, setLastManualOrderId] = useState("");
  const [stockSettings, setStockSettings] = useState<StockSetting[]>([]);
  const [accounts, setAccounts] = useState<DashboardAccount[]>([]);
  const [accountingCategories, setAccountingCategories] = useState<AccountingCategory[]>([]);
  const [accountingDocuments, setAccountingDocuments] = useState<AccountingDocument[]>([]);
  const [accountingTransactions, setAccountingTransactions] = useState<AccountingTransaction[]>([]);
  const [accountingLedgerEntries, setAccountingLedgerEntries] = useState<AccountingLedgerEntry[]>([]);
  const [bankStatementLines, setBankStatementLines] = useState<AccountingBankStatementLine[]>([]);
  const [salesConsumptionMappings, setSalesConsumptionMappings] = useState<SalesConsumptionMapping[]>([]);
  const [contentPlanItems, setContentPlanItems] = useState<ContentPlanItem[]>([]);
  const [contentIdeas, setContentIdeas] = useState<ContentIdeaItem[]>([]);
  const [accountingDocumentFile, setAccountingDocumentFile] = useState<File | null>(null);
  const [transactionDocumentFile, setTransactionDocumentFile] = useState<File | null>(null);
  const [monthlyMarketingDocumentFiles, setMonthlyMarketingDocumentFiles] = useState<Record<string, File | null>>({});
  const [editingTransactionId, setEditingTransactionId] = useState("");
  const [editingTransactionForm, setEditingTransactionForm] = useState<AccountingTransactionForm | null>(null);
  const [editingTransactionFile, setEditingTransactionFile] = useState<File | null>(null);
  const [settlementFiles, setSettlementFiles] = useState<Record<string, File | null>>({});
  const [previewDocument, setPreviewDocument] = useState<AccountingDocument | null>(null);
  const [previewDocumentUrl, setPreviewDocumentUrl] = useState("");
  const [previewDocumentError, setPreviewDocumentError] = useState("");
  const [previewBankLineId, setPreviewBankLineId] = useState("");
  const [stagedBankStatementLineId, setStagedBankStatementLineId] = useState("");
  const [savingAccounting, setSavingAccounting] = useState(false);
  const [documentForm, setDocumentForm] = useState<AccountingDocumentForm>({
    name: "",
    supplier: "",
    description: "",
    documentDate: dateKey(new Date().toISOString()),
    amount: "",
    categoryId: "",
    transactionType: "expense" as "income" | "expense",
    taxTreatment: "none",
    notes: "",
  });
  const [transactionForm, setTransactionForm] = useState<AccountingTransactionForm>({
    businessEvent: "inventory_purchase",
    transactionDate: dateKey(new Date().toISOString()),
    description: "",
    accountName: "Cash",
    amount: "",
    categoryId: "",
    transactionType: "expense" as "income" | "expense" | "transfer",
    paymentStatus: "paid_in_full",
    paymentMethod: "Bank Account",
    supplier: "",
    quantity: "",
    unitCost: "",
    depositAmount: "",
    invoiceNumber: "",
    dueDate: "",
    supplierTerms: "",
    taxTreatment: "none",
    notes: "",
  });
  const [accountForm, setAccountForm] = useState<AccountingAccountForm>({
    id: "",
    name: "",
    accountType: "expense",
    reportSection: "Expenses",
    parentId: "",
    dataSourceType: "manual",
    sourceModule: "Manual Transactions",
    sourceEntity: "",
    postingTrigger: "Manual Entry",
    allowSubAccounts: false,
    active: true,
  });
  const [bookkeepingCategoryForm, setBookkeepingCategoryForm] = useState<BookkeepingCategoryForm>({
    section: "inventory",
    name: "",
  });
  const [otherIncomeSaleLines, setOtherIncomeSaleLines] = useState<OtherIncomeSaleLine[]>(defaultOtherIncomeSaleLines);
  const [salesConsumptionMappingForm, setSalesConsumptionMappingForm] = useState<SalesConsumptionMappingForm>(salesConsumptionMappingFormDefaults);
  const [operatingCostReleaseForm, setOperatingCostReleaseForm] = useState<OperatingCostReleaseForm>(() => ({ transactionDate: dateKey(new Date().toISOString()), amount: "", description: "" }));
  const [contentPlanForm, setContentPlanForm] = useState<ContentPlanForm>({
    title: "",
    plannedDate: localDateKey(new Date()),
    platform: "Instagram",
    contentType: "Post",
    notes: "",
  });
  const [contentIdeaForm, setContentIdeaForm] = useState<ContentIdeaForm>({
    title: "",
    idea: "",
    references: [],
    referenceName: "",
    referenceUrl: "",
  });
  const [bookkeepingCsvRows, setBookkeepingCsvRows] = useState<BookkeepingCsvImportRow[]>([]);
  const [bookkeepingCsvFileName, setBookkeepingCsvFileName] = useState("");
  const [aiAccountantCsvRows, setAiAccountantCsvRows] = useState<AiAccountantCsvRow[]>([]);
  const [aiAccountantCsvFileName, setAiAccountantCsvFileName] = useState("");
  const [aiAccountantReviews, setAiAccountantReviews] = useState<AiAccountantReview[]>([]);
  const [bankStatementCsv, setBankStatementCsv] = useState("");
  const [bankStatementFileName, setBankStatementFileName] = useState("");
  const [bankStatementMatchForms, setBankStatementMatchForms] = useState<Record<string, BankStatementMatchForm>>({});
  const [bankStatementNoteDrafts, setBankStatementNoteDrafts] = useState<Record<string, string>>({});
  const [inventoryCostManualFields, setInventoryCostManualFields] = useState<InventoryCostField[]>([]);
  const [accountPasswords, setAccountPasswords] = useState<Record<string, string>>({});
  const [newAccount, setNewAccount] = useState({ username: "", displayName: "", role: "staff" as UserRole, password: "" });
  const [creatorProfiles, setCreatorProfiles] = useState<CreatorProfile[]>([]);
  const [freeCreatorSampleCodes, setFreeCreatorSampleCodes] = useState<string[]>([]);
  const [ugcCodes, setUgcCodes] = useState<string[]>([]);
  const [creatorCommissions, setCreatorCommissions] = useState<CreatorCommission[]>([]);
  const [creatorPayouts, setCreatorPayouts] = useState<CreatorPayout[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [manualOrderIds, setManualOrderIds] = useState("");
  const [manualEnvelopeIds, setManualEnvelopeIds] = useState("");
  const [manualEnvelopeNames, setManualEnvelopeNames] = useState<Record<number, string>>({});
  const [envelopePrintSettings, setEnvelopePrintSettings] = useState<EnvelopePrintSettings>(() => storedEnvelopeSettings);
  const [envelopeSettingsLoaded, setEnvelopeSettingsLoaded] = useState(false);
  const [orderCsv, setOrderCsv] = useState("");
  const [metafieldCsv, setMetafieldCsv] = useState("");
  const [tikTokCsv, setTikTokCsv] = useState("");
  const [tikTokDetailEntries, setTikTokDetailEntries] = useState<TikTokDetailFormEntry[]>(() => [emptyTikTokDetailEntry()]);
  const [selectedTikTokJsonOrders, setSelectedTikTokJsonOrders] = useState<string[]>([]);
  const [exportingTikTokShopify, setExportingTikTokShopify] = useState(false);
  const [notice, setNoticeText] = useState("");
  const [noticeRevision, setNoticeRevision] = useState(0);
  const setNotice = useCallback((message: string) => { setNoticeText(message); setNoticeRevision(revision => revision + 1); }, []);
  const [accountingRetryIds, setAccountingRetryIds] = useState<string[]>(() => {
    const saved = readJson<unknown>("meaningful-plushies-accounting-retry-orders");
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
  });
  const [accountingRetryMessage, setAccountingRetryMessage] = useState(() =>
    readJson<string[]>("meaningful-plushies-accounting-retry-orders")?.length ? "Saved orders need a Monthly Journal sync retry." : "");
  const [retryingAccounting, setRetryingAccounting] = useState(false);
  useEffect(() => {
    writeJson("meaningful-plushies-accounting-retry-orders", accountingRetryIds);
  }, [accountingRetryIds]);
  const [loadingOrders, setLoadingOrders] = useState(() => !initialOrdersCache);
  const [databaseError, setDatabaseError] = useState("");
  const [refreshingOrderNumber, setRefreshingOrderNumber] = useState("");
  const [generatingPlushCharmLinks, setGeneratingPlushCharmLinks] = useState(false);
  const [nfcWritingOrderId, setNfcWritingOrderId] = useState("");
  const nfcHelperAttempt = useRef(0);
  const [nfcHelperStatus, setNfcHelperStatus] = useState<"unknown" | "checking" | "running" | "not_running" | "starting">("unknown");
  const [nfcUnlockPassword, setNfcUnlockPassword] = useState("");
  const [nfcLegacyUnlock, setNfcLegacyUnlock] = useState(false);
  const [nfcUnlocking, setNfcUnlocking] = useState(false);

  const normalizeSharedOrders = useCallback((sharedOrders: Order[]) => sharedOrders.map((order) => {
    const status = legacyStatus[order.status] ?? order.status;
    return {
      ...order,
      salesChannel: order.salesChannel ?? "shopify",
      status,
      currency: order.currency ?? "MYR",
      subtotalAmount: order.subtotalAmount ?? 0,
      shippingAmount: order.shippingAmount ?? 0,
      totalAmount: order.totalAmount ?? 0,
      discountAmount: order.discountAmount ?? 0,
      productDiscountAmount: order.productDiscountAmount ?? 0,
      shippingDiscountAmount: order.shippingDiscountAmount ?? 0,
      refundedAmount: order.refundedAmount ?? 0,
      outstandingBalance: order.outstandingBalance ?? 0,
      paymentProcessor: normalizePaymentProcessor(order.paymentProcessor ?? "", order.totalAmount === 0),
      discountCodes: order.discountCodes ?? (order.discountCodeUsed ? [order.discountCodeUsed] : []),
      discountCodeUsed: order.discountCodeUsed ?? "",
      creatorFreeOrder: order.creatorFreeOrder ?? false,
      shippingMethod: order.shippingMethod ?? "",
      setIndicator: order.setIndicator ?? "",
      idWebsiteLink: order.idWebsiteLink ?? "",
      statusHistory: (order.statusHistory ?? []).map((event) => ({
        ...event,
        status: legacyStatus[event.status] ?? event.status,
      })),
    };
  }), []);

  const normalizeSalesConsumptionMappings = useCallback((mappings: SalesConsumptionMapping[]) => mappings.map((mapping) => ({
    ...mapping,
    inventoryItem: inventoryAccountKey(mapping.inventoryItem),
  })), []);

  const syncLocalFreeCreatorSamples = useCallback(async (token: string) => {
    // Earlier versions kept this ledger only in the browser. Keep every valid
    // old row from that browser, even if one corrupted legacy row cannot import.
    const localSamples = readJson<FreeCreatorSample[]>(freeCreatorSamplesStorageKey) ?? [];
    let sharedSamples = await fetchCreatorFreeSamples(token);
    const sampleIdentity = (sample: FreeCreatorSample) => `${sample.creatorName.trim().toLowerCase()}|${sample.sampleCode.trim().toUpperCase()}`;
    const sharedIdentities = new Set(sharedSamples.map(sampleIdentity));
    const pendingSamples = localSamples.filter((sample) => {
      const creatorName = sample.creatorName.trim();
      const sampleCode = sample.sampleCode.trim();
      return creatorName && sampleCode && !sharedIdentities.has(sampleIdentity(sample));
    });
    const importResults = await Promise.allSettled(pendingSamples.map((sample) => importCreatorFreeSample(token, {
      ...sample,
      // A few very old browser records did not have a UUID. Let Supabase issue
      // one for those instead of letting a single record block the whole ledger.
      id: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sample.id) ? sample.id : "",
    })));
    sharedSamples = await fetchCreatorFreeSamples(token);
    writeJson(freeCreatorSamplesStorageKey, sharedSamples);
    setFreeCreatorSampleCodes(sharedSamples.map((sample) => sample.sampleCode));
    window.dispatchEvent(new Event("meaningful-plushies-free-creator-samples"));
    return {
      samples: sharedSamples,
      imported: importResults.filter((result) => result.status === "fulfilled").length,
      skipped: localSamples.length - pendingSamples.length,
      failed: importResults.filter((result) => result.status === "rejected").length,
    };
  }, []);

  useEffect(() => {
    if (!session || !supabaseConfigured || (session.role !== "admin" && session.role !== "staff")) return;
    let cancelled = false;
    const loadSharedFreeSamples = async () => {
      const sharedSamples = session.role === "admin"
        ? (await syncLocalFreeCreatorSamples(session.token)).samples
        : [];
      const sharedCodes = await fetchCreatorFreeSampleCodes(session.token, setUgcCodes);
      if (cancelled) return;
      if (session.role === "admin") writeJson(freeCreatorSamplesStorageKey, sharedSamples);
      setFreeCreatorSampleCodes(sharedCodes.map((code) => code.trim().toUpperCase()).filter(Boolean));
    };
    void loadSharedFreeSamples().catch((error) => {
      if (!cancelled) setNotice(readableError(error, "Creator sample codes could not be loaded from the shared database."));
    });
    return () => { cancelled = true; };
  }, [session, syncLocalFreeCreatorSamples]);

  useEffect(() => {
    if (!session || !supabaseConfigured || (session.role !== "admin" && session.role !== "staff")) return;
    const refreshSharedCodes = () => {
      void fetchCreatorFreeSampleCodes(session.token, setUgcCodes)
        .then((codes) => setFreeCreatorSampleCodes(codes.map((code) => code.trim().toUpperCase()).filter(Boolean)))
        .catch(() => undefined);
    };
    window.addEventListener("meaningful-plushies-free-creator-samples", refreshSharedCodes);
    return () => window.removeEventListener("meaningful-plushies-free-creator-samples", refreshSharedCodes);
  }, [session]);

  const fetchSharedOrdersWithRetry = useCallback(async (offset: number) => {
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await fetchSharedOrderSummaryPage(offset, 100);
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise<void>((resolve) => window.setTimeout(resolve, (attempt + 1) * 500));
      }
    }
    throw lastError ?? new Error("Could not reach the shared order database.");
  }, []);

  const refreshCachedOrders = useCallback(async () => {
    // Older browser caches can contain the temporary 25-order safeguard.  Replace
    // those with the first lightweight 100-order page on their next refresh.
    if (!hasOrdersCache.current || nextOrderSummaryOffset.current < 100) {
      const sharedOrders = await fetchSharedOrdersWithRetry(0);
      const normalizedOrders = normalizeSharedOrders(sharedOrders);
      hasOrdersCache.current = true;
      nextOrderSummaryOffset.current = normalizedOrders.length;
      setHasMoreOrderSummaries(normalizedOrders.length === 100);
      const completedAt = new Date().toISOString();
      ordersCacheCheckedAt.current = completedAt;
      writeOrdersCache(completedAt, normalizedOrders);
      setOrders((current) => normalizedOrders.map((incoming) => {
        const existing = current.find((order) => order.id === incoming.id);
        return existing ? mergeRefreshedOrder(existing, incoming) : incoming;
      }));
      return;
    }

    const { changedOrders } = await fetchSharedOrderSummaryChangesSince(ordersCacheCheckedAt.current);
    const changedById = new Map(normalizeSharedOrders(changedOrders).map((order) => [order.id, order]));
    const completedAt = new Date().toISOString();
    ordersCacheCheckedAt.current = completedAt;
    setOrders((current) => {
      const merged = current
        .map((order) => mergeRefreshedOrder(order, changedById.get(order.id)));
      for (const order of changedById.values()) {
        if (!merged.some((currentOrder) => currentOrder.id === order.id)) merged.push(order);
      }
      writeOrdersCache(completedAt, merged);
      return merged;
    });
  }, [fetchSharedOrdersWithRetry, normalizeSharedOrders]);

  const loadNextOrderSummaries = useCallback(async () => {
    if (loadingMoreOrderSummaries || !hasMoreOrderSummaries) return;
    setLoadingMoreOrderSummaries(true);
    try {
      const nextPage = normalizeSharedOrders(await fetchSharedOrdersWithRetry(nextOrderSummaryOffset.current));
      nextOrderSummaryOffset.current += nextPage.length;
      setHasMoreOrderSummaries(nextPage.length === 100);
      setOrders((current) => {
        const merged = [...current];
        for (const order of nextPage) {
          const index = merged.findIndex((currentOrder) => currentOrder.id === order.id);
          if (index >= 0) merged[index] = mergeRefreshedOrder(merged[index], order);
          else merged.push(order);
        }
        writeOrdersCache(new Date().toISOString(), merged);
        return merged;
      });
    } finally {
      setLoadingMoreOrderSummaries(false);
    }
  }, [fetchSharedOrdersWithRetry, hasMoreOrderSummaries, loadingMoreOrderSummaries, normalizeSharedOrders]);

  useEffect(() => {
    const sentinel = orderSummaryLoadMoreSentinel.current;
    if (!sentinel || !hasMoreOrderSummaries || loadingMoreOrderSummaries) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void loadNextOrderSummaries();
    }, { rootMargin: "240px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreOrderSummaries, loadNextOrderSummaries, loadingMoreOrderSummaries]);

  const activeViewRef = useRef(view);
  activeViewRef.current = view;
  const dataToken = session?.token;
  const dataRole = session?.role;
  const workspaceCache = useMemo(() => new WorkspaceDataCache(), [dataToken]);
  const [workspaceDataLoading, setWorkspaceDataLoading] = useState(false);
  const [workspaceDataError, setWorkspaceDataError] = useState("");
  const supportRequestId = useRef(0);
  const workspaceLoaders = useMemo<Record<string, () => Promise<unknown>>>(() => ({
    manual_orders: () => fetchManualOrders().then(setManualOrders),
    whatsapp_leads: () => fetchWhatsAppLeads().then(setWhatsAppLeads),
    payment_processor_settings: () => fetchPaymentProcessorSettings().then(setProcessorSettings),
    sales_fee_settings: () => fetchSalesFeeSettings().then(setSalesFeeSettings),
    activity_events: () => fetchSharedActivity().then(setActivity),
    stock_settings: () => fetchStockSettings().then(setStockSettings),
    accounting_categories: () => fetchAccountingCategories().then(setAccountingCategories),
    accounting_documents: () => fetchAccountingDocuments().then(setAccountingDocuments),
    accounting_transactions: () => fetchAccountingTransactions().then(setAccountingTransactions),
    accounting_ledger_entries: () => fetchAccountingLedgerEntries().then(setAccountingLedgerEntries),
    accounting_bank_statement_lines: () => fetchAccountingBankStatementLines().then(setBankStatementLines),
    accounting_ai_import_reviews: () => fetchAiAccountantReviews().then(setAiAccountantReviews),
    sales_consumption_mappings: () => fetchSalesConsumptionMappings().then((mappings) => setSalesConsumptionMappings(normalizeSalesConsumptionMappings(mappings))),
    content_plan_items: () => fetchContentPlanItems().then(setContentPlanItems),
    content_idea_items: () => fetchContentIdeas().then(setContentIdeas),
    envelope_print_settings: () => fetchEnvelopePrintSettings().then((settings) => {
      skipNextEnvelopeSettingsSave.current = true;
      setEnvelopePrintSettings({ ...defaultEnvelopePrintSettings, ...readStoredEnvelopeSettings(), ...settings });
      setEnvelopeSettingsLoaded(true);
    }),
    meta_capi_settings: () => fetchMetaCapiSettings().then(setMetaCapiSettings),
    meta_capi_logs: () => fetchMetaCapiLogs().then(setMetaCapiLogs),
    creator_profiles: () => fetchCreatorProfiles(dataToken!).then(setCreatorProfiles),
    creator_commissions: () => fetchCreatorCommissions(dataToken!).then(setCreatorCommissions),
    creator_payouts: () => fetchCreatorPayouts(dataToken!).then(setCreatorPayouts),
  }), [dataToken, normalizeSalesConsumptionMappings]);

  const loadWorkspaceSupport = useCallback(async (force = false) => {
    const activeView = activeViewRef.current;
    const keys = sharedTablesForWorkspace(activeView, workspaceForView(activeView), dataRole);
    const requestId = ++supportRequestId.current;
    if (!dataToken || !supabaseConfigured) {
      setWorkspaceDataLoading(false);
      setWorkspaceDataError("");
      return;
    }
    if (force) workspaceCache.invalidate(keys);
    setWorkspaceDataLoading(!workspaceCache.isReady(keys));
    const failed = await workspaceCache.load(keys, workspaceLoaders);
    if (requestId !== supportRequestId.current || activeViewRef.current !== activeView) return;
    setWorkspaceDataLoading(false);
    setWorkspaceDataError(failed.length ? "Some data in this workspace could not load. Your last loaded data is kept. Retry to refresh it." : "");
    if (failed.length) console.warn("Workspace data reads failed", failed);
  }, [dataToken, dataRole, workspaceCache, workspaceLoaders]);

  useEffect(() => { void loadWorkspaceSupport(); }, [view, loadWorkspaceSupport]);

  const loadSharedData = useCallback(async (showLoading = false) => {
    if (!dataToken) { setLoadingOrders(false); return; }
    if (!supabaseConfigured) {
      setDatabaseError("Supabase is not configured. Add the public Supabase URL and anon key in Vercel.");
      setLoadingOrders(false);
      return;
    }
    // Mutations can affect a hidden workspace too. Mark its cached data stale
    // without fetching it; navigation will load it when it is needed.
    if (!showLoading) workspaceCache.invalidate(Object.keys(workspaceLoaders));
    if (showLoading && !hasOrdersCache.current) setLoadingOrders(true);
    try {
      await refreshCachedOrders();
      setDatabaseError("");
    } catch (error) {
      setDatabaseError(readableError(error, "Could not reach the shared database. Your displayed data is unchanged and the app will retry automatically."));
    } finally { setLoadingOrders(false); }
    await loadWorkspaceSupport();
  }, [dataToken, workspaceCache, workspaceLoaders, refreshCachedOrders, loadWorkspaceSupport]);

  const loadChangedSharedData = useCallback(async (changedTables: string[]) => {
    if (!dataToken || !supabaseConfigured || !changedTables.length) return;
    workspaceCache.invalidate(changedTables);
    if (changedTables.includes("fulfilment_orders")) {
      try { await refreshCachedOrders(); }
      catch (error) { setDatabaseError(readableError(error, "Order refresh failed. Your displayed data is kept.")); }
    }
    if (changedTables.includes("creator_free_samples") && (dataRole === "admin" || dataRole === "staff")) {
      void fetchCreatorFreeSampleCodes(dataToken, setUgcCodes).then((codes) => setFreeCreatorSampleCodes(codes.map((code) => code.trim().toUpperCase()).filter(Boolean)))
        .catch(() => setNotice("Creator sample codes could not refresh. Please retry."));
    }
    await loadWorkspaceSupport();
  }, [dataToken, dataRole, workspaceCache, refreshCachedOrders, loadWorkspaceSupport]);

  useEffect(() => {
    void loadSharedData(true);
    if (!dataToken || !supabaseConfigured) return;
    const changedTables = new Set<string>();
    let refreshTimer: number | undefined;
    const unsubscribe = subscribeToSharedData((table) => {
      changedTables.add(table);
      if (refreshTimer) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        const tables = Array.from(changedTables);
        changedTables.clear();
        refreshTimer = undefined;
        void loadChangedSharedData(tables);
      }, 800);
    });
    return () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      unsubscribe();
    };
  }, [dataToken, loadChangedSharedData, loadSharedData]);

  useEffect(() => {
    if (!dataToken || !supabaseConfigured) return;
    const refreshActiveData = () => {
      if (document.hidden) return;
      void loadWorkspaceSupport(true);
      void refreshCachedOrders().then(() => setDatabaseError("")).catch((error) => {
        setDatabaseError(readableError(error, "Could not refresh orders. Your displayed data is kept."));
      });
    };
    window.addEventListener("focus", refreshActiveData);
    document.addEventListener("visibilitychange", refreshActiveData);
    const interval = window.setInterval(refreshActiveData, 5 * 60_000);
    return () => {
      window.removeEventListener("focus", refreshActiveData);
      document.removeEventListener("visibilitychange", refreshActiveData);
      window.clearInterval(interval);
    };
  }, [dataToken, loadWorkspaceSupport, refreshCachedOrders]);

  useEffect(() => {
    if (session) writeJson(sessionStorageKey, session);
    else removeStored(sessionStorageKey);
  }, [session]);

  useEffect(() => {
    const token = session?.token;
    if (!token) return;
    let cancelled = false;

    // The session is also saved locally, but refresh its server expiry whenever
    // this trusted browser opens the dashboard. A temporary network problem must
    // never turn into an unexpected sign-out.
    void refreshDashboardSession(token).then((refreshedSession) => {
      if (cancelled) return;
      if (!refreshedSession) {
        removeStored(sessionStorageKey);
        setSession(null);
        return;
      }
      writeJson(sessionStorageKey, refreshedSession);
      setSession((current) => current?.token === token ? refreshedSession : current);
    }).catch(() => {
      // Keep the saved session available while offline. The dashboard can use
      // its cached data and will try to renew again on the next app opening.
    });

    return () => { cancelled = true; };
  }, [session?.token]);

  useEffect(() => {
    writeJson(uiStorageKey, {
      view: permittedView(view, session?.role),
      statusFilter,
      packingStatusFilter,
      packingProductFilter,
      envelopeStatusFilter,
      tikTokStatusFilter,
      sourceFilter,
      dashboardStatus,
      dashboardStatusTwo,
      salesRange,
      collectedMetric,
      discountMetric,
      feeMetric,
      sortKey,
      sortDirection,
      reportStartDate,
      reportEndDate,
      reportSourceFilter,
      fulfilmentStartDate,
      fulfilmentEndDate,
    } satisfies StoredUiPreferences);
  }, [
    view,
    session,
    statusFilter,
    packingStatusFilter,
    packingProductFilter,
    envelopeStatusFilter,
    tikTokStatusFilter,
    sourceFilter,
    dashboardStatus,
    dashboardStatusTwo,
    salesRange,
    collectedMetric,
    discountMetric,
    feeMetric,
    sortKey,
    sortDirection,
    reportStartDate,
    reportEndDate,
    reportSourceFilter,
    fulfilmentStartDate,
    fulfilmentEndDate,
  ]);

  useEffect(() => {
    writeJson(envelopeSettingsStorageKey, envelopePrintSettings);
    if (!envelopeSettingsLoaded || !supabaseConfigured) return;
    if (skipNextEnvelopeSettingsSave.current) {
      skipNextEnvelopeSettingsSave.current = false;
      return;
    }
    const saveTimer = window.setTimeout(() => {
      void saveEnvelopePrintSettings(envelopePrintSettings).catch((error) => {
        setNotice(error instanceof Error ? `Envelope print settings could not be saved: ${error.message}` : "Envelope print settings could not be saved.");
      });
    }, 500);
    return () => window.clearTimeout(saveTimer);
  }, [envelopePrintSettings, envelopeSettingsLoaded]);

  useEffect(() => {
    if (session?.role !== "admin" || workspaceForView(view) !== "settings") return;
    // These are only needed in Settings. Keep a transient background failure quiet
    // instead of showing unrelated warnings while someone is fulfilling orders.
    void fetchDashboardAccounts(session.token).then(setAccounts).catch(() => undefined);
  }, [session, view]);

  useEffect(() => {
    if (session?.role === "staff" && adminOnlyViews.has(view)) setView("orders");
    if (session?.role === "creator" && !creatorViews.includes(view)) setView("creator_dashboard");
  }, [session, view]);

  const loadCreatorData = useCallback(async (includeFinancialData = true) => {
    if (!session || !supabaseConfigured || (session.role !== "admin" && session.role !== "creator")) return;
    const profiles = await fetchCreatorProfiles(session.token);
    setCreatorProfiles(profiles);
    if (!includeFinancialData) return;
    const [commissions, payouts] = await Promise.all([
      fetchCreatorCommissions(session.token),
      fetchCreatorPayouts(session.token),
    ]);
    setCreatorCommissions(commissions);
    setCreatorPayouts(payouts);
  }, [session]);


  useEffect(() => {
    const businessEvent = bookkeepingEventByView[view];
    if (!businessEvent) return;
    setTransactionForm((current) => current.businessEvent === businessEvent ? current : {
      ...emptyTransactionForm(),
      businessEvent,
      categoryId: "",
      accountName: "",
    });
  }, [view]);

  const selected = batchSelectedOrder?.id === selectedId ? batchSelectedOrder : orders.find((order) => order.id === selectedId) ?? null;
  useEffect(() => {
    if (!selectedId || hydratedOrderIds.current.has(selectedId)) return;
    let cancelled = false;
    void fetchSharedOrderById(selectedId).then((fullOrder) => {
      if (cancelled || !fullOrder) return;
      hydratedOrderIds.current.add(selectedId);
      setBatchSelectedOrder(current => current?.id === selectedId ? mergeRefreshedOrder(current, fullOrder) : current);
      setOrders((current) => current.map((order) => order.id === selectedId ? mergeRefreshedOrder(order, fullOrder) : order));
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [selectedId]);
  const packingOrders = useMemo(() => sortOrderRecords(
    orders.filter((order) => packingSelection.includes(order.id)),
    "orderNumber",
    "desc",
  ), [orders, packingSelection]);
  const envelopeOrders = envelopeSelection
    .map((id) => orders.find((order) => order.id === id))
    .filter((order): order is Order => Boolean(order));
  const manualEnvelopeLastIndex = Math.max(-1, ...Object.entries(manualEnvelopeNames)
    .filter(([, name]) => name.trim())
    .map(([index]) => Number(index)));
  const envelopeSlotCount = Math.max(envelopeOrders.length, manualEnvelopeLastIndex + 1);
  const envelopePageCount = Math.ceil(envelopeSlotCount / 2);
  const envelopeSlots: EnvelopeSlot[] = Array.from({ length: envelopePageCount * 2 }, (_, index) => {
    const order = envelopeOrders[index] ?? null;
    const manualName = manualEnvelopeNames[index] ?? "";
    const name = (order?.plushName || manualName).replace(/\s+/g, " ").trim();
    return { order, manualName, name };
  });
  const envelopePages = Array.from({ length: envelopePageCount }, (_, index) => envelopeSlots.slice(index * 2, index * 2 + 2));
  const envelopePrintableNames = envelopeSlots.map((slot) => slot.name).filter(Boolean);
  const packingAvailableOrders = useMemo(() => sortOrderRecords(
    orders.filter((order) => orderSourceMatches(order, sourceFilter, manualOrders) && packingProductMatches(order, packingProductFilter) && (packingStatusFilter === "all" || order.status === packingStatusFilter)),
    "orderNumber",
    "desc",
  ), [orders, manualOrders, packingProductFilter, packingStatusFilter, sourceFilter]);
  const envelopeAvailableOrders = useMemo(() => sortOrderRecords(
    orders.filter((order) => orderSourceMatches(order, sourceFilter, manualOrders) && (envelopeStatusFilter === "all" || order.status === envelopeStatusFilter)),
    "orderNumber",
    "desc",
  ), [orders, manualOrders, envelopeStatusFilter, sourceFilter]);
  const influencerOrderIds = useMemo(() => new Set(orders
    .filter((order) => isInfluencerFulfilmentOrder(order, creatorProfiles, freeCreatorSampleCodes))
    .map((order) => order.id)), [orders, creatorProfiles, freeCreatorSampleCodes]);
  const filtered = useMemo(() => {
    const source = view === "fulfilled" ? orders.filter((order) => order.status === "shipped") : orders;
    const search = query.trim().toLowerCase();
    const matching = source
      .filter((order) => !["orders", "fulfilment"].includes(view) || !influencerOnly || influencerOrderIds.has(order.id))
      .filter((order) => orderSourceMatches(order, sourceFilter, manualOrders))
      .filter((order) => statusFilter === "all" ? !isRemovedFromQueue(order) : order.status === statusFilter)
      .filter((order) => {
        if (view !== "orders" || (!fulfilmentStartDate && !fulfilmentEndDate)) return true;
        const date = dateKey(order.orderDate);
        return (!fulfilmentStartDate || date >= fulfilmentStartDate) && (!fulfilmentEndDate || date <= fulfilmentEndDate);
      })
      .filter((order) => !search || [order.customisationSessionId, order.orderNumber, compactOrderLabel(order), order.customerName, order.phone, order.address, order.email, order.trackingNumber, order.plushName, order.product, order.character, order.shippingMethod, order.discountCodeUsed, ...(order.discountCodes ?? [])]
        .join(" ").toLowerCase().includes(search));
    return sortOrderRecords(matching, sortKey, sortDirection);
  }, [orders, manualOrders, query, sourceFilter, statusFilter, view, sortKey, sortDirection, fulfilmentStartDate, fulfilmentEndDate, influencerOnly, influencerOrderIds]);
  const plushCharmOrders = useMemo(() => {
    const search = query.trim().toLowerCase();
    const matching = orders
      .filter(isPlushCharm)
      .filter((order) => orderSourceMatches(order, sourceFilter, manualOrders))
      .filter((order) => statusFilter === "all" || order.status === statusFilter)
      .filter((order) => !search || [order.customisationSessionId, order.orderNumber, order.customerName, order.phone, order.plushName, order.product, displayedCharacter(order), order.idWebsiteLink]
        .join(" ").toLowerCase().includes(search));
    return sortOrderRecords(matching, sortKey, sortDirection);
  }, [orders, manualOrders, query, sourceFilter, statusFilter, sortKey, sortDirection]);
  const [productionBadges, setProductionBadges] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!session?.token || !["admin", "staff"].includes(session.role) || !["orders", "fulfilment"].includes(view)) return;
    const controller = new AbortController();
    fetch("/api/production-tracking/orders?badges=1", {
      headers: { Authorization: "Bearer " + session.token }, cache: "no-store", signal: controller.signal,
    }).then(async response => {
      if (response.ok) setProductionBadges((await response.json()).badges);
    }).catch(() => {});
    return () => controller.abort();
  }, [session?.token, session?.role, view, orders.length]);
  const fulfilmentDateRangeSales = useMemo(() => {
    const uniqueSales = new Map<string, Order>();
    for (const order of orders) {
      const date = dateKey(order.orderDate);
      if ((fulfilmentStartDate && date < fulfilmentStartDate) || (fulfilmentEndDate && date > fulfilmentEndDate)) continue;
      const channel = order.salesChannel === "tiktok" ? "tiktok" : "shopify";
      const saleKey = `${channel}:${order.orderNumber}`;
      if (!uniqueSales.has(saleKey)) uniqueSales.set(saleKey, order);
    }
    return [...uniqueSales.values()].reduce((summary, order) => {
      const channel = order.salesChannel === "tiktok" ? "tiktok" : "shopify";
      summary[channel].count += 1;
      summary[channel].sales += order.totalAmount || 0;
      return summary;
    }, {
      shopify: { count: 0, sales: 0 },
      tiktok: { count: 0, sales: 0 },
    });
  }, [orders, fulfilmentStartDate, fulfilmentEndDate]);
  const selectedShopifyOrderCount = useMemo(() => new Set(orders
    .filter((order) => selectedOrders.includes(order.id) && (order.salesChannel ?? "shopify") === "shopify")
    .map((order) => order.orderNumber)).size, [orders, selectedOrders]);
  const selectedTikTokOrderCount = useMemo(() => new Set(orders
    .filter((order) => selectedOrders.includes(order.id) && order.salesChannel === "tiktok")
    .map((order) => tiktokOrderIdFromOrder(order))).size, [orders, selectedOrders]);

  const counts = useMemo(() => ({
    total: orders.filter((order) => orderStatuses.includes(order.status) && order.status !== "shipped").length,
    voice: orders.filter((order) => order.status === "uploading_audio").length,
    production: orders.filter((order) => order.status === "sent_for_sewing").length,
    selected: dashboardStatus === "total" ? orders.length : orders.filter((order) => order.status === dashboardStatus).length,
    selectedTwo: dashboardStatusTwo === "total" ? orders.length : orders.filter((order) => order.status === dashboardStatusTwo).length,
  }), [orders, dashboardStatus, dashboardStatusTwo]);

  const reportingOrders = useMemo(() => {
    if (salesRange === "active") return filtered.filter((order) => orderStatuses.includes(order.status) && order.status !== "shipped");
    if (salesRange === "lifetime") return orders;
    if (salesRange === "today") {
      const today = dateKey(new Date().toISOString());
      return orders.filter((order) => dateKey(order.orderDate) === today);
    }
    const days = salesRange === "7d" ? 7 : 30;
    const threshold = Date.now() - days * 24 * 60 * 60 * 1000;
    return orders.filter((order) => new Date(order.orderDate).getTime() >= threshold);
  }, [orders, filtered, salesRange]);
  const sales = useMemo(() => summarizeSales(reportingOrders, processorSettings, salesFeeSettings.shopifyPercentage, manualOrders, creatorProfiles, freeCreatorSampleCodes), [reportingOrders, processorSettings, salesFeeSettings, manualOrders, creatorProfiles, freeCreatorSampleCodes]);
  const allSalesReportRows = useMemo(() => buildSalesReportRows(orders, processorSettings, salesFeeSettings.shopifyPercentage, manualOrders, creatorProfiles, freeCreatorSampleCodes), [orders, processorSettings, salesFeeSettings, manualOrders, creatorProfiles, freeCreatorSampleCodes]);
  const tikTokOrders = useMemo(() => sortOrderRecords(
    orders.filter((order) => order.salesChannel === "tiktok"),
    "orderNumber",
    "asc",
  ), [orders]);
  const tikTokAvailableOrders = useMemo(() => sortOrderRecords(
    tikTokOrders.filter((order) => tikTokStatusFilter === "all" || order.status === tikTokStatusFilter),
    "orderNumber",
    "desc",
  ), [tikTokOrders, tikTokStatusFilter]);
  const selectedTikTokCertificatePayload = useMemo<TikTokCertificatePayload[]>(() => tikTokOrders
    .filter((order) => selectedTikTokJsonOrders.includes(order.id))
    .map(tikTokCertificateJson), [tikTokOrders, selectedTikTokJsonOrders]);
  const selectedTikTokCertificateJson = useMemo(() => JSON.stringify(selectedTikTokCertificatePayload, null, 2), [selectedTikTokCertificatePayload]);
  const processorAccountingTotals = useMemo(() => allSalesReportRows.reduce((totals, row) => {
    if (row.paymentProcessor === "Stripe") {
      totals.stripeCollected += row.salePrice;
      totals.stripeProcessingFees += row.processingFee;
    }
    if (row.paymentProcessor === "Xendit") {
      totals.xenditCollected += row.salePrice;
      totals.xenditProcessingFees += row.processingFee;
    }
    return totals;
  }, { stripeCollected: 0, stripeProcessingFees: 0, xenditCollected: 0, xenditProcessingFees: 0 }), [allSalesReportRows]);
  const dateFilteredReportRows = useMemo(() => allSalesReportRows.filter((row) => {
    const date = dateKey(row.orderDate);
    const sourceMatches = reportSourceFilter === "all" || row.source === reportSourceFilter;
    return sourceMatches && (!reportStartDate || date >= reportStartDate) && (!reportEndDate || date <= reportEndDate);
  }).sort((a, b) => Number(a.orderNumber) - Number(b.orderNumber)), [allSalesReportRows, reportStartDate, reportEndDate, reportSourceFilter]);
  const visibleReportRows = useMemo(() => reportSelectedOrders.length
    ? dateFilteredReportRows.filter((row) => reportSelectedOrders.includes(row.orderNumber))
    : dateFilteredReportRows, [dateFilteredReportRows, reportSelectedOrders]);
  const reportTotals = useMemo(() => visibleReportRows.reduce((total, row) => ({
    sales: total.sales + row.salePrice,
    discounts: total.discounts + row.totalDiscount,
    processingFees: total.processingFees + row.processingFee,
    shopifyFees: total.shopifyFees + row.shopifyFee,
    fees: total.fees + row.totalFees,
    cash: total.cash + row.cashAfterFees,
  }), { sales: 0, discounts: 0, processingFees: 0, shopifyFees: 0, fees: 0, cash: 0 }), [visibleReportRows]);
  const reportCharacterSales = useMemo(() => {
    const totals = new Map<string, number>();
    for (const row of visibleReportRows) {
      for (const character of row.characters) {
        const name = character.trim();
        if (name) totals.set(name, (totals.get(name) ?? 0) + 1);
      }
    }
    return [...totals.entries()].sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]));
  }, [visibleReportRows]);
  const otherIncomeCharacterSales = useMemo(() => accountingTransactions
    .filter((transaction) => transaction.businessEvent === "other_income")
    .reduce<Partial<Record<(typeof stockCharacters)[number], number>>>((totals, transaction) => {
      const character = inventoryAccountKey(transaction.supplier) as (typeof stockCharacters)[number];
      if (stockCharacters.includes(character)) totals[character] = (totals[character] ?? 0) + (Number(transaction.quantity) || 0);
      return totals;
    }, {}), [accountingTransactions]);
  const stock = useMemo(() => summarizeStock(orders, stockSettings, otherIncomeCharacterSales), [orders, stockSettings, otherIncomeCharacterSales]);
  const historyEvents = useMemo<ActivityEvent[]>(() => [
    ...activity,
    ...orders.flatMap((order) => order.statusHistory.map((event) => ({
      id: `status-${event.id}`,
      orderNumber: order.orderNumber,
      action: "Status changed",
      detail: `${statusLabels[event.status]}${event.note ? ` - ${event.note}` : ""}`,
      actor: event.changedBy,
      createdAt: event.changedAt,
    }))),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [activity, orders]);

  function completeLogin(nextSession: Session) {
    // Save before updating React state so an immediate deployment reload cannot
    // race the normal persistence effect and lose a successful sign-in.
    writeJson(sessionStorageKey, nextSession);
    setSession(nextSession);
  }

  if (!session) return <Login onLogin={completeLogin} />;
  const currentSession = session;

  function signOut() {
    removeStored(ordersCacheStorageKey);
    hasOrdersCache.current = false;
    ordersCacheCheckedAt.current = "";
    setOrders([]);
    setSession(null);
    setSelectedOrders([]);
    setSelectedId(null);
  }

  async function logActivity(action: string, detail: string, orderNumber?: string) {
    const createdAt = new Date().toISOString();
    const event = {
      id: `${createdAt}-${Math.random().toString(36).slice(2)}`,
      orderNumber,
      action,
      detail,
      actor: session ? `${session.displayName} (${session.username})` : "System",
      createdAt,
    };
    setActivity((current) => [event, ...current]);
    try { await insertSharedActivity(event); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Activity history could not be saved."); }
  }

  async function persistOrderTransitions(transitions: Array<{ order: Order; toStatus: OrderStatus; note?: string }>) {
    if (!transitions.length) return [] as Order[];
    const response = await fetch("/api/fulfilment/orders/transition", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${currentSession.token}`,
      },
      body: JSON.stringify({
        transitions: transitions.map(({ order, toStatus, note }) => ({
          orderId: order.id,
          fromStatus: order.status,
          toStatus,
          note,
        })),
      }),
    });
    const result = await response.json().catch(() => ({})) as { orders?: Order[]; error?: string };
    if (!response.ok || !result.orders) throw new Error(result.error === "ORDER_CHANGED"
      ? "An order changed in another session. No orders in this batch were moved; refresh and try again."
      : result.error || "Order stage could not be saved.");
    const byId = new Map(result.orders.map((order) => [order.id, order]));
    setOrders((current) => {
      const merged = current.map((order) => mergeRefreshedOrder(order, byId.get(order.id)));
      writeOrdersCache(ordersCacheCheckedAt.current, merged);
      return merged;
    });
    return result.orders;
  }

  async function updateOrder(orderId: string, patch: Partial<Order>, expectedUpdatedAt: string): Promise<Order> {
    const response = await fetch("/api/fulfilment/orders/edit", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${currentSession.token}` },
      body: JSON.stringify({ orderId, expectedUpdatedAt, patch }),
    });
    const result = await response.json().catch(() => ({})) as { order?: Order; error?: string };
    if (!response.ok || !result.order) {
      if (response.status === 409) {
        const latest = await fetchSharedOrderById(orderId).catch(() => null);
        if (latest) setOrders((current) => current.map((item) => item.id === orderId ? mergeRefreshedOrder(item, latest) : item));
        if (latest) setBatchSelectedOrder(current => current?.id === orderId ? mergeRefreshedOrder(current, latest) : current);
      }
      throw new Error(result.error || "Order could not be saved. Your draft is kept.");
    }
    const updated = result.order;
    setBatchSelectedOrder(current => current?.id === orderId ? mergeRefreshedOrder(current, updated) : current);
    setOrders((current) => current.map((item) => item.id === orderId ? mergeRefreshedOrder(item, { ...updated, ...patch }) : item));
    return updated;
  }

  async function retryAccountingSync() {
    if (retryingAccounting || !accountingRetryIds.length) return;
    setRetryingAccounting(true);
    const ids = [...accountingRetryIds];
    try {
      // Retry the latest saved financial data, never an old import snapshot.
      const latest: Order[] = [];
      for (const id of ids) {
        const order = await fetchSharedOrderById(id);
        if (order) latest.push(order);
      }
      await syncFulfilmentSalesToMonthlyJournal(latest);
      setAccountingRetryIds((current) => current.filter((id) => !ids.includes(id)));
      setAccountingRetryMessage("Monthly Journal sync completed.");
    } catch {
      setAccountingRetryMessage("Orders remain saved. Monthly Journal sync still needs a retry.");
    } finally { setRetryingAccounting(false); }
  }

  async function setStatus(order: Order, status: OrderStatus, reportFailure = false) {
    if (order.status === status) return;
    if (currentSession.role === "staff" && nextStatus[order.status] !== status) {
      const message = "Staff accounts can only move orders to the next stage.";
      if (reportFailure) throw new Error(message);
      return setNotice(message);
    }
    try {
      const [updated] = await persistOrderTransitions([{ order, toStatus: status }]);
      setOrders((current) => current.map((item) => item.id === order.id ? mergeRefreshedOrder(item, updated) : item));
      setBatchSelectedOrder(current => current?.id === order.id ? mergeRefreshedOrder(current, updated) : current);
    }
    catch (error) { if (reportFailure) throw error; setNotice(error instanceof Error ? error.message : "Status change could not be saved."); await loadSharedData(); return; }
    setNotice(`#${order.orderNumber} updated to ${statusLabels[status]}.`);
  }

  async function bulkMoveNext() {
    const selected = orders.filter((order) => selectedOrders.includes(order.id));
    if (!selected.length) return setNotice("Select at least one order first.");
    const transitions = selected.flatMap((order) => {
      const status = nextStatus[order.status];
      return status ? [{ order, toStatus: status, note: "Bulk status update" }] : [];
    });
    if (!transitions.length) return setNotice("The selected orders are already at their final stage.");
    try {
      const changed = await persistOrderTransitions(transitions);
      const changedById = new Map(changed.map((order) => [order.id, order]));
      setOrders((current) => current.map((order) => mergeRefreshedOrder(order, changedById.get(order.id))));
    }
    catch (error) { setNotice(error instanceof Error ? error.message : "Orders could not be saved."); await loadSharedData(); return; }
    setSelectedOrders([]);
    setNotice(`${transitions.length} order${transitions.length === 1 ? "" : "s"} moved to the next status.`);
  }

  function toggleOrderSelection(orderId: string) {
    setSelectedOrders((current) => current.includes(orderId)
      ? current.filter((id) => id !== orderId)
      : [...current, orderId]);
  }


  async function checkNfcHelper(showResult = true) {
    const attempt = ++nfcHelperAttempt.current;
    setNfcHelperStatus("checking");
    const running = await probeNfcHelper();
    if (attempt !== nfcHelperAttempt.current) return running;
    setNfcHelperStatus(running ? "running" : "not_running");
    if (showResult) setNotice(running ? "Windows NFC helper is running." : "Cannot connect to the NFC helper. Open the helper and allow this site's local network access in Chrome if prompted.");
    return running;
  }

  function startNfcHelper() {
    const attempt = ++nfcHelperAttempt.current;
    setNfcHelperStatus("starting");
    setNotice("Opening Windows NFC helper. Choose Open in Chrome's app prompt. Allow local network access if Chrome asks.");
    void waitForNfcHelper().then(running => {
      if (attempt !== nfcHelperAttempt.current) return;
      setNfcHelperStatus(running ? "running" : "not_running");
      setNotice(running ? "Windows NFC helper is running." : "The NFC helper did not connect within 30 seconds. If Chrome showed no Open prompt, the Windows launcher was not opened.");
    });
  }

  async function copyNfcHelperSetupCommand() {
    const command = "scripts\\nfc-writer\\install-windows-nfc-protocol.bat";
    try {
      await navigator.clipboard.writeText(command);
      setNotice("NFC helper setup command copied. Open the repo folder, run it once, then the Start NFC Helper button can open the helper.");
    } catch {
      setNotice(`Run this once from the repo folder: ${command}`);
    }
  }

  async function systemNfcPassword() {
    const response = await fetch("/api/fulfilment/nfc-password", {
      headers: { Authorization: `Bearer ${session?.token ?? ""}` }, cache: "no-store",
    });
    const result = await response.json() as { password?: string; error?: string };
    if (!response.ok || !result.password) throw new Error(result.error || "Could not load the system NFC password.");
    return result.password;
  }

  async function writeCertificateLinkToNfc(order: Order) {
    const link = certificateLink(order);
    if (!link) return setNotice(`#${order.orderNumber} has no certificate code to write.`);
    setNfcWritingOrderId(order.id);
    try {
      setNotice(`Sending #${order.orderNumber} to the Windows NFC writer. Hold a card on the USB reader.`);
      const response = await fetch("http://127.0.0.1:17654/write", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: link, label: `#${order.orderNumber}`, password: await systemNfcPassword() }),
      });
      const result = await response.json().catch(() => ({})) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Desktop NFC writer did not confirm the card.");
      setNotice(`NFC card written for #${order.orderNumber}.`);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "NFC write failed.";
      const helperHint = message.includes("Failed to fetch")
        ? " Start the Windows NFC writer first, then try again."
        : "";
      setNotice(`NFC write failed for #${order.orderNumber}: ${message}.${helperHint}`);
      return false;
    } finally {
      setNfcWritingOrderId("");
    }
  }

  async function unlockNfcCard() {
    if (nfcLegacyUnlock && !nfcUnlockPassword.trim()) return setNotice("Enter the original card password first.");
    setNfcUnlocking(true);
    try {
      setNotice("Sending unlock request. Hold the locked NFC card on the USB reader.");
      const response = await fetch("http://127.0.0.1:17654/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: nfcLegacyUnlock ? nfcUnlockPassword.trim() : await systemNfcPassword() }),
      });
      const result = await response.json().catch(() => ({})) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Desktop NFC writer did not confirm the unlock.");
      setNotice("NFC card unlocked. You can write it again now.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "NFC unlock failed.";
      const helperHint = message.includes("Failed to fetch") ? " Start the Windows NFC helper first, then try again." : "";
      setNotice(`NFC unlock failed: ${message}.${helperHint}`);
    } finally {
      setNfcUnlocking(false);
    }
  }

  async function refreshShopifyOrderNumbers(orderNumbers: string[]) {
    const uniqueOrderNumbers = [...new Set(orderNumbers.filter(Boolean))];
    if (!uniqueOrderNumbers.length) {
      setNotice("Select at least one Shopify order to refresh.");
      return;
    }
    setRefreshingOrderNumber(uniqueOrderNumbers.length === 1 ? uniqueOrderNumbers[0] : "bulk");
    try {
      const response = await fetch("/api/shopify/orders/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.token ?? ""}` },
        body: JSON.stringify({ orderNumbers: uniqueOrderNumbers }),
      });
      const result = await response.json() as { ok?: boolean; changed?: boolean; updated?: number; checked?: number; failed?: number; error?: string; results?: { ok?: boolean; error?: string }[] };
      if (!response.ok || !result.ok) throw new Error(result.error || "Shopify refresh failed.");
      await loadSharedData(false);
      const prefix = uniqueOrderNumbers.length === 1 ? `#${uniqueOrderNumbers[0]}` : `${uniqueOrderNumbers.length} Shopify orders`;
      const failureReason = result.results?.find((item) => !item.ok)?.error;
      const failureText = result.failed ? ` ${result.failed} could not be refreshed${failureReason ? `: ${failureReason}` : "."}` : "";
      setNotice(result.changed
        ? `${prefix} refreshed from Shopify. ${result.updated ?? 0} fulfilment row${result.updated === 1 ? "" : "s"} updated.${failureText}`
        : result.failed
          ? `${prefix} checked against Shopify.${failureText}`
          : `${prefix} checked against Shopify. No differences found.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Shopify order could not be refreshed.");
    } finally {
      setRefreshingOrderNumber("");
    }
  }

  async function refreshShopifyOrder(order: Order) {
    if ((order.salesChannel ?? "shopify") !== "shopify") {
      setNotice("Only Shopify orders can be refreshed from Shopify.");
      return;
    }
    await refreshShopifyOrderNumbers([order.orderNumber]);
  }

  async function generatePlushCharmOurLinks() {
    if (currentSession.role !== "admin") return;
    setGeneratingPlushCharmLinks(true);
    try {
      const response = await fetch("/api/our-link/plush-charm-links", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-dashboard-session": currentSession.token },
      });
      const result = await response.json() as { ok?: boolean; updated?: number; orders?: Order[]; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Our Link IDs could not be generated.");
      if (result.orders?.length) {
        const byId = new Map(result.orders.map((order) => [order.id, order]));
        setOrders((current) => current.map((order) => mergeRefreshedOrder(order, byId.get(order.id))));
      }
      setNotice(result.updated ? `${result.updated} Plush Charm order${result.updated === 1 ? " now has" : "s now have"} an Our Link ID.` : "Every Plush Charm order already has an Our Link ID.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Our Link IDs could not be generated.");
    } finally {
      setGeneratingPlushCharmLinks(false);
    }
  }

  async function bulkRefreshShopifyOrders() {
    const selectedShopifyOrderNumbers = orders
      .filter((order) => selectedOrders.includes(order.id) && (order.salesChannel ?? "shopify") === "shopify")
      .map((order) => order.orderNumber);
    await refreshShopifyOrderNumbers(selectedShopifyOrderNumbers);
  }

  function tiktokOrderIdFromOrder(order: Order) {
    if (order.id.startsWith("tiktok-")) return order.id.replace(/^tiktok-/, "");
    return order.orderNumber.match(/\bTT\d+\s+(\d{8,})\b/i)?.[1] ?? "";
  }

  async function refreshTikTokOrderIds(orderIds: string[]) {
    const uniqueOrderIds = [...new Set(orderIds.filter(Boolean))];
    if (!uniqueOrderIds.length) {
      setNotice("Select at least one TikTok order to refresh.");
      return;
    }
    setRefreshingOrderNumber(uniqueOrderIds.length === 1 ? uniqueOrderIds[0] : "tiktok-bulk");
    try {
      const response = await fetch("/api/tiktok/orders/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentSession.token}` },
        body: JSON.stringify({ orderIds: uniqueOrderIds }),
      });
      const result = await response.json() as { ok?: boolean; changed?: boolean; updated?: number; checked?: number; failed?: number; error?: string; accountingWarning?: string; accountingRetryOrderIds?: string[] };
      if (!response.ok || !result.ok) throw new Error(result.error || "TikTok sync failed.");
      if (result.accountingWarning) {
        setAccountingRetryIds((current) => [...new Set([...current, ...(result.accountingRetryOrderIds ?? [])])]);
        setAccountingRetryMessage(result.accountingWarning);
      }
      await loadSharedData(false);
      const prefix = uniqueOrderIds.length === 1 ? `TikTok order ${uniqueOrderIds[0]}` : `${uniqueOrderIds.length} TikTok orders`;
      const failureText = result.failed ? ` ${result.failed} could not be synced.` : "";
      setNotice(result.changed
        ? `${prefix} synced. ${result.updated ?? 0} fulfilment row${result.updated === 1 ? "" : "s"} updated. Plushie details still need manual input.${failureText}`
        : `${prefix} checked. No differences found.${failureText}`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "TikTok order could not be synced.");
    } finally {
      setRefreshingOrderNumber("");
    }
  }

  async function refreshTikTokOrder(order: Order) {
    if (order.salesChannel !== "tiktok") {
      setNotice("Only TikTok Shop orders can be refreshed from TikTok.");
      return;
    }
    await refreshTikTokOrderIds([tiktokOrderIdFromOrder(order)]);
  }

  async function bulkRefreshTikTokOrders() {
    const selectedTikTokOrderIds = orders
      .filter((order) => selectedOrders.includes(order.id) && order.salesChannel === "tiktok")
      .map(tiktokOrderIdFromOrder);
    await refreshTikTokOrderIds(selectedTikTokOrderIds);
  }

  async function copyTikTokCertificateJson() {
    await navigator.clipboard.writeText(selectedTikTokCertificateJson);
    setNotice(`${selectedTikTokCertificatePayload.length} TikTok JSON ${selectedTikTokCertificatePayload.length === 1 ? "entry" : "entries"} copied.`);
  }

  async function exportTikTokCertificateJsonToShopify() {
    if (!selectedTikTokCertificatePayload.length) {
      setNotice("Select at least one TikTok order before exporting to Shopify.");
      return;
    }
    setExportingTikTokShopify(true);
    try {
      const response = await fetch("/api/shopify/tiktok-certificates/export", {
        method: "POST",
        headers: { "Content-Type": "application/json", authorization: `Bearer ${session?.token || ""}` },
        body: JSON.stringify({ orderIds: selectedTikTokJsonOrders }),
      });
      const result = await response.json() as { ok?: boolean; error?: string; uploadDate?: string; count?: number };
      if (!response.ok || !result.ok) throw new Error(result.error || "TikTok JSON could not be exported to Shopify.");
      const count = result.count ?? selectedTikTokCertificatePayload.length;
      setNotice(`${count} TikTok birth certificates queued for automatic creation or update.`);
    } catch (error) {
      setNotice(readableError(error, "TikTok JSON could not be exported to Shopify."));
    } finally {
      setExportingTikTokShopify(false);
    }
  }

  async function runImport() {
    const { orders: imported, result } = importShopifyData(orderCsv, metafieldCsv, orders, session ? `${session.displayName} (${session.username})` : "Admin");
    const existingById = new Map(orders.map(order => [order.id, order]));
    const changed = imported.filter(order => existingById.get(order.id) !== order);
    try {
      const saveResult = await saveImportedOrders(changed, session?.token ?? "");
      if (saveResult.accountingWarning) {
        setAccountingRetryIds((current) => [...new Set([...current, ...imported.map((order) => order.id)])]);
        setAccountingRetryMessage(saveResult.accountingWarning);
      }
      await ensurePaymentProcessors(imported.map((order) => order.paymentProcessor));
      await syncCreatorCommissions();
    }
    catch (error) { setNotice(readableError(error, "Import could not be saved to Supabase.")); return; }
    setOrders(imported);
    setOrderCsv("");
    setMetafieldCsv("");
    setNotice(`${result.imported} new orders imported, ${result.updated} updated, ${result.skipped} skipped.`);
    await logActivity("CSV import", `${result.imported} imported, ${result.updated} updated, ${result.skipped} skipped.`);
    setView("orders");
    await loadSharedData();
  }

  function tikTokEntryParsedFields(entry: TikTokDetailFormEntry) {
    return {
      username: entry.username.trim(),
      plushName: entry.plushName.trim(),
      gender: entry.gender.trim(),
      birthDate: entry.birthDate.trim(),
      birthPlace: entry.birthPlace.trim(),
      favouritePerson: entry.favouritePerson.trim(),
      belongsTo: entry.belongsTo.trim(),
      meaningfulNote: entry.meaningfulNote.trim(),
    };
  }

  function tikTokEntryCanonicalDetails(entry: TikTokDetailFormEntry) {
    return tikTokDetailsToText(tikTokEntryParsedFields(entry));
  }

  function detailEntryPayload(entry: TikTokDetailFormEntry) {
    return {
      identifier: entry.identifier.trim(),
      details: tikTokEntryCanonicalDetails(entry) || entry.details.trim(),
      parsed: tikTokEntryParsedFields(entry),
      fileDataUrl: entry.fileDataUrl,
      fileName: entry.fileName,
      fileType: entry.fileType,
    };
  }

  async function runTikTokImport() {
    const details = tikTokDetailEntries
      .map(detailEntryPayload)
      .filter((entry) => entry.identifier || entry.details || entry.fileDataUrl);
    const actor = session ? `${session.displayName} (${session.username})` : "Admin";
    const { orders: imported, result, importedOrders } = tikTokCsv.trim()
      ? importTikTokShopData(tikTokCsv, details, orders, actor)
      : applyTikTokDetailEntries(details, orders, actor);
    let importedForView = imported;
    try {
      // A TikTok import only changes the rows read from this file. Saving the
      // entire fulfilment history here can exceed Supabase's statement limit.
      const saveResult = await saveImportedOrders(importedOrders, session?.token ?? "");
      if (saveResult.accountingWarning) {
        setAccountingRetryIds((current) => [...new Set([...current, ...importedOrders.map((order) => order.id)])]);
        setAccountingRetryMessage(saveResult.accountingWarning);
      }
      await ensurePaymentProcessors(importedOrders.map((order) => order.paymentProcessor));
      const charmOrderIds = importedOrders.filter(isPlushCharmOrder).map((order) => order.id);
      if (charmOrderIds.length && session?.token) {
        const response = await fetch("/api/our-link/plush-charm-links", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-dashboard-session": session.token },
          body: JSON.stringify({ orderIds: charmOrderIds }),
        });
        const linkResult = await response.json().catch(() => ({}));
        if (!response.ok || !linkResult.ok) throw new Error(linkResult.error || "TikTok Plush Charm links could not be generated.");
        const linkedOrders = Array.isArray(linkResult.orders) ? linkResult.orders as Order[] : [];
        const linkedById = new Map(linkedOrders.map((order) => [order.id, order] as const));
        importedForView = imported.map((order) => linkedById.get(order.id) ?? order);
      }
    }
    catch (error) { setNotice(readableError(error, "TikTok Shop import could not be saved to Supabase.")); return; }
    setOrders(importedForView);
    setTikTokCsv("");
    setTikTokDetailEntries([emptyTikTokDetailEntry()]);
    setSelectedTikTokJsonOrders(importedOrders.map((order) => order.id));
    setNotice(tikTokCsv.trim()
      ? `TikTok Shop: ${result.imported} new orders imported, ${result.updated} updated, ${result.skipped} skipped.${result.warnings.length ? ` ${result.warnings[0]}` : ""}`
      : `TikTok details: ${result.updated} existing order${result.updated === 1 ? "" : "s"} updated, ${result.skipped} skipped.${result.warnings.length ? ` ${result.warnings[0]}` : ""}`);
    await logActivity("TikTok Shop import", `${result.imported} imported, ${result.updated} updated, ${result.skipped} skipped.`);
    await loadSharedData();
  }

  function updateTikTokDetailEntry(id: string, patch: Partial<Omit<TikTokDetailFormEntry, "id">>) {
    setTikTokDetailEntries((current) => current.map((entry) => entry.id === id ? { ...entry, ...patch } : entry));
  }

  function updateTikTokDetailText(id: string, details: string) {
    const parsed = parseTikTokDetailsBlock(details);
    updateTikTokDetailEntry(id, {
      details,
      username: parsed.username,
      plushName: parsed.plushName,
      gender: parsed.gender,
      birthDate: parsed.birthDate,
      birthPlace: parsed.birthPlace,
      favouritePerson: parsed.favouritePerson,
      belongsTo: parsed.belongsTo,
      meaningfulNote: parsed.meaningfulNote,
    });
  }

  function uploadTikTokDetailFile(id: string, file: File | null) {
    if (!file) return updateTikTokDetailEntry(id, { fileDataUrl: "", fileName: "", fileType: "" });
    if (file.size > 5_000_000) {
      setNotice("Please choose a TikTok order file smaller than 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateTikTokDetailEntry(id, {
      fileDataUrl: String(reader.result),
      fileName: file.name,
      fileType: file.type || "application/octet-stream",
    });
    reader.onerror = () => setNotice("Could not load that TikTok order file.");
    reader.readAsDataURL(file);
  }

  function addTikTokDetailEntry() {
    setTikTokDetailEntries((current) => [...current, emptyTikTokDetailEntry()]);
  }

  function removeTikTokDetailEntry(id: string) {
    setTikTokDetailEntries((current) => current.length > 1 ? current.filter((entry) => entry.id !== id) : [emptyTikTokDetailEntry()]);
  }

  async function saveProcessor(setting: PaymentProcessorSetting) {
    try {
      await savePaymentProcessorSetting(setting);
      setNotice(`${setting.processor} processing fee saved.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Processing fee could not be saved.");
      await loadSharedData();
    }
  }

  async function saveShopifyFee() {
    try {
      await saveSalesFeeSettings(salesFeeSettings);
      setNotice("Shopify fee saved.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Shopify fee could not be saved.");
      await loadSharedData();
    }
  }

  async function reloadMetaCapiStatus() {
    const response = await fetch("/api/meta-capi");
    const result = await response.json() as {
      ok?: boolean;
      error?: string;
      settings?: MetaCapiSettings;
      logs?: MetaCapiLog[];
      environment?: typeof metaCapiEnvironment;
    };
    if (!response.ok || !result.ok) throw new Error(result.error || "Meta CAPI status could not be loaded.");
    setMetaCapiSettings(result.settings ?? defaultMetaCapiSettings);
    setMetaCapiLogs(result.logs ?? []);
    setMetaCapiEnvironment(result.environment ?? { pixelConfigured: false, tokenConfigured: false, tokenMasked: "", testEventCodeConfigured: false });
  }

  async function saveMetaCapiAdminSettings() {
    setMetaCapiBusy("save");
    try {
      await saveMetaCapiSettings(metaCapiSettings);
      await reloadMetaCapiStatus();
      setNotice("Meta CAPI settings saved.");
    } catch (error) {
      setNotice(readableError(error, "Meta CAPI settings could not be saved."));
    } finally {
      setMetaCapiBusy("");
    }
  }

  function parseMetaRetryOrders(value: string) {
    return value.split(/[,\s#]+/).map((item) => item.trim()).filter(Boolean);
  }

  async function runMetaCapiAction(action: "test_purchase" | "test_whatsapp_purchase" | "retry_orders") {
    setMetaCapiBusy(action);
    try {
      const response = await fetch("/api/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, orderNumbers: parseMetaRetryOrders(metaCapiRetryOrders) }),
      });
      const result = await response.json() as {
        ok?: boolean;
        error?: string;
        result?: { sent: number; skipped: number; failed?: number; needsReview: number };
      };
      if (!response.ok || !result.ok) throw new Error(result.error || "Meta CAPI action failed.");
      await reloadMetaCapiStatus();
      await loadSharedData();
      const summary = result.result
        ? `${result.result.sent} sent, ${result.result.skipped} skipped, ${result.result.failed ?? 0} failed, ${result.result.needsReview} needs review.`
        : "Done.";
      setNotice(`Meta CAPI: ${summary}`);
    } catch (error) {
      setNotice(readableError(error, "Meta CAPI action failed."));
    } finally {
      setMetaCapiBusy("");
    }
  }

  async function reloadManualOrders() {
    setManualOrders(await fetchManualOrders());
  }

  async function reloadWhatsAppLeads() {
    setWhatsAppLeads(await fetchWhatsAppLeads());
  }

  async function importWhatsAppLeadsCsv(file: File) {
    setWhatsAppLeadBusy("import");
    setWhatsAppLeadCsvName(file.name);
    try {
      const text = await file.text();
      const { leads, warnings } = parseWhatsAppLeadCsv(text, whatsAppLeads);
      if (!leads.length) throw new Error(warnings[0] || "No valid WhatsApp leads found in the CSV.");
      await saveWhatsAppLeads(leads);
      await reloadWhatsAppLeads();
      const warningText = warnings.length ? ` ${warnings.length} row${warnings.length === 1 ? "" : "s"} skipped.` : "";
      setNotice(`${leads.length} WhatsApp lead${leads.length === 1 ? "" : "s"} imported.${warningText}`);
    } catch (error) {
      setNotice(readableError(error, "WhatsApp leads could not be imported."));
    } finally {
      setWhatsAppLeadBusy("");
    }
  }

  async function saveWhatsAppLeadPatch(lead: WhatsAppLead, patch: Partial<Pick<WhatsAppLead, "status" | "notes">>) {
    setWhatsAppLeadBusy(lead.id);
    try {
      await updateWhatsAppLead(lead.id, patch);
      setWhatsAppLeads((current) => current.map((item) => item.id === lead.id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item));
      setNotice("Lead updated.");
    } catch (error) {
      setNotice(readableError(error, "Lead could not be updated."));
      await reloadWhatsAppLeads();
    } finally {
      setWhatsAppLeadBusy("");
    }
  }

  async function refreshManualOrderStatuses() {
    setManualOrderBusy("refresh");
    try {
      const response = await fetch("/api/manual-orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refresh" }),
      });
      const result = await response.json() as { ok?: boolean; updated?: number; manualOrders?: ManualOrder[]; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Manual order statuses could not be refreshed.");
      const updated = result.updated ?? 0;
      if (result.manualOrders) setManualOrders(result.manualOrders);
      else await reloadManualOrders();
      setNotice(updated ? `${updated} manual order status${updated === 1 ? "" : "es"} refreshed.` : "Manual orders are already up to date.");
    } catch (error) {
      setNotice(readableError(error, "Manual order statuses could not be refreshed."));
    } finally {
      setManualOrderBusy("");
    }
  }

  async function exportManualOrders() {
    setManualOrderBusy("export");
    try {
      const response = await fetch("/api/manual-orders?format=csv", { cache: "no-store" });
      if (!response.ok) {
        const result = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(result.error || "Manual orders could not be exported.");
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "meaningful-plushies-manual-orders.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
      setNotice("Manual orders export started. Buyers are marked BOUGHT and linked to their Shopify order.");
    } catch (error) {
      setNotice(readableError(error, "Manual orders could not be exported."));
    } finally {
      setManualOrderBusy("");
    }
  }

  async function createManualOrder(event: FormEvent) {
    event.preventDefault();
    setManualOrderBusy("create");
    try {
      const paymentReceipts: { fileName: string; url: string }[] = [];
      for (const file of manualOrderReceiptFiles) {
        const uploadData = new FormData(); uploadData.append("file", file);
        const uploadResponse = await fetch("/api/media-assets", { method: "POST", body: uploadData });
        const upload = await uploadResponse.json() as { ok?: boolean; asset?: { originalUrl: string }; error?: string };
        if (!uploadResponse.ok || !upload.ok || !upload.asset) throw new Error(upload.error || `Could not upload ${file.name}.`);
        paymentReceipts.push({ fileName: file.name, url: upload.asset.originalUrl });
      }
      const response = await fetch("/api/manual-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...manualOrderForm, paymentReceipts }),
      });
      const result = await response.json() as { ok?: boolean; manualOrder?: ManualOrder; error?: string };
      if (!response.ok || !result.ok || !result.manualOrder) throw new Error(result.error || "Manual order could not be created.");
      setManualOrders((current) => [result.manualOrder!, ...current.filter((item) => item.id !== result.manualOrder!.id)]);
      setLastManualOrderId(result.manualOrder.id);
      setManualOrderForm((current) => ({ ...current, customerName: "", phone: "" }));
      setManualOrderReceiptFiles([]);
      setNotice("Manual order link created.");
      await logActivity("Manual order created", `${result.manualOrder.customerName} - ${result.manualOrder.productDiscountCode}.`);
    } catch (error) {
      setNotice(readableError(error, "Manual order could not be created."));
    } finally {
      setManualOrderBusy("");
    }
  }

  async function cancelManualOrder(order: ManualOrder) {
    if (!window.confirm(`Cancel manual order code ${order.productDiscountCode}? Shopify will stop accepting this discount code.`)) return;
    setManualOrderBusy(order.id);
    try {
      const response = await fetch("/api/manual-orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", manualOrder: order }),
      });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Manual order could not be cancelled.");
      await reloadManualOrders();
      setNotice("Manual order cancelled.");
      await logActivity("Manual order cancelled", `${order.productDiscountCode} was cancelled.`);
    } catch (error) {
      setNotice(readableError(error, "Manual order could not be cancelled."));
    } finally {
      setManualOrderBusy("");
    }
  }

  async function copyManualOrderText(value: string, label: string) {
    await navigator.clipboard.writeText(value);
    setNotice(`${label} copied.`);
  }

  function manualOrderWhatsAppLink(order: ManualOrder) {
    const message = `Hi ${order.customerName}, here is your Meaningful Plushies checkout link:\n${order.customerLink}\n\nDiscount code: ${order.productDiscountCode}`;
    return `https://wa.me/${order.phoneNormalized}?text=${encodeURIComponent(message)}`;
  }

  async function createAccount() {
    if (!newAccount.username.trim() || !newAccount.displayName.trim() || newAccount.password.length < 8) {
      return setNotice("Enter a username, display name, and password of at least 8 characters.");
    }
    try {
      await createDashboardAccount(currentSession.token, newAccount, newAccount.password);
      setAccounts(await fetchDashboardAccounts(currentSession.token));
      setNewAccount({ username: "", displayName: "", role: "staff", password: "" });
      setNotice("Account created.");
      await logActivity("Account created", `Created @${newAccount.username} as ${newAccount.role}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Account could not be created.");
    }
  }

  async function saveAccount(account: DashboardAccount, password = "") {
    try {
      await updateDashboardAccount(currentSession.token, account, password);
      setAccounts(await fetchDashboardAccounts(currentSession.token));
      setNotice(`@${account.username} updated.`);
      await logActivity("Account updated", `Updated @${account.username}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Account could not be updated.");
    }
  }

  async function saveStock(setting: StockSetting) {
    try {
      await saveStockSetting(setting);
      setNotice(`${setting.itemKey} stock saved.`);
      await logActivity("Stock updated", `${setting.itemKey} initial stock set to ${setting.initialStock}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Stock could not be saved.");
    }
  }

  async function setupAccountingChart() {
    const existing = new Map(accountingCategories.map((account) => [account.name.toLowerCase(), account]));
    const saved: AccountingCategory[] = [];
    async function ensureAccount(input: Omit<AccountingCategory, "id" | "parentId" | "active"> & { parentName?: string }) {
      const current = existing.get(input.name.toLowerCase());
      const parentId = input.parentName ? existing.get(input.parentName.toLowerCase())?.id ?? "" : "";
      const account: AccountingCategory = {
        id: current?.id ?? crypto.randomUUID(),
        name: input.name,
        accountType: input.accountType,
        reportSection: input.reportSection,
        parentId,
        dataSourceType: current?.dataSourceType ?? input.dataSourceType,
        sourceModule: current?.sourceModule ?? input.sourceModule,
        sourceEntity: current?.sourceEntity ?? input.sourceEntity,
        postingTrigger: current?.postingTrigger ?? input.postingTrigger,
        allowSubAccounts: input.allowSubAccounts,
        allowedTransactionTypes: [],
        active: true,
      };
      await saveAccountingCategory(account);
      existing.set(account.name.toLowerCase(), account);
      saved.push(account);
    }
    try {
      setSavingAccounting(true);
      for (const account of accountingPresetAccounts) await ensureAccount(account);
      for (const processor of processorAccounts) await ensureAccount({ name: processor, accountType: "asset", reportSection: "Current Assets", parentName: "Payment Processors", dataSourceType: "system_generated", sourceModule: "Payment Processor", sourceEntity: `${processor} Transactions`, postingTrigger: "Payment Received", allowSubAccounts: false, allowedTransactionTypes: [] });
      for (const item of stockPurchaseAccounts) await ensureAccount({ name: item, accountType: "asset", reportSection: "Current Assets", parentName: "Inventory", dataSourceType: "hybrid", sourceModule: "Inventory", sourceEntity: item, postingTrigger: "Inventory Purchased", allowSubAccounts: false, allowedTransactionTypes: [] });
      for (const account of cogsAccounts) await ensureAccount({ name: account, accountType: "cost_of_sales", reportSection: "COGS", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, allowedTransactionTypes: [] });
      for (const [name, section, allowSubAccounts] of manualExpenseAccounts) {
        const recurringSoftware = section === "Software Expenses";
        await ensureAccount({ name, accountType: "expense", reportSection: section, dataSourceType: recurringSoftware ? "hybrid" : "manual", sourceModule: recurringSoftware ? "Subscription Engine" : "Manual Transactions", sourceEntity: recurringSoftware ? name : "", postingTrigger: recurringSoftware ? "Subscription Renewed" : "Manual Entry", allowSubAccounts, allowedTransactionTypes: [] });
      }
      await loadSharedData();
      setNotice(`${saved.length} chart of accounts entries are ready.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not set up chart of accounts.");
    } finally {
      setSavingAccounting(false);
    }
  }

  function downloadFulfilled() {
    const blob = new Blob([fulfilledOrdersCsv(orders)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `meaningful-plushies-fulfilled-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function selectManualOrders() {
    const requested = manualOrderIds.split(/[\s,;#]+/).map((value) => value.replace(/\D/g, "")).filter(Boolean);
    const found = orders.filter((order) => requested.includes(order.orderNumber)).map((order) => order.id);
    const missing = requested.filter((number) => !orders.some((order) => order.orderNumber === number));
    setPackingSelection((current) => [...new Set([...current, ...found])]);
    setNotice(missing.length ? `Selected ${found.length} order(s). Not found: ${missing.map((id) => `#${id}`).join(", ")}.` : `Selected ${found.length} order(s) for printing.`);
  }

  async function importShippingLabels(file: File | null) {
    if (!file) return;
    setShippingLabelImporting(true);
    setShippingLabelSummary("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/shipping-labels", { method: "POST", body });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Could not read the shipping-label PDF.");
      type SavedLabel = Pick<Order, "shippingLabelUrl" | "shippingLabelFileName" | "shippingLabelSource" | "trackingNumber" | "courier" | "status" | "updatedAt">;
      const changed = new Map<string, SavedLabel>();
      const transitions: Array<{ order: Order; toStatus: OrderStatus; note: string }> = [];
      const unmatched: string[] = [];
      const failed: string[] = [];
      for (const label of result.labels as Array<{ page: number; source: "jnt" | "tiktok" | null; reference: string; url: string; fileName: string }>) {
        const matches = matchBatchLabel(orders, label);
        const sameTikTokOrder = label.source === "tiktok" && matches.every(order =>
          /^tiktok-\d+(?:-item-\d+)?$/.test(order.id) && order.orderNumber === matches[0].orderNumber);
        const pendingMatches = matches.filter(order => !changed.has(order.id));
        if (!pendingMatches.length || (matches.length !== 1 && !sameTikTokOrder)) {
          unmatched.push(`page ${label.page}${label.reference ? ` (${label.reference})` : ""}`);
          continue;
        }
        for (const matched of pendingMatches) try {
          const save = await fetch("/api/fulfilment/orders/shipping-label", {
            method: "PATCH",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentSession.token}` },
            body: JSON.stringify({ ...label, orderId: matched.id }),
          });
          const saved = await save.json().catch(() => ({})) as { order?: SavedLabel; error?: string };
          if (!save.ok || !saved.order) throw new Error(saved.error || "The label could not be saved.");
          changed.set(matched.id, saved.order);
          const order = { ...matched, ...saved.order };
          if (shouldAdvanceAfterProductionPrint(order)) transitions.push({ order, toStatus: productionPrintNextStatus, note: "Shipping label paired" });
        } catch (error) {
          failed.push(`page ${label.page}: ${error instanceof Error ? error.message : "The label could not be saved."}`);
        }
      }
      let advanced = 0;
      let stageWarning = "";
      if (changed.size) {
        setOrders((current) => current.map((order) => {
          const label = changed.get(order.id);
          return label ? mergeRefreshedOrder(order, { ...order, ...label }) : order;
        }));
        setPackingSelection((current) => [...new Set([...current, ...changed.keys()])]);
        try {
          advanced = (await persistOrderTransitions(transitions)).length;
        } catch (error) {
          stageWarning = ` Labels saved. ${error instanceof Error ? error.message : "Order stages could not be updated."}`;
        }
      }
      const summary = `${changed.size} label${changed.size === 1 ? "" : "s"} paired.${advanced ? ` ${advanced} new order${advanced === 1 ? "" : "s"} moved to Uploading Audio.` : ""}${unmatched.length ? ` Could not match: ${unmatched.join(", ")}.` : ""}${failed.length ? ` Could not save: ${failed.join(" ")}` : ""}${stageWarning}`;
      setShippingLabelSummary(summary);
      setNotice(summary);
      if (changed.size) await logActivity("Shipping labels imported", `${changed.size} label${changed.size === 1 ? "" : "s"} paired with packing slips.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not import the shipping-label PDF.";
      setShippingLabelSummary(message);
      setNotice(message);
    } finally {
      setShippingLabelImporting(false);
    }
  }

  async function printSpeakerTags(batchOrders?: Order[]) {
    const tagOrders = batchOrders ?? packingOrders;
    if (documentOperation.current) return false;
    if (!tagOrders.length || tagOrders.length > 100) {
      setNotice("Select between 1 and 100 orders for speaker tags.");
      return false;
    }
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setNotice("Allow pop-ups for this site, then press Speaker tags again.");
      return false;
    }
    printWindow.document.title = "Preparing speaker tags";
    printWindow.document.body.textContent = "Preparing 20 × 10 mm speaker tags…";
    documentOperation.current = true;
    setDocumentTask("Generating speaker tags...");
    try {
      const rows = await Promise.all(tagOrders.map(async order => {
        const full = await fetchSharedOrderById(order.id);
        if (!full) throw new Error(`Order ${order.orderNumber} could not be loaded for printing.`);
        return { orderLabel: packingSlipOrderLabel(full), character: displayedCharacter(full) };
      }));
      const response = await fetch("/api/speaker-tags/pdf", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orders: rows }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Could not generate speaker tags.");
      }
      const pdf = await response.blob();
      if (printWindow.closed || !pdf.size) throw new Error("The speaker PDF could not be opened. Please print again.");
      const url = URL.createObjectURL(pdf);
      printWindow.location.replace(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setNotice(`${rows.length} speaker tag${rows.length === 1 ? "" : "s"} prepared. Print at Actual size (100%) on 20 × 10 mm labels. Order statuses are unchanged.`);
      return true;
    } catch (error) {
      printWindow.close();
      setNotice(error instanceof Error ? error.message : "Could not generate speaker tags.");
      return false;
    } finally {
      documentOperation.current = false;
      setDocumentTask("");
    }
  }

  async function printPackingSlips(mode: "packing" | "labels" | "both", batchOrders?: Order[], advanceProduction = true) {
    if (documentOperation.current) return false;
    documentOperation.current = true; setDocumentTask("Generating packing slips and shipping labels...");
    try { return await generatePackingSlips(mode, batchOrders, advanceProduction); }
    finally { documentOperation.current = false; setDocumentTask(""); }
  }
  async function generatePackingSlips(mode: "packing" | "labels" | "both", batchOrders?: Order[], advanceProduction = true) {
    let printingOrders = batchOrders ?? packingOrders;
    if (!printingOrders.length) {
      setNotice("Select at least one order before printing.");
      return;
    }
    // Open synchronously from the click. Opening it after an awaited database
    // write makes browsers treat it as an unsolicited pop-up and block it.
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setNotice("Allow pop-ups for this site, then press Print again to open the sharp PDF.");
      return;
    }
    printWindow.document.title = "Preparing print PDF";
    printWindow.document.body.textContent = "Preparing the high-quality print PDF…";
    // Every sales channel follows the same production flow once staff prepare
    // its packing slip, shipping label, or combined print set.
    let changed: Order[] = [];
    try {
      // Table summaries omit some print details. Load the current saved rows
      // after opening the viewer, and only transition the orders being printed.
      if (batchOrders) printingOrders = await Promise.all(batchOrders.map(async order => {
        const full = await fetchSharedOrderById(order.id);
        if (!full) throw new Error(`Order ${order.orderNumber} could not be loaded for printing.`);
        if (!advanceProduction && order.shippingLabelUrl && full.shippingLabelUrl !== order.shippingLabelUrl) throw new Error("Shipping label changed. Refresh the batch before printing.");
        return full;
      }));
      const transitions = (advanceProduction ? printingOrders : [])
        .filter(shouldAdvanceAfterProductionPrint)
        .map((order) => ({ order, toStatus: productionPrintNextStatus, note: "Packing slip printed" }));
      const response = await fetch("/api/packing-slips/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, orders: printingOrders.map((order) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          setIndicator: order.setIndicator,
          salesChannel: order.salesChannel,
          character: order.character,
          plushName: order.plushName,
          customerName: order.customerName,
          phone: order.phone,
          remark: packingSlipRemark(order),
          shippingLabelUrl: order.shippingLabelUrl,
          source: fulfilmentSourceLabel(order, manualOrders),
          isCod: isCodFulfilmentOrder(order, manualOrders),
          isInfluencer: isInfluencerFulfilmentOrder(order, creatorProfiles, freeCreatorSampleCodes),
          address: order.address,
          codAmount: codCollectionAmount(order, manualOrders),
        })) }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Could not create the print PDF.");
      }
      const pdf = await response.blob();
      if (printWindow.closed || !pdf.size) throw new Error("The print PDF could not be opened. Please print again.");
      // A failed PDF must not advance any order. After generation, commit the
      // entire eligible batch atomically before exposing it for printing.
      changed = await persistOrderTransitions(transitions);
      const url = URL.createObjectURL(pdf);
      printWindow.location.replace(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      const printed = mode === "packing" ? "packing slip" : mode === "labels" ? "shipping label" : "packing slip + shipping label";
      setNotice(`${printingOrders.length} ${printed}${printingOrders.length === 1 ? "" : "s"} prepared as a sharp PDF. Use the PDF viewer's Print button.${changed.length ? " New orders moved to Uploading Audio." : ""}`);
      await logActivity("Print PDF prepared", `${printingOrders.length} ${mode} print set prepared.`);
      return true;
    } catch (error) {
      printWindow.close();
      setNotice(error instanceof Error ? error.message : "Could not create the print PDF.");
      return false;
    }
  }

  function selectManualEnvelopeOrders() {
    const numbers = manualEnvelopeIds.split(/[\s,]+/).map((value) => value.replace(/^#/, "").trim()).filter(Boolean);
    const matches = numbers.flatMap((number) => orders.filter((order) => order.orderNumber === number));
    if (!matches.length) return setNotice("No matching order numbers were found.");
    setEnvelopeSelection((current) => [...current, ...matches.map((order) => order.id).filter((id) => !current.includes(id))]);
    setManualEnvelopeIds("");
    setNotice(`${matches.length} envelope name${matches.length === 1 ? "" : "s"} added in the order entered.`);
  }

  function updateEnvelopePrintSettings(patch: Partial<EnvelopePrintSettings>) {
    setEnvelopePrintSettings((current) => ({ ...current, ...patch }));
  }

  function updateManualEnvelopeName(slotIndex: number, value: string) {
    setManualEnvelopeNames((current) => {
      const next = { ...current, [slotIndex]: value };
      if (!value.trim()) delete next[slotIndex];
      return next;
    });
  }

  function uploadEnvelopeFont(file: File | null) {
    if (!file) return;
    if (!/\.(otf|ttf)$/i.test(file.name)) {
      setNotice("Please upload a .otf or .ttf font file. PDF generation cannot reliably embed woff or woff2 files.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const fontBase64 = result.includes(",") ? result.split(",").pop() ?? "" : result;
      updateEnvelopePrintSettings({ fontName: file.name, fontBase64 });
      setNotice(`${file.name} loaded for envelope printing.`);
    };
    reader.onerror = () => setNotice("Could not load that font file.");
    reader.readAsDataURL(file);
  }

  async function renderEnvelopeNameImage(name: string) {
    const settings = envelopePrintSettings;
    const printName = name.replace(/\s+/g, " ").trim().toUpperCase();
    const family = settings.fontBase64 ? `EnvelopePdfFont-${Date.now()}-${Math.random().toString(36).slice(2)}` : "Arial";
    const fontFace = settings.fontBase64 ? new FontFace(family, `url(data:font/opentype;base64,${settings.fontBase64})`) : null;
    if (fontFace) { await fontFace.load(); document.fonts.add(fontFace); }

    const scale = 4;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(settings.textBoxWidth * scale);
    canvas.height = Math.ceil(settings.textBoxHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the envelope text image.");
    const canvasContext = context;
    canvasContext.scale(scale, scale);
    canvasContext.clearRect(0, 0, settings.textBoxWidth, settings.textBoxHeight);
    canvasContext.textAlign = "center";
    canvasContext.textBaseline = "middle";
    canvasContext.fillStyle = "#425e75";
    canvasContext.strokeStyle = "#425e75";
    canvasContext.lineJoin = "round";
    canvasContext.lineCap = "round";

    function measure(text: string, size: number) {
      canvasContext.font = `${size}px "${family}"`;
      return canvasContext.measureText(text).width + Math.max(0, text.length - 1) * settings.letterSpacing;
    }

    function wrap(size: number) {
      const words = printName.split(" ").filter(Boolean);
      const lines: string[] = [];
      let current = "";
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (current && measure(candidate, size) > settings.textBoxWidth) {
          lines.push(current);
          current = word;
        } else {
          current = candidate;
        }
      }
      if (current) lines.push(current);
      return lines.length ? lines : [printName];
    }

    let fontSize = settings.fontSize;
    let lines = wrap(fontSize);
    while (fontSize > settings.minFontSize && (lines.length * fontSize * settings.lineHeight > settings.textBoxHeight || lines.some((line) => measure(line, fontSize) > settings.textBoxWidth))) {
      fontSize -= 1;
      lines = wrap(fontSize);
    }

    canvasContext.font = `${fontSize}px "${family}"`;
    const lineHeight = fontSize * settings.lineHeight;
    const startY = settings.textBoxHeight / 2 - ((lines.length - 1) * lineHeight) / 2;
    const boldness = Math.max(0, Math.min(8, settings.boldness || 0));
    if (boldness > 0) canvasContext.lineWidth = boldness;
    lines.forEach((line, index) => {
      const x = settings.textBoxWidth / 2;
      const y = startY + index * lineHeight;
      if (boldness > 0) canvasContext.strokeText(line, x, y);
      canvasContext.fillText(line, x, y);
    });

    if (fontFace) document.fonts.delete(fontFace);
    return {
      pngBase64: canvas.toDataURL("image/png").replace(/^data:image\/png;base64,/, ""),
      width: settings.textBoxWidth,
      height: settings.textBoxHeight,
    };
  }

  async function printEnvelopes(batchNames?: string[] | React.MouseEvent) {
    if (documentOperation.current) return false;
    documentOperation.current = true; setDocumentTask("Generating envelopes...");
    try { return await generateEnvelopes(batchNames); }
    finally { documentOperation.current = false; setDocumentTask(""); }
  }
  async function generateEnvelopes(batchNames?: string[] | React.MouseEvent) {
    const names = Array.isArray(batchNames) ? batchNames : envelopePrintableNames;
    if (!names.length) return false;
    if (!Array.isArray(batchNames) && !envelopePrintSettings.fontBase64) return setNotice("Upload the font you want to use before generating envelopes.");
    try {
      setNotice("Rendering envelope names, then generating the A4 PDF...");
      async function generateNames(part: string[]) {
        const nameImages = await Promise.all(part.map(renderEnvelopeNameImage));
        const response = await fetch("/api/envelopes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ names: part, nameImages, settings: { ...envelopePrintSettings, fontBase64: undefined, fontName: undefined } }),
        });
        if (!response.ok) throw new Error(await response.text() || "Envelope PDF could not be generated.");
        return response.blob();
      }
      let pdf: Blob;
      if (Array.isArray(batchNames) && names.length > 20) {
        // Even-sized chunks keep envelope pairs together and bound PNG payloads.
        // PDF merging is loaded only on demand for a large batch.
        const { batchEnvelopePdf } = await import("../lib/batch-envelope-pdf");
        let rendered = 0;
        pdf = await batchEnvelopePdf(names, async part => {
          setNotice(`Generating envelopes ${rendered + 1}–${rendered + part.length} of ${names.length}...`);
          const result = await generateNames(part); rendered += part.length; return result;
        });
      } else pdf = await generateNames(names);
      const url = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      link.href = url;
      link.download = "meaningful-plushies-envelopes.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setNotice(`${Math.ceil(names.length / 2)} A4 envelope page${Math.ceil(names.length / 2) === 1 ? "" : "s"} generated.`);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Envelope PDF could not be generated.";
      setNotice(`Envelope PDF error: ${message}`);
      window.alert(`Envelope PDF could not be generated.\n\n${message}`);
      return false;
    }
  }

  async function deleteOrders(orderIds: string[]) {
    if (removingOrders || currentSession.role !== "admin") return;
    const removing = orders.filter((order) => orderIds.includes(order.id));
    if (!removing.length || !window.confirm(`Move ${removing.length} selected order${removing.length === 1 ? "" : "s"} to Issues with the note "deleted order"? You can find them in Issues.`)) return;
    setRemovingOrders(true);
    try {
      const transitions = removing.filter(order => order.status !== "issue")
        .map(order => ({ order, toStatus: "issue" as const, note: "deleted order" }));
      await persistOrderTransitions(transitions);
      for (const order of removing.filter(order => order.status === "issue" && !isRemovedFromQueue(order))) {
        await updateOrder(order.id, { internalNotes: [order.internalNotes, "deleted order"].filter(Boolean).join("\n") }, order.updatedAt);
      }
      setSelectedOrders([]);
      setSelectedId(null);
      setNotice(`${removing.length} order${removing.length === 1 ? "" : "s"} moved to Issues with the note "deleted order".`);
    } catch (error) {
      setNotice(readableError(error, "Orders could not be moved to Issues. Refresh and try again."));
      await loadSharedData();
    } finally { setRemovingOrders(false); }
  }

  async function readFile(file: File | undefined, target: "orders" | "metafields" | "tiktok") {
    if (!file) return;
    const text = await file.text();
    if (target === "tiktok") {
      setTikTokCsv(text);
      setNotice("TikTok Shop CSV loaded.");
      return;
    }
    const detected = detectCsvKind(text);
    if (detected === "orders") {
      setOrderCsv(text);
      setNotice(target === "orders" ? "Shopify orders CSV loaded." : "Shopify orders CSV detected and moved to the orders side.");
    } else if (detected === "metafields") {
      setMetafieldCsv(text);
      setNotice(target === "metafields" ? "Order metafields CSV loaded." : "Order metafields CSV detected and moved to the metafields side.");
    } else if (target === "orders") setOrderCsv(text);
    else setMetafieldCsv(text);
  }

  async function readBookkeepingCsv(file: File | undefined) {
    if (!file) return;
    const text = await file.text();
    const parsedRows = parseLooseCsv(text);
    if (parsedRows.length < 2) {
      setBookkeepingCsvRows([]);
      setBookkeepingCsvFileName(file.name);
      return setNotice("That CSV does not have enough rows to import.");
    }
    const headers = parsedRows[0].map(normalizeHeader);
    const rows = parsedRows.slice(1).map((cells, index) => {
      const row = headers.reduce<Record<string, string>>((values, header, cellIndex) => {
        values[header] = cells[cellIndex]?.trim() ?? "";
        return values;
      }, {});
      const categoryName = csvColumn(row, ["category", "account", "item", "type", "expense category"]) || "Expenses";
      const eventType = csvColumn(row, ["business event", "event", "section", "transaction type", "type"]);
      const quantity = Number(csvColumn(row, ["quantity", "qty"])) || 0;
      const unitCost = parseCsvAmount(csvColumn(row, ["unit cost", "unit price", "price"]));
      const amountValue = parseCsvAmount(csvColumn(row, ["amount", "total", "total amount", "debit", "credit"]));
      const amount = Math.abs(amountValue || (quantity > 0 && unitCost > 0 ? quantity * unitCost : 0));
      const transactionDate = dateKey(csvColumn(row, ["date", "transaction date", "paid date", "document date"])) || localDateKey(new Date());
      const description = csvColumn(row, ["description", "details", "memo", "note", "notes", "name"]) || categoryName;
      const paymentStatus = parseBookkeepingPaymentStatus(csvColumn(row, ["payment status", "status", "payment type"]));
      const depositAmount = Math.abs(parseCsvAmount(csvColumn(row, ["deposit", "deposit amount", "amount paid"])));
      const warnings: string[] = [];
      if (!amount) warnings.push("No amount detected");
      if (!transactionDate) warnings.push("No date detected");
      return {
        id: crypto.randomUUID(),
        rowNumber: index + 2,
        transactionDate,
        description,
        businessEvent: inferBookkeepingEvent(categoryName, eventType),
        categoryName,
        supplier: csvColumn(row, ["supplier", "vendor", "payee", "source", "customer"]),
        amount,
        quantity,
        unitCost,
        paymentStatus,
        paymentMethod: csvColumn(row, ["payment method", "bank", "paid from", "funding source"]) || "Bank Account",
        depositAmount,
        invoiceNumber: csvColumn(row, ["invoice", "invoice number", "receipt number", "reference", "ref"]),
        notes: csvColumn(row, ["notes", "note", "remark", "remarks"]),
        warnings,
      } satisfies BookkeepingCsvImportRow;
    });
    setBookkeepingCsvFileName(file.name);
    setBookkeepingCsvRows(rows);
    setNotice(`${rows.length} bookkeeping row${rows.length === 1 ? "" : "s"} ready to review.`);
  }

  function aiAccountExists(accountName: string) {
    const normalized = accountName.trim().toLowerCase();
    if (!normalized) return false;
    const fixedNames = new Set([
      "bank account", "accounts receivable", "accounts payable", "stripe", "xendit", "payment processing fees",
      prepaidOperatingCostAccountName.toLowerCase(), "operating expense", "sales", "owner's equity", "drawings",
      "current year earnings", "retained earnings", "rejected inventory",
      ...stockCharacters.map((item) => item.toLowerCase()),
      "nfc cards", "nfc card", "speaker", "speakers", "packaging", "carton box", "bubble wrap", "carriage inward", "wax seal",
    ]);
    return fixedNames.has(normalized) || accountingCategories.some((category) => category.active && category.name.toLowerCase() === normalized);
  }

  function aiFindCategory(accountName: string) {
    return accountingCategories.find((category) => category.active && category.name.toLowerCase() === accountName.trim().toLowerCase()) ?? null;
  }

  function isTruthyCsvValue(value: string) {
    return ["true", "yes", "y", "1", "review"].includes(value.trim().toLowerCase());
  }

  function isAlreadyRecordedBankTransferSale(row: Pick<AiAccountantCsvRow, "bankDirection" | "businessEvent" | "account" | "bankDescription" | "description" | "paymentMethod" | "sourcePlatform">) {
    const text = `${row.bankDescription} ${row.description} ${row.paymentMethod} ${row.sourcePlatform}`.toLowerCase();
    const account = row.account.trim().toLowerCase();
    if (row.bankDirection !== "money_in") return false;
    if (row.businessEvent !== "other_income") return false;
    if (account && account !== "offline sales" && account !== "other income") return false;
    if (text.includes("stripe") || text.includes("xendit") || text.includes("mp gift shop")) return false;
    return text.includes("duitnow") || text.includes("transfer to a/c") || text.includes("trsf cr") || text.includes("qr-");
  }

  function findAiDuplicateCandidate(row: Pick<AiAccountantCsvRow, "existingTransactionId" | "matchedTransactionId" | "bankTransactionId" | "sourceReference" | "documentReference" | "duplicateCheckKey" | "amount" | "bankDate" | "description" | "counterparty">) {
    const directId = row.existingTransactionId || row.matchedTransactionId;
    if (directId) {
      const direct = accountingTransactions.find((transaction) => transaction.id === directId);
      if (direct) return direct;
    }
    const keys = [row.bankTransactionId, row.sourceReference, row.documentReference, row.duplicateCheckKey].map((item) => item.trim()).filter(Boolean);
    const directKey = accountingTransactions.find((transaction) => keys.some((key) => transaction.sourceId === key || transaction.invoiceNumber === key || transaction.notes.includes(key)));
    if (directKey) return directKey;
    const rowDate = Date.parse(row.bankDate);
    const text = `${row.description} ${row.counterparty}`.toLowerCase();
    return accountingTransactions.find((transaction) => {
      if (Math.abs((Number(transaction.amount) || 0) - row.amount) > 0.01) return false;
      const transactionDate = Date.parse(transaction.transactionDate);
      const closeDate = !Number.isNaN(rowDate) && !Number.isNaN(transactionDate) && Math.abs(transactionDate - rowDate) <= 3 * 24 * 60 * 60 * 1000;
      if (!closeDate) return false;
      const transactionText = `${transaction.description} ${transaction.supplier} ${transaction.accountName}`.toLowerCase();
      return Boolean(text && (transactionText.includes(text.slice(0, 12)) || text.includes(transactionText.slice(0, 12))));
    }) ?? null;
  }

  function classifyAiAccountantRow(row: Omit<AiAccountantCsvRow, "group" | "errors" | "warnings" | "duplicateCandidateId">) {
    const errors: string[] = [];
    const warnings: string[] = [];
    const alreadyRecordedBankTransferSale = isAlreadyRecordedBankTransferSale(row);
    if (!row.importAction || !aiImportActions.includes(row.importAction)) errors.push("Invalid import_action.");
    if (row.bankDirection && row.bankDirection !== "money_in" && row.bankDirection !== "money_out") errors.push("bank_direction must be money_in or money_out.");
    if (row.bankDate && !dateKey(row.bankDate)) errors.push("Invalid bank_date.");
    if (row.importAction === "create_transaction") {
      if (!row.businessEvent || !aiBusinessEvents.includes(row.businessEvent as (typeof aiBusinessEvents)[number])) errors.push("Invalid business_event.");
      if (!row.account) errors.push("Missing account.");
      else if (!aiAccountExists(row.account)) errors.push(`Account "${row.account}" does not exist.`);
      if (row.amount <= 0) errors.push("Missing or invalid amount.");
      if (!row.bankDate) errors.push("Missing bank_date.");
      if (["inventory_purchase", "inventory_rejected"].includes(row.businessEvent) && (row.quantity <= 0 || row.unitCost <= 0)) warnings.push("Inventory row has no quantity/unit_cost, so FIFO may not update correctly.");
    }
    if (row.importAction === "match_existing" && !(row.existingTransactionId || row.matchedTransactionId)) errors.push("match_existing requires existing_transaction_id or matched_transaction_id.");
    const duplicate = row.importAction === "create_transaction" ? findAiDuplicateCandidate(row) : null;
    if (duplicate) warnings.push(`Possible duplicate: ${duplicate.description} (${formatMoney(duplicate.amount)}).`);
    if (alreadyRecordedBankTransferSale) warnings.push("Customer bank-transfer sale is already recorded from the fulfilment sales report, so it will not be imported again.");
    let group: AiImportGroup = "ready";
    if (errors.length) group = "error";
    else if (alreadyRecordedBankTransferSale) group = "ignored";
    else if (duplicate) group = "duplicate";
    else if (row.importAction === "match_existing") group = "matched";
    else if (row.importAction === "internal_transfer") group = "internal";
    else if (row.importAction === "ignore") group = "ignored";
    else if (row.importAction === "manual_required" || row.reviewRequired || row.aiConfidence < 90) group = "manual";
    return { group, errors, warnings, duplicateCandidateId: duplicate?.id ?? "" };
  }

  async function readAiAccountantCsv(file: File | undefined) {
    if (!file) return;
    const text = await file.text();
    const parsedRows = parseLooseCsv(text);
    if (parsedRows.length < 2) {
      setAiAccountantCsvRows([]);
      setAiAccountantCsvFileName(file.name);
      return setNotice("That AI Accountant CSV does not have enough rows to import.");
    }
    const rawHeaders = parsedRows[0].map((header) => header.trim());
    const normalizedHeaders = rawHeaders.map(normalizeHeader);
    const missingColumns = aiAccountantRequiredColumns.filter((column) => !normalizedHeaders.includes(normalizeHeader(column)));
    const rows: AiAccountantCsvRow[] = parsedRows.slice(1).map((cells, index) => {
      const raw = normalizedHeaders.reduce<Record<string, string>>((values, header, cellIndex) => {
        values[header] = cells[cellIndex]?.trim() ?? "";
        return values;
      }, {});
      const action = csvColumn(raw, ["import_action"]) as AiImportAction;
      const bankDirection = csvColumn(raw, ["bank_direction"]).toLowerCase().replace(/\s+/g, "_") as "money_in" | "money_out" | "";
      const amount = Math.abs(parseCsvAmount(csvColumn(raw, ["amount"])) || parseCsvAmount(csvColumn(raw, ["bank_amount"])));
      const base = {
        id: crypto.randomUUID(),
        rowNumber: index + 2,
        raw,
        importAction: action,
        existingTransactionId: csvColumn(raw, ["existing_transaction_id"]),
        bankStatementId: csvColumn(raw, ["bank_statement_id"]),
        bankTransactionId: csvColumn(raw, ["bank_transaction_id"]),
        bankAccountName: csvColumn(raw, ["bank_account_name"]),
        bankName: csvColumn(raw, ["bank_name"]),
        statementMonth: csvColumn(raw, ["statement_month"]),
        bankDate: dateKey(csvColumn(raw, ["bank_date"])),
        bankDescription: csvColumn(raw, ["bank_description"]),
        bankReference: csvColumn(raw, ["bank_reference"]),
        bankAmount: Math.abs(parseCsvAmount(csvColumn(raw, ["bank_amount"]))),
        bankDirection,
        businessEvent: csvColumn(raw, ["business_event"]),
        account: csvColumn(raw, ["account"]),
        counterparty: csvColumn(raw, ["counterparty"]),
        description: csvColumn(raw, ["description"]) || csvColumn(raw, ["bank_description"]),
        amount,
        paymentStatus: parseBookkeepingPaymentStatus(csvColumn(raw, ["payment_status"])),
        paymentMethod: csvColumn(raw, ["payment_method"]) || "Bank Account",
        sourcePlatform: csvColumn(raw, ["source_platform"]),
        sourceReference: csvColumn(raw, ["source_reference"]),
        quantity: Number(csvColumn(raw, ["quantity"])) || 0,
        unitCost: Math.abs(parseCsvAmount(csvColumn(raw, ["unit_cost"]))),
        documentReference: csvColumn(raw, ["document_reference"]),
        duplicateCheckKey: csvColumn(raw, ["duplicate_check_key"]),
        matchedTransactionId: csvColumn(raw, ["matched_transaction_id"]),
        internalTransferGroup: csvColumn(raw, ["internal_transfer_group"]),
        aiConfidence: Number(csvColumn(raw, ["ai_confidence"])) || 0,
        aiReason: csvColumn(raw, ["ai_reason"]),
        reviewRequired: isTruthyCsvValue(csvColumn(raw, ["review_required"])),
        notes: csvColumn(raw, ["notes"]),
      } satisfies Omit<AiAccountantCsvRow, "group" | "errors" | "warnings" | "duplicateCandidateId">;
      return { ...base, ...classifyAiAccountantRow(base) };
    });
    if (missingColumns.length) {
      rows.unshift({
        id: crypto.randomUUID(),
        rowNumber: 1,
        raw: {},
        importAction: "",
        existingTransactionId: "",
        bankStatementId: "",
        bankTransactionId: "",
        bankAccountName: "",
        bankName: "",
        statementMonth: "",
        bankDate: "",
        bankDescription: "",
        bankReference: "",
        bankAmount: 0,
        bankDirection: "",
        businessEvent: "",
        account: "",
        counterparty: "",
        description: "CSV header validation",
        amount: 0,
        paymentStatus: "paid_in_full",
        paymentMethod: "",
        sourcePlatform: "",
        sourceReference: "",
        quantity: 0,
        unitCost: 0,
        documentReference: "",
        duplicateCheckKey: "",
        matchedTransactionId: "",
        internalTransferGroup: "",
        aiConfidence: 0,
        aiReason: "",
        reviewRequired: true,
        notes: "",
        group: "error",
        errors: [`Missing required columns: ${missingColumns.join(", ")}`],
        warnings: [],
        duplicateCandidateId: "",
      });
    }
    setAiAccountantCsvFileName(file.name);
    setAiAccountantCsvRows(rows);
    setNotice(`${rows.filter((row) => row.rowNumber !== 1).length} AI Accountant row${rows.length === 2 ? "" : "s"} ready to review.`);
  }

  function categoryName(categoryId: string) {
    return accountingCategories.find((category) => category.id === categoryId)?.name ?? "Uncategorised";
  }

  function onInventoryCostFieldChange(field: InventoryCostField, value: string) {
    setInventoryCostManualFields((current) => {
      const nextManualFields = [...current.filter((item) => item !== field), field].slice(-2);
      setTransactionForm((form) => ({
        ...form,
        ...calculateInventoryCostFields(form, { [field]: value }, nextManualFields),
      }));
      return nextManualFields;
    });
  }

  function updateOtherIncomeSaleLine(character: string, patch: Partial<OtherIncomeSaleLine>) {
    setOtherIncomeSaleLines((current) => current.map((line) => line.character === character ? { ...line, ...patch } : line));
  }

  function selectedBusinessEvent() {
    if (view === "accounting_owner_equity") {
      const ownerEvent = transactionForm.businessEvent === "owner_drawings" ? "owner_drawings" : "owner_contribution";
      return businessEvents.find((event) => event.value === ownerEvent) ?? businessEvents[0];
    }
    const pageBusinessEvent = bookkeepingEventByView[view];
    return businessEvents.find((event) => event.value === (pageBusinessEvent ?? transactionForm.businessEvent)) ?? businessEvents[0];
  }

  function bookkeepingConfigForEvent(eventValue: string) {
    if (eventValue === "inventory_purchase") return bookkeepingSectionConfigs.inventory;
    if (eventValue === "expense") return bookkeepingSectionConfigs.expense;
    if (eventValue === "asset_purchase") return bookkeepingSectionConfigs.asset;
    if (eventValue === "marketing_expense") return bookkeepingSectionConfigs.marketing;
    if (eventValue === "other_income") return bookkeepingSectionConfigs.otherIncome;
    if (eventValue === "owner_contribution" || eventValue === "owner_drawings") return bookkeepingSectionConfigs.ownerEquity;
    return null;
  }

  function bookkeepingCategoriesForSection(section: BookkeepingSectionKey) {
    const config = bookkeepingSectionConfigs[section];
    return accountingCategories
      .filter((category) => category.active && category.reportSection === config.reportSection)
      .filter((category) => section !== "inventory" || Boolean(inventoryAccountKey(category.name)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function selectedCategoryRecord() {
    return accountingCategories.find((category) => category.id === transactionForm.categoryId);
  }

  function accountOptionsForEvent(): AccountOption[] {
    const event = selectedBusinessEvent();
    const config = bookkeepingConfigForEvent(event.value);
    if (!config) return event.accounts.map((account) => ({ value: account, label: account }));
    const saved = accountingCategories
      .filter((category) => category.active)
      .filter((category) => event.value === "expense"
        ? category.accountType === "expense" && expenseOptionReportSections.includes(category.reportSection)
        : category.reportSection === config.reportSection)
      .sort((a, b) => a.name.localeCompare(b.name));
    if (event.value === "inventory_purchase") {
      const canonicalSaved = [...new Set(saved.map((category) => inventoryAccountKey(category.name)).filter((name) => name && name !== "INVENTORY"))];
      const canonicalNames = new Set(canonicalSaved.map((name) => name.toLowerCase()));
      const defaultOptions = config.defaults
        .map((name) => inventoryAccountKey(name) || normalizeAccountingItem(name))
        .filter((name) => name && name !== "PLUSH TOY" && !canonicalNames.has(name.toLowerCase()))
        .map((name) => ({ value: name, label: name }));
      const savedOptions = canonicalSaved.map((name) => ({ value: name, label: name }));
      return [{ value: rejectedInventoryOption, label: rejectedInventoryOption }, { value: newAssetOptionValue, label: "+ New account" }, ...savedOptions, ...defaultOptions]
        .filter((option, index, options) => options.findIndex((item) => item.value.toLowerCase() === option.value.toLowerCase()) === index);
    }
    const savedNames = new Set(saved.map((category) => category.name.toLowerCase()));
    const defaults = event.value === "expense"
      ? [...config.defaults, ...softwareExpenseAccountNames]
      : [...config.defaults];
    const defaultOptions = defaults
      .filter((name) => !savedNames.has(name.toLowerCase()))
      .map((name) => ({ value: name, label: name }));
    const savedOptions = saved.map((category) => ({ value: category.id, label: category.name }));
    const newLabel = event.value === "asset_purchase" ? "+ New asset" : "+ New account";
    return [{ value: newAssetOptionValue, label: newLabel }, ...savedOptions, ...defaultOptions];
  }

  function mappedAccountName(event: ReturnType<typeof selectedBusinessEvent>, selection: string) {
    if (event.value === "inventory_purchase" && selection && selection !== rejectedInventoryOption && selection !== newAssetOptionValue) {
      return inventoryAccountKey(selection) || event.accountingMapping;
    }
    const directMap: Record<string, string> = {
      Plushie: "Inventory",
      "NFC Card": "NFC Chips",
      Packaging: "Inventory",
      "Carton Box": "Inventory",
      "Carton Boxes": "Inventory",
      "Bubble wrap": "Inventory",
      "Carriage Inward": "Inventory",
      "Wax seal": "Inventory",
      "Rejected Inventory": "Rejected Inventory",
      Labour: "Labour Cost",
      Samples: "Samples & Testing",
      "JnT (Carriage Outwards)": "Shipping Cost",
      "Meta ads": "Meta Advertising",
      "TikTok ads": "TikTok Advertising",
      "New asset": "Equipment",
      "From sales report": "Bank Account",
      Stripe: "Stripe",
      Xendit: "Xendit",
      TikTok: "TikTok",
      "Shopee Pay": "Shopee Pay",
      "Owner's Equity": "Owner Capital",
      Drawings: "Owner Drawings",
      Salary: "Salary Expense",
      "Carriage Outwards": "Shipping Cost",
      Printers: "Equipment",
      "Heat Press Machines": "Equipment",
      "Sewing Machines": "Equipment",
      Computers: "Equipment",
      Cameras: "Equipment",
      "Other Equipment": "Equipment",
      "Bank Transfer": "Bank Account",
      "Prepaid Operating Expense": prepaidOperatingCostAccountName,
      "Operating Costs": prepaidOperatingCostAccountName,
      [prepaidOperatingCostAccountName]: prepaidOperatingCostAccountName,
      "Xendit Payout": "Xendit",
      "Stripe Payout": "Stripe",
      "TikTok Payout": "TikTok",
      "Owner Capital Injection": "Owner Capital",
      "Owner Drawings": "Owner Drawings",
      "Loan Received": "Loan",
      "Loan Repayment": "Loan",
      "Tax Payment": "Tax Payable",
      "Tax Penalty": "Tax Penalties",
    };
    return directMap[selection] ?? selection ?? event.accountingMapping;
  }

  function selectedAccountingAccount() {
    const event = selectedBusinessEvent();
    if (event.value === "operating_cost") {
      return accountingCategories.find((category) => isPrepaidOperatingCostAccountName(category.name));
    }
    const selectedCategory = selectedCategoryRecord();
    if (selectedCategory) return selectedCategory;
    const selected = transactionForm.categoryId || transactionForm.accountName;
    const mapped = mappedAccountName(event, selected);
    return accountingCategories.find((category) => category.name.toLowerCase() === mapped.toLowerCase())
      ?? accountingCategories.find((category) => category.name.toLowerCase() === event.accountingMapping.toLowerCase());
  }

  function bookkeepingAccountNameForSave(event: ReturnType<typeof selectedBusinessEvent>) {
    if (event.value === "operating_cost") return prepaidOperatingCostAccountName;
    if (event.value === "owner_contribution") return "Owner Capital";
    if (event.value === "owner_drawings") return "Owner Drawings";
    const selectedCategory = selectedCategoryRecord();
    if (selectedCategory) return selectedCategory.name;
    if (transactionForm.categoryId === newAssetOptionValue) return transactionForm.accountName.trim();
    if (transactionForm.categoryId === rejectedInventoryOption) return transactionForm.accountName.trim() || rejectedInventoryOption;
    if (event.value === "inventory_purchase") return inventoryAccountKey(transactionForm.categoryId || transactionForm.accountName.trim()) || event.accountingMapping;
    return transactionForm.categoryId || transactionForm.accountName.trim() || event.accountingMapping;
  }

  function bookkeepingParentId(config: (typeof bookkeepingSectionConfigs)[BookkeepingSectionKey] | null) {
    if (!config) return "";
    const parentName = config.parentAccount.toLowerCase();
    return accountingCategories.find((category) => category.name.toLowerCase() === parentName && !category.parentId)?.id ?? "";
  }

  function emptyTransactionForm(): AccountingTransactionForm {
    return { businessEvent: "inventory_purchase", transactionDate: dateKey(new Date().toISOString()), description: "", accountName: "", amount: "", categoryId: "", transactionType: "expense", paymentStatus: "paid_in_full", paymentMethod: "Bank Account", supplier: "", quantity: "", unitCost: "", depositAmount: "", invoiceNumber: "", dueDate: "", supplierTerms: "", taxTreatment: "none", notes: "" };
  }

  function ledgerPreview(transactionId = "preview", accountOverride?: AccountingCategory | null): AccountingLedgerEntry[] {
    const quantity = Number(transactionForm.quantity) || 0;
    const unitCost = Number(transactionForm.unitCost) || 0;
    const amount = Number(transactionForm.amount) || (quantity > 0 && unitCost > 0 ? quantity * unitCost : 0);
    if (!Number.isFinite(amount) || amount <= 0) return [];
    const event = selectedBusinessEvent();
    const account = accountOverride ?? selectedAccountingAccount();
    const savedAccountName = bookkeepingAccountNameForSave(event);
    const accountName = event.value === "inventory_purchase" && savedAccountName ? savedAccountName : account?.name || savedAccountName || "Selected account";
    const rejectedInventoryItem = transactionForm.categoryId === rejectedInventoryOption ? transactionForm.accountName.trim() || "Inventory" : "";
    const depositAmount = Math.min(amount, Math.max(0, Number(transactionForm.depositAmount) || 0));
    const paidAmount = transactionForm.paymentStatus === "paid_in_full" ? amount : transactionForm.paymentStatus === "deposit_paid" ? depositAmount : 0;
    const outstandingAmount = Math.max(0, amount - paidAmount);
    const now = new Date().toISOString();
    if (event.value === "owner_contribution") {
      return [
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: transactionForm.paymentMethod || "Bank Account", entryType: "debit", amount, memo: "Owner capital received", createdAt: now },
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: "Owner Capital", entryType: "credit", amount, memo: transactionForm.description || "Owner capital injection", createdAt: now },
      ];
    }
    if (event.value === "owner_drawings") {
      return [
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: "Owner Drawings", entryType: "debit", amount, memo: transactionForm.description || "Owner drawing", createdAt: now },
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: transactionForm.paymentMethod || "Bank Account", entryType: "credit", amount, memo: "Money taken by owner", createdAt: now },
      ];
    }
    if (event.value === "payment_processor_paid") {
      const cashAccount = transactionForm.paymentMethod || "Bank Account";
      if (transactionForm.categoryId === "Drawings") {
        return [
          { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: "Drawings", entryType: "debit", amount, memo: "Owner drawing", createdAt: now },
          { id: crypto.randomUUID(), transactionId, accountId: "", accountName: cashAccount, entryType: "credit", amount, memo: "Cash withdrawn", createdAt: now },
        ];
      }
      if (transactionForm.categoryId === "Stripe" || transactionForm.categoryId === "Xendit" || transactionForm.categoryId === "TikTok") {
        return [
          { id: crypto.randomUUID(), transactionId, accountId: "", accountName: cashAccount, entryType: "debit", amount, memo: "Transfer received", createdAt: now },
          { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: transactionForm.categoryId, entryType: "credit", amount, memo: "Processor payout received", createdAt: now },
        ];
      }
      return [
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: cashAccount, entryType: "debit", amount, memo: transactionForm.categoryId === "Owner's Equity" ? "Owner capital received" : "Payment received", createdAt: now },
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: transactionForm.categoryId || "Payment Processor", entryType: "credit", amount, memo: transactionForm.categoryId === "Owner's Equity" ? "Owner capital" : "Processor balance reduced", createdAt: now },
      ];
    }
    if (event.value === "other_income") {
      return [
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: transactionForm.paymentMethod || "Bank Account", entryType: "debit", amount, memo: "Other income received", createdAt: now },
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName, entryType: "credit", amount, memo: event.label, createdAt: now },
      ];
    }
    if (event.value === "operating_cost") {
      const entries: AccountingLedgerEntry[] = [
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: prepaidOperatingCostAccountName, entryType: "debit", amount, memo: "Pre-paid operating cost recorded", createdAt: now },
      ];
      if (paidAmount > 0) entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: transactionForm.paymentMethod || "Bank Account", entryType: "credit", amount: paidAmount, memo: "Pre-paid operating cost paid", createdAt: now });
      if (outstandingAmount > 0) entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Accounts Payable", entryType: "credit", amount: outstandingAmount, memo: "Outstanding pre-paid operating cost", createdAt: now });
      return entries;
    }
    if (rejectedInventoryItem) {
      return [
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: rejectedInventoryOption, entryType: "debit", amount, memo: `Rejected ${rejectedInventoryItem}`, createdAt: now },
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: rejectedInventoryItem, entryType: "credit", amount, memo: "Inventory rejected and removed", createdAt: now },
      ];
    }
    const primaryIsCredit = ["owner_transaction", "loan"].includes(event.value) && ["Owner Capital Injection", "Loan Received"].includes(transactionForm.categoryId);
    const transferOrRepayment = ["bank_transfer"].includes(event.value) || ["Owner Drawings", "Loan Repayment", "Tax Payment"].includes(transactionForm.categoryId);
    const entries: AccountingLedgerEntry[] = [];
    const primaryEntryType: "debit" | "credit" = primaryIsCredit ? "credit" : "debit";
    entries.push({ id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName, entryType: transferOrRepayment ? "debit" : primaryEntryType, amount, memo: event.label, createdAt: now });
    if (paidAmount > 0) entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: transactionForm.paymentMethod || "Bank Account", entryType: primaryIsCredit ? "debit" : "credit", amount: paidAmount, memo: "Payment recorded", createdAt: now });
    if (outstandingAmount > 0) entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: primaryIsCredit ? "Accounts Receivable" : "Accounts Payable", entryType: primaryIsCredit ? "debit" : "credit", amount: outstandingAmount, memo: "Outstanding balance", createdAt: now });
    return entries;
  }

  async function ensureBookkeepingTransactionAccount(event: ReturnType<typeof selectedBusinessEvent>, accountName: string, actor: string) {
    if (event.value === "operating_cost") {
      const existing = accountingCategories.find((category) => category.active && isPrepaidOperatingCostAccountName(category.name));
      if (existing) return existing;
      const account: AccountingCategory = {
        id: crypto.randomUUID(),
        name: prepaidOperatingCostAccountName,
        accountType: "asset",
        reportSection: "Current Assets",
        parentId: "",
        dataSourceType: "manual",
        sourceModule: "Book Keeping",
        sourceEntity: "Operating cost purchases",
        postingTrigger: "Manual Entry",
        allowSubAccounts: false,
        allowedTransactionTypes: [],
        active: true,
      };
      await saveAccountingCategory(account);
      setAccountingCategories((current) => [...current, account].sort((a, b) => `${a.reportSection}-${a.name}`.localeCompare(`${b.reportSection}-${b.name}`)));
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Bookkeeping account added", detail: `${prepaidOperatingCostAccountName} added for operating costs.`, actor, createdAt: new Date().toISOString() });
      return account;
    }
    const config = bookkeepingConfigForEvent(event.value);
    if (!config || !accountName) return selectedAccountingAccount();
    const isSoftwareExpense = event.value === "expense" && softwareExpenseAccountNames.some((name) => name.toLowerCase() === accountName.toLowerCase());
    const targetConfig = isSoftwareExpense
      ? { ...config, reportSection: "Software Expenses", parentAccount: "Software Expenses", sourceEntity: "Software expense" }
      : config;
    const existing = accountingCategories.find((category) => category.active && category.reportSection === targetConfig.reportSection && category.name.toLowerCase() === accountName.toLowerCase())
      ?? accountingCategories.find((category) => category.active && category.name.toLowerCase() === accountName.toLowerCase());
    if (existing) return existing;
    const account: AccountingCategory = {
      id: crypto.randomUUID(),
      name: accountName,
      accountType: targetConfig.accountType,
      reportSection: targetConfig.reportSection,
      parentId: bookkeepingParentId(targetConfig),
      dataSourceType: "manual",
      sourceModule: "Book Keeping",
      sourceEntity: targetConfig.sourceEntity,
      postingTrigger: "Manual Entry",
      allowSubAccounts: false,
      allowedTransactionTypes: [],
      active: true,
    };
    await saveAccountingCategory(account);
    setAccountingCategories((current) => [...current, account].sort((a, b) => `${a.reportSection}-${a.name}`.localeCompare(`${b.reportSection}-${b.name}`)));
    await insertSharedActivity({ id: crypto.randomUUID(), action: "Bookkeeping account added", detail: `${accountName} added to ${targetConfig.label} from a transaction.`, actor, createdAt: new Date().toISOString() });
    return account;
  }

  function stockKeyFromText(value: string) {
    const stockSource = value.toUpperCase();
    return stockSource.includes("BILLY") ? "BILLY"
      : stockSource.includes("TOOTSIE") ? "TOOTSIE"
      : stockSource.includes("HUNNIE") ? "HUNNIE"
      : stockSource.includes("DRAGON") ? "DRAGON WARRIOR"
      : stockSource.includes("SPEAKER") ? "VOICE"
      : stockSource.includes("NFC") ? "NFC"
      : stockSource.includes("BOX") || stockSource.includes("CARTON") ? "BOXES"
      : stockSource.includes("BUBBLE") ? "BUBBLE WRAP"
      : stockSource.includes("WAX") ? "WAX SEAL"
      : stockSource.includes("CARRIAGE") ? "CARRIAGE INWARD"
      : stockSource.includes("PACK") ? "PACKAGING"
      : stockSource.trim();
  }

  function bookkeepingConfigForImport(eventValue: BookkeepingCsvImportRow["businessEvent"]) {
    if (eventValue === "inventory_purchase") return bookkeepingSectionConfigs.inventory;
    if (eventValue === "asset_purchase") return bookkeepingSectionConfigs.asset;
    if (eventValue === "marketing_expense") return bookkeepingSectionConfigs.marketing;
    if (eventValue === "expense") return bookkeepingSectionConfigs.expense;
    if (eventValue === "owner_contribution" || eventValue === "owner_drawings") return bookkeepingSectionConfigs.ownerEquity;
    return null;
  }

  async function categoryForBookkeepingImport(row: BookkeepingCsvImportRow, actor: string, knownCategories: AccountingCategory[]) {
    const config = bookkeepingConfigForImport(row.businessEvent);
    if (!config) return null;
    const name = row.categoryName.trim() || config.parentAccount;
    const existing = knownCategories.find((category) => category.reportSection === config.reportSection && category.name.toLowerCase() === name.toLowerCase())
      ?? knownCategories.find((category) => category.name.toLowerCase() === name.toLowerCase());
    if (existing) return existing;
    const account: AccountingCategory = {
      id: crypto.randomUUID(),
      name,
      accountType: config.accountType,
      reportSection: config.reportSection,
      parentId: bookkeepingParentId(config),
      dataSourceType: "manual",
      sourceModule: "Book Keeping CSV",
      sourceEntity: config.sourceEntity,
      postingTrigger: "CSV Import",
      allowSubAccounts: false,
      allowedTransactionTypes: [],
      active: true,
    };
    await saveAccountingCategory(account);
    knownCategories.push(account);
    await insertSharedActivity({ id: crypto.randomUUID(), action: "Bookkeeping category added", detail: `${name} imported from CSV.`, actor, createdAt: new Date().toISOString() });
    return account;
  }

  function csvImportLedgerEntries(row: BookkeepingCsvImportRow, account: AccountingCategory | null, transactionId: string, createdAt: string): AccountingLedgerEntry[] {
    const amount = row.amount;
    if (amount <= 0) return [];
    if (row.businessEvent === "payment_processor_paid") {
      const processor = row.categoryName.toLowerCase().includes("stripe") ? "Stripe"
        : row.categoryName.toLowerCase().includes("xendit") ? "Xendit"
        : row.categoryName.toLowerCase().includes("drawing") ? "Drawings"
        : row.categoryName.toLowerCase().includes("owner") ? "Owner's Equity"
        : row.categoryName || "Bank Transfer";
      if (processor === "Drawings") return [
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Drawings", entryType: "debit", amount, memo: row.description, createdAt },
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "credit", amount, memo: "Cash withdrawn from bank", createdAt },
      ];
      return [
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "debit", amount, memo: row.description, createdAt },
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: processor, entryType: "credit", amount, memo: processor === "Owner's Equity" ? "Owner capital" : "CSV cash entry", createdAt },
      ];
    }
    const paidAmount = row.paymentStatus === "paid_in_full" ? amount : row.paymentStatus === "deposit_paid" ? Math.min(amount, Math.max(0, row.depositAmount)) : 0;
    const outstandingAmount = Math.max(0, amount - paidAmount);
    const accountName = account?.name ?? row.categoryName;
    const entries: AccountingLedgerEntry[] = [
      { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName, entryType: "debit", amount, memo: row.description, createdAt },
    ];
    if (paidAmount > 0) entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: row.paymentMethod || "Bank Account", entryType: "credit", amount: paidAmount, memo: "Payment recorded", createdAt });
    if (outstandingAmount > 0) entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Accounts Payable", entryType: "credit", amount: outstandingAmount, memo: "Outstanding balance", createdAt });
    return entries;
  }

  async function importBookkeepingCsvRows() {
    const importable = bookkeepingCsvRows.filter((row) => row.amount > 0);
    if (!importable.length) return setNotice("There are no valid CSV rows to import.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      let imported = 0;
      const knownCategories = [...accountingCategories];
      for (const row of importable) {
        const now = new Date().toISOString();
        const transactionId = crypto.randomUUID();
        const account = await categoryForBookkeepingImport(row, actor, knownCategories);
        const entries = csvImportLedgerEntries(row, account, transactionId, now);
        await saveAccountingTransaction({
          id: transactionId,
          source: "manual",
          sourceId: bookkeepingCsvFileName,
          documentId: "",
          businessEvent: row.businessEvent,
          transactionDate: row.transactionDate,
          description: row.description,
          accountName: account?.name ?? row.categoryName,
          categoryId: account?.id ?? "",
          transactionType: row.businessEvent === "payment_processor_paid" ? "transfer" : "expense",
          paymentStatus: row.paymentStatus,
          paymentMethod: row.paymentMethod || "Bank Account",
          supplier: row.supplier,
          quantity: row.quantity,
          unitCost: row.unitCost,
          depositAmount: row.paymentStatus === "deposit_paid" ? row.depositAmount : row.paymentStatus === "paid_in_full" ? row.amount : 0,
          invoiceNumber: row.invoiceNumber,
          dueDate: "",
          supplierTerms: "",
          debit: entries.filter((entry) => entry.entryType === "debit").reduce((total, entry) => total + entry.amount, 0),
          credit: entries.filter((entry) => entry.entryType === "credit").reduce((total, entry) => total + entry.amount, 0),
          amount: row.amount,
          currency: "MYR",
          taxTreatment: "none",
          notes: row.notes,
          createdBy: actor,
          createdAt: now,
          updatedAt: now,
        });
        await saveAccountingLedgerEntries(transactionId, entries);
        if (row.businessEvent === "inventory_purchase" && row.quantity > 0) {
          const stockKey = stockKeyFromText(`${row.categoryName} ${row.description}`);
          const currentStock = stockSettings.find((setting) => setting.itemKey === stockKey)?.initialStock ?? 0;
          await saveStockSetting({ itemKey: stockKey, initialStock: Math.max(0, currentStock + Math.floor(row.quantity)) });
        }
        imported += 1;
      }
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Bookkeeping CSV import", detail: `${imported} transaction${imported === 1 ? "" : "s"} imported from ${bookkeepingCsvFileName || "CSV"}.`, actor, createdAt: new Date().toISOString() });
      setBookkeepingCsvRows([]);
      setBookkeepingCsvFileName("");
      await loadSharedData();
      setNotice(`${imported} bookkeeping transaction${imported === 1 ? "" : "s"} imported.`);
    } catch (error) {
      setNotice(readableError(error, "Could not import bookkeeping CSV."));
    } finally {
      setSavingAccounting(false);
    }
  }

  function aiReviewFromRow(row: AiAccountantCsvRow, importId: string, status: AiAccountantReview["status"], extraNotes = ""): AiAccountantReview {
    const now = new Date().toISOString();
    const referencedTransactionId = [row.matchedTransactionId, row.existingTransactionId, row.duplicateCandidateId]
      .find((id) => id && accountingTransactions.some((transaction) => transaction.id === id)) ?? "";
    return {
      id: crypto.randomUUID(),
      importId,
      rowNumber: row.rowNumber,
      importAction: row.importAction || "manual_required",
      status,
      bankTransactionId: row.bankTransactionId,
      bankStatementId: row.bankStatementId,
      bankDate: row.bankDate,
      bankDescription: row.bankDescription,
      bankAmount: row.bankAmount || row.amount,
      bankDirection: row.bankDirection,
      businessEvent: row.businessEvent,
      account: row.account,
      counterparty: row.counterparty,
      description: row.description,
      amount: row.amount,
      duplicateCheckKey: row.duplicateCheckKey,
      matchedTransactionId: referencedTransactionId,
      aiConfidence: row.aiConfidence,
      aiReason: row.aiReason,
      notes: [extraNotes, row.errors.join(", "), row.warnings.join(", "), row.notes].filter(Boolean).join(" | "),
      rawData: row.raw,
      createdAt: now,
      updatedAt: now,
    };
  }

  async function importAiAccountantCsvRows() {
    const importable = aiAccountantCsvRows.filter((row) => row.rowNumber !== 1);
    if (!importable.length) return setNotice("Upload the AI Accountant CSV first.");
    if (aiAccountantCsvRows.some((row) => row.group === "error" && row.rowNumber === 1)) return setNotice("The AI Accountant CSV is missing required columns. Fix the file before importing.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const importId = crypto.randomUUID();
      const reviewRows: AiAccountantReview[] = [];
      const bankLines: AccountingBankStatementLine[] = [];
      let created = 0;
      let matched = 0;
      let ignored = 0;
      let internal = 0;
      let reviewed = 0;

      for (const row of importable) {
        const now = new Date().toISOString();
        const reviewStatus: AiAccountantReview["status"] = row.group === "duplicate" ? "possible_duplicate" : row.group === "error" ? "error" : "manual_required";
        if (["error", "duplicate", "manual"].includes(row.group)) {
          reviewRows.push(aiReviewFromRow(row, importId, reviewStatus));
          reviewed += 1;
          continue;
        }

        if (row.group === "ignored" || row.importAction === "ignore") {
          const ignoredReason = isAlreadyRecordedBankTransferSale(row) ? "Customer bank-transfer sale already recorded from fulfilment sales report." : "Ignored by AI Accountant CSV";
          bankLines.push({ ...aiBankLineFromRow(row, importId, "", "ignored"), notes: [row.aiReason, row.notes, ignoredReason].filter(Boolean).join(" | ") });
          ignored += 1;
          continue;
        }

        if (row.importAction === "internal_transfer") {
          bankLines.push({
            ...aiBankLineFromRow(row, importId, "", "ignored"),
            suggestedEvent: "internal_transfer",
            suggestedAccount: "Internal Transfer",
            notes: [row.aiReason, row.notes, row.internalTransferGroup ? `Internal transfer group: ${row.internalTransferGroup}` : ""].filter(Boolean).join(" | "),
          });
          internal += 1;
          continue;
        }

        if (row.importAction === "match_existing") {
          const targetId = row.existingTransactionId || row.matchedTransactionId;
          const existing = accountingTransactions.find((transaction) => transaction.id === targetId);
          if (!existing) {
            reviewRows.push(aiReviewFromRow(row, importId, "error", `Existing transaction ${targetId || "(blank)"} was not found.`));
            reviewed += 1;
            continue;
          }
          bankLines.push(aiBankLineFromRow(row, importId, existing.id, "matched"));
          matched += 1;
          continue;
        }

        const amount = row.amount || row.bankAmount;
        const account = aiFindCategory(row.account);
        const transactionId = crypto.randomUUID();
        const entries = aiLedgerEntries({ ...row, amount }, account, transactionId, now);
        const debit = entries.filter((entry) => entry.entryType === "debit").reduce((total, entry) => total + entry.amount, 0);
        const credit = entries.filter((entry) => entry.entryType === "credit").reduce((total, entry) => total + entry.amount, 0);
        if (!entries.length || Math.abs(debit - credit) > 0.01) {
          reviewRows.push(aiReviewFromRow(row, importId, "error", `Ledger entries do not balance. Debit ${formatMoney(debit)}, credit ${formatMoney(credit)}.`));
          reviewed += 1;
          continue;
        }

        await saveAccountingTransaction({
          id: transactionId,
          source: "bank_statement",
          sourceId: row.bankTransactionId || row.duplicateCheckKey || row.sourceReference || row.bankStatementId || importId,
          documentId: "",
          businessEvent: row.businessEvent,
          transactionDate: row.bankDate || localDateKey(new Date()),
          description: row.description || row.bankDescription,
          accountName: row.businessEvent === "operating_cost" ? prepaidOperatingCostAccountName : row.account,
          categoryId: account?.id ?? "",
          transactionType: row.businessEvent === "other_income" || row.businessEvent === "owner_contribution" ? "income" : ["payment_processor_paid", "owner_drawings", "settle_payment"].includes(row.businessEvent) ? "transfer" : "expense",
          paymentStatus: row.paymentStatus,
          paymentMethod: row.paymentMethod || "Bank Account",
          supplier: row.counterparty,
          quantity: row.quantity,
          unitCost: row.unitCost,
          depositAmount: row.paymentStatus === "paid_in_full" ? amount : 0,
          invoiceNumber: row.sourceReference || row.documentReference || row.bankReference,
          dueDate: "",
          supplierTerms: "",
          debit,
          credit,
          amount,
          currency: "MYR",
          taxTreatment: "none",
          notes: [row.notes, row.aiReason, row.duplicateCheckKey ? `Duplicate key: ${row.duplicateCheckKey}` : ""].filter(Boolean).join(" | "),
          createdBy: actor,
          createdAt: now,
          updatedAt: now,
        });
        await saveAccountingLedgerEntries(transactionId, entries);
        if (row.businessEvent === "inventory_purchase" && row.quantity > 0) {
          const stockKey = stockKeyFromText(`${row.account} ${row.description}`);
          const currentStock = stockSettings.find((setting) => setting.itemKey === stockKey)?.initialStock ?? 0;
          await saveStockSetting({ itemKey: stockKey, initialStock: Math.max(0, currentStock + Math.floor(row.quantity)) });
        }
        bankLines.push(aiBankLineFromRow(row, importId, transactionId, "matched"));
        created += 1;
      }

      if (bankLines.length) await saveAccountingBankStatementLines(bankLines);
      if (reviewRows.length) await saveAiAccountantReviews(reviewRows);
      await insertSharedActivity({
        id: crypto.randomUUID(),
        action: "AI Accountant CSV import",
        detail: `${created} created, ${matched} matched, ${ignored} ignored, ${internal} internal, ${reviewed} sent for review from ${aiAccountantCsvFileName || "CSV"}.`,
        actor,
        createdAt: new Date().toISOString(),
      });
      setAiAccountantCsvRows([]);
      setAiAccountantCsvFileName("");
      await loadSharedData(false);
      setNotice(`AI import finished: ${created} created, ${matched} matched, ${ignored} ignored, ${internal} internal, ${reviewed} for review.`);
    } catch (error) {
      setNotice(readableError(error, "Could not import the AI Accountant CSV. Run the latest Supabase schema first."));
    } finally {
      setSavingAccounting(false);
    }
  }

  function bankStatementConfigForEvent(eventValue: string) {
    if (eventValue === "inventory_purchase") return bookkeepingSectionConfigs.inventory;
    if (eventValue === "asset_purchase") return bookkeepingSectionConfigs.asset;
    if (eventValue === "marketing_expense") return bookkeepingSectionConfigs.marketing;
    if (eventValue === "other_income") return bookkeepingSectionConfigs.otherIncome;
    if (eventValue === "operating_cost") return { ...bookkeepingSectionConfigs.expense, reportSection: "Current Assets", parentAccount: prepaidOperatingCostAccountName, accountType: "asset" as const, sourceEntity: "Bank statement prepaid operating cost" };
    if (eventValue === "payment_processor_paid") return { label: "Cash", parentAccount: "Bank Account", accountType: "asset" as const, reportSection: "Current Assets", sourceEntity: "Bank statement cash movement" };
    if (eventValue === "owner_contribution" || eventValue === "owner_drawings") return bookkeepingSectionConfigs.ownerEquity;
    return bookkeepingSectionConfigs.expense;
  }

  async function ensureBankStatementAccount(eventValue: string, accountName: string, actor: string) {
    const config = bankStatementConfigForEvent(eventValue);
    const name = eventValue === "operating_cost" ? prepaidOperatingCostAccountName : accountName.trim() || config.parentAccount;
    const existing = accountingCategories.find((category) => category.active && category.name.toLowerCase() === name.toLowerCase())
      ?? accountingCategories.find((category) => category.active && category.reportSection === config.reportSection && category.name.toLowerCase() === name.toLowerCase());
    if (existing) return existing;
    const account: AccountingCategory = {
      id: crypto.randomUUID(),
      name,
      accountType: config.accountType,
      reportSection: config.reportSection,
      parentId: config.reportSection === "Current Assets" ? "" : bookkeepingParentId(config as (typeof bookkeepingSectionConfigs)[BookkeepingSectionKey]),
      dataSourceType: "manual",
      sourceModule: "Bank Statement",
      sourceEntity: config.sourceEntity,
      postingTrigger: "Bank Statement Match",
      allowSubAccounts: false,
      allowedTransactionTypes: [],
      active: true,
    };
    await saveAccountingCategory(account);
    setAccountingCategories((current) => [...current, account].sort((a, b) => `${a.reportSection}-${a.name}`.localeCompare(`${b.reportSection}-${b.name}`)));
    await insertSharedActivity({ id: crypto.randomUUID(), action: "Bank statement account added", detail: `${name} added while matching bank statement.`, actor, createdAt: new Date().toISOString() });
    return account;
  }

  function bankStatementLedgerEntries(line: AccountingBankStatementLine, form: BankStatementMatchForm, account: AccountingCategory, transactionId: string, createdAt: string): AccountingLedgerEntry[] {
    const amount = line.moneyOut > 0 ? line.moneyOut : line.moneyIn;
    const accountName = form.businessEvent === "operating_cost" ? prepaidOperatingCostAccountName : account.name;
    if (form.businessEvent === "owner_contribution") return [
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "debit", amount, memo: "Bank statement owner capital received", createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: account.id, accountName: "Owner Capital", entryType: "credit", amount, memo: line.description, createdAt },
    ];
    if (form.businessEvent === "owner_drawings") return [
      { id: crypto.randomUUID(), transactionId, accountId: account.id, accountName: "Owner Drawings", entryType: "debit", amount, memo: line.description, createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "credit", amount, memo: "Bank statement owner drawing", createdAt },
    ];
    if (form.businessEvent === "payment_processor_paid") {
      if (accountName === "Drawings") return [
        { id: crypto.randomUUID(), transactionId, accountId: account.id, accountName: "Drawings", entryType: "debit", amount, memo: line.description, createdAt },
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "credit", amount, memo: "Bank statement owner drawing", createdAt },
      ];
      if (accountName === "Stripe" || accountName === "Xendit" || accountName === "TikTok") return [
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "debit", amount, memo: "Processor payout from bank statement", createdAt },
        { id: crypto.randomUUID(), transactionId, accountId: account.id, accountName, entryType: "credit", amount, memo: line.description, createdAt },
      ];
      return [
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "debit", amount, memo: "Bank statement money in", createdAt },
        { id: crypto.randomUUID(), transactionId, accountId: account.id, accountName, entryType: "credit", amount, memo: line.description, createdAt },
      ];
    }
    if (line.moneyIn > 0) return [
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "debit", amount, memo: "Bank statement money in", createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: account.id, accountName, entryType: "credit", amount, memo: line.description, createdAt },
    ];
    return [
      { id: crypto.randomUUID(), transactionId, accountId: account.id, accountName, entryType: "debit", amount, memo: line.description, createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "credit", amount, memo: "Bank statement payment", createdAt },
    ];
  }

  function aiBankLineFromRow(row: AiAccountantCsvRow, importId: string, matchedTransactionId = "", matchStatus: AccountingBankStatementLine["matchStatus"] = "unmatched"): AccountingBankStatementLine {
    const amount = row.bankAmount || row.amount;
    return {
      id: row.bankTransactionId || row.bankStatementId || crypto.randomUUID(),
      importId,
      rowNumber: row.rowNumber,
      transactionDate: row.bankDate || dateKey(new Date().toISOString()),
      description: row.bankDescription || row.description,
      reference: row.bankReference || row.sourceReference,
      moneyIn: row.bankDirection === "money_in" ? amount : 0,
      moneyOut: row.bankDirection === "money_out" ? amount : 0,
      balance: null,
      rawData: row.raw,
      matchedTransactionId,
      matchedTransactionIds: matchedTransactionId ? [matchedTransactionId] : [],
      matchStatus,
      suggestedEvent: row.businessEvent,
      suggestedAccount: row.account,
      notes: [row.aiReason, row.notes].filter(Boolean).join(" | "),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  function aiLedgerEntries(row: AiAccountantCsvRow, account: AccountingCategory | null, transactionId: string, createdAt: string): AccountingLedgerEntry[] {
    const amount = row.amount;
    const accountName = row.businessEvent === "operating_cost" ? prepaidOperatingCostAccountName : row.account;
    if (row.businessEvent === "payment_processor_paid") {
      const processor = accountName.toLowerCase().includes("stripe") ? "Stripe" : accountName.toLowerCase().includes("xendit") ? "Xendit" : accountName;
      return [
        { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "debit", amount, memo: row.description || "Processor payout", createdAt },
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: processor, entryType: "credit", amount, memo: row.bankDescription || row.description, createdAt },
      ];
    }
    if (row.businessEvent === "owner_contribution") return [
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "debit", amount, memo: row.description, createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: "Owner Capital", entryType: "credit", amount, memo: "Owner contribution", createdAt },
    ];
    if (row.businessEvent === "owner_drawings") return [
      { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: "Owner Drawings", entryType: "debit", amount, memo: row.description, createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "credit", amount, memo: "Owner drawing", createdAt },
    ];
    if (row.businessEvent === "operating_cost_release") return [
      { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: "Operating Expense", entryType: "debit", amount, memo: row.description, createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: prepaidOperatingCostAccountName, entryType: "credit", amount, memo: "Pre-paid operating cost released", createdAt },
    ];
    if (row.businessEvent === "settle_payment") return [
      { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: "Accounts Payable", entryType: "debit", amount, memo: row.description, createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "credit", amount, memo: "Payment from bank", createdAt },
    ];
    if (row.businessEvent === "inventory_rejected") return [
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Rejected Inventory", entryType: "debit", amount, memo: row.description, createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: accountName || row.account, entryType: "credit", amount, memo: "Inventory rejected and removed", createdAt },
    ];
    if (row.businessEvent === "other_income") return [
      { id: crypto.randomUUID(), transactionId, accountId: "", accountName: row.paymentMethod || "Bank Account", entryType: "debit", amount, memo: "Income received", createdAt },
      { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName, entryType: "credit", amount, memo: row.description, createdAt },
    ];
    if (row.businessEvent === "operating_cost") {
      const entries: AccountingLedgerEntry[] = [
        { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName: prepaidOperatingCostAccountName, entryType: "debit", amount, memo: row.description, createdAt },
      ];
      if (row.paymentStatus === "paid_in_full") entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Bank Account", entryType: "credit", amount, memo: "Pre-paid operating cost paid", createdAt });
      else entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Accounts Payable", entryType: "credit", amount, memo: "Outstanding pre-paid operating cost", createdAt });
      return entries;
    }
    const entries: AccountingLedgerEntry[] = [
      { id: crypto.randomUUID(), transactionId, accountId: account?.id ?? "", accountName, entryType: "debit", amount, memo: row.description, createdAt },
    ];
    if (row.paymentStatus === "paid_in_full") entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: row.paymentMethod || "Bank Account", entryType: "credit", amount, memo: "Payment recorded", createdAt });
    else entries.push({ id: crypto.randomUUID(), transactionId, accountId: "", accountName: "Accounts Payable", entryType: "credit", amount, memo: "Outstanding balance", createdAt });
    return entries;
  }

  async function readBankStatementCsv(file?: File) {
    if (!file && !bankStatementCsv.trim()) return setNotice("Choose a bank statement CSV file or paste CSV content first.");
    const rows = file?.type === "application/pdf" || file?.name.toLowerCase().endsWith(".pdf")
      ? await (async () => {
        const formData = new FormData();
        formData.append("file", file as File);
        const response = await fetch("/api/accounting/bank-statement-pdf", { method: "POST", body: formData });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Could not read the PDF bank statement.");
        return payload.rows as ReturnType<typeof parseBankStatementCsv>;
      })()
      : parseBankStatementCsv(file ? await file.text() : bankStatementCsv);
    const validRows = rows.filter((row) => row.transactionDate && (row.moneyIn > 0 || row.moneyOut > 0));
    if (!validRows.length) return setNotice("No bank statement rows could be detected. Check the file has date, description, and amount/debit/credit columns.");
    setSavingAccounting(true);
    try {
      const now = new Date().toISOString();
      const importId = crypto.randomUUID();
      const lines: AccountingBankStatementLine[] = validRows.map((row) => ({
        id: crypto.randomUUID(),
        importId,
        rowNumber: row.rowNumber,
        transactionDate: row.transactionDate,
        description: row.description,
        reference: row.reference,
        moneyIn: row.moneyIn,
        moneyOut: row.moneyOut,
        balance: row.balance,
        rawData: row.rawData,
        matchedTransactionId: "",
        matchedTransactionIds: [],
        matchStatus: "unmatched",
        suggestedEvent: row.suggestedEvent,
        suggestedAccount: row.suggestedAccount,
        notes: row.warnings.join(", "),
        createdAt: now,
        updatedAt: now,
      }));
      await saveAccountingBankStatementLines(lines);
      setBankStatementLines((current) => [...lines, ...current]);
      setBankStatementMatchForms((current) => ({
        ...current,
        ...Object.fromEntries(lines.map((line) => [line.id, { businessEvent: line.suggestedEvent || "expense", accountName: line.suggestedAccount || "", notes: "" }])),
      }));
      setBankStatementCsv("");
      setBankStatementFileName(file?.name ?? bankStatementFileName);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Bank statement imported", detail: `${lines.length} bank line${lines.length === 1 ? "" : "s"} imported for matching.`, actor: session?.displayName ?? "Admin", createdAt: now });
      setNotice(`${lines.length} bank statement line${lines.length === 1 ? "" : "s"} imported.`);
    } catch (error) {
      setNotice(readableError(error, "Could not import bank statement lines. Run the latest Supabase schema first."));
    } finally {
      setSavingAccounting(false);
    }
  }

  function updateBankStatementMatchForm(lineId: string, patch: Partial<BankStatementMatchForm>) {
    const defaults: BankStatementMatchForm = { businessEvent: "expense", accountName: "", notes: "" };
    setBankStatementMatchForms((current) => ({ ...current, [lineId]: { ...defaults, ...current[lineId], ...patch } }));
  }

  function bankStatementNoteValue(line: AccountingBankStatementLine) {
    return bankStatementNoteDrafts[line.id] ?? line.notes ?? "";
  }

  async function saveBankStatementLineNote(line: AccountingBankStatementLine) {
    const note = bankStatementNoteValue(line).trim();
    const updatedLine: AccountingBankStatementLine = { ...line, notes: note, updatedAt: new Date().toISOString() };
    try {
      await saveAccountingBankStatementLine(updatedLine);
      setBankStatementLines((current) => current.map((item) => item.id === line.id ? updatedLine : item));
      setBankStatementNoteDrafts((current) => {
        const next = { ...current };
        delete next[line.id];
        return next;
      });
      setNotice("Bank statement note saved.");
    } catch (error) {
      setNotice(readableError(error, "Could not save this bank statement note."));
    }
  }

  function bankStatementLineAmount(line: AccountingBankStatementLine) {
    return line.moneyOut > 0 ? line.moneyOut : line.moneyIn;
  }

  function bankStatementLineBankName(line: AccountingBankStatementLine) {
    const value = line.rawData.bank_name || line.rawData["bank_name"] || line.rawData["Bank Name"] || line.rawData.bank || line.rawData.Bank || line.rawData.bank_account_name || line.rawData["Bank Account Name"];
    return typeof value === "string" && value.trim() ? value : "-";
  }

  function bankStatementMatchedTransactionIds(line: AccountingBankStatementLine) {
    const rawIds = Array.isArray(line.rawData?.matched_transaction_ids) ? line.rawData.matched_transaction_ids : [];
    const ids = [line.matchedTransactionId, ...(line.matchedTransactionIds ?? []), ...rawIds]
      .filter((id): id is string => typeof id === "string" && Boolean(id.trim()));
    return [...new Set(ids)];
  }

  function bankStatementMatchedAmount(line: AccountingBankStatementLine, transactionsList = accountingTransactions) {
    const ids = new Set(bankStatementMatchedTransactionIds(line));
    return transactionsList.filter((transaction) => ids.has(transaction.id)).reduce((total, transaction) => total + transaction.amount, 0);
  }

  function bankStatementRemainingAmount(line: AccountingBankStatementLine, transactionsList = accountingTransactions) {
    return Math.max(0, bankStatementLineAmount(line) - bankStatementMatchedAmount(line, transactionsList));
  }

  function bankStatementLineWithMatches(line: AccountingBankStatementLine, transactionIds: string[], transactionsList: Pick<AccountingTransaction, "id" | "amount">[] = accountingTransactions): AccountingBankStatementLine {
    const uniqueIds = [...new Set(transactionIds.filter(Boolean))];
    const matchedAmount = transactionsList.filter((transaction) => uniqueIds.includes(transaction.id)).reduce((total, transaction) => total + transaction.amount, 0);
    const balanced = Math.abs(bankStatementLineAmount(line) - matchedAmount) < 0.01;
    return {
      ...line,
      rawData: { ...(line.rawData ?? {}), matched_transaction_ids: uniqueIds },
      matchedTransactionId: uniqueIds[0] || "",
      matchedTransactionIds: uniqueIds,
      matchStatus: balanced ? "matched" : "unmatched",
      updatedAt: new Date().toISOString(),
    };
  }

  function looksLikeInternalTransfer(line: AccountingBankStatementLine) {
    const description = line.description.toLowerCase();
    return (
      description.includes("mp gift shop") ||
      (description.includes("ivan phang") && description.includes("transfer fr a/c")) ||
      line.suggestedEvent === "internal_transfer"
    );
  }

  function findInternalTransferPair(line: AccountingBankStatementLine) {
    return internalTransferPairCandidates(line)[0] ?? null;
  }

  function internalTransferPairCandidates(line: AccountingBankStatementLine) {
    const amount = bankStatementLineAmount(line);
    const lineDate = Date.parse(line.transactionDate);
    if (!amount || Number.isNaN(lineDate)) return [];
    return bankStatementLines.filter((candidate) => {
      if (candidate.id === line.id || candidate.matchStatus !== "unmatched") return false;
      const candidateAmount = bankStatementLineAmount(candidate);
      const candidateDate = Date.parse(candidate.transactionDate);
      const oppositeDirection = (line.moneyIn > 0 && candidate.moneyOut > 0) || (line.moneyOut > 0 && candidate.moneyIn > 0);
      const sameAmount = Math.abs(candidateAmount - amount) < 0.005;
      const closeDate = !Number.isNaN(candidateDate) && Math.abs(candidateDate - lineDate) <= 1 * 24 * 60 * 60 * 1000;
      return oppositeDirection && sameAmount && closeDate;
    }).sort((a, b) => Math.abs(Date.parse(a.transactionDate) - lineDate) - Math.abs(Date.parse(b.transactionDate) - lineDate) || a.rowNumber - b.rowNumber);
  }

  async function pairInternalTransferLine(line: AccountingBankStatementLine, selectedPair?: AccountingBankStatementLine) {
    const amount = bankStatementLineAmount(line);
    if (amount <= 0) return setNotice("This bank line has no amount to pair.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const now = new Date().toISOString();
      const pair = selectedPair ?? findInternalTransferPair(line);
      const updatedLine: AccountingBankStatementLine = {
        ...line,
        matchStatus: "ignored",
        suggestedEvent: "internal_transfer",
        suggestedAccount: "Internal Bank Transfer",
        notes: pair ? `Internal transfer paired with ${bankStatementLineBankName(pair)} ${formatDate(pair.transactionDate)} row ${pair.rowNumber}.` : "Internal transfer excluded from books. Matching bank line not imported yet.",
        updatedAt: now,
      };
      const updates = [updatedLine];
      if (pair) {
        updates.push({
          ...pair,
          matchStatus: "ignored",
          suggestedEvent: "internal_transfer",
          suggestedAccount: "Internal Bank Transfer",
          notes: `Internal transfer paired with ${bankStatementLineBankName(line)} ${formatDate(line.transactionDate)} row ${line.rowNumber}.`,
          updatedAt: now,
        });
      }
      await saveAccountingBankStatementLines(updates);
      setBankStatementLines((current) => current.map((item) => updates.find((updated) => updated.id === item.id) ?? item));
      await insertSharedActivity({
        id: crypto.randomUUID(),
        action: pair ? "Bank statement internal transfer paired" : "Bank statement internal transfer excluded",
        detail: pair ? `${formatMoney(amount)} paired between own bank accounts.` : `${formatMoney(amount)} excluded as an own-account transfer.`,
        actor,
        createdAt: now,
      });
      setNotice(pair ? "Internal transfer paired and excluded from income/expenses." : "Internal transfer excluded. Import the other bank statement later if you want it visibly paired.");
    } catch (error) {
      setNotice(readableError(error, "Could not pair this internal transfer."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function matchBankStatementLine(line: AccountingBankStatementLine, formOverride: Partial<BankStatementMatchForm> = {}) {
    const form = { ...(bankStatementMatchForms[line.id] ?? { businessEvent: line.suggestedEvent || "expense", accountName: line.suggestedAccount || "", notes: "" }), ...formOverride };
    if (!form.businessEvent || form.businessEvent === "ignore") return ignoreBankStatementLine(line);
    if (form.businessEvent === "internal_transfer") return pairInternalTransferLine(line);
    const amount = line.moneyOut > 0 ? line.moneyOut : line.moneyIn;
    if (amount <= 0) return setNotice("This bank line has no amount to match.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const now = new Date().toISOString();
      const transactionId = crypto.randomUUID();
      const account = await ensureBankStatementAccount(form.businessEvent, form.accountName || line.suggestedAccount, actor);
      const entries = bankStatementLedgerEntries(line, form, account, transactionId, now);
      await saveAccountingTransaction({
        id: transactionId,
        source: "bank_statement",
        sourceId: line.id,
        documentId: "",
        businessEvent: form.businessEvent,
        transactionDate: line.transactionDate,
        description: line.description,
        accountName: account.name,
        categoryId: account.id,
        transactionType: ["payment_processor_paid", "owner_contribution", "owner_drawings"].includes(form.businessEvent) ? "transfer" : line.moneyIn > 0 ? "income" : "expense",
        paymentStatus: "paid_in_full",
        paymentMethod: "Bank Account",
        supplier: line.reference,
        quantity: 0,
        unitCost: 0,
        depositAmount: amount,
        invoiceNumber: line.reference,
        dueDate: "",
        supplierTerms: "",
        debit: entries.filter((entry) => entry.entryType === "debit").reduce((total, entry) => total + entry.amount, 0),
        credit: entries.filter((entry) => entry.entryType === "credit").reduce((total, entry) => total + entry.amount, 0),
        amount,
        currency: "MYR",
        taxTreatment: "none",
        notes: form.notes || line.notes,
        createdBy: actor,
        createdAt: now,
        updatedAt: now,
      });
      await saveAccountingLedgerEntries(transactionId, entries);
      const updatedLine: AccountingBankStatementLine = { ...bankStatementLineWithMatches(line, [transactionId], [{ id: transactionId, amount } as AccountingTransaction]), suggestedEvent: form.businessEvent, suggestedAccount: account.name, notes: form.notes || line.notes, updatedAt: now };
      await saveAccountingBankStatementLine(updatedLine);
      setBankStatementLines((current) => current.map((item) => item.id === line.id ? updatedLine : item));
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Bank statement line matched", detail: `${line.description} matched to ${account.name} (${formatMoney(amount)}).`, actor, createdAt: now });
      await loadSharedData(false);
      setNotice("Bank line matched and saved to the book.");
    } catch (error) {
      setNotice(readableError(error, "Could not create transaction from this bank line."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function stageBankStatementLine(line: AccountingBankStatementLine, paymentMethod = "", formOverride: Partial<BankStatementMatchForm> = {}) {
    const form = { ...(bankStatementMatchForms[line.id] ?? { businessEvent: line.suggestedEvent || (line.moneyIn > 0 ? "other_income" : "expense"), accountName: line.suggestedAccount || "", notes: "" }), ...formOverride };
    if (!form.businessEvent || form.businessEvent === "ignore") return ignoreBankStatementLine(line);
    if (form.businessEvent === "internal_transfer") return pairInternalTransferLine(line);
    const processorOptions = ["Stripe", "Xendit", "TikTok"];
    const accountName = form.businessEvent === "payment_processor_paid"
      ? processorOptions.includes(form.accountName) ? form.accountName : processorOptions[0]
      : form.businessEvent === "operating_cost"
        ? prepaidOperatingCostAccountName
        : form.accountName || line.suggestedAccount;
    const updatedLine: AccountingBankStatementLine = {
      ...line,
      rawData: {
        ...(line.rawData ?? {}),
        bank_workflow: "in_progress",
        bank_staged_event: form.businessEvent,
        bank_staged_account: accountName,
        bank_staged_payment_method: paymentMethod,
      },
      suggestedEvent: form.businessEvent,
      suggestedAccount: accountName,
      notes: form.notes || line.notes,
      updatedAt: new Date().toISOString(),
    };
    await saveAccountingBankStatementLine(updatedLine);
    setBankStatementLines((current) => current.map((item) => item.id === line.id ? updatedLine : item));
    setNotice(paymentMethod === "Shopee Pay" ? "Moved to Shopee. Use the row to create the final Shopee Pay transaction." : `Moved to In progress for ${businessEvents.find((event) => event.value === form.businessEvent)?.label ?? "bookkeeping"}.`);
  }

  function useBankStatementLineForTransaction(line: AccountingBankStatementLine) {
    const stagedEvent = bankLineStagedEvent(line) || (line.moneyIn > 0 ? "other_income" : "expense");
    const stagedAccount = bankLineStagedAccount(line);
    const stagedPaymentMethod = bankLineStagedPaymentMethod(line);
    const amount = getBankLineAmount(line);
    const selectedAccount = accountingCategories.find((category) => category.name.toLowerCase() === stagedAccount.toLowerCase());
    setStagedBankStatementLineId(line.id);
    setTransactionForm((current) => ({
      ...emptyTransactionForm(),
      businessEvent: stagedEvent,
      transactionDate: dateKey(line.transactionDate),
      description: line.description,
      amount: amount ? String(amount) : "",
      categoryId: selectedAccount?.id ?? (stagedEvent === "payment_processor_paid" ? stagedAccount : ""),
      accountName: selectedAccount ? "" : stagedEvent === "payment_processor_paid" ? "" : stagedAccount,
      transactionType: ["payment_processor_paid", "owner_contribution", "owner_drawings"].includes(stagedEvent) ? "transfer" : line.moneyIn > 0 ? "income" : "expense",
      paymentStatus: "paid_in_full",
      paymentMethod: stagedPaymentMethod || (line.moneyIn > 0 ? "Bank Account" : current.paymentMethod || "Bank Account"),
      supplier: line.reference || bankStatementLineBankName(line),
      depositAmount: amount ? String(amount) : "",
      invoiceNumber: line.reference || `Bank row ${line.rowNumber}`,
      notes: [line.notes, "Created from bank statement in-progress row"].filter(Boolean).join(" | "),
    }));
    setNotice("Bank row loaded into the form. Fill the missing details, then save the transaction.");
  }

  async function markStagedBankLineMatched(transactionIds: string[], createdTransactions: Pick<AccountingTransaction, "id" | "amount">[]) {
    if (!stagedBankStatementLineId || !transactionIds.length) return;
    const line = bankStatementLines.find((item) => item.id === stagedBankStatementLineId);
    if (!line) return;
    const updatedLine: AccountingBankStatementLine = {
      ...bankStatementLineWithMatches(line, transactionIds, createdTransactions),
      rawData: {
        ...(line.rawData ?? {}),
        bank_workflow: "completed",
        bank_staged_event: bankLineStagedEvent(line),
        bank_staged_account: bankLineStagedAccount(line),
        bank_staged_payment_method: bankLineStagedPaymentMethod(line),
      },
      updatedAt: new Date().toISOString(),
    };
    await saveAccountingBankStatementLine(updatedLine);
    setBankStatementLines((current) => current.map((item) => item.id === line.id ? updatedLine : item));
    setStagedBankStatementLineId("");
  }

  async function ignoreBankStatementLine(line: AccountingBankStatementLine) {
    const updatedLine: AccountingBankStatementLine = { ...line, matchStatus: "ignored", updatedAt: new Date().toISOString() };
    await saveAccountingBankStatementLine(updatedLine);
    setBankStatementLines((current) => current.map((item) => item.id === line.id ? updatedLine : item));
    setNotice("Bank line ignored.");
  }

  async function markBankStatementLineAsSales(line: AccountingBankStatementLine) {
    const updatedLine: AccountingBankStatementLine = {
      ...line,
      matchStatus: "ignored",
      suggestedEvent: "bank_transfer_sales_recorded",
      suggestedAccount: "Bank transfer sales",
      notes: "Sales already recorded from fulfilment sales report.",
      updatedAt: new Date().toISOString(),
    };
    await saveAccountingBankStatementLine(updatedLine);
    setBankStatementLines((current) => current.map((item) => item.id === line.id ? updatedLine : item));
    await insertSharedActivity({
      id: crypto.randomUUID(),
      action: "Bank transfer sales marked recorded",
      detail: `${line.description} (${formatMoney(bankStatementLineAmount(line))}) was marked as already recorded from sales.`,
      actor: session?.displayName ?? "Admin",
      createdAt: new Date().toISOString(),
    });
    setNotice("Marked as bank-transfer sales already recorded.");
  }

  async function updateAccountingTransactionAmountForBankMatch(transaction: AccountingTransaction, amount: number) {
    const now = new Date().toISOString();
    const oldEntries = accountingLedgerEntries.filter((entry) => entry.transactionId === transaction.id);
    const scale = transaction.amount > 0 ? amount / transaction.amount : 1;
    const updatedEntries = oldEntries.map((entry) => ({ ...entry, amount: Math.max(0, entry.amount * scale) }));
    const debit = updatedEntries.length ? updatedEntries.filter((entry) => entry.entryType === "debit").reduce((total, entry) => total + entry.amount, 0) : amount;
    const credit = updatedEntries.length ? updatedEntries.filter((entry) => entry.entryType === "credit").reduce((total, entry) => total + entry.amount, 0) : amount;
    const updatedTransaction: AccountingTransaction = {
      ...transaction,
      amount,
      debit,
      credit,
      depositAmount: transaction.paymentStatus === "paid_in_full" ? amount : Math.min(transaction.depositAmount || 0, amount),
      updatedAt: now,
    };
    await saveAccountingTransaction(updatedTransaction);
    if (updatedEntries.length) await saveAccountingLedgerEntries(transaction.id, updatedEntries);
    setAccountingTransactions((current) => current.map((item) => item.id === transaction.id ? updatedTransaction : item));
    if (updatedEntries.length) setAccountingLedgerEntries((current) => [...current.filter((entry) => entry.transactionId !== transaction.id), ...updatedEntries]);
    return updatedTransaction;
  }

  async function linkBankStatementLineToTransaction(line: AccountingBankStatementLine, transaction: AccountingTransaction, correctedAmount?: number) {
    if (!transaction) return setNotice("Choose a transaction to match.");
    const nextAmount = correctedAmount === undefined || Number.isNaN(correctedAmount) ? transaction.amount : correctedAmount;
    if (!Number.isFinite(nextAmount) || nextAmount <= 0) return setNotice("Enter a valid transaction amount.");
    setSavingAccounting(true);
    try {
      const amountChanged = Math.abs(nextAmount - transaction.amount) >= 0.005;
      const transactionToLink = amountChanged ? await updateAccountingTransactionAmountForBankMatch(transaction, nextAmount) : transaction;
      const existingNote = bankStatementNoteValue(line).trim();
      const currentIds = bankStatementMatchedTransactionIds(line);
      if (currentIds.includes(transactionToLink.id)) return setNotice("This transaction is already linked to this bank row.");
      const transactionList = accountingTransactions.map((item) => item.id === transactionToLink.id ? transactionToLink : item);
      const remainingBefore = bankStatementRemainingAmount(line, transactionList);
      if (transactionToLink.amount - remainingBefore > 0.01) return setNotice(`This transaction is more than the amount left. ${formatMoney(remainingBefore)} is left to match.`);
      const nextIds = [...currentIds, transactionToLink.id];
      const baseLine = bankStatementLineWithMatches(line, nextIds, transactionList);
      const remaining = bankStatementRemainingAmount(baseLine, transactionList);
      const matchNote = `Matched to existing transaction: ${transactionToLink.description}`;
      const updatedLine: AccountingBankStatementLine = {
        ...baseLine,
        suggestedEvent: transactionToLink.businessEvent,
        suggestedAccount: transactionToLink.accountName,
        notes: existingNote && !existingNote.includes(matchNote) ? `${existingNote} | ${matchNote}` : existingNote || matchNote,
      };
      await saveAccountingBankStatementLine(updatedLine);
      setBankStatementLines((current) => current.map((item) => item.id === line.id ? updatedLine : item));
      await insertSharedActivity({
        id: crypto.randomUUID(),
        action: amountChanged ? "Bank transaction amount corrected and matched" : "Bank statement line matched to existing transaction",
        detail: `${line.description} matched to ${transactionToLink.description} (${formatMoney(transactionToLink.amount)}). ${formatMoney(remaining)} left.`,
        actor: session?.displayName ?? "Admin",
        createdAt: new Date().toISOString(),
      });
      setNotice(remaining > 0.01 ? `Transaction linked. ${formatMoney(remaining)} left to match.` : amountChanged ? "Amount updated and bank line fully matched." : "Bank line fully matched.");
    } catch (error) {
      setNotice(readableError(error, "Could not update and match this transaction."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function removeBankStatementLine(line: AccountingBankStatementLine) {
    await deleteAccountingBankStatementLine(line.id);
    setBankStatementLines((current) => current.filter((item) => item.id !== line.id));
    setNotice("Bank statement line removed.");
  }

  async function uploadAccountingDocument() {
    if (!accountingDocumentFile) return setNotice("Choose a receipt, invoice, or statement file first.");
    const amount = Number(documentForm.amount);
    if (!documentForm.name.trim()) return setNotice("Add a document name.");
    if (!Number.isFinite(amount) || amount < 0) return setNotice("Enter a valid document amount.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const id = crypto.randomUUID();
      const filePath = await uploadAccountingDocumentFile(accountingDocumentFile, id);
      const now = new Date().toISOString();
      const document: AccountingDocument = {
        id,
        filePath,
        fileName: accountingDocumentFile.name,
        fileType: accountingDocumentFile.type || "application/octet-stream",
        fileSize: accountingDocumentFile.size,
        name: documentForm.name.trim(),
        supplier: documentForm.supplier.trim(),
        description: documentForm.description.trim(),
        documentDate: documentForm.documentDate,
        amount,
        categoryId: documentForm.categoryId,
        transactionType: documentForm.transactionType,
        taxTreatment: documentForm.taxTreatment,
        notes: documentForm.notes.trim(),
        uploadedBy: actor,
        createdAt: now,
        updatedAt: now,
      };
      await saveAccountingDocument(document);
      await saveAccountingTransaction({
        id: crypto.randomUUID(),
        source: "document",
        sourceId: id,
        documentId: id,
        businessEvent: document.transactionType === "income" ? "record_sale" : "administrative_expense",
        transactionDate: document.documentDate,
        description: document.description || document.name,
        accountName: document.supplier || "Cash",
        categoryId: document.categoryId,
        transactionType: document.transactionType,
        paymentStatus: "paid_in_full",
        paymentMethod: "Bank Account",
        supplier: document.supplier,
        quantity: 0,
        unitCost: 0,
        depositAmount: 0,
        invoiceNumber: "",
        dueDate: "",
        supplierTerms: "",
        debit: document.transactionType === "expense" ? amount : 0,
        credit: document.transactionType === "income" ? amount : 0,
        amount,
        currency: "MYR",
        taxTreatment: document.taxTreatment,
        notes: document.notes,
        createdBy: actor,
        createdAt: now,
        updatedAt: now,
      });
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Accounting document uploaded", detail: `${document.name} (${formatMoney(amount)})`, actor, createdAt: now });
      setAccountingDocumentFile(null);
      setDocumentForm({ name: "", supplier: "", description: "", documentDate: dateKey(new Date().toISOString()), amount: "", categoryId: "", transactionType: "expense", taxTreatment: "none", notes: "" });
      await loadSharedData();
      setNotice("Accounting document uploaded and transaction created.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not upload accounting document.");
    } finally {
      setSavingAccounting(false);
    }
  }

  async function createManualAccountingTransaction() {
    const quantity = Number(transactionForm.quantity) || 0;
    const unitCost = Number(transactionForm.unitCost) || 0;
    let amount = Number(transactionForm.amount);
    if ((!Number.isFinite(amount) || amount <= 0) && quantity > 0 && unitCost > 0) amount = quantity * unitCost;
    const otherIncomeLinesToSave = otherIncomeSaleLines
      .map((line) => ({ character: inventoryAccountKey(line.character), quantity: Number(line.quantity) || 0, unitPrice: Number(line.unitPrice) || 0 }))
      .filter((line) => line.character && line.quantity > 0 && line.unitPrice > 0);
    const otherIncomeTotal = otherIncomeLinesToSave.reduce((total, line) => total + line.quantity * line.unitPrice, 0);
    const depositAmount = Number(transactionForm.depositAmount) || 0;
    const event = selectedBusinessEvent();
    if (event.value === "other_income") amount = otherIncomeTotal;
    const description = transactionForm.description.trim() || (event.value === "payment_processor_paid" && transactionForm.categoryId ? `${transactionForm.categoryId} payout to bank` : event.value === "other_income" ? "Other income sale" : "");
    if (!description) return setNotice("Add a transaction description.");
    if (!Number.isFinite(amount) || amount < 0) return setNotice("Enter a valid transaction amount.");
    if (!["operating_cost", "owner_contribution", "owner_drawings"].includes(event.value) && !transactionForm.categoryId && !transactionForm.accountName.trim()) return setNotice("Choose an account or type the item name.");
    if (event.value === "other_income" && !otherIncomeLinesToSave.length) return setNotice("Enter at least one character quantity and price.");
    if (transactionForm.categoryId === rejectedInventoryOption && !transactionForm.accountName.trim()) return setNotice("Choose which inventory item was rejected.");
    if (transactionForm.paymentStatus === "deposit_paid" && (depositAmount <= 0 || depositAmount >= amount)) return setNotice("Enter a deposit amount that is more than 0 and less than the total.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const now = new Date().toISOString();
      const id = crypto.randomUUID();
      let documentId = "";
      const isRejectedInventory = transactionForm.categoryId === rejectedInventoryOption;
      const accountName = bookkeepingAccountNameForSave(event).trim();
      let account = isRejectedInventory ? null : await ensureBookkeepingTransactionAccount(event, accountName, actor);
      if (event.value === "other_income") {
        if (!account) return setNotice("Choose or create an other income account.");
        const createdOtherIncomeTransactions: Pick<AccountingTransaction, "id" | "amount">[] = [];
        if (transactionDocumentFile) {
          documentId = crypto.randomUUID();
          const filePath = await uploadAccountingDocumentFile(transactionDocumentFile, documentId);
          await saveAccountingDocument({
            id: documentId,
            filePath,
            fileName: transactionDocumentFile.name,
            fileType: transactionDocumentFile.type || "application/octet-stream",
            fileSize: transactionDocumentFile.size,
            name: transactionForm.invoiceNumber.trim() ? `Invoice ${transactionForm.invoiceNumber.trim()}` : description,
            supplier: transactionForm.supplier.trim(),
            description: `${event.label}: ${description}`,
            documentDate: transactionForm.transactionDate,
            amount,
            categoryId: account.id,
            transactionType: "income",
            taxTreatment: transactionForm.taxTreatment,
            notes: transactionForm.notes.trim(),
            uploadedBy: actor,
            createdAt: now,
            updatedAt: now,
          });
        }
        for (const line of otherIncomeLinesToSave) {
          const lineAmount = line.quantity * line.unitPrice;
          const lineId = crypto.randomUUID();
          const lineDescription = `${description} - ${line.character}`;
          const entries: AccountingLedgerEntry[] = [
            { id: crypto.randomUUID(), transactionId: lineId, accountId: "", accountName: transactionForm.paymentMethod || "Bank Account", entryType: "debit", amount: lineAmount, memo: "Other income received", createdAt: now },
            { id: crypto.randomUUID(), transactionId: lineId, accountId: account.id, accountName: account.name, entryType: "credit", amount: lineAmount, memo: line.character, createdAt: now },
          ];
          await saveAccountingTransaction({
            id: lineId,
            source: documentId ? "document" : stagedBankStatementLineId ? "bank_statement" : "manual",
            sourceId: documentId || stagedBankStatementLineId,
            documentId,
            businessEvent: event.value,
            transactionDate: transactionForm.transactionDate,
            description: lineDescription,
            accountName: account.name,
            categoryId: account.id,
            transactionType: "income",
            paymentStatus: "paid_in_full",
            paymentMethod: transactionForm.paymentMethod || "Bank Account",
            supplier: line.character,
            quantity: line.quantity,
            unitCost: line.unitPrice,
            depositAmount: lineAmount,
            invoiceNumber: transactionForm.invoiceNumber.trim(),
            dueDate: "",
            supplierTerms: "",
            debit: lineAmount,
            credit: lineAmount,
            amount: lineAmount,
            currency: "MYR",
            taxTreatment: transactionForm.taxTreatment,
            notes: transactionForm.notes.trim(),
            createdBy: actor,
            createdAt: now,
            updatedAt: now,
          });
          await saveAccountingLedgerEntries(lineId, entries);
          createdOtherIncomeTransactions.push({ id: lineId, amount: lineAmount });
        }
        await markStagedBankLineMatched(createdOtherIncomeTransactions.map((transaction) => transaction.id), createdOtherIncomeTransactions);
        await insertSharedActivity({ id: crypto.randomUUID(), action: "Other income recorded", detail: `${account.name}: ${formatMoney(amount)} from ${otherIncomeLinesToSave.length} character line${otherIncomeLinesToSave.length === 1 ? "" : "s"}.`, actor, createdAt: now });
        setTransactionForm({ ...emptyTransactionForm(), businessEvent: event.value, accountName: "" });
        setOtherIncomeSaleLines(defaultOtherIncomeSaleLines());
        setTransactionDocumentFile(null);
        await loadSharedData();
        setNotice("Other income added.");
        return;
      }
      if (isRejectedInventory) {
        await ensureBookkeepingTransactionAccount(event, accountName, actor);
        const existingRejectedAccount = accountingCategories.find((category) => category.name.toLowerCase() === rejectedInventoryOption.toLowerCase());
        account = existingRejectedAccount ?? {
          id: crypto.randomUUID(),
          name: rejectedInventoryOption,
          accountType: "expense",
          reportSection: bookkeepingSectionConfigs.expense.reportSection,
          parentId: bookkeepingParentId(bookkeepingSectionConfigs.expense),
          dataSourceType: "manual",
          sourceModule: "Book Keeping",
          sourceEntity: "Rejected stock",
          postingTrigger: "Inventory Rejected",
          allowSubAccounts: false,
          allowedTransactionTypes: [],
          active: true,
        };
        if (!existingRejectedAccount) await saveAccountingCategory(account);
      }
      if (transactionDocumentFile) {
        documentId = crypto.randomUUID();
        const filePath = await uploadAccountingDocumentFile(transactionDocumentFile, documentId);
        await saveAccountingDocument({
          id: documentId,
          filePath,
          fileName: transactionDocumentFile.name,
          fileType: transactionDocumentFile.type || "application/octet-stream",
          fileSize: transactionDocumentFile.size,
          name: transactionForm.invoiceNumber.trim() ? `Invoice ${transactionForm.invoiceNumber.trim()}` : description,
          supplier: transactionForm.supplier.trim(),
          description: `${event.label}: ${description}`,
          documentDate: transactionForm.transactionDate,
          amount,
          categoryId: account?.id ?? "",
          transactionType: event.value === "owner_contribution" || event.value === "payment_processor_paid" ? "income" : "expense",
          taxTreatment: transactionForm.taxTreatment,
          notes: transactionForm.notes.trim(),
          uploadedBy: actor,
          createdAt: now,
          updatedAt: now,
        });
      }
      const entries = ledgerPreview(id, account);
      await saveAccountingTransaction({
        id,
        source: documentId ? "document" : stagedBankStatementLineId ? "bank_statement" : "manual",
        sourceId: documentId || stagedBankStatementLineId,
        documentId,
        businessEvent: isRejectedInventory ? "inventory_rejected" : event.value,
        transactionDate: transactionForm.transactionDate,
        description,
        accountName: event.value === "operating_cost" ? prepaidOperatingCostAccountName : event.value === "inventory_purchase" ? accountName : account?.name || accountName || "Cash",
        categoryId: account?.id ?? "",
        transactionType: ["payment_processor_paid", "owner_contribution", "owner_drawings"].includes(event.value) ? "transfer" : "expense",
        paymentStatus: transactionForm.paymentStatus,
        paymentMethod: transactionForm.paymentMethod,
        supplier: transactionForm.supplier.trim(),
        quantity,
        unitCost,
        depositAmount: transactionForm.paymentStatus === "deposit_paid" ? depositAmount : transactionForm.paymentStatus === "paid_in_full" ? amount : 0,
        invoiceNumber: transactionForm.invoiceNumber.trim(),
        dueDate: transactionForm.dueDate,
        supplierTerms: transactionForm.supplierTerms.trim(),
        debit: entries.filter((entry) => entry.entryType === "debit").reduce((total, entry) => total + entry.amount, 0),
        credit: entries.filter((entry) => entry.entryType === "credit").reduce((total, entry) => total + entry.amount, 0),
        amount,
        currency: "MYR",
        taxTreatment: transactionForm.taxTreatment,
        notes: transactionForm.notes.trim(),
        createdBy: actor,
        createdAt: now,
        updatedAt: now,
      });
      await saveAccountingLedgerEntries(id, entries);
      await markStagedBankLineMatched([id], [{ id, amount }]);
      if (event.value === "inventory_purchase" && quantity > 0) {
        const stockSource = `${account?.name ?? accountName} ${transactionForm.accountName}`.toUpperCase();
        const stockKey = stockSource.includes("BILLY") ? "BILLY"
          : stockSource.includes("TOOTSIE") ? "TOOTSIE"
          : stockSource.includes("HUNNIE") ? "HUNNIE"
          : stockSource.includes("DRAGON") ? "DRAGON WARRIOR"
          : stockSource.includes("SPEAKER") ? "VOICE"
          : stockSource.includes("NFC") ? "NFC"
          : stockSource.includes("BOX") || stockSource.includes("CARTON") ? "BOXES"
          : stockSource.includes("BUBBLE") ? "BUBBLE WRAP"
          : stockSource.includes("WAX") ? "WAX SEAL"
          : stockSource.includes("CARRIAGE") ? "CARRIAGE INWARD"
          : stockSource.includes("PACK") ? "PACKAGING"
          : stockSource.trim();
        const currentStock = stockSettings.find((setting) => setting.itemKey === stockKey)?.initialStock ?? 0;
        await saveStockSetting({ itemKey: stockKey, initialStock: Math.max(0, currentStock + (isRejectedInventory ? -Math.floor(quantity) : Math.floor(quantity))) });
      }
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Accounting transaction created", detail: `${event.label}: ${description} (${formatMoney(amount)})`, actor, createdAt: now });
      setTransactionForm({ ...emptyTransactionForm(), businessEvent: event.value });
      setInventoryCostManualFields([]);
      setTransactionDocumentFile(null);
      await loadSharedData();
      setNotice("Transaction added.");
    } catch (error) {
      setNotice(readableError(error, "Could not create transaction."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function removeAccountingDocument(document: AccountingDocument) {
    if (!confirm(`Delete ${document.name}?`)) return;
    await deleteAccountingDocument(document.id);
    await loadSharedData();
  }

  async function removeAccountingTransaction(transaction: AccountingTransaction) {
    if (!confirm(`Delete ${transaction.description}?`)) return;
    await saveAccountingLedgerEntries(transaction.id, []);
    await deleteAccountingTransaction(transaction.id);
    await loadSharedData();
  }

  function startEditAccountingTransaction(transaction: AccountingTransaction) {
    setEditingTransactionId(transaction.id);
    setEditingTransactionFile(null);
    setEditingTransactionForm({
      businessEvent: transaction.businessEvent || "inventory_purchase",
      transactionDate: dateKey(transaction.transactionDate),
      description: transaction.description,
      accountName: transaction.accountName,
      amount: String(transaction.amount || ""),
      categoryId: transaction.categoryId,
      transactionType: transaction.transactionType,
      paymentStatus: transaction.paymentStatus === "paid_now" || transaction.paymentStatus === "pay_later" ? "paid_in_full" : transaction.paymentStatus,
      paymentMethod: transaction.paymentMethod || "Bank Account",
      supplier: transaction.supplier,
      quantity: transaction.quantity ? String(transaction.quantity) : "",
      unitCost: transaction.unitCost ? String(transaction.unitCost) : "",
      depositAmount: transaction.depositAmount ? String(transaction.depositAmount) : "",
      invoiceNumber: transaction.invoiceNumber,
      dueDate: transaction.dueDate,
      supplierTerms: transaction.supplierTerms,
      taxTreatment: transaction.taxTreatment || "none",
      notes: transaction.notes,
    });
  }

  function cancelEditAccountingTransaction() {
    setEditingTransactionId("");
    setEditingTransactionForm(null);
    setEditingTransactionFile(null);
  }

  async function saveEditedAccountingTransaction() {
    if (!editingTransactionForm || !editingTransactionId) return;
    const original = accountingTransactions.find((transaction) => transaction.id === editingTransactionId);
    if (!original) return setNotice("Could not find the transaction to edit.");
    const amount = Number(editingTransactionForm.amount);
    if (!editingTransactionForm.description.trim()) return setNotice("Add a transaction description.");
    if (!Number.isFinite(amount) || amount < 0) return setNotice("Enter a valid transaction amount.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const now = new Date().toISOString();
      const selectedCategory = accountingCategories.find((category) => category.id === editingTransactionForm.categoryId);
      const accountName = selectedCategory?.name || editingTransactionForm.accountName.trim() || original.accountName;
      let documentId = original.documentId;
      if (editingTransactionFile) {
        documentId = crypto.randomUUID();
        const filePath = await uploadAccountingDocumentFile(editingTransactionFile, documentId);
        await saveAccountingDocument({
          id: documentId,
          filePath,
          fileName: editingTransactionFile.name,
          fileType: editingTransactionFile.type || "application/octet-stream",
          fileSize: editingTransactionFile.size,
          name: editingTransactionForm.invoiceNumber.trim() ? `Invoice ${editingTransactionForm.invoiceNumber.trim()}` : editingTransactionForm.description.trim(),
          supplier: editingTransactionForm.supplier.trim(),
          description: editingTransactionForm.description.trim(),
          documentDate: editingTransactionForm.transactionDate,
          amount,
          categoryId: editingTransactionForm.categoryId,
          transactionType: editingTransactionForm.transactionType === "transfer" ? "expense" : editingTransactionForm.transactionType,
          taxTreatment: editingTransactionForm.taxTreatment,
          notes: editingTransactionForm.notes.trim(),
          uploadedBy: actor,
          createdAt: now,
          updatedAt: now,
        });
      }
      const oldEntries = accountingLedgerEntries.filter((entry) => entry.transactionId === original.id);
      const scale = original.amount > 0 ? amount / original.amount : 1;
      const updatedEntries = oldEntries.map((entry, index) => {
        const isPrimary = index === 0 || entry.accountId === original.categoryId || entry.accountName === original.accountName;
        return {
          ...entry,
          accountId: isPrimary ? editingTransactionForm.categoryId : entry.accountId,
          accountName: isPrimary ? accountName : entry.accountName,
          amount: Math.max(0, entry.amount * scale),
        };
      });
      const debit = updatedEntries.filter((entry) => entry.entryType === "debit").reduce((total, entry) => total + entry.amount, 0);
      const credit = updatedEntries.filter((entry) => entry.entryType === "credit").reduce((total, entry) => total + entry.amount, 0);
      await saveAccountingTransaction({
        ...original,
        source: documentId ? "document" : original.source,
        sourceId: documentId || original.sourceId,
        documentId,
        businessEvent: editingTransactionForm.businessEvent,
        transactionDate: editingTransactionForm.transactionDate,
        description: editingTransactionForm.description.trim(),
        accountName,
        categoryId: editingTransactionForm.categoryId,
        transactionType: editingTransactionForm.transactionType,
        paymentStatus: editingTransactionForm.paymentStatus,
        paymentMethod: editingTransactionForm.paymentMethod,
        supplier: editingTransactionForm.supplier.trim(),
        quantity: Number(editingTransactionForm.quantity) || 0,
        unitCost: Number(editingTransactionForm.unitCost) || 0,
        depositAmount: Number(editingTransactionForm.depositAmount) || 0,
        invoiceNumber: editingTransactionForm.invoiceNumber.trim(),
        dueDate: editingTransactionForm.dueDate,
        supplierTerms: editingTransactionForm.supplierTerms.trim(),
        debit: updatedEntries.length ? debit : original.debit,
        credit: updatedEntries.length ? credit : original.credit,
        amount,
        taxTreatment: editingTransactionForm.taxTreatment,
        notes: editingTransactionForm.notes.trim(),
        updatedAt: now,
      });
      if (updatedEntries.length) await saveAccountingLedgerEntries(original.id, updatedEntries);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Accounting transaction edited", detail: `${editingTransactionForm.description.trim()} updated.`, actor, createdAt: now });
      cancelEditAccountingTransaction();
      await loadSharedData();
      setNotice("Transaction updated.");
    } catch (error) {
      setNotice(readableError(error, "Could not update transaction."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function bulkUpdateAccountingPaymentMethod(transactionIds: string[], paymentMethod: string) {
    const selectedTransactions = accountingTransactions.filter((transaction) => transactionIds.includes(transaction.id));
    if (!selectedTransactions.length) return setNotice("Select at least one transaction first.");
    if (!paymentAccounts.includes(paymentMethod)) return setNotice("Choose a valid payment account.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const now = new Date().toISOString();
      let updated = 0;
      for (const transaction of selectedTransactions) {
        const previousPaymentMethod = transaction.paymentMethod || "Bank Account";
        const entries = accountingLedgerEntries.filter((entry) => entry.transactionId === transaction.id);
        const updatedEntries = entries.map((entry) => entry.accountName === previousPaymentMethod ? { ...entry, accountName: paymentMethod } : entry);
        await saveAccountingTransaction({
          ...transaction,
          paymentMethod,
          updatedAt: now,
        });
        if (updatedEntries.length) await saveAccountingLedgerEntries(transaction.id, updatedEntries);
        updated += 1;
      }
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Bulk payment method update", detail: `${updated} transaction${updated === 1 ? "" : "s"} changed to ${paymentMethod}.`, actor, createdAt: now });
      await loadSharedData();
      setNotice(`${updated} transaction${updated === 1 ? "" : "s"} changed to ${paymentMethod}.`);
    } catch (error) {
      setNotice(readableError(error, "Could not update selected transactions."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function attachMonthlyMarketingDocument(payload: { groupKey: string; month: string; accountName: string; transactionIds: string[]; amount: number }) {
    const selectedTransactions = accountingTransactions.filter((transaction) => payload.transactionIds.includes(transaction.id));
    const file = monthlyMarketingDocumentFiles[payload.groupKey];
    if (!selectedTransactions.length) return setNotice("No ad transactions found for this month.");
    if (!file) return setNotice("Drop the monthly source document first.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const now = new Date().toISOString();
      const documentId = crypto.randomUUID();
      const filePath = await uploadAccountingDocumentFile(file, documentId);
      const firstTransaction = selectedTransactions[0];
      const monthDate = `${payload.month}-01`;
      await saveAccountingDocument({
        id: documentId,
        filePath,
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        fileSize: file.size,
        name: `${payload.accountName} ${formatMonthLabel(monthDate)} source document`,
        supplier: payload.accountName,
        description: `${payload.accountName} monthly ad spend proof for ${formatMonthLabel(monthDate)}`,
        documentDate: monthDate,
        amount: payload.amount,
        categoryId: firstTransaction.categoryId,
        transactionType: "expense",
        taxTreatment: firstTransaction.taxTreatment || "none",
        notes: `Attached to ${selectedTransactions.length} ${payload.accountName} transaction${selectedTransactions.length === 1 ? "" : "s"} for ${formatMonthLabel(monthDate)}.`,
        uploadedBy: actor,
        createdAt: now,
        updatedAt: now,
      });
      for (const transaction of selectedTransactions) {
        await saveAccountingTransaction({
          ...transaction,
          source: transaction.source === "manual" ? "document" : transaction.source,
          sourceId: transaction.sourceId || documentId,
          documentId,
          updatedAt: now,
        });
      }
      await insertSharedActivity({
        id: crypto.randomUUID(),
        action: "Monthly ad source document attached",
        detail: `${payload.accountName} ${formatMonthLabel(monthDate)} (${formatMoney(payload.amount)}) attached to ${selectedTransactions.length} transaction${selectedTransactions.length === 1 ? "" : "s"}.`,
        actor,
        createdAt: now,
      });
      setMonthlyMarketingDocumentFiles((current) => ({ ...current, [payload.groupKey]: null }));
      await loadSharedData();
      setNotice(`${payload.accountName} ${formatMonthLabel(monthDate)} source document attached.`);
    } catch (error) {
      setNotice(readableError(error, "Could not attach the monthly ad source document."));
    } finally {
      setSavingAccounting(false);
    }
  }

  function unsettledAmount(transaction: AccountingTransaction) {
    if (transaction.paymentStatus === "deposit_paid") return Math.max(0, transaction.amount - transaction.depositAmount);
    if (transaction.paymentStatus === "on_credit" || transaction.paymentStatus === "pay_later") return transaction.amount;
    return 0;
  }

  async function settleAccountingTransaction(transaction: AccountingTransaction) {
    const amount = unsettledAmount(transaction);
    if (amount <= 0) return setNotice("This payment is already settled.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const now = new Date().toISOString();
      const file = settlementFiles[transaction.id];
      let documentId = "";
      if (file) {
        documentId = crypto.randomUUID();
        const filePath = await uploadAccountingDocumentFile(file, documentId);
        await saveAccountingDocument({
          id: documentId,
          filePath,
          fileName: file.name,
          fileType: file.type || "application/octet-stream",
          fileSize: file.size,
          name: `Payment proof - ${transaction.description}`,
          supplier: transaction.supplier,
          description: `Settlement for ${transaction.description}`,
          documentDate: dateKey(now),
          amount,
          categoryId: transaction.categoryId,
          transactionType: transaction.transactionType === "income" ? "income" : "expense",
          taxTreatment: transaction.taxTreatment,
          notes: transaction.notes,
          uploadedBy: actor,
          createdAt: now,
          updatedAt: now,
        });
      }
      await saveAccountingTransaction({
        ...transaction,
        paymentStatus: "paid_in_full",
        depositAmount: transaction.amount,
        updatedAt: now,
      });
      const paymentId = crypto.randomUUID();
      const entries: AccountingLedgerEntry[] = [
        { id: crypto.randomUUID(), transactionId: paymentId, accountId: transaction.categoryId, accountName: "Accounts Payable", entryType: "debit", amount, memo: "Settlement paid", createdAt: now },
        { id: crypto.randomUUID(), transactionId: paymentId, accountId: "", accountName: "Bank Account", entryType: "credit", amount, memo: "Payment from bank", createdAt: now },
      ];
      await saveAccountingTransaction({
        id: paymentId,
        source: documentId ? "document" : "manual",
        sourceId: documentId,
        documentId,
        businessEvent: "settle_payment",
        transactionDate: dateKey(now),
        description: `Paid unsettled balance: ${transaction.description}`,
        accountName: "Accounts Payable",
        categoryId: transaction.categoryId,
        transactionType: "transfer",
        paymentStatus: "paid_in_full",
        paymentMethod: "Bank Account",
        supplier: transaction.supplier,
        quantity: 0,
        unitCost: 0,
        depositAmount: amount,
        invoiceNumber: transaction.invoiceNumber,
        dueDate: "",
        supplierTerms: "",
        debit: amount,
        credit: amount,
        amount,
        currency: "MYR",
        taxTreatment: transaction.taxTreatment,
        notes: `Settlement for transaction ${transaction.id}`,
        createdBy: actor,
        createdAt: now,
        updatedAt: now,
      });
      await saveAccountingLedgerEntries(paymentId, entries);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Unsettled payment marked paid", detail: `${transaction.description} (${formatMoney(amount)})`, actor, createdAt: now });
      setSettlementFiles((current) => ({ ...current, [transaction.id]: null }));
      await loadSharedData();
      setNotice("Payment marked as paid and recorded in the book.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not settle payment.");
    } finally {
      setSavingAccounting(false);
    }
  }

  async function saveAccountSettings() {
    if (!accountForm.name.trim()) return setNotice("Add an account name.");
    setSavingAccounting(true);
    try {
      const account: AccountingCategory = {
        id: accountForm.id || crypto.randomUUID(),
        name: accountForm.name.trim(),
        accountType: accountForm.accountType,
        reportSection: accountForm.reportSection || accountForm.accountType,
        parentId: accountForm.parentId,
        dataSourceType: accountForm.dataSourceType,
        sourceModule: accountForm.sourceModule,
        sourceEntity: accountForm.sourceEntity.trim(),
        postingTrigger: accountForm.postingTrigger,
        allowSubAccounts: accountForm.allowSubAccounts,
        allowedTransactionTypes: [],
        active: accountForm.active,
      };
      await saveAccountingCategory(account);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Accounting account saved", detail: `${account.name} mapping updated.`, actor: session?.displayName ?? "Admin", createdAt: new Date().toISOString() });
      setAccountForm({ id: "", name: "", accountType: "expense", reportSection: "Expenses", parentId: "", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, active: true });
      await loadSharedData();
      setNotice("Account settings saved.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save account settings.");
    } finally {
      setSavingAccounting(false);
    }
  }

  async function saveBookkeepingCategory() {
    const config = bookkeepingSectionConfigs[bookkeepingCategoryForm.section];
    const name = bookkeepingCategoryForm.name.trim();
    if (!name) return setNotice(`Add a ${config.singularLabel.toLowerCase()} name.`);
    const duplicate = accountingCategories.find((category) => category.reportSection === config.reportSection && category.name.toLowerCase() === name.toLowerCase());
    if (duplicate) return setNotice(`${name} already exists in ${config.label}.`);
    setSavingAccounting(true);
    try {
      const account: AccountingCategory = {
        id: crypto.randomUUID(),
        name,
        accountType: config.accountType,
        reportSection: config.reportSection,
        parentId: bookkeepingParentId(config),
        dataSourceType: "manual",
        sourceModule: "Book Keeping",
        sourceEntity: config.sourceEntity,
        postingTrigger: "Manual Entry",
        allowSubAccounts: false,
        allowedTransactionTypes: [],
        active: true,
      };
      await saveAccountingCategory(account);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Bookkeeping category added", detail: `${name} added to ${config.label}.`, actor: session?.displayName ?? "Admin", createdAt: new Date().toISOString() });
      setBookkeepingCategoryForm((current) => ({ ...current, name: "" }));
      await loadSharedData();
      setNotice(`${name} added.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save bookkeeping category.");
    } finally {
      setSavingAccounting(false);
    }
  }

  async function saveSalesConsumptionRule() {
    const sku = normalizeAccountingItem(salesConsumptionMappingForm.sku);
    const inventoryItem = normalizeAccountingItem(salesConsumptionMappingForm.inventoryItem);
    const quantityPerSale = Number(salesConsumptionMappingForm.quantityPerSale || 0);
    if (!sku) return setNotice("Choose the sold SKU or character.");
    if (!inventoryItem) return setNotice("Choose an inventory account used for this character.");
    if (quantityPerSale <= 0) return setNotice("Enter how many inventory units are used per sale.");
    setSavingAccounting(true);
    try {
      const now = new Date().toISOString();
      const mapping: SalesConsumptionMapping = {
        id: crypto.randomUUID(),
        sku,
        inventoryItem,
        quantityPerSale,
        operatingExpensePerSale: 0,
        active: true,
        createdAt: now,
        updatedAt: now,
      };
      await saveSalesConsumptionMapping(mapping);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Sales consumption mapping added", detail: `${sku} uses ${inventoryItem}.`, actor: session?.displayName ?? "Admin", createdAt: now });
      setSalesConsumptionMappingForm({ ...salesConsumptionMappingFormDefaults, sku });
      await loadSharedData();
      setNotice("Sales consumption mapping saved.");
    } catch (error) {
      setNotice(readableError(error, "Could not save sales consumption mapping."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function removeSalesConsumptionRule(mapping: SalesConsumptionMapping) {
    setSavingAccounting(true);
    try {
      await deleteSalesConsumptionMapping(mapping.id);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Sales consumption mapping removed", detail: `${mapping.sku} to ${mapping.inventoryItem || "inventory"} removed.`, actor: session?.displayName ?? "Admin", createdAt: new Date().toISOString() });
      await loadSharedData();
      setNotice("Sales consumption mapping removed.");
    } catch (error) {
      setNotice(readableError(error, "Could not remove sales consumption mapping."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function releaseOperatingCost() {
    const amount = Number(operatingCostReleaseForm.amount);
    const transactionDate = operatingCostReleaseForm.transactionDate || dateKey(new Date().toISOString());
    const description = operatingCostReleaseForm.description.trim() || `Operating cost used for ${formatMonthLabel(transactionDate)}`;
    if (!Number.isFinite(amount) || amount <= 0) return setNotice("Enter the operating cost amount used for the month.");
    setSavingAccounting(true);
    try {
      const actor = session?.displayName ?? "Admin";
      const now = new Date().toISOString();
      let operatingExpenseAccount = accountingCategories.find((category) => category.active && category.name.toLowerCase() === "operating expense");
      if (!operatingExpenseAccount) {
        operatingExpenseAccount = {
          id: crypto.randomUUID(),
          name: "Operating Expense",
          accountType: "expense",
          reportSection: bookkeepingSectionConfigs.expense.reportSection,
          parentId: bookkeepingParentId(bookkeepingSectionConfigs.expense),
          dataSourceType: "manual",
          sourceModule: "Book Keeping",
          sourceEntity: "Operating cost release",
          postingTrigger: "Monthly Release",
          allowSubAccounts: false,
          allowedTransactionTypes: [],
          active: true,
        };
        await saveAccountingCategory(operatingExpenseAccount);
      }
      const id = crypto.randomUUID();
      const entries: AccountingLedgerEntry[] = [
        { id: crypto.randomUUID(), transactionId: id, accountId: operatingExpenseAccount.id, accountName: "Operating Expense", entryType: "debit", amount, memo: description, createdAt: now },
        { id: crypto.randomUUID(), transactionId: id, accountId: "", accountName: prepaidOperatingCostAccountName, entryType: "credit", amount, memo: "Pre-paid operating cost released", createdAt: now },
      ];
      await saveAccountingTransaction({
        id,
        source: "manual",
        sourceId: "",
        documentId: "",
        businessEvent: "operating_cost_release",
        transactionDate,
        description,
        accountName: "Operating Expense",
        categoryId: operatingExpenseAccount.id,
        transactionType: "expense",
        paymentStatus: "paid_in_full",
        paymentMethod: prepaidOperatingCostAccountName,
        supplier: "",
        quantity: 0,
        unitCost: 0,
        depositAmount: amount,
        invoiceNumber: "",
        dueDate: "",
        supplierTerms: "",
        debit: amount,
        credit: amount,
        amount,
        currency: "MYR",
        taxTreatment: "none",
        notes: "Released from prepaid operating cost.",
        createdBy: actor,
        createdAt: now,
        updatedAt: now,
      });
      await saveAccountingLedgerEntries(id, entries);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Operating cost released", detail: `${formatMoney(amount)} moved from ${prepaidOperatingCostAccountName} to Operating Expense.`, actor, createdAt: now });
      setOperatingCostReleaseForm({ transactionDate, amount: "", description: "" });
      await loadSharedData();
      setNotice("Operating cost released into expenses.");
    } catch (error) {
      setNotice(readableError(error, "Could not release operating cost."));
    } finally {
      setSavingAccounting(false);
    }
  }

  async function saveContentPlan() {
    const title = contentPlanForm.title.trim();
    if (!title) return setNotice("Add a content title.");
    if (!contentPlanForm.plannedDate) return setNotice("Choose a planned date.");
    const now = new Date().toISOString();
    const item: ContentPlanItem = {
      id: crypto.randomUUID(),
      title,
      plannedDate: contentPlanForm.plannedDate,
      platform: contentPlanForm.platform,
      contentType: contentPlanForm.contentType,
      notes: contentPlanForm.notes.trim(),
      posted: false,
      postedAt: "",
      createdBy: session?.displayName ?? "Admin",
      createdAt: now,
      updatedAt: now,
    };
    try {
      await saveContentPlanItem(item);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Content planned", detail: `${item.title} planned for ${formatDate(item.plannedDate)}.`, actor: session?.displayName ?? "Admin", createdAt: now });
      setContentPlanForm({ title: "", plannedDate: item.plannedDate, platform: item.platform, contentType: item.contentType, notes: "" });
      await loadSharedData();
      setNotice("Content plan saved.");
    } catch (error) {
      setNotice(readableError(error, "Could not save content plan."));
    }
  }

  async function toggleContentPosted(item: ContentPlanItem) {
    const now = new Date().toISOString();
    const updated: ContentPlanItem = {
      ...item,
      posted: !item.posted,
      postedAt: item.posted ? "" : now,
      updatedAt: now,
    };
    try {
      await saveContentPlanItem(updated);
      await insertSharedActivity({ id: crypto.randomUUID(), action: updated.posted ? "Content marked posted" : "Content marked unposted", detail: `${updated.title} on ${formatDate(updated.plannedDate)}.`, actor: session?.displayName ?? "Admin", createdAt: now });
      await loadSharedData();
    } catch (error) {
      setNotice(readableError(error, "Could not update content plan."));
    }
  }

  async function removeContentPlan(item: ContentPlanItem) {
    if (!confirm(`Delete ${item.title}?`)) return;
    try {
      await deleteContentPlanItem(item.id);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Content plan deleted", detail: `${item.title} was removed.`, actor: session?.displayName ?? "Admin", createdAt: new Date().toISOString() });
      await loadSharedData();
      setNotice("Content plan deleted.");
    } catch (error) {
      setNotice(readableError(error, "Could not delete content plan."));
    }
  }

  function addIdeaReference() {
    const name = contentIdeaForm.referenceName.trim();
    const url = contentIdeaForm.referenceUrl.trim();
    if (!name || !url) return setNotice("Add both a reference name and link.");
    setContentIdeaForm((current) => ({
      ...current,
      references: [...current.references, { id: crypto.randomUUID(), name, url }],
      referenceName: "",
      referenceUrl: "",
    }));
  }

  function removeIdeaReference(referenceId: string) {
    setContentIdeaForm((current) => ({
      ...current,
      references: current.references.filter((reference) => reference.id !== referenceId),
    }));
  }

  async function saveContentIdeaItem() {
    const title = contentIdeaForm.title.trim();
    const idea = contentIdeaForm.idea.trim();
    if (!title) return setNotice("Add an idea title.");
    if (!idea) return setNotice("Write down the idea first.");
    const now = new Date().toISOString();
    const item: ContentIdeaItem = {
      id: crypto.randomUUID(),
      title,
      idea,
      references: contentIdeaForm.references,
      createdBy: session?.displayName ?? "Admin",
      createdAt: now,
      updatedAt: now,
    };
    try {
      await saveContentIdea(item);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Content idea saved", detail: `${item.title} saved with ${item.references.length} reference${item.references.length === 1 ? "" : "s"}.`, actor: session?.displayName ?? "Admin", createdAt: now });
      setContentIdeaForm({ title: "", idea: "", references: [], referenceName: "", referenceUrl: "" });
      await loadSharedData();
      setNotice("Content idea saved.");
    } catch (error) {
      setNotice(readableError(error, "Could not save content idea."));
    }
  }

  async function removeContentIdea(item: ContentIdeaItem) {
    if (!confirm(`Delete ${item.title}?`)) return;
    try {
      await deleteContentIdea(item.id);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Content idea deleted", detail: `${item.title} was removed.`, actor: session?.displayName ?? "Admin", createdAt: new Date().toISOString() });
      await loadSharedData();
      setNotice("Content idea deleted.");
    } catch (error) {
      setNotice(readableError(error, "Could not delete content idea."));
    }
  }

  async function moveContentIdeaToPlanned(item: ContentIdeaItem, plannedDate: string) {
    if (!plannedDate) return setNotice("Choose a planned date before moving the idea.");
    const now = new Date().toISOString();
    const referenceNotes = item.references.length
      ? `\n\nReferences:\n${item.references.map((reference) => `- ${reference.name}: ${reference.url}`).join("\n")}`
      : "";
    const planned: ContentPlanItem = {
      id: crypto.randomUUID(),
      title: item.title,
      plannedDate,
      platform: "Instagram",
      contentType: "Post",
      notes: `${item.idea}${referenceNotes}`.trim(),
      posted: false,
      postedAt: "",
      createdBy: session?.displayName ?? "Admin",
      createdAt: now,
      updatedAt: now,
    };
    try {
      await saveContentPlanItem(planned);
      await deleteContentIdea(item.id);
      await insertSharedActivity({ id: crypto.randomUUID(), action: "Content idea moved to planned", detail: `${item.title} planned for ${formatDate(plannedDate)}.`, actor: session?.displayName ?? "Admin", createdAt: now });
      await loadSharedData();
      setNotice("Idea moved to Planned Content.");
    } catch (error) {
      setNotice(readableError(error, "Could not move idea to Planned Content."));
    }
  }

  async function openAccountingDocument(document: AccountingDocument) {
    setPreviewDocument(document);
    setPreviewDocumentUrl("");
    setPreviewDocumentError("");
    try {
      setPreviewDocumentUrl(await createAccountingDocumentSignedUrl(document.filePath));
    } catch (error) {
      setPreviewDocumentError(error instanceof Error ? error.message : "Could not open document.");
    }
  }

  function fulfilmentCell(order: Order, column: FulfilmentColumn) {
    if (column === "orderNumber") return <strong>{orderLabel(order)}</strong>;
    if (column === "meaningfulMessage") {
      const link = meaningfulMessageLink(order);
      const downloadName = meaningfulMessageDownloadName(order);
      return link ? <a href={link} download={downloadName} target={downloadName ? undefined : "_blank"} rel="noreferrer">{downloadName ? t("Download message") : t("Open message")}</a> : "-";
    }
    if (column === "plushName") return <strong>{order.plushName || "-"}</strong>;
    if (column === "character") return displayedCharacter(order) || "-";
    if (column === "idWebsiteLink") {
      const link = certificateLink(order);
      return link ? <div className="link-copy nfc-link-write"><a href={link} target="_blank" rel="noreferrer">{t("Certificate")}</a><button type="button" className="nfc-write-button" disabled={nfcWritingOrderId === order.id} onClick={() => writeCertificateLinkToNfc(order)}>{nfcWritingOrderId === order.id ? t("Writing...") : t("Write")}</button></div> : "-";
    }
    if (column === "customerName") return order.customerName || "-";
    return order.phone || "-";
  }

  function compactTableCell(order: Order, column: TableColumn) {
    if (column === "orderNumber") return <div className="compact-order-identity" title={orderLabel(order)}><strong>{compactOrderLabel(order)}</strong>{productionBadges[order.id] && <span className="status-pill">{productionBatchLabel(productionBadges[order.id])}</span>}<OrderMarkers order={order} manualOrders={manualOrders} /></div>;
    if (column === "status") return <StatusPill status={order.status} />;
    if (column === "orderDate") return formatDate(order.orderDate);
    if (column === "updatedAt") return formatDate(order.updatedAt, true);
    if (column === "voiceLength") return order.voiceLength ? `${order.voiceLength}s` : "-";
    if (column === "character") return displayedCharacter(order) || "-";
    if (column === "meaningfulMessage" || column === "idWebsiteLink") return fulfilmentCell(order, column);
    if (column === "actions") return <div className="row-actions"><button className="view-button" onClick={() => setSelectedId(order.id)}>{t("View")}</button>{view === "orders" && (order.salesChannel ?? "shopify") === "shopify" && <button className="view-button refresh-order-button" disabled={refreshingOrderNumber === order.orderNumber} onClick={() => refreshShopifyOrder(order)}>{refreshingOrderNumber === order.orderNumber ? t("Refreshing...") : t("Refresh")}</button>}{view === "orders" && order.salesChannel === "tiktok" && <button className="view-button refresh-order-button" disabled={refreshingOrderNumber === tiktokOrderIdFromOrder(order)} onClick={() => refreshTikTokOrder(order)}>{refreshingOrderNumber === tiktokOrderIdFromOrder(order) ? t("Syncing...") : t("Sync")}</button>}</div>;
    return order[column] || "-";
  }
  function queueResults(tableView: TableView) {
    if (statusFilter !== "awaiting_customisation" || session?.role !== "admin") return compactTable(tableView);
    const tikTokPending = filtered.filter(order => order.salesChannel === "tiktok");
    const otherPending = filtered.filter(order => order.salesChannel !== "tiktok");
    return <>{tikTokPending.length > 0 && <TikTokCustomisationQueue orders={tikTokPending} onSave={updateOrder} onFinish={(order) => setStatus(order, "new_order", true)} />}{otherPending.length > 0 && compactTable(tableView, otherPending)}</>;
  }
  function compactTable(tableView: TableView, rows = filtered) {
    const columns = tableLayouts[tableView].filter(column => column.visible);
    return <VirtualOrderTable items={rows} className={`orders-table adaptive-order-table compact-order-table ${tableView === "fulfilment" ? "fulfilment-table" : ""}`} minWidth={38 + columns.reduce((width, column) => width + column.width, 0)} columnCount={columns.length + 1}
      label={t(tableView === "fulfilment" ? "Fulfilment" : "Orders")}
      resetKey={JSON.stringify([view, query, sourceFilter, statusFilter, sortKey, sortDirection, fulfilmentStartDate, fulfilmentEndDate, influencerOnly])}
      columns={<colgroup><col style={{ width: 38 }} />{columns.map(column => <col key={column.key} style={{ width: column.width }} />)}</colgroup>}
      header={<tr><th className="order-col-select"><input type="checkbox" aria-label={t("Select visible orders")} checked={Boolean(rows.length) && rows.every(order => selectedOrders.includes(order.id))} onChange={event => setSelectedOrders(event.target.checked ? rows.map(order => order.id) : [])} /></th>{columns.map(column => <th key={column.key} className={`order-col-${column.key}`}>{t(tableColumns[column.key][0])}</th>)}</tr>}
      renderRow={(order, index) => <OrderTableRow key={order.id} rowIndex={index + 2} selected={selectedOrders.includes(order.id)} className={[isExpressShipping(order) ? "express-shipping-row" : "", isPlushCharm(order) ? "plush-charm-row" : ""].filter(Boolean).join(" ")} hint={t("Click to select. Double-click to view.")} onToggle={() => toggleOrderSelection(order.id)} onOpen={() => setSelectedId(order.id)}>
        <td className="order-col-select"><input type="checkbox" aria-label={`Select order ${order.orderNumber}`} checked={selectedOrders.includes(order.id)} onChange={() => toggleOrderSelection(order.id)} /></td>{columns.map(column => <td key={column.key} className={`order-col-${column.key}`} title={typeof order[column.key as keyof Order] === "string" ? String(order[column.key as keyof Order]) : undefined}>{compactTableCell(order, column.key)}</td>)}
      </OrderTableRow>} />;
  }

  const workspace = workspaceForView(view);
  const availableWorkspaces: Workspace[] = session.role === "admin"
    ? ["production_tracking", "fulfilment", "batch_fulfilment", "manual_orders", "accounting", "formal_accounting", "monthly_journal", "creator", "marketing", "social_media_manager", "inventory", "reports", "content", "shopify_app", "audio_scanner", "settings"]
    : session.role === "creator" ? ["creator"] : ["production_tracking", "fulfilment", "batch_fulfilment", "shopify_app"];
  const sidebarNavItems = navItemsForWorkspace(workspace, session.role);
  const workspaceTitle = workspaceLabels[workspace];

  return <CreatorProfilesContext.Provider value={creatorProfiles}><FreeCreatorSampleCodesContext.Provider value={freeCreatorSampleCodes}><UgcCodesContext.Provider value={ugcCodes}><main className="app-shell">
    <aside className="side-nav">
      <div className="workspace-switcher">
        <div className="logo"><span>{t("MP")}</span><div>{t("Meaningful Plushies")}<small>{t(workspaceTitle)}</small></div></div>
        <label>
          <span>{t("Workspace")}</span>
          <select value={workspace} onChange={(event) => {
            const nextWorkspace = event.target.value as Workspace;
            setView(workspaceDefaultViews[nextWorkspace]);
          }}>
            {availableWorkspaces.map((item) => <option key={item} value={item}>{t(workspaceLabels[item])}</option>)}
          </select>
        </label>
      </div>
      <nav>
        {sidebarNavItems.map((item) => <button key={item.view} className={view === item.view ? "active" : ""} onClick={() => setView(item.view)}><Icon name={item.icon} /> {t(item.label)}</button>)}
      </nav>
      <div className="user-card"><div className="avatar">{session.displayName.slice(0, 1)}</div><div><strong>{session.displayName}</strong><span>@{session.username} | {session.role === "admin" ? t("Administrator") : session.role === "creator" ? t("Creator") : t("Fulfilment staff")}</span></div><button title={t("Sign out")} onClick={signOut}><Icon name="logout" /></button></div>
    </aside>

    <section className="main-area">
      <NotificationBar label={t("Notifications")} completedLabel={t("Loading complete")} />
      {(documentTask || shippingLabelImporting || refreshingOrderNumber || exportingTikTokShopify || savingAccounting || retryingAccounting || generatingPlushCharmLinks || nfcWritingOrderId || nfcUnlocking || nfcHelperStatus === "checking" || nfcHelperStatus === "starting" || loadingMoreOrderSummaries) && <NotificationMessage completionText={t(documentTask ? "Document preparation finished" : shippingLabelImporting ? "Shipping label import finished" : refreshingOrderNumber ? "Order refresh finished" : exportingTikTokShopify ? "TikTok export finished" : nfcWritingOrderId ? "NFC writing finished" : nfcUnlocking ? "NFC unlock finished" : nfcHelperStatus === "checking" || nfcHelperStatus === "starting" ? "NFC helper check complete" : savingAccounting || retryingAccounting ? "Accounting update finished" : generatingPlushCharmLinks ? "Plush charm link preparation finished" : "More orders loaded")}><LoadingIndicator>{t(documentTask || (shippingLabelImporting ? "Importing shipping labels..." : refreshingOrderNumber ? "Refreshing orders..." : nfcWritingOrderId || nfcUnlocking ? "Waiting for NFC reader..." : nfcHelperStatus === "checking" || nfcHelperStatus === "starting" ? "Connecting to NFC helper..." : savingAccounting || retryingAccounting ? "Saving..." : loadingMoreOrderSummaries ? "Loading more orders..." : "Processing..."))}</LoadingIndicator></NotificationMessage>}
      <header className="topbar"><div><p>{t("{workspace} workspace", { workspace: t(workspaceTitle) }).toUpperCase()}</p><h1>{t(viewTitle(view))}</h1></div><div className="top-actions"><LanguageSwitcher /><span className={`role-badge ${session.role}`}>{t(session.role === "admin" ? "Administrator" : session.role === "creator" ? "Creator" : "Fulfilment staff")}</span>{view === "packing_slips" && <div className="packing-print-actions"><button className="button secondary print-trigger" onClick={() => printPackingSlips("packing")}>{t("Packing slips")}</button><button className="button secondary print-trigger" onClick={() => printPackingSlips("labels")}>{t("Shipping labels")}</button><button className="button primary print-trigger" onClick={() => printPackingSlips("both")}>{t("Packing slip + label")}</button></div>}{view === "print_envelope" && <button className="button primary" disabled={!envelopePrintableNames.length || !envelopePrintSettings.fontBase64} onClick={printEnvelopes}>{t("Generate") + " "}{Math.ceil(envelopePrintableNames.length / 2)} {" " + t("A4 page")}{Math.ceil(envelopePrintableNames.length / 2) === 1 ? "" : t("s")}</button>}{view === "sales_report" && <button className="button primary" onClick={() => printView("print-sales-report")}>{t("Print / Save PDF")}</button>}{workspace === "fulfilment" && view !== "import" && <button className="button secondary" onClick={() => setView("import")}>{t("Import CSV")}</button>}</div></header>
      {databaseError && <NotificationMessage><div className="notice"><span>{t("Database connection:") + " "}{databaseError}</span></div></NotificationMessage>}
      {workspaceDataLoading && <NotificationMessage completionText={null}><LoadingIndicator>{t("Loading workspace data...")}</LoadingIndicator></NotificationMessage>}
      {workspaceDataError && <NotificationMessage><div className="notice" role="status"><span>{workspaceDataError}</span><button onClick={() => void loadWorkspaceSupport(true)}>{t("Retry")}</button></div></NotificationMessage>}
      {loadingOrders && <NotificationMessage completionText={t("Orders loaded")}><LoadingIndicator>{t("Loading shared orders from Supabase...")}</LoadingIndicator></NotificationMessage>}
      {notice && <NotificationMessage key={noticeRevision}><div className="notice"><span>{t(notice)}</span></div></NotificationMessage>}
      {session.role === "admin" && accountingRetryMessage && <div className="notice" role="status"><span>{accountingRetryMessage}</span>{accountingRetryIds.length > 0 ? <button disabled={retryingAccounting} onClick={() => void retryAccountingSync()}>{retryingAccounting ? t("Retrying...") : t("Retry accounting sync")}</button> : <button onClick={() => setAccountingRetryMessage("")}>{t("x")}</button>}</div>}

      {workspace === "manual_orders" && view === "manual_orders_dashboard" && session.role === "admin" && <ManualOrdersWorkspacePage
        manualOrders={manualOrders}
        form={manualOrderForm}
        query={manualOrderQuery}
        busy={manualOrderBusy}
        lastManualOrderId={lastManualOrderId}
        onFormChange={(patch) => setManualOrderForm((current) => ({ ...current, ...patch }))}
        onQueryChange={setManualOrderQuery}
        onCreate={createManualOrder}
        onCopy={copyManualOrderText}
        onCancel={cancelManualOrder}
        onRefresh={refreshManualOrderStatuses}
        onExport={exportManualOrders}
        whatsAppLink={manualOrderWhatsAppLink}
        receiptFiles={manualOrderReceiptFiles}
        onReceiptFilesChange={setManualOrderReceiptFiles}
        sessionToken={session.token}
      />}
      {workspace === "manual_orders" && view === "manual_orders_preorders" && session.role === "admin" && <PreordersWorkspacePage />}

      {workspace === "manual_orders" && view === "manual_orders_leads" && session.role === "admin" && <WhatsAppLeadsWorkspacePage
        leads={whatsAppLeads}
        manualOrders={manualOrders}
        query={whatsAppLeadQuery}
        csvName={whatsAppLeadCsvName}
        busy={whatsAppLeadBusy}
        noteDrafts={whatsAppLeadNoteDrafts}
        onQueryChange={setWhatsAppLeadQuery}
        onImport={importWhatsAppLeadsCsv}
        onStatusChange={(lead, status) => saveWhatsAppLeadPatch(lead, { status })}
        onNoteDraftChange={(leadId, value) => setWhatsAppLeadNoteDrafts((current) => ({ ...current, [leadId]: value }))}
        onSaveNotes={(lead) => saveWhatsAppLeadPatch(lead, { notes: whatsAppLeadNoteDrafts[lead.id] ?? lead.notes })}
      />}

      {workspace === "accounting" && session.role === "admin" && <AccountingWorkspacePage
        view={view}
        orders={orders}
        categories={accountingCategories}
        documents={accountingDocuments}
        transactions={accountingTransactions}
        ledgerEntries={accountingLedgerEntries}
        bankStatementLines={bankStatementLines}
        bankStatementCsv={bankStatementCsv}
        bankStatementFileName={bankStatementFileName}
        bankStatementMatchForms={bankStatementMatchForms}
        documentForm={documentForm}
        transactionForm={transactionForm}
        accountForm={accountForm}
        bookkeepingCategoryForm={bookkeepingCategoryForm}
        otherIncomeSaleLines={otherIncomeSaleLines}
        salesConsumptionMappingForm={salesConsumptionMappingForm}
        salesConsumptionMappings={salesConsumptionMappings}
        operatingCostReleaseForm={operatingCostReleaseForm}
        onOperatingCostReleaseFormChange={(patch) => setOperatingCostReleaseForm((current) => ({ ...current, ...patch }))}
        selectedFile={accountingDocumentFile}
        transactionFile={transactionDocumentFile}
        monthlyMarketingDocumentFiles={monthlyMarketingDocumentFiles}
        saving={savingAccounting}
        onDocumentFormChange={(patch) => setDocumentForm((current) => ({ ...current, ...patch }))}
        onTransactionFormChange={(patch) => setTransactionForm((current) => ({ ...current, ...patch }))}
        onInventoryCostFieldChange={onInventoryCostFieldChange}
        onAccountFormChange={(patch) => setAccountForm((current) => ({ ...current, ...patch }))}
        onBookkeepingCategoryFormChange={(patch) => setBookkeepingCategoryForm((current) => ({ ...current, ...patch }))}
        onOtherIncomeSaleLineChange={updateOtherIncomeSaleLine}
        onSalesConsumptionMappingFormChange={(patch) => setSalesConsumptionMappingForm((current) => ({ ...current, ...patch }))}
        onFileChange={setAccountingDocumentFile}
        onTransactionFileChange={setTransactionDocumentFile}
        onMonthlyMarketingDocumentFileChange={(groupKey, file) => setMonthlyMarketingDocumentFiles((current) => ({ ...current, [groupKey]: file }))}
        onAttachMonthlyMarketingDocument={attachMonthlyMarketingDocument}
        onUploadDocument={uploadAccountingDocument}
        onCreateTransaction={createManualAccountingTransaction}
        onReadBookkeepingCsv={readBookkeepingCsv}
        csvRows={bookkeepingCsvRows}
        csvFileName={bookkeepingCsvFileName}
        onImportBookkeepingCsv={importBookkeepingCsvRows}
        onClearBookkeepingCsv={() => { setBookkeepingCsvRows([]); setBookkeepingCsvFileName(""); }}
        aiRows={aiAccountantCsvRows}
        aiReviews={aiAccountantReviews}
        aiFileName={aiAccountantCsvFileName}
        onReadAiAccountantCsv={readAiAccountantCsv}
        onImportAiAccountantCsv={importAiAccountantCsvRows}
        onClearAiAccountantCsv={() => { setAiAccountantCsvRows([]); setAiAccountantCsvFileName(""); }}
        onBankStatementCsvChange={setBankStatementCsv}
        onReadBankStatement={readBankStatementCsv}
        onClearBankStatement={() => { setBankStatementCsv(""); setBankStatementFileName(""); }}
        onBankStatementMatchFormChange={updateBankStatementMatchForm}
        onMatchBankStatementLine={matchBankStatementLine}
        onStageBankStatementLine={stageBankStatementLine}
        onUseBankStatementLine={useBankStatementLineForTransaction}
        onPairInternalTransferLine={pairInternalTransferLine}
        onLinkBankStatementLine={linkBankStatementLineToTransaction}
        onMarkBankStatementSales={markBankStatementLineAsSales}
        onIgnoreBankStatementLine={ignoreBankStatementLine}
        onDeleteBankStatementLine={removeBankStatementLine}
        bankStatementNoteDrafts={bankStatementNoteDrafts}
        onBankStatementNoteChange={(lineId, notes) => setBankStatementNoteDrafts((current) => ({ ...current, [lineId]: notes }))}
        onSaveBankStatementNote={saveBankStatementLineNote}
        onOpenLinkedBankTransaction={(line) => setPreviewBankLineId(line.id)}
        onSaveAccount={saveAccountSettings}
        onSaveBookkeepingCategory={saveBookkeepingCategory}
        onSaveSalesConsumptionRule={saveSalesConsumptionRule}
        onRemoveSalesConsumptionRule={removeSalesConsumptionRule}
        onReleaseOperatingCost={releaseOperatingCost}
        onSetupChart={setupAccountingChart}
        onEditAccount={(account) => setAccountForm({ id: account.id, name: account.name, accountType: account.accountType === "income" ? "revenue" : account.accountType, reportSection: account.reportSection, parentId: account.parentId, dataSourceType: account.dataSourceType, sourceModule: account.sourceModule || "Manual Transactions", sourceEntity: account.sourceEntity, postingTrigger: account.postingTrigger || "Manual Entry", allowSubAccounts: account.allowSubAccounts, active: account.active })}
        postingPreview={ledgerPreview()}
        accountOptions={accountOptionsForEvent()}
        onOpenDocument={openAccountingDocument}
        onDeleteDocument={removeAccountingDocument}
        onDeleteTransaction={removeAccountingTransaction}
        onEditTransaction={startEditAccountingTransaction}
        onBulkTransactionPaymentMethodChange={bulkUpdateAccountingPaymentMethod}
        editingTransactionId={editingTransactionId}
        editingTransactionForm={editingTransactionForm}
        editingTransactionFile={editingTransactionFile}
        onEditingTransactionFormChange={(patch) => setEditingTransactionForm((current) => current ? { ...current, ...patch } : current)}
        onEditingTransactionFileChange={setEditingTransactionFile}
        onSaveEditedTransaction={saveEditedAccountingTransaction}
        onCancelEditTransaction={cancelEditAccountingTransaction}
        transactionDocuments={accountingDocuments}
        settlementFiles={settlementFiles}
        onSettlementFileChange={(transactionId, file) => setSettlementFiles((current) => ({ ...current, [transactionId]: file }))}
        onSettleTransaction={settleAccountingTransaction}
        sales={sales}
        processorAccountingTotals={processorAccountingTotals}
        categoryName={categoryName}
      />}

      {workspace === "formal_accounting" && session.role === "admin" && <FormalAccountingWorkspacePage
        view={view}
        orders={orders}
        transactions={accountingTransactions}
        ledgerEntries={accountingLedgerEntries}
        categories={accountingCategories}
        salesRows={allSalesReportRows}
        salesConsumptionMappings={salesConsumptionMappings}
        salesConsumptionMappingForm={salesConsumptionMappingForm}
        saving={savingAccounting}
        onSalesConsumptionMappingFormChange={(patch) => setSalesConsumptionMappingForm((current) => ({ ...current, ...patch }))}
        onSaveSalesConsumptionRule={saveSalesConsumptionRule}
        onRemoveSalesConsumptionRule={removeSalesConsumptionRule}
        categoryName={categoryName}
      />}

      {workspace === "monthly_journal" && session.role === "admin" && <MonthlyJournalWorkspace initialView={view.replace("monthly_journal_", "") as "inbox" | "import" | "shopee" | "shortcuts" | "source_documents" | "general_journal" | "reports" | "account_activity" | "accounts"} />}

      {view === "plush_charm_orders" && <section className="card orders-card plush-charm-orders-card">
        <div className="toolbar">
          <OrderSearch value={query} onChange={setQuery} placeholder={t("Search order, character, customer or phone...")} />
          <SourceFilterSelect value={sourceFilter} onChange={setSourceFilter} />
          <StatusFilterPills value={statusFilter} onChange={setStatusFilter} />
          <SortControls sortKey={sortKey} direction={sortDirection} onKey={setSortKey} onDirection={setSortDirection} />
          {session.role === "admin" && <button className="button primary" type="button" disabled={generatingPlushCharmLinks} onClick={() => void generatePlushCharmOurLinks()}>{generatingPlushCharmLinks ? t("Generating Our Link IDs...") : t("Generate Our Link IDs")}</button>}
        </div>
        <div className="plush-charm-orders-intro"><strong>{t("All Plush Charm orders")}</strong><span>{t("These orders are separated from classic plushies to make packing safer.")}</span></div>
        <div className="table-scroll"><table className="orders-table plush-charm-orders-table"><thead><tr><th>{t("Order ID")}</th><th>{t("Meaningful Message")}</th><th>{t("Character")}</th><th>{t("ID Website Link")}</th><th>{t("Customer Name")}</th><th>{t("Phone Number")}</th><th>{t("Status")}</th><th>{t("View")}</th></tr></thead><tbody>{plushCharmOrders.map((order) => {
          const messageLink = meaningfulMessageLink(order);
          const downloadName = meaningfulMessageDownloadName(order);
          const link = certificateLink(order);
          return <tr key={order.id} className="plush-charm-row"><td><strong>{orderLabel(order)}</strong><OrderMarkers order={order} manualOrders={manualOrders} /></td><td>{messageLink ? <a href={messageLink} download={downloadName} target={downloadName ? undefined : "_blank"} rel="noreferrer">{downloadName ? t("Download message") : t("Open message")}</a> : "-"}</td><td><strong>{displayedCharacter(order) || "-"}</strong></td><td className="certificate-cell">{link ? <a href={link} target="_blank" rel="noreferrer">{certificateLink(order, false)}</a> : "-"}</td><td><strong>{order.customerName || "-"}</strong></td><td>{order.phone || "-"}</td><td><StatusPill status={order.status} /></td><td><button className="view-button" onClick={() => setSelectedId(order.id)}>{t("View")}</button></td></tr>;
        })}</tbody></table>{!plushCharmOrders.length && <div className="empty"><strong>{t("No Plush Charm orders found")}</strong><p>{t("Try another search or status filter.")}</p></div>}</div>
        <div className="table-footer">{t("Showing") + " "}{plushCharmOrders.length} {" " + t("of") + " "}{orders.filter(isPlushCharm).length} {" " + t("Plush Charm orders")}</div>
        {hasMoreOrderSummaries && <div ref={orderSummaryLoadMoreSentinel} className="table-footer"><button className="button secondary small" type="button" disabled={loadingMoreOrderSummaries} onClick={() => void loadNextOrderSummaries()}>{loadingMoreOrderSummaries ? t("Loading more orders...") : t("Load next 100 orders")}</button></div>}
      </section>}
      {view === "shopify_app" && session.role === "admin" && <ShopifyAppWorkspace sessionToken={session.token} />}
      {workspace === "batch_fulfilment" && <BatchFulfilmentWorkspace onPrintSpeakerTags={async rows => { await printSpeakerTags(rows); }} token={session.token} initialBatchId={activeBatchId} onOrdersChanged={() => loadSharedData()} onPrint={batchOrders => printPackingSlips("both", batchOrders)} onEnvelopes={printEnvelopes} onNfc={writeCertificateLinkToNfc} onStartNfc={startNfcHelper} certificateFor={certificateLink} onOpenOrder={async order => { const full = await fetchSharedOrderById(order.id); if (!full) throw new Error("Order could not be loaded. Try again."); setBatchSelectedOrder(full); hydratedOrderIds.current.add(full.id); setSelectedId(full.id); }} />}
      {view === "social_media_manager" && session.role === "admin" && <SocialMediaManager token={session.token} />}
      {workspace === "production_tracking" && (session.role === "admin" || session.role === "staff") && (view === "production_speakers" ? <SpeakerWorkspace token={session.token} /> : view === "production_scanner" ? <ProductionScannerWorkspace token={session.token} orders={orders} audioSourceFor={meaningfulMessageLink} /> : view === "production_orders" ? <ProductionOrderTracking token={session.token} onOpenOrder={async order=>{const full=await fetchSharedOrderById(order.id);if(!full)throw new Error("Order could not be loaded.");hydratedOrderIds.current.add(full.id);setBatchSelectedOrder(full);setSelectedId(full.id);}}/> : view === "production_batches" ? <ProductionTrackingWorkspace onPrintSpeakerTags={printSpeakerTags} onOpenScanner={()=>setView("production_scanner")} screen={view === "production_batches" ? "manage" : "today"} onScreenChange={screen => setView(screen === "manage" ? "production_batches" : "production_tracking")} token={session.token} admin={session.role === "admin"} onPrint={orders => printPackingSlips("both", orders, false)} onOpenOrder={async order => { const full = await fetchSharedOrderById(order.id); if (!full) throw new Error("Order could not be loaded."); hydratedOrderIds.current.add(full.id); setBatchSelectedOrder(full); setSelectedId(full.id); }} /> : <DailyProductionAssistant token={session.token} admin={session.role === "admin"} importPanel={<><p>TikTok orders arrive automatically. Finish their voice and plushie details below. <button className="button secondary" onClick={() => setView("import")}>Open CSV import</button></p><TikTokCustomisationQueue onDirtyChange={setProductionCustomisationDirty} orders={orders.filter(order => order.status === "awaiting_customisation" && order.salesChannel === "tiktok")} onSave={updateOrder} onFinish={order => setStatus(order, "new_order", true)} /></>} importDirty={productionCustomisationDirty} production={(onCycleComplete,reviewPreparedOrders,draftId)=><ProductionTrackingWorkspace onPrintSpeakerTags={printSpeakerTags} draftId={draftId} reviewPreparedOrders={reviewPreparedOrders} onOpenScanner={()=>setView("production_scanner")} assistant onCycleComplete={onCycleComplete} screen="today" onScreenChange={screen => setView(screen === "manage" ? "production_batches" : "production_tracking")} token={session.token} admin={session.role === "admin"} onPrint={orders => printPackingSlips("both", orders, false)} onOpenOrder={async order => { const full = await fetchSharedOrderById(order.id); if (!full) throw new Error("Order could not be loaded."); hydratedOrderIds.current.add(full.id); setBatchSelectedOrder(full); setSelectedId(full.id); }} />}/>)}
      {workspace === "audio_scanner" && session.role === "admin" && <AudioScannerWorkspace orders={orders} audioSourceFor={meaningfulMessageLink} />}

      {workspace === "marketing" && session.role === "admin" && <MarketingUgcWorkspace token={session.token} orders={orders} />}
      {workspace === "creator" && session.role === "admin" && <CreatorSheetLink token={session.token} />}
      {workspace === "creator" && (session.role === "admin" || session.role === "creator") && <CreatorProgramWorkspacePage
        view={view}
        session={session}
        accounts={accounts}
        creatorProfiles={creatorProfiles}
        creatorCommissions={creatorCommissions}
        creatorPayouts={creatorPayouts}
        orders={orders}
        onCreateAccount={async (account, password) => {
          await createDashboardAccount(session.token, account, password);
          const refreshedAccounts = await fetchDashboardAccounts(session.token);
          setAccounts(refreshedAccounts);
          return refreshedAccounts;
        }}
        onUpdateAccount={async (account, password) => {
          await updateDashboardAccount(session.token, account, password);
          const refreshedAccounts = await fetchDashboardAccounts(session.token);
          setAccounts(refreshedAccounts);
          await loadCreatorData();
        }}
        onDeleteAccount={async (accountId) => {
          await deleteDashboardAccount(session.token, accountId);
          const refreshedAccounts = await fetchDashboardAccounts(session.token);
          setAccounts(refreshedAccounts);
          await loadCreatorData();
        }}
        onSaveProfile={async (profile) => {
          await saveCreatorProfile(session.token, profile);
          await syncCreatorCommissions();
          await loadCreatorData();
        }}
        onUpdateCommission={async (commission) => {
          await updateCreatorCommissionStatus(session.token, commission);
          await loadCreatorData();
        }}
        onSavePayoutInfo={async (profile) => {
          await saveCreatorPayoutInfo(session.token, profile);
          await loadCreatorData();
        }}
        onSavePayout={async (payout) => {
          await saveCreatorPayout(session.token, payout);
          await loadCreatorData();
        }}
        onSyncLocalFreeCreatorSamples={() => syncLocalFreeCreatorSamples(session.token)}
      />}

      {workspace === "content" && session.role === "admin" && <ContentPlanWorkspacePage
        view={view}
        items={contentPlanItems}
        form={contentPlanForm}
        ideas={contentIdeas}
        ideaForm={contentIdeaForm}
        onFormChange={(patch) => setContentPlanForm((current) => ({ ...current, ...patch }))}
        onIdeaFormChange={(patch) => setContentIdeaForm((current) => ({ ...current, ...patch }))}
        onSave={saveContentPlan}
        onTogglePosted={toggleContentPosted}
        onDelete={removeContentPlan}
        onAddIdeaReference={addIdeaReference}
        onRemoveIdeaReference={removeIdeaReference}
        onSaveIdea={saveContentIdeaItem}
        onDeleteIdea={removeContentIdea}
        onMoveIdeaToPlanned={moveContentIdeaToPlanned}
      />}

      {workspace === "fulfilment" && view !== "import" && view !== "tiktok_shop" && view !== "packing_slips" && view !== "shirt_customisation" && view !== "print_envelope" && view !== "nfc_card" && view !== "history" && view !== "settings" && view !== "stock" && view !== "sales_report" && <>
        {view === "orders" && <section className="stats">
          <Stat label={t("Active orders")} value={counts.total} color="navy" />
          <Stat label={t("Uploading audio")} value={counts.voice} color="orange" />
          <Stat label={t("Sent for sewing")} value={counts.production} color="blue" />
          <article className="stat green selectable-stat"><select aria-label={t("Choose fourth dashboard status")} value={dashboardStatus} onChange={(event) => setDashboardStatus(event.target.value as OrderStatus | "total")}>{dashboardSelectableStatuses.map((option) => <option key={option.value} value={option.value}>{t(option.label)}</option>)}</select><strong>{counts.selected}</strong></article>
          <article className="stat red selectable-stat"><select aria-label={t("Choose fifth dashboard status")} value={dashboardStatusTwo} onChange={(event) => setDashboardStatusTwo(event.target.value as OrderStatus | "total")}>{dashboardSelectableStatuses.map((option) => <option key={option.value} value={option.value}>{t(option.label)}</option>)}</select><strong>{counts.selectedTwo}</strong></article>
        </section>}

        {view === "orders" && <section className="card fulfilment-date-range">
          <div className="fulfilment-date-range-heading">
            <div><strong>{t("Orders by date range")}</strong><span>{t("Choose dates to filter the order list and compare sales channels.")}</span></div>
            <div className="fulfilment-date-inputs">
              <label>{t("From")}<input type="date" value={fulfilmentStartDate} onChange={(event) => setFulfilmentStartDate(event.target.value)} /></label>
              <label>{t("To")}<input type="date" value={fulfilmentEndDate} onChange={(event) => setFulfilmentEndDate(event.target.value)} /></label>
              <button className="button secondary" type="button" disabled={!fulfilmentStartDate && !fulfilmentEndDate} onClick={() => { setFulfilmentStartDate(""); setFulfilmentEndDate(""); }}>{t("Clear")}</button>
            </div>
          </div>
          <div className="fulfilment-channel-sales">
            <article className="shopify"><span>{t("Shopify")}</span><strong>{fulfilmentDateRangeSales.shopify.count} {" " + t("sales")}</strong><small>{formatMoney(fulfilmentDateRangeSales.shopify.sales)}</small></article>
            <article className="tiktok"><span>{t("TikTok Shop")}</span><strong>{fulfilmentDateRangeSales.tiktok.count} {" " + t("sales")}</strong><small>{formatMoney(fulfilmentDateRangeSales.tiktok.sales)}</small></article>
            <article className="total"><span>{t("Total")}</span><strong>{fulfilmentDateRangeSales.shopify.count + fulfilmentDateRangeSales.tiktok.count} {" " + t("sales")}</strong><small>{formatMoney(fulfilmentDateRangeSales.shopify.sales + fulfilmentDateRangeSales.tiktok.sales)}</small></article>
          </div>
        </section>}

        {view === "orders" && session.role === "admin" && <>
          <div className="reporting-header">
            <div><strong>{t("Sales reporting")}</strong><span>{reportingOrders.length} {" " + t("order records")}</span></div>
            <div className="range-tabs">
              {salesRanges.map(({ value, label }) => <button key={value} className={salesRange === value ? "active" : ""} onClick={() => setSalesRange(value)}>{t(label)}</button>)}
            </div>
          </div>
          <section className="sales-stats">
            <MoneyStat label={t("Total sales")} value={sales.gross} tone="sales" />
            <SelectableMoneyStat label={t("Collected from")} value={sales[collectedMetric]} tone="transfer" selected={collectedMetric} onChange={(value) => setCollectedMetric(value as CollectedMetric)} options={Object.entries(collectedMetricLabels)} />
            <SelectableMoneyStat label={t("Discount")} value={sales[discountMetric]} tone="discount" selected={discountMetric} onChange={(value) => setDiscountMetric(value as DiscountMetric)} options={Object.entries(discountMetricLabels)} />
            <SelectableMoneyStat label={t("Fees")} value={sales[feeMetric]} tone="fees" selected={feeMetric} onChange={(value) => setFeeMetric(value as FeeMetric)} options={Object.entries(feeMetricLabels)} />
            <MoneyStat label={t("Total cash after fees")} value={sales.collected} tone="collected" />
          </section>
        </>}

        {view !== "fulfilment" && <section className="card orders-card adaptive-orders-card">
          <div className="table-layout-toolbar"><button className="button secondary small" onClick={() => setLayoutEditorView("orders")}>{t("Layout settings")}</button></div>
          <div className="toolbar queue-toolbar">
            <div className="toolbar-row toolbar-filter-row"><OrderSearch value={query} onChange={setQuery} placeholder={t("Search order, customisation ID, customer, phone, tracking or influencer code...")} /><SourceFilterSelect value={sourceFilter} onChange={setSourceFilter} influencerOnly={view === "orders" && influencerOnly} onInfluencerChange={view === "orders" ? setInfluencerOnly : undefined} /><SortControls sortKey={sortKey} direction={sortDirection} onKey={setSortKey} onDirection={setSortDirection} /></div>
            <div className="toolbar-row queue-status-row"><StatusFilterPills value={statusFilter} onChange={setStatusFilter} /></div>
            <div className="toolbar-row toolbar-action-row"><button className="button primary" disabled={!batchSelectionReady} title={t("Select up to 200 New Order or Uploading Audio orders.")} onClick={() => setAssigningBatch(true)}>{t("Move to Batch Fulfilment")}</button>{view === "orders" && <button className="button secondary" disabled={!selectedShopifyOrderCount || Boolean(refreshingOrderNumber)} onClick={bulkRefreshShopifyOrders}>{refreshingOrderNumber === "bulk" ? t("Refreshing...") : `Refresh ${selectedShopifyOrderCount} Shopify`}</button>}{view === "orders" && <button className="button secondary" disabled={!selectedTikTokOrderCount || Boolean(refreshingOrderNumber)} onClick={bulkRefreshTikTokOrders}>{refreshingOrderNumber === "tiktok-bulk" ? t("Syncing...") : `Sync ${selectedTikTokOrderCount} TikTok`}</button>}{view === "orders" && <button className="button primary" disabled={!selectedOrders.length} onClick={bulkMoveNext}>{t("Move") + " "}{selectedOrders.length} {" " + t("to next status")}</button>}{session.role === "admin" && <button className="button danger" disabled={!selectedOrders.length || removingOrders} onClick={() => deleteOrders(selectedOrders)}>{t("Delete")}</button>}{view === "fulfilled" && <button className="button secondary" onClick={downloadFulfilled}>{t("Export CSV")}</button>}</div>
          </div>
          {session.role === "admin" && <TikTokShippingPanel orders={orders.filter(order => selectedOrders.includes(order.id))} token={session.token} onChanged={() => loadSharedData(false)} onPrint={rows => printPackingSlips("both", rows, false)} />}
          <div className="queue-results">{filtered.length ? queueResults("orders") : <div className="empty"><strong>{t("No orders found")}</strong><p>{t("Try another search or status filter.")}</p></div>}</div>
          <div className="table-footer">{t("Showing") + " "}{filtered.length} {" " + t("of") + " "}{view === "fulfilled" ? orders.filter((order) => order.status === "shipped").length : orders.length} {" " + t("orders")}</div>
          {hasMoreOrderSummaries && <div ref={orderSummaryLoadMoreSentinel} className="table-footer"><button className="button secondary small" type="button" disabled={loadingMoreOrderSummaries} onClick={() => void loadNextOrderSummaries()}>{loadingMoreOrderSummaries ? t("Loading more orders...") : t("Load next 100 orders")}</button></div>}
        </section>}

        {assigningBatch && <BatchAssignment token={session.token} orderIds={selectedOrders} onClose={() => setAssigningBatch(false)} onAssigned={id => { setAssigningBatch(false); setSelectedOrders([]); setActiveBatchId(id); setView("batch_fulfilment"); void loadSharedData(); }} />}
        {view === "fulfilment" && <section className="card orders-card adaptive-orders-card">
          <div className="table-layout-toolbar"><button className="button secondary small" onClick={() => setLayoutEditorView("fulfilment")}>{t("Layout settings")}</button></div>
          <div className="toolbar queue-toolbar">
            <div className="toolbar-row toolbar-filter-row"><OrderSearch value={query} onChange={setQuery} placeholder={t("Search order, customisation ID, customer, phone, tracking or influencer code...")} /><SourceFilterSelect value={sourceFilter} onChange={setSourceFilter} influencerOnly={influencerOnly} onInfluencerChange={setInfluencerOnly} /><SortControls sortKey={sortKey} direction={sortDirection} onKey={setSortKey} onDirection={setSortDirection} /></div>
            <div className="toolbar-row queue-status-row"><StatusFilterPills value={statusFilter} onChange={setStatusFilter} /></div>
            <div className="toolbar-row toolbar-action-row"><button className="button primary" disabled={!batchSelectionReady} title={t("Select up to 200 New Order or Uploading Audio orders.")} onClick={() => setAssigningBatch(true)}>{t("Move to Batch Fulfilment")}</button><button className="button primary" disabled={!selectedOrders.length} onClick={bulkMoveNext}>{t("Move") + " "}{selectedOrders.length} {" " + t("to next status")}</button>{session.role === "admin" && <button className="button danger" disabled={!selectedOrders.length || removingOrders} onClick={() => deleteOrders(selectedOrders)}>{t("Delete")}</button>}</div>
          </div>
          <div className={`nfc-helper-panel ${nfcHelperStatus}`}>
            <div>
              <strong>{t("Windows NFC Helper")}</strong>
              <span>{nfcHelperStatus === "running" ? t("Ready. Click Write beside an order, then tap an NFC card.") : nfcHelperStatus === "checking" ? t("Checking local helper...") : nfcHelperStatus === "starting" ? t("Opening helper...") : t("Start the helper before writing NFC cards from this browser.")}</span>
            </div>
            <div className="nfc-helper-actions">
              <a className="button primary small" href="meaningful-nfc-helper://start" onClick={startNfcHelper}>{t("Start NFC Helper")}</a>
              <a className="button secondary small" href="/downloads/meaningful-plushies-nfc-helper.zip" download>{t("Download NFC Helper")}</a>
              <button className="button secondary small" type="button" onClick={() => void checkNfcHelper()}>{t("Check helper")}</button>
              <small>{t("New computer? Download the ZIP, extract all files, then run install-windows-nfc-protocol.bat once.")}</small>
            </div>
          </div>
          <div className="queue-results">{filtered.length ? queueResults("fulfilment") : <div className="empty"><strong>{t("No fulfilment orders found")}</strong><p>{t("Try another search or status filter.")}</p></div>}</div>
          <div className="table-footer">{t("Showing") + " "}{filtered.length} {" " + t("of") + " "}{orders.length} {" " + t("orders")}</div>
          {hasMoreOrderSummaries && <div ref={orderSummaryLoadMoreSentinel} className="table-footer"><button className="button secondary small" type="button" disabled={loadingMoreOrderSummaries} onClick={() => void loadNextOrderSummaries()}>{loadingMoreOrderSummaries ? t("Loading more orders...") : t("Load next 100 orders")}</button></div>}
        </section>}
      </>}

      {view === "nfc_card" && <section className="nfc-card-page"><NfcCardWorkspace token={session.token} admin={session.role === "admin"} onStartNfc={startNfcHelper} /><details><summary>Legacy card tools — unlock existing cards</summary>
        <div className="card hero-card">
          <span>{t("NFC CARD")}</span>
          <h2>{t("Unlock password-protected NFC cards")}</h2>
          <p>{t("For new cards, click Unlock card and hold the card on the reader. The system enters the password automatically. Older cards still need their original password.")}</p>
        </div>
        <div className="card nfc-unlock-card">
          <div className={`nfc-helper-panel ${nfcHelperStatus}`}>
            <div>
              <strong>{t("Windows NFC Helper")}</strong>
              <span>{nfcHelperStatus === "running" ? t("Ready. Click Unlock card, then hold the card on the reader.") : nfcHelperStatus === "checking" ? t("Checking local helper...") : nfcHelperStatus === "starting" ? t("Opening helper...") : t("Start the helper before unlocking cards from this browser.")}</span>
            </div>
            <div className="nfc-helper-actions">
              <a className="button primary small" href="meaningful-nfc-helper://start" onClick={startNfcHelper}>{t("Start NFC Helper")}</a>
              <a className="button secondary small" href="/downloads/meaningful-plushies-nfc-helper.zip" download>{t("Download NFC Helper")}</a>
              <button className="button secondary small" type="button" onClick={() => void checkNfcHelper()}>{t("Check helper")}</button>
            </div>
          </div>
          <div className="nfc-unlock-form">
            <label><input type="checkbox" checked={nfcLegacyUnlock} onChange={event => setNfcLegacyUnlock(event.target.checked)} />{t("Older card — use original password")}</label>{nfcLegacyUnlock && <label>{t("Original NFC card password")}<input type="password" autoComplete="off" value={nfcUnlockPassword} onChange={(event) => setNfcUnlockPassword(event.target.value)} placeholder={t("Example: 1486")} /></label>}
            <button className="button primary" type="button" disabled={nfcUnlocking || (nfcLegacyUnlock && !nfcUnlockPassword.trim())} onClick={unlockNfcCard}>{nfcUnlocking ? t("Unlocking...") : t("Unlock card")}</button>
          </div>
          <div className="helper-note">
            <strong>{t("Tip")}</strong>
            <p>{t("Older cards: use the last four letters or digits of the full original order number. After unlocking, write the card again to switch it to the system password.")}</p>
          </div>
        </div>
      </details></section>}

      {view === "shirt_customisation" && <ShirtCustomisationWorkspace token={session.token} />}
          {view === "packing_slips" && <section className="packing-page">
        <div className="packing-controls card">
          <div className="packing-manual"><div><h3>{t("Speaker tags")}</h3><p>{t("20 × 10 mm labels: order number on top, chosen character underneath. Print at actual size (100%).")}</p></div><button type="button" className="button secondary" disabled={!packingOrders.length || Boolean(documentTask)} onClick={() => void printSpeakerTags()}>{t("Print speaker tags")}</button></div>
          <div className="packing-manual"><div><h2>{t("Choose orders to print")}</h2><p>{t("Enter order IDs separated by commas or spaces, or select orders from the list below.")}</p></div><div className="manual-entry"><input value={manualOrderIds} onChange={(event) => setManualOrderIds(event.target.value)} onKeyDown={(event) => event.key === "Enter" && selectManualOrders()} placeholder={t("Example: 1359, 1360, 1361")} /><button className="button primary" onClick={selectManualOrders}>{t("Add order IDs")}</button></div></div>
          <div className="shipping-label-import"><div><h3>{t("Import shipping-label PDF")}</h3><p>{t("J&T Shopify labels pair from the Remark order number; TikTok labels pair from the top-left Order ID.")}</p></div><FileDropZone accept="application/pdf,.pdf" title={shippingLabelImporting ? t("Importing labels...") : t("Drop label PDF or open files")} description={shippingLabelSummary || t("Each paired label prints immediately after its packing slip.")} onFile={(file) => void importShippingLabels(file)} className="compact-file-drop" /></div>
          <div className="packing-list-header"><div><strong>{t("Available orders")}</strong><span>{t("Order number, descending")}</span></div><SourceFilterSelect value={sourceFilter} onChange={setSourceFilter} /><select value={packingProductFilter} aria-label={t("Product type")} onChange={(event) => setPackingProductFilter(event.target.value as PackingProductFilter)}><option value="all">{t("All product types")}</option><option value="classic_plushies">{t("Classic plushies")}</option><option value="plush_charms">{t("Plush charms only")}</option></select><select value={packingStatusFilter} onChange={(event) => setPackingStatusFilter(event.target.value as "all" | OrderStatus)}><option value="all">{t("All statuses")}</option>{orderStatuses.map((status) => <option key={status} value={status}>{t(statusLabels[status])}</option>)}</select><div className="packing-list-actions"><button onClick={() => setPackingSelection((current) => [...new Set([...current, ...packingAvailableOrders.map((order) => order.id)])])}>{t("Select shown")}</button><button onClick={() => setPackingSelection([])}>{t("Clear")}</button></div></div>
          <VirtualPackingList items={packingAvailableOrders} label={t("Available orders")} resetKey={JSON.stringify([sourceFilter, packingProductFilter, packingStatusFilter])} renderItem={(order) => <label title={`${orderLabel(order)} | ${order.plushName || ""} | ${order.customerName}`} key={order.id} className={isPlushCharm(order) ? "plush-charm-packing-order" : ""}><input type="checkbox" checked={packingSelection.includes(order.id)} onChange={() => setPackingSelection((current) => current.includes(order.id) ? current.filter((id) => id !== order.id) : [...current, order.id])} /><div><strong>{orderLabel(order)} | {order.plushName || t("Unnamed plushie")}</strong><span>{order.customerName} | {displayedCharacter(order) || t("No character")}</span><OrderMarkers order={order} manualOrders={manualOrders} /></div><StatusPill status={order.status} /></label>} />
        </div>
        <div className="packing-preview"><div className="preview-heading"><div><h2>{t("A6 print preview")}</h2><p>{t("Every order is paired with either its actual shipping label or a clear manual-label instruction page.")}</p></div><span>{packingOrders.length} {" " + t("selected")}</span></div>{packingOrders.length ? <div className="slip-grid">{packingOrders.map((order) => <Fragment key={order.id}><PackingSlip order={order} manualOrders={manualOrders} /><ShippingLabelPage order={order} manualOrders={manualOrders} /></Fragment>)}</div> : <div className="preview-empty"><strong>{t("No orders selected")}</strong><p>{t("Enter order IDs or tick orders from the list.")}</p></div>}</div>
      </section>}

      {view === "print_envelope" && <section className="envelope-page">
        <div className="envelope-controls card no-envelope-print">
          <div className="packing-manual"><div><h2>{t("Choose orders to print")}</h2><p>{t("Enter order IDs, choose a stage, or select every order shown in that stage.")}</p></div><div className="manual-entry"><input value={manualEnvelopeIds} onChange={(event) => setManualEnvelopeIds(event.target.value)} onKeyDown={(event) => event.key === "Enter" && selectManualEnvelopeOrders()} placeholder={t("Example: 1402, 1403, 1404")} /><button className="button primary" onClick={selectManualEnvelopeOrders}>{t("Add order IDs")}</button></div></div>
          <div className="canva-connection connected"><div><strong>{t("Envelope print settings")}</strong><span>{t("Font, size, spacing, and text box placement are managed in Settings / Print Settings.")}</span></div><button className="view-button" onClick={() => setView("settings")}>{t("Open settings")}</button></div>
          <div className="packing-list-header"><div><strong>{t("Available orders")}</strong><span>{t("Order number, descending")}</span></div><SourceFilterSelect value={sourceFilter} onChange={setSourceFilter} /><select value={envelopeStatusFilter} onChange={(event) => setEnvelopeStatusFilter(event.target.value as "all" | OrderStatus)}><option value="all">{t("All statuses")}</option>{orderStatuses.map((status) => <option key={status} value={status}>{t(statusLabels[status])}</option>)}</select><div className="packing-list-actions"><button onClick={() => setEnvelopeSelection((current) => [...new Set([...current, ...envelopeAvailableOrders.map((order) => order.id)])])}>{t("Select shown")}</button><button onClick={() => setEnvelopeSelection([])}>{t("Clear")}</button></div></div>
          <div className="packing-order-list">{envelopeAvailableOrders.map((order) => { const selectedIndex = envelopeSelection.indexOf(order.id); return <label key={order.id}><input type="checkbox" checked={selectedIndex >= 0} onChange={() => setEnvelopeSelection((current) => current.includes(order.id) ? current.filter((id) => id !== order.id) : [...current, order.id])} /><div><strong>{orderLabel(order)} | {(order.plushName || "Unnamed plushie").toUpperCase()}</strong><span>{order.customerName || t("No customer")} | {order.character || t("No character")}</span></div>{selectedIndex >= 0 ? <b className="envelope-order-position">{selectedIndex + 1}</b> : <StatusPill status={order.status} />}</label>; })}</div>
        </div>
        <div className="envelope-preview"><div className="preview-heading"><div><h2>{t("A4 page order")}</h2><p>{t("Two names are placed on each page using your uploaded font and envelope settings.")}</p></div><span>{envelopePages.length} {" " + t("pages")}</span></div>{envelopePages.length ? <div className="envelope-sheet-list">{envelopePages.map((pageSlots, index) => <EnvelopeSheet key={index} pageNumber={index + 1} slots={pageSlots} slotOffset={index * 2} settings={envelopePrintSettings} onManualNameChange={updateManualEnvelopeName} />)}</div> : <div className="preview-empty"><strong>{t("No orders selected")}</strong><p>{t("Choose orders from the list to build the envelope pages.")}</p></div>}</div>
      </section>}

      {view === "sales_report" && session.role === "admin" && <section className="sales-report-page">
        <div className="report-controls card no-print"><div><label>{t("From")}<input type="date" value={reportStartDate} onChange={(event) => setReportStartDate(event.target.value)} /></label><label>{t("To")}<input type="date" value={reportEndDate} onChange={(event) => setReportEndDate(event.target.value)} /></label><label>{t("Sales source")}<SourceFilterSelect value={reportSourceFilter} onChange={setReportSourceFilter} /></label></div><div><button className="button secondary" onClick={() => setReportSelectedOrders(dateFilteredReportRows.map((row) => row.orderNumber))}>{t("Select shown")}</button><button className="button secondary" onClick={() => setReportSelectedOrders([])}>{t("Use all matching")}</button><button className="button primary" onClick={() => printView("print-sales-report")}>{t("Print / Save PDF")}</button></div></div>
        <div className="report-selection card no-print"><div className="report-selection-heading"><strong>{t("Choose individual orders")}</strong><span>{reportSelectedOrders.length ? `${reportSelectedOrders.length} selected` : t("All orders matching the dates are included")}</span></div><div>{dateFilteredReportRows.map((row) => <label key={row.orderNumber}><input type="checkbox" checked={reportSelectedOrders.includes(row.orderNumber)} onChange={() => setReportSelectedOrders((current) => current.includes(row.orderNumber) ? current.filter((number) => number !== row.orderNumber) : [...current, row.orderNumber])} /><span>#{row.orderNumber}</span><small>{formatDate(row.orderDate)} | {row.customerName}</small></label>)}</div></div>
        <section className="sales-report-print card">
          <div className="report-title"><div><p>{t("MEANINGFUL PLUSHIES")}</p><h2>{t("Sales Report")}</h2><span>{reportStartDate || t("All dates")}{reportEndDate ? ` to ${reportEndDate}` : ""}</span></div><div><strong>{visibleReportRows.length}</strong><span>{t("orders")}</span></div></div>
          <div className="report-summary"><div><span>{t("Sale price")}</span><strong>{formatMoney(reportTotals.sales)}</strong></div><div><span>{t("Discounts")}</span><strong>{formatMoney(reportTotals.discounts)}</strong></div><div><span>{t("Processor fees")}</span><strong>{formatMoney(reportTotals.processingFees)}</strong></div><div><span>{t("Shopify fees")}</span><strong>{formatMoney(reportTotals.shopifyFees)}</strong></div><div><span>{t("Total fees")}</span><strong>{formatMoney(reportTotals.fees)}</strong></div><div><span>{t("Cash after fees")}</span><strong>{formatMoney(reportTotals.cash)}</strong></div></div>
          <section className="report-character-sales"><div><strong>{t("Characters sold")}</strong><span>{t("Based on the orders currently included in this report.")}</span></div><div className="report-character-sales-grid">{reportCharacterSales.map(([character, count]) => <article key={character}><span>{character}</span><strong>{count}</strong><small>{t("sold")}</small></article>)}{!reportCharacterSales.length && <p>{t("No character data in the selected orders.")}</p>}</div></section>
          <div className="table-scroll"><table className="orders-table report-table"><thead><tr><th>{t("Order")}</th><th>{t("Date")}</th><th>{t("Customer")}</th><th>{t("Character")}</th><th>{t("Speaker")}</th><th>{t("Payment")}</th><th>{t("Sale price")}</th><th>{t("Discount")}</th><th>{t("Processor fee")}</th><th>{t("Shopify fee")}</th><th>{t("Cash after fees")}</th></tr></thead><tbody>{visibleReportRows.map((row) => <tr key={row.orderNumber}><td><strong>#{row.orderNumber}</strong></td><td>{formatDate(row.orderDate)}</td><td>{row.customerName || "-"}</td><td>{row.characters.join(", ") || "-"}</td><td>{row.voiceLengths.map((length) => `${length}s`).join(", ") || "-"}</td><td>{row.paymentProcessor}</td><td>{formatMoney(row.salePrice)}</td><td>{formatMoney(row.totalDiscount)}</td><td>{formatMoney(row.processingFee)}</td><td>{formatMoney(row.shopifyFee)}</td><td><strong>{formatMoney(row.cashAfterFees)}</strong></td></tr>)}</tbody></table></div>
          {!visibleReportRows.length && <div className="empty"><strong>{t("No orders in this report")}</strong><p>{t("Choose orders or adjust the date range.")}</p></div>}
        </section>
      </section>}

      {view === "stock" && session.role === "admin" && <section className="stock-page">
        <div className="stock-grid">{stock.characters.map((item) => <article className="stock-card card" key={item.name}><span>{item.name}</span><strong>{item.remaining}</strong><p>{item.sold} {" " + t("sold from") + " "}{item.initial} {" " + t("initial stock")}</p></article>)}</div>
        <section className="card voice-stock"><div><span>{t("Shared voice inventory")}</span><strong>{stock.voiceRemaining}</strong><p>{stock.voiceSold} {" " + t("total sold from") + " "}{stock.voiceInitial} {" " + t("initial stock")}</p></div><div className="voice-breakdown">{stock.voices.map((voice) => <article key={voice.length}><strong>{voice.sold}</strong><span>{voice.length}{t("s sold")}</span></article>)}</div></section>
      </section>}

      {view === "history" && session.role === "admin" && <section className="history-page card"><div className="history-page-header"><div><h2>{t("Activity history")}</h2><p>{t("Every recorded import, edit, status change, print, and deletion.")}</p></div><span>{historyEvents.length} {" " + t("actions")}</span></div><div className="activity-list">{historyEvents.map((event) => <article key={event.id}><div className="activity-icon"><Icon name="history" /></div><div><strong>{event.action}</strong><p>{event.detail}</p><span>{event.orderNumber ? `Order #${event.orderNumber} | ` : ""}{event.actor} | {formatDate(event.createdAt, true)}</span></div></article>)}{!historyEvents.length && <div className="empty"><strong>{t("No activity recorded yet")}</strong><p>{t("New actions will appear here.")}</p></div>}</div></section>}

      {view === "meta_capi" && session.role === "admin" && <section className="settings-page card meta-capi-page">
        <div className="settings-heading"><div><h2>{t("Ads tracking settings")}</h2><p>{t("Save the Meta Pixel ID here, then use server-side Meta CAPI to check whether purchase tracking is working. Other tracking notes can live here too.")}</p></div><span>{metaCapiLogs.length} {" " + t("logs")}</span></div>
        <div className="meta-capi-grid">
          <article className={`meta-capi-status ${metaCapiEnvironment.pixelConfigured ? "ready" : "missing"}`}><span>{t("Pixel ID")}</span><strong>{metaCapiEnvironment.pixelConfigured ? metaCapiSettings.pixelId || t("Configured in Vercel") : t("Missing")}</strong><p>{t("Pixel ID can be saved here. Vercel env is still supported.")}</p></article>
          <article className={`meta-capi-status ${metaCapiEnvironment.tokenConfigured ? "ready" : "missing"}`}><span>{t("Access token")}</span><strong>{metaCapiEnvironment.tokenConfigured ? metaCapiEnvironment.tokenMasked : t("Missing")}</strong><p>{t("Add `META_CAPI_ACCESS_TOKEN` in Vercel.")}</p></article>
          <article className={`meta-capi-status ${metaCapiEnvironment.testEventCodeConfigured || metaCapiSettings.testEventCode ? "ready" : ""}`}><span>{t("Test events")}</span><strong>{metaCapiEnvironment.testEventCodeConfigured || metaCapiSettings.testEventCode ? t("Ready") : t("Optional")}</strong><p>{t("Use this while checking Meta Events Manager.")}</p></article>
        </div>
        <div className="meta-capi-panels">
          <section className="meta-capi-panel">
            <h3>{t("Tracking setup")}</h3>
            <label>{t("Meta Pixel ID")}<input value={metaCapiSettings.pixelId} onChange={(event) => setMetaCapiSettings((current) => ({ ...current, pixelId: event.target.value.replace(/[^\d]/g, "") }))} placeholder={t("Example: 123456789012345")} /></label>
            <label className="meta-capi-toggle"><input type="checkbox" checked={metaCapiSettings.browserPixelEnabled} onChange={(event) => setMetaCapiSettings((current) => ({ ...current, browserPixelEnabled: event.target.checked }))} /><span>{t("Browser Pixel is installed on Shopify")}</span></label>
            <label>{t("Tracking notes")}<textarea value={metaCapiSettings.trackingNotes} onChange={(event) => setMetaCapiSettings((current) => ({ ...current, trackingNotes: event.target.value }))} placeholder={t("Example: Pixel installed through Shopify customer events. TikTok tracking not connected yet.")} /></label>
            <p className="meta-capi-help">{t("The Pixel ID is safe to save here. Access tokens stay in Vercel because they are private keys.")}</p>
          </section>
          <section className="meta-capi-panel">
            <h3>{t("Server purchase event rules")}</h3>
            <label className="meta-capi-toggle"><input type="checkbox" checked={metaCapiSettings.enabled} onChange={(event) => setMetaCapiSettings((current) => ({ ...current, enabled: event.target.checked }))} /><span>{t("Enable Meta CAPI purchase tracking")}</span></label>
            <label>{t("Send mode")}<select value={metaCapiSettings.purchaseMode} onChange={(event) => setMetaCapiSettings((current) => ({ ...current, purchaseMode: event.target.value as MetaCapiSettings["purchaseMode"] }))}><option value="manual_only">{t("Only RM0/manual-payment Shopify orders")}</option><option value="all">{t("All Shopify purchase orders")}</option><option value="disabled">{t("Disabled")}</option></select></label>
            <label>{t("Test event code")}<input value={metaCapiSettings.testEventCode} onChange={(event) => setMetaCapiSettings((current) => ({ ...current, testEventCode: event.target.value }))} placeholder={t("Optional Meta test event code")} /></label>
            <button className="button primary" disabled={metaCapiBusy === "save"} onClick={saveMetaCapiAdminSettings}>{metaCapiBusy === "save" ? t("Saving...") : t("Save Meta settings")}</button>
          </section>
          <section className="meta-capi-panel">
            <h3>{t("Test and retry")}</h3>
            <p>{t("Test events use fake order data. Retry sends real saved Shopify order numbers again and updates the order-level Meta status.")}</p>
            <div className="meta-capi-actions"><button className="button secondary" disabled={Boolean(metaCapiBusy)} onClick={() => runMetaCapiAction("test_purchase")}>{metaCapiBusy === "test_purchase" ? t("Sending...") : t("Test normal Shopify purchase")}</button><button className="button secondary" disabled={Boolean(metaCapiBusy)} onClick={() => runMetaCapiAction("test_whatsapp_purchase")}>{metaCapiBusy === "test_whatsapp_purchase" ? t("Sending...") : t("Test RM0/manual payment")}</button></div>
            <label>{t("Retry Shopify order numbers")}<textarea value={metaCapiRetryOrders} onChange={(event) => setMetaCapiRetryOrders(event.target.value)} placeholder={t("Example: 1468, 1469, 1470")} /></label>
            <button className="button primary" disabled={Boolean(metaCapiBusy) || !metaCapiRetryOrders.trim()} onClick={() => runMetaCapiAction("retry_orders")}>{metaCapiBusy === "retry_orders" ? t("Retrying...") : t("Retry selected orders")}</button>
          </section>
        </div>
        <div className="meta-capi-log-card">
          <div className="settings-heading compact"><div><h2>{t("Recent Meta events")}</h2><p>{t("Shows the last 100 server-side purchase attempts.")}</p></div><button className="button secondary" onClick={reloadMetaCapiStatus}>{t("Refresh logs")}</button></div>
          <div className="table-scroll"><table className="orders-table meta-capi-log-table"><thead><tr><th>{t("Date")}</th><th>{t("Order")}</th><th>{t("Status")}</th><th>{t("Value")}</th><th>{t("Event ID")}</th><th>{t("Response")}</th><th>{t("Error")}</th></tr></thead><tbody>{metaCapiLogs.map((log) => <tr key={log.id}><td>{formatDate(log.createdAt, true)}</td><td>{log.orderNumber || "-"}</td><td><span className={`meta-capi-log-status ${log.status}`}>{log.status.replace("_", " ")}</span></td><td>{formatMoney(log.value)}</td><td><code>{log.eventId}</code></td><td>{log.responseId || "-"}</td><td>{log.error || "-"}</td></tr>)}</tbody></table>{!metaCapiLogs.length && <div className="empty"><strong>{t("No Meta events yet")}</strong><p>{t("Run a test event or wait for a matching Shopify order.")}</p></div>}</div>
        </div>
      </section>}

      {layoutEditorView && <TableLayoutEditor layouts={tableLayouts} initialView={layoutEditorView} onSave={saveTableLayouts} onClose={() => setLayoutEditorView(null)} />}
      {view === "settings" && session.role === "admin" && <section className="settings-page card">
        <TikTokTutorialSettings token={session.token} />
        <div className="settings-heading"><div><h2>{t("Table layout")}</h2><p>{t("Configure Orders and Fulfilment columns separately. Saved on this browser.")}</p></div><button className="button secondary" onClick={() => setLayoutEditorView("orders")}>{t("Layout settings")}</button></div>
        <div className="settings-heading"><div><h2>{t("Accounts and permissions")}</h2><p>{t("Admins can edit everything. Staff can use workflow pages and only advance order stages.")}</p></div><span>{accounts.length} {" " + t("accounts")}</span></div>
        <div className="account-create"><input placeholder={t("Username")} value={newAccount.username} onChange={(event) => setNewAccount({ ...newAccount, username: event.target.value.toLowerCase() })} /><input placeholder={t("Display name")} value={newAccount.displayName} onChange={(event) => setNewAccount({ ...newAccount, displayName: event.target.value })} /><select value={newAccount.role} onChange={(event) => setNewAccount({ ...newAccount, role: event.target.value as UserRole })}><option value="staff">{t("Staff")}</option><option value="creator">{t("Creator")}</option><option value="admin">{t("Admin")}</option></select><input type="password" placeholder={t("Password (8+ characters)")} value={newAccount.password} onChange={(event) => setNewAccount({ ...newAccount, password: event.target.value })} /><button className="button primary" onClick={createAccount}>{t("Create account")}</button></div>
        <div className="account-list">{accounts.map((account) => <div className="account-row" key={account.id}><strong>@{account.username}</strong><input value={account.displayName} onChange={(event) => setAccounts((current) => current.map((item) => item.id === account.id ? { ...item, displayName: event.target.value } : item))} /><select value={account.role} onChange={(event) => setAccounts((current) => current.map((item) => item.id === account.id ? { ...item, role: event.target.value as UserRole } : item))}><option value="staff">{t("Staff")}</option><option value="creator">{t("Creator")}</option><option value="admin">{t("Admin")}</option></select><input type="password" placeholder={t("New password (optional)")} value={accountPasswords[account.id] ?? ""} onChange={(event) => setAccountPasswords((current) => ({ ...current, [account.id]: event.target.value }))} /><label><input type="checkbox" checked={account.active} onChange={(event) => setAccounts((current) => current.map((item) => item.id === account.id ? { ...item, active: event.target.checked } : item))} /> {" " + t("Active")}</label><button className="button primary" onClick={() => saveAccount(account, accountPasswords[account.id])}>{t("Save")}</button></div>)}</div>

        <div className="settings-heading"><div><h2>{t("Initial stock")}</h2><p>{t("Character stock is separate. Voice stock is one shared pool, so any 5s, 10s, or 20s sale deducts one unit.")}</p></div></div>
        <div className="stock-settings">{[...bookkeepingInventoryStockKeys, "VOICE"].map((itemKey) => { const setting = stockSettings.find((item) => item.itemKey === itemKey) ?? { itemKey, initialStock: 0 }; return <div key={itemKey}><strong>{itemKey === "VOICE" ? t("SHARED VOICE UNITS") : itemKey}</strong><input type="number" min="0" step="1" value={setting.initialStock} onChange={(event) => setStockSettings((current) => [...current.filter((item) => item.itemKey !== itemKey), { itemKey, initialStock: Number(event.target.value) }])} /><button className="button primary" onClick={() => saveStock(setting)}>{t("Save")}</button></div>; })}</div>

        <div className="settings-heading"><div><h2>{t("Print settings")}</h2><p>{t("Control the Print Envelope font, text size, spacing, and name box placement. Names are converted to all caps before printing.")}</p></div></div>
        <EnvelopeSettingsPanel settings={envelopePrintSettings} onChange={updateEnvelopePrintSettings} onFontUpload={uploadEnvelopeFont} onReset={() => setEnvelopePrintSettings(defaultEnvelopePrintSettings)} />

        <div className="settings-heading"><div><h2>{t("Payment processor fees")}</h2><p>{t("New Shopify payment methods appear here automatically. Set a percentage, a fixed RM amount, both, or leave both at zero for no fee.")}</p></div><span>{processorSettings.length} {" " + t("processors")}</span></div>
        <div className="processor-list">
          <div className="processor-row shopify-fee-row"><strong>{t("Shopify fee (Stripe and Xendit)")}</strong><label><input type="number" min="0" step="0.01" value={salesFeeSettings.shopifyPercentage} onChange={(event) => setSalesFeeSettings({ shopifyPercentage: Number(event.target.value) })} /><span>%</span></label><span className="shopify-fee-note">{t("Calculated from the amount collected")}</span><button className="button primary" onClick={saveShopifyFee}>{t("Save")}</button></div>
          <div className="processor-row processor-header"><strong>{t("Payment method")}</strong><strong>{t("Percentage")}</strong><strong>{t("Fixed amount")}</strong><span /></div>
          {processorSettings.map((setting) => <div className="processor-row" key={setting.processor}><strong>{setting.processor}</strong><label><input type="number" min="0" step="0.01" value={setting.percentage} onChange={(event) => setProcessorSettings((current) => current.map((item) => item.processor === setting.processor ? { ...item, percentage: Number(event.target.value) } : item))} /><span>%</span></label><label><span>{t("RM")}</span><input type="number" min="0" step="0.01" value={setting.fixedAmount} onChange={(event) => setProcessorSettings((current) => current.map((item) => item.processor === setting.processor ? { ...item, fixedAmount: Number(event.target.value) } : item))} /></label><button className="button primary" onClick={() => saveProcessor(setting)}>{t("Save")}</button></div>)}
          {!processorSettings.length && <div className="empty"><strong>{t("No payment methods discovered yet")}</strong><p>{t("Import a Shopify orders CSV and its payment methods will appear here.")}</p></div>}
        </div>
      </section>}

      {view === "import" && <section className="import-page">
        <div className="import-intro"><span>{t("CSV")}</span><div><h2>{t("Import Shopify exports")}</h2><p>{t("Upload or paste the CSV files into either side. The app auto-detects the Shopify orders export and the metafields export, then matches line items with each Product block.")}</p></div></div>
        <div className="import-columns">
          <ImportBox number="1" title={t("Shopify order export")} required value={orderCsv} onChange={setOrderCsv} onFile={(file) => readFile(file, "orders")} placeholder={t("Name, Email, Financial Status, Lineitem name...")} />
          <ImportBox number="2" title={t("Order metafields export")} value={metafieldCsv} onChange={setMetafieldCsv} onFile={(file) => readFile(file, "metafields")} placeholder={t("Order GID, Order name, Metafield value...")} />
        </div>
        <div className="import-action"><div><strong>{t("Safe repeat imports")}</strong><p>{t("Existing order numbers are updated without removing status, tracking, notes, or photos.")}</p></div><button className="button primary large" disabled={!orderCsv.trim() && detectCsvKind(metafieldCsv) !== "orders"} onClick={runImport}>{t("Validate and import orders")}</button></div>
        <section className="tiktok-import-section card">
          <div className="settings-heading"><div><h2>{t("TikTok Shop import")}</h2><p>{t("Upload the TikTok Shop order export to create new orders, or paste plushie details with an Order ID to update existing TikTok orders. The editable preview is what gets saved.")}</p></div><span>{tikTokOrders.length} {" " + t("TikTok orders")}</span></div>
          <div className="import-columns">
            <ImportBox number="3" title={t("TikTok Shop order export")} value={tikTokCsv} onChange={setTikTokCsv} onFile={(file) => readFile(file, "tiktok")} placeholder={t("Optional if the TikTok order already exists. Order ID, Variation, Order Amount, Buyer Username...")} />
            <div className="import-box">
              <div className="import-box-header"><span>4</span><div><strong>{t("TikTok plushie details")}</strong><small>{t("Use the Order ID as the identifier. If you have the full username, paste it in the detail box as Username.")}</small></div></div>
              <div className="tiktok-detail-entry-list">
                {tikTokDetailEntries.map((entry, index) => <article className="tiktok-detail-entry" key={entry.id}>
                  <div className="tiktok-detail-entry-header"><strong>{t("Entry") + " "}{index + 1}</strong>{tikTokDetailEntries.length > 1 && <button className="view-button" type="button" onClick={() => removeTikTokDetailEntry(entry.id)}>{t("Remove")}</button>}</div>
                  <label>{t("Identifier")}<input value={entry.identifier} onChange={(event) => updateTikTokDetailEntry(entry.id, { identifier: event.target.value })} placeholder={t("Order ID, for example 584697260225955022")} /></label>
                  <label>{t("Paste customer details")}<textarea value={entry.details} onChange={(event) => updateTikTokDetailText(entry.id, event.target.value)} placeholder={t("Nama Plushie - Mochi\nJantina Plushie- Female\nTarikh Lahir Plushie - 28/6/2025\nTempat Lahir Plushie - Perak\nOrang Kegemaran Plushie - Panda shomel\nMainan lembut itu milik... Ayangku\nNota bermakna - Ayangku mochi ni adik pda oreo otey.")} /></label>
                  <div className="tiktok-detail-preview">
                    <strong>{t("Editable preview")}</strong>
                    <label>{t("Username")}<input value={entry.username} onChange={(event) => updateTikTokDetailEntry(entry.id, { username: event.target.value })} placeholder={t("username")} /></label>
                    <label>{t("Plushie's Name")}<input value={entry.plushName} onChange={(event) => updateTikTokDetailEntry(entry.id, { plushName: event.target.value })} placeholder={t("Mochi")} /></label>
                    <label>{t("Plushie's Gender")}<input value={entry.gender} onChange={(event) => updateTikTokDetailEntry(entry.id, { gender: event.target.value })} placeholder={t("Female")} /></label>
                    <label>{t("Plushie's Birth Date")}<input value={entry.birthDate} onChange={(event) => updateTikTokDetailEntry(entry.id, { birthDate: event.target.value })} placeholder="28/6/2025" /></label>
                    <label>{t("Plushie's Birth Place")}<input value={entry.birthPlace} onChange={(event) => updateTikTokDetailEntry(entry.id, { birthPlace: event.target.value })} placeholder={t("Perak")} /></label>
                    <label>{t("Plushie's Favourite Person")}<input value={entry.favouritePerson} onChange={(event) => updateTikTokDetailEntry(entry.id, { favouritePerson: event.target.value })} placeholder={t("Panda shomel")} /></label>
                    <label>{t("Plushie Belongs to")}<input value={entry.belongsTo} onChange={(event) => updateTikTokDetailEntry(entry.id, { belongsTo: event.target.value })} placeholder={t("Ayangku")} /></label>
                    <label className="wide">{t("Meaningful Note")}<textarea value={entry.meaningfulNote} onChange={(event) => updateTikTokDetailEntry(entry.id, { meaningfulNote: event.target.value })} placeholder={t("Nota bermakna...")} /></label>
                  </div>
                  <FileDropZone accept="audio/*,video/*,application/pdf,image/png,image/jpeg,image/webp,.txt,.doc,.docx" title={t("TikTok order message")} description={t("Choose or drop the customer's audio, video, or document")} selectedName={entry.fileName} onFile={(file) => uploadTikTokDetailFile(entry.id, file)} className="compact-file-drop" />
                </article>)}
              </div>
              <button className="button secondary tiktok-add-entry" type="button" onClick={addTikTokDetailEntry}>{t("Add Entry")}</button>
            </div>
          </div>
          <div className="import-action"><div><strong>{t("Auto certificate code")}</strong><p>{t("With CSV, new TikTok orders are created. Without CSV, existing TikTok orders are updated from the editable preview using the Order ID.")}</p></div><button className="button primary large" disabled={!tikTokCsv.trim() && !tikTokDetailEntries.some((entry) => entry.identifier.trim() && (tikTokEntryCanonicalDetails(entry) || entry.fileDataUrl))} onClick={runTikTokImport}>{tikTokCsv.trim() ? t("Import TikTok Shop orders") : t("Update TikTok details")}</button></div>
        </section>
      </section>}

      {view === "tiktok_shop" && <section className="packing-page tiktok-shop-page">
        <div className="packing-controls card">
          <div className="packing-manual"><div><h2>{t("TikTok certificate data")}</h2><p>{t("Certificates are created automatically when customisation details are complete. Select orders below to retry a sync.")}</p></div><div className="packing-list-actions"><button className="button primary" onClick={() => setSelectedTikTokJsonOrders(tikTokAvailableOrders.map((order) => order.id))}>{t("Select shown")}</button><button className="button secondary" onClick={() => setSelectedTikTokJsonOrders([])}>{t("Clear")}</button></div></div>
          <div className="packing-list-header"><div><strong>{t("Available TikTok orders")}</strong><span>{tikTokAvailableOrders.length} {" " + t("shown from") + " "}{tikTokOrders.length} {" " + t("TikTok orders")}</span></div><select value={tikTokStatusFilter} onChange={(event) => setTikTokStatusFilter(event.target.value as "all" | OrderStatus)}><option value="all">{t("All statuses")}</option>{orderStatuses.map((status) => <option key={status} value={status}>{t(statusLabels[status])}</option>)}</select></div>
          <div className="packing-order-list">{tikTokAvailableOrders.map((order) => <label key={order.id}><input type="checkbox" checked={selectedTikTokJsonOrders.includes(order.id)} onChange={() => setSelectedTikTokJsonOrders((current) => current.includes(order.id) ? current.filter((id) => id !== order.id) : [...current, order.id])} /><div><strong>{tikTokShortOrderLabel(order)} | {order.plushName || t("Unnamed plushie")}</strong><span>{order.customerName || t("No username")} | {order.character || t("No character")} {order.voiceLength ? `${order.voiceLength}S` : ""}</span></div><StatusPill status={order.status} /></label>)}</div>
          {!tikTokAvailableOrders.length && <div className="empty"><strong>{t("No TikTok orders in this stage")}</strong><p>{t("Import TikTok Shop orders first, or choose another stage.")}</p></div>}
        </div>
        <div className="packing-preview tiktok-json-panel"><div className="preview-heading"><div><h2>{t("TikTok Shop JSON")}</h2><p>{t("Selected orders are converted into certificate JSON.")}</p></div><div className="json-copy-actions"><span>{selectedTikTokCertificatePayload.length} {" " + t("selected")}</span><button className="button secondary" type="button" disabled={!selectedTikTokCertificatePayload.length || exportingTikTokShopify} onClick={exportTikTokCertificateJsonToShopify}>{exportingTikTokShopify ? t("Exporting...") : t("Sync certificates")}</button><button className="button primary" type="button" onClick={copyTikTokCertificateJson}>{t("Copy JSON")}</button></div></div><textarea className="tiktok-json-output" readOnly value={selectedTikTokCertificateJson} /></div>
      </section>}
    </section>

    {selected && <OrderDrawer key={selected.id} token={session.token} order={selected} manualOrders={manualOrders} role={session.role} actor={session.displayName} onClose={() => { setSelectedId(null); setBatchSelectedOrder(null); }} onUpdate={(patch, expectedUpdatedAt) => updateOrder(selected.id, patch, expectedUpdatedAt)} onStatus={(status) => setStatus(selected, status)} />}
    {previewDocument && <DocumentPreviewModal document={previewDocument} url={previewDocumentUrl} error={previewDocumentError} onClose={() => { setPreviewDocument(null); setPreviewDocumentUrl(""); setPreviewDocumentError(""); }} />}
    {previewBankLineId && (() => {
      const line = bankStatementLines.find((item) => item.id === previewBankLineId);
      const matchedIds = line ? new Set(getBankMatchedTransactionIds(line)) : new Set<string>();
      const transactions = accountingTransactions.filter((item) => matchedIds.has(item.id));
      return line && transactions.length ? <LinkedBankTransactionModal line={line} transactions={transactions} documents={accountingDocuments} ledgerEntries={accountingLedgerEntries.filter((entry) => matchedIds.has(entry.transactionId))} onOpenDocument={(item) => { setPreviewBankLineId(""); openAccountingDocument(item); }} onClose={() => setPreviewBankLineId("")} /> : null;
    })()}
  </main></UgcCodesContext.Provider></FreeCreatorSampleCodesContext.Provider></CreatorProfilesContext.Provider>;
}

function getBankLineAmount(line: AccountingBankStatementLine) {
  return line.moneyOut > 0 ? line.moneyOut : line.moneyIn;
}

function getBankMatchedTransactionIds(line: AccountingBankStatementLine) {
  const rawIds = Array.isArray(line.rawData?.matched_transaction_ids) ? line.rawData.matched_transaction_ids : [];
  const ids = [line.matchedTransactionId, ...(line.matchedTransactionIds ?? []), ...rawIds]
    .filter((id): id is string => typeof id === "string" && Boolean(id.trim()));
  return [...new Set(ids)];
}

function getBankMatchedTotal(line: AccountingBankStatementLine, transactions: AccountingTransaction[]) {
  const ids = new Set(getBankMatchedTransactionIds(line));
  return transactions.filter((transaction) => ids.has(transaction.id)).reduce((total, transaction) => total + transaction.amount, 0);
}

function getBankRemainingAmount(line: AccountingBankStatementLine, transactions: AccountingTransaction[]) {
  return Math.max(0, getBankLineAmount(line) - getBankMatchedTotal(line, transactions));
}

function bankLineRawString(line: AccountingBankStatementLine, key: string) {
  const value = line.rawData?.[key];
  return typeof value === "string" ? value : "";
}

function bankLineWorkflow(line: AccountingBankStatementLine) {
  return bankLineRawString(line, "bank_workflow");
}

function bankLineStagedEvent(line: AccountingBankStatementLine) {
  return bankLineRawString(line, "bank_staged_event") || line.suggestedEvent || "";
}

function bankLineStagedAccount(line: AccountingBankStatementLine) {
  return bankLineRawString(line, "bank_staged_account") || line.suggestedAccount || "";
}

function bankLineStagedPaymentMethod(line: AccountingBankStatementLine) {
  return bankLineRawString(line, "bank_staged_payment_method");
}

function bankLineSection(line: AccountingBankStatementLine): BankStatementSection {
  const stagedEvent = bankLineStagedEvent(line);
  if (bankLineWorkflow(line) === "in_progress" && bankLineStagedPaymentMethod(line) === "Shopee Pay" && line.matchStatus === "unmatched") return "shopee";
  if (bankLineWorkflow(line) === "in_progress" && line.matchStatus === "unmatched") return "in_progress";
  if (stagedEvent === "bank_transfer_sales_recorded") return "sales";
  if (stagedEvent === "internal_transfer") return "transfers";
  if (stagedEvent === "payment_processor_paid") return "payment_processors";
  if (line.matchStatus === "ignored") return "ignored";
  if (line.matchStatus === "unmatched") return "unmatched";
  return "accounts";
}

function bankLineStatusLabel(line: AccountingBankStatementLine, isPartialMatch: boolean) {
  if (isPartialMatch) return "partial";
  if (bankLineWorkflow(line) === "in_progress" && bankLineStagedPaymentMethod(line) === "Shopee Pay" && line.matchStatus === "unmatched") return "shopee";
  if (bankLineWorkflow(line) === "in_progress" && line.matchStatus === "unmatched") return "in progress";
  return line.matchStatus;
}

function AccountingWorkspacePage({
  view,
  orders,
  categories,
  documents,
  transactions,
  ledgerEntries,
  bankStatementLines,
  bankStatementCsv,
  bankStatementFileName,
  bankStatementMatchForms,
  documentForm,
  transactionForm,
  accountForm,
  bookkeepingCategoryForm,
  otherIncomeSaleLines,
  salesConsumptionMappingForm,
  salesConsumptionMappings,
  operatingCostReleaseForm,
  selectedFile,
  transactionFile,
  monthlyMarketingDocumentFiles,
  saving,
  onDocumentFormChange,
  onTransactionFormChange,
  onInventoryCostFieldChange,
  onAccountFormChange,
  onBookkeepingCategoryFormChange,
  onOtherIncomeSaleLineChange,
  onSalesConsumptionMappingFormChange,
  onOperatingCostReleaseFormChange,
  onFileChange,
  onTransactionFileChange,
  onMonthlyMarketingDocumentFileChange,
  onAttachMonthlyMarketingDocument,
  onUploadDocument,
  onCreateTransaction,
  onReadBookkeepingCsv,
  csvRows,
  csvFileName,
  onImportBookkeepingCsv,
  onClearBookkeepingCsv,
  aiRows,
  aiReviews,
  aiFileName,
  onReadAiAccountantCsv,
  onImportAiAccountantCsv,
  onClearAiAccountantCsv,
  onBankStatementCsvChange,
  onReadBankStatement,
  onClearBankStatement,
  onBankStatementMatchFormChange,
  onMatchBankStatementLine,
  onStageBankStatementLine,
  onUseBankStatementLine,
  onPairInternalTransferLine,
  onLinkBankStatementLine,
  onMarkBankStatementSales,
  onIgnoreBankStatementLine,
  onDeleteBankStatementLine,
  bankStatementNoteDrafts,
  onBankStatementNoteChange,
  onSaveBankStatementNote,
  onOpenLinkedBankTransaction,
  onSaveAccount,
  onSaveBookkeepingCategory,
  onSaveSalesConsumptionRule,
  onRemoveSalesConsumptionRule,
  onReleaseOperatingCost,
  onSetupChart,
  onEditAccount,
  postingPreview,
  accountOptions,
  onOpenDocument,
  onDeleteDocument,
  onDeleteTransaction,
  onEditTransaction,
  onBulkTransactionPaymentMethodChange,
  editingTransactionId,
  editingTransactionForm,
  editingTransactionFile,
  onEditingTransactionFormChange,
  onEditingTransactionFileChange,
  onSaveEditedTransaction,
  onCancelEditTransaction,
  transactionDocuments,
  settlementFiles,
  onSettlementFileChange,
  onSettleTransaction,
  sales,
  processorAccountingTotals,
  categoryName,
}: {
  view: View;
  orders: Order[];
  categories: AccountingCategory[];
  documents: AccountingDocument[];
  transactions: AccountingTransaction[];
  ledgerEntries: AccountingLedgerEntry[];
  bankStatementLines: AccountingBankStatementLine[];
  bankStatementCsv: string;
  bankStatementFileName: string;
  bankStatementMatchForms: Record<string, BankStatementMatchForm>;
  documentForm: AccountingDocumentForm;
  transactionForm: AccountingTransactionForm;
  accountForm: AccountingAccountForm;
  bookkeepingCategoryForm: BookkeepingCategoryForm;
  otherIncomeSaleLines: OtherIncomeSaleLine[];
  salesConsumptionMappingForm: SalesConsumptionMappingForm;
  salesConsumptionMappings: SalesConsumptionMapping[];
  operatingCostReleaseForm: OperatingCostReleaseForm;
  selectedFile: File | null;
  transactionFile: File | null;
  monthlyMarketingDocumentFiles: Record<string, File | null>;
  saving: boolean;
  onDocumentFormChange: (patch: Partial<AccountingDocumentForm>) => void;
  onTransactionFormChange: (patch: Partial<AccountingTransactionForm>) => void;
  onInventoryCostFieldChange: (field: InventoryCostField, value: string) => void;
  onAccountFormChange: (patch: Partial<AccountingAccountForm>) => void;
  onBookkeepingCategoryFormChange: (patch: Partial<BookkeepingCategoryForm>) => void;
  onOtherIncomeSaleLineChange: (character: string, patch: Partial<OtherIncomeSaleLine>) => void;
  onSalesConsumptionMappingFormChange: (patch: Partial<SalesConsumptionMappingForm>) => void;
  onOperatingCostReleaseFormChange: (patch: Partial<OperatingCostReleaseForm>) => void;
  onFileChange: (file: File | null) => void;
  onTransactionFileChange: (file: File | null) => void;
  onMonthlyMarketingDocumentFileChange: (groupKey: string, file: File | null) => void;
  onAttachMonthlyMarketingDocument: (payload: { groupKey: string; month: string; accountName: string; transactionIds: string[]; amount: number }) => void;
  onUploadDocument: () => void;
  onCreateTransaction: () => void;
  onReadBookkeepingCsv: (file: File | undefined) => void;
  csvRows: BookkeepingCsvImportRow[];
  csvFileName: string;
  onImportBookkeepingCsv: () => void;
  onClearBookkeepingCsv: () => void;
  aiRows: AiAccountantCsvRow[];
  aiReviews: AiAccountantReview[];
  aiFileName: string;
  onReadAiAccountantCsv: (file: File | undefined) => void;
  onImportAiAccountantCsv: () => void;
  onClearAiAccountantCsv: () => void;
  onBankStatementCsvChange: (value: string) => void;
  onReadBankStatement: (file?: File) => void;
  onClearBankStatement: () => void;
  onBankStatementMatchFormChange: (lineId: string, patch: Partial<BankStatementMatchForm>) => void;
  onMatchBankStatementLine: (line: AccountingBankStatementLine, formOverride?: Partial<BankStatementMatchForm>) => void;
  onStageBankStatementLine: (line: AccountingBankStatementLine, paymentMethod?: string, formOverride?: Partial<BankStatementMatchForm>) => void;
  onUseBankStatementLine: (line: AccountingBankStatementLine) => void;
  onPairInternalTransferLine: (line: AccountingBankStatementLine, selectedPair?: AccountingBankStatementLine) => void;
  onLinkBankStatementLine: (line: AccountingBankStatementLine, transaction: AccountingTransaction, correctedAmount?: number) => void;
  onMarkBankStatementSales: (line: AccountingBankStatementLine) => void;
  onIgnoreBankStatementLine: (line: AccountingBankStatementLine) => void;
  onDeleteBankStatementLine: (line: AccountingBankStatementLine) => void;
  bankStatementNoteDrafts: Record<string, string>;
  onBankStatementNoteChange: (lineId: string, notes: string) => void;
  onSaveBankStatementNote: (line: AccountingBankStatementLine) => void;
  onOpenLinkedBankTransaction: (line: AccountingBankStatementLine) => void;
  onSaveAccount: () => void;
  onSaveBookkeepingCategory: () => void;
  onSaveSalesConsumptionRule: () => void;
  onRemoveSalesConsumptionRule: (mapping: SalesConsumptionMapping) => void;
  onReleaseOperatingCost: () => void;
  onSetupChart: () => void;
  onEditAccount: (account: AccountingCategory) => void;
  postingPreview: AccountingLedgerEntry[];
  accountOptions: AccountOption[];
  onOpenDocument: (document: AccountingDocument) => void;
  onDeleteDocument: (document: AccountingDocument) => void;
  onDeleteTransaction: (transaction: AccountingTransaction) => void;
  onEditTransaction: (transaction: AccountingTransaction) => void;
  onBulkTransactionPaymentMethodChange: (transactionIds: string[], paymentMethod: string) => Promise<void>;
  editingTransactionId: string;
  editingTransactionForm: AccountingTransactionForm | null;
  editingTransactionFile: File | null;
  onEditingTransactionFormChange: (patch: Partial<AccountingTransactionForm>) => void;
  onEditingTransactionFileChange: (file: File | null) => void;
  onSaveEditedTransaction: () => void;
  onCancelEditTransaction: () => void;
  transactionDocuments: AccountingDocument[];
  settlementFiles: Record<string, File | null>;
  onSettlementFileChange: (transactionId: string, file: File | null) => void;
  onSettleTransaction: (transaction: AccountingTransaction) => void;
  sales: SalesSummary;
  processorAccountingTotals: { stripeCollected: number; stripeProcessingFees: number; xenditCollected: number; xenditProcessingFees: number };
  categoryName: (categoryId: string) => string;
}) {
  const { t } = useLanguage();
  const cashTransferTransactionIds = new Set(transactions.filter((transaction) => transaction.businessEvent === "payment_processor_paid").map((transaction) => transaction.id));
  const incomeTransactions = transactions.filter((transaction) => transaction.transactionType === "income");
  const cashTransferToBank = ledgerEntries
    .filter((entry) => cashTransferTransactionIds.has(entry.transactionId) && entry.accountName === "Bank Account" && entry.entryType === "debit" && entry.memo.toLowerCase().includes("transfer to bank"))
    .reduce((total, entry) => total + entry.amount, 0);
  const expenseTransactions = transactions.filter((transaction) => transaction.transactionType === "expense");
  const income = incomeTransactions.reduce((total, transaction) => total + transaction.amount, 0) + cashTransferToBank;
  const expenses = expenseTransactions.reduce((total, transaction) => total + transaction.amount, 0);
  const profit = income - expenses;
  const event = businessEvents.find((item) => item.value === transactionForm.businessEvent) ?? businessEvents[0];
  const expenseByCategory = expenseTransactions.reduce<Record<string, number>>((totals, transaction) => {
    const key = categoryName(transaction.categoryId);
    totals[key] = (totals[key] ?? 0) + transaction.amount;
    return totals;
  }, {});

  const categoryOptions = categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>);
  const groupedEvents = Array.from(new Set(businessEvents.map((item) => item.group)));
  const parentOptions = categories.filter((category) => category.allowSubAccounts && !category.parentId);
  const inventoryMappingOptions = [...new Set([
    ...stockCharacters,
    ...categories
      .filter((category) => category.active)
      .filter((category) => category.reportSection === bookkeepingSectionConfigs.inventory.reportSection || (category.parentId && categoryName(category.parentId) === "Inventory"))
      .map((category) => inventoryAccountKey(category.name))
      .filter((name) => name && name !== "INVENTORY"),
  ])]
    .sort((a, b) => a.localeCompare(b));
  const categoryEventValue = bookkeepingEventByView[view];
  const categoryEvent = businessEvents.find((item) => item.value === categoryEventValue);
  const unsettledTransactions = transactions.filter((transaction) => ["deposit_paid", "on_credit", "pay_later"].includes(transaction.paymentStatus));
  const operatingCostTransactions = transactions.filter((transaction) => transaction.businessEvent === "operating_cost");
  const operatingCostReleaseTransactions = transactions.filter((transaction) => transaction.businessEvent === "operating_cost_release");
  const operatingCostPageTransactions = [...operatingCostTransactions, ...operatingCostReleaseTransactions].sort((a, b) => dateKey(a.transactionDate).localeCompare(dateKey(b.transactionDate)) || a.createdAt.localeCompare(b.createdAt));
  const operatingCostTransactionIds = new Set(operatingCostTransactions.map((transaction) => transaction.id));
  const operatingCostAdded = operatingCostTransactions.reduce((total, transaction) => total + transaction.amount, 0);
  const operatingCostPaid = ledgerEntries
    .filter((entry) => operatingCostTransactionIds.has(entry.transactionId) && entry.entryType === "credit" && normalizeAccountingItem(entry.accountName) === "BANK ACCOUNT")
    .reduce((total, entry) => total + entry.amount, 0);
  const operatingCostUsed = operatingCostReleaseTransactions.reduce((total, transaction) => total + transaction.amount, 0);
  const operatingCostRemaining = Math.max(0, operatingCostAdded - operatingCostUsed);
  const bankStatementUnmatched = bankStatementLines.filter((line) => bankLineSection(line) === "unmatched");
  const bankStatementInProgressLines = bankStatementLines.filter((line) => bankLineWorkflow(line) === "in_progress" && line.matchStatus === "unmatched");
  const bankStatementMatched = bankStatementLines.filter((line) => line.matchStatus === "matched");
  const bankStatementIgnored = bankStatementLines.filter((line) => bankLineSection(line) === "ignored");
  const [bankLineActions, setBankLineActions] = useState<Record<string, "match" | "new" | "pair" | "note" | "">>({});
  const [bankLineSelectedTransactions, setBankLineSelectedTransactions] = useState<Record<string, string>>({});
  const [bankLineMatchAmounts, setBankLineMatchAmounts] = useState<Record<string, string>>({});
  const [selectedBankLineIds, setSelectedBankLineIds] = useState<string[]>([]);
  const [bankLineSelectedPairs, setBankLineSelectedPairs] = useState<Record<string, string>>({});
  const [selectedBankStatementSection, setSelectedBankStatementSection] = useState<BankStatementSection>("unmatched");
  const [selectedBankStatementMonth, setSelectedBankStatementMonth] = useState("all");
  const [bankStatementFocusMode, setBankStatementFocusMode] = useState(false);
  const [lockedBankStatementColumn, setLockedBankStatementColumn] = useState<"none" | "status" | "date" | "description">("date");
  const bankStatementReferenceGroups = useMemo(() => {
    const sorted = [...bankStatementLines].sort((a, b) => dateKey(a.transactionDate).localeCompare(dateKey(b.transactionDate)) || a.rowNumber - b.rowNumber);
    const grouped = new Map<string, AccountingBankStatementLine[]>();
    for (const line of sorted) {
      const key = dateKey(line.transactionDate).slice(0, 7) || "unknown";
      grouped.set(key, [...(grouped.get(key) ?? []), line]);
    }
    return [...grouped.entries()].map(([month, lines]) => ({ month, lines }));
  }, [bankStatementLines]);
  const bankStatementMonthOptions = bankStatementReferenceGroups.map((group) => group.month);
  const shownBankStatementGroups = selectedBankStatementMonth === "all"
    ? bankStatementReferenceGroups
    : bankStatementReferenceGroups.filter((group) => group.month === selectedBankStatementMonth);
  const bankStatementSalesLines = bankStatementLines.filter((line) => bankLineSection(line) === "sales");
  const bankStatementTransferLines = bankStatementLines.filter((line) => bankLineSection(line) === "transfers");
  const bankStatementPaymentProcessorLines = bankStatementLines.filter((line) => bankLineSection(line) === "payment_processors");
  const bankStatementShopeeLines = bankStatementLines.filter((line) => bankLineSection(line) === "shopee");
  const bankStatementAccountLines = bankStatementLines.filter((line) => bankLineSection(line) === "accounts");
  const bankStatementSections: { value: BankStatementSection; label: string; lines: AccountingBankStatementLine[] }[] = [
    { value: "unmatched", label: "Unmatched", lines: bankStatementUnmatched },
    { value: "in_progress", label: "In progress", lines: bankStatementInProgressLines },
    { value: "shopee", label: "Shopee", lines: bankStatementShopeeLines },
    { value: "accounts", label: "Accounts", lines: bankStatementAccountLines },
    { value: "payment_processors", label: "Payment processor", lines: bankStatementPaymentProcessorLines },
    { value: "sales", label: "Sales", lines: bankStatementSalesLines },
    { value: "transfers", label: "Transfer within accounts", lines: bankStatementTransferLines },
    { value: "ignored", label: "Ignored", lines: bankStatementIgnored },
  ];
  const shownBankStatementLines = bankStatementSections.find((section) => section.value === selectedBankStatementSection)?.lines ?? [];
  const selectedBankStatementSectionLabel = bankStatementSections.find((section) => section.value === selectedBankStatementSection)?.label ?? "Unmatched";
  const shownBankLineIds = shownBankStatementLines.map((line) => line.id);
  const selectedShownBankLines = shownBankStatementLines.filter((line) => selectedBankLineIds.includes(line.id));
  const selectedActionableBankLines = selectedShownBankLines.filter((line) => line.matchStatus === "unmatched");
  const allShownBankLinesSelected = shownBankLineIds.length > 0 && shownBankLineIds.every((id) => selectedBankLineIds.includes(id));
  function toggleBankLineSelection(lineId: string, checked: boolean) {
    setSelectedBankLineIds((current) => checked ? [...new Set([...current, lineId])] : current.filter((id) => id !== lineId));
  }
  function toggleShownBankLineSelection(checked: boolean) {
    setSelectedBankLineIds((current) => checked ? [...new Set([...current, ...shownBankLineIds])] : current.filter((id) => !shownBankLineIds.includes(id)));
  }
  async function applyBulkBankStatementAction(action: "ads" | "drawings" | "shopee" | "sales" | "ignore" | "remove") {
    const rows = action === "remove" ? selectedShownBankLines : selectedActionableBankLines;
    if (!rows.length) return;
    if (action === "remove" && !confirm(`Remove ${rows.length} selected bank row${rows.length === 1 ? "" : "s"}?`)) return;
    for (const line of rows) {
      if (action === "ads" && line.moneyOut > 0) await onMatchBankStatementLine(line, { businessEvent: "marketing_expense", accountName: quickMarketingAccountForLine(line), notes: bankStatementNoteDrafts[line.id] ?? line.notes ?? "" });
      if (action === "drawings" && line.moneyOut > 0) await onMatchBankStatementLine(line, { businessEvent: "owner_drawings", accountName: "Owner Drawings", notes: bankStatementNoteDrafts[line.id] ?? line.notes ?? "" });
      if (action === "shopee") await onStageBankStatementLine(line, "Shopee Pay");
      if (action === "sales" && line.moneyIn > 0) await onMarkBankStatementSales(line);
      if (action === "ignore") await onIgnoreBankStatementLine(line);
      if (action === "remove") await onDeleteBankStatementLine(line);
    }
    setSelectedBankLineIds((current) => current.filter((id) => !rows.some((line) => line.id === id)));
  }
  const aiGroupLabels: Record<AiImportGroup, string> = {
    ready: "Ready to create",
    matched: "Matched",
    internal: "Internal transfer",
    ignored: "Ignored",
    manual: "Manual review",
    duplicate: "Possible duplicate",
    error: "Error",
  };
  const aiGroupCounts = aiRows.reduce<Record<AiImportGroup, number>>((totals, row) => {
    totals[row.group] = (totals[row.group] ?? 0) + 1;
    return totals;
  }, { ready: 0, matched: 0, internal: 0, ignored: 0, manual: 0, duplicate: 0, error: 0 });
  const aiImportCanSave = aiRows.some((row) => row.rowNumber !== 1) && !aiRows.some((row) => row.group === "error" && row.rowNumber === 1);
  function formatStatementNumber(value: number | null) {
    if (value === null || !Number.isFinite(value)) return "";
    return new Intl.NumberFormat("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  }
  function formatStatementDate(value: string) {
    const key = dateKey(value);
    if (!key || key.length < 10) return value || "-";
    return `${key.slice(8, 10)}/${key.slice(5, 7)}`;
  }
  function bookkeepingLedgerRows(sourceTransactions = transactions) {
    return [...sourceTransactions].sort((a, b) => {
      const dateCompare = dateKey(a.transactionDate).localeCompare(dateKey(b.transactionDate));
      return dateCompare || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
    }).map((transaction) => {
      const entries = ledgerEntries.filter((entry) => entry.transactionId === transaction.id);
      const document = transactionDocuments.find((item) => item.id === transaction.documentId);
      const paymentLabel = transaction.paymentStatus === "deposit_paid" ? `Deposit ${formatMoney(transaction.depositAmount)}` : transaction.paymentStatus === "on_credit" ? "On Credit" : "Paid In Full";
      const eventLabel = businessEvents.find((event) => event.value === transaction.businessEvent)?.label ?? (transaction.businessEvent || "-");
      const accountName = displayAccountingAccountName(transaction.accountName || categoryName(transaction.categoryId));
      const ledgerPosting = entries.length
        ? entries.map((entry, index) => {
          const name = displayAccountingAccountName(entry.accountName);
          const label = index === 0 ? `Record ${name}` : name.includes("Payable") || name.includes("Receivable") ? `Outstanding ${name}` : `Payment from ${name}`;
          return `${label}: ${formatMoney(entry.amount)}`;
        }).join(" | ")
        : formatMoney(transaction.amount);
      return { transaction, entries, document, paymentLabel, eventLabel, accountName, ledgerPosting };
    });
  }
  function csvCell(value: string | number) {
    const text = String(value ?? "");
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }
  function downloadBookkeepingLedgerCsv() {
    const rows = bookkeepingLedgerRows();
    const headers = ["Date", "Description", "Supplier/Source", "Business Event", "Account", "Payment", "Payment Method", "Amount", "Debit", "Credit", "Ledger Posting", "Document"];
    const lines = rows.map(({ transaction, document, paymentLabel, eventLabel, accountName, ledgerPosting }) => [
      dateKey(transaction.transactionDate),
      transaction.description,
      transaction.supplier || transaction.source,
      eventLabel,
      accountName,
      paymentLabel,
      transaction.paymentStatus === "on_credit" ? transaction.dueDate || transaction.supplierTerms || "Outstanding" : transaction.paymentMethod || "Bank Account",
      transaction.amount.toFixed(2),
      transaction.debit.toFixed(2),
      transaction.credit.toFixed(2),
      ledgerPosting,
      document?.fileName || "",
    ].map(csvCell).join(","));
    const csv = [headers.map(csvCell).join(","), ...lines].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `meaningful-plushies-bookkeeping-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  function bankStatementUiConfigForEvent(eventValue: string) {
    if (eventValue === "inventory_purchase") return bookkeepingSectionConfigs.inventory;
    if (eventValue === "asset_purchase") return bookkeepingSectionConfigs.asset;
    if (eventValue === "marketing_expense") return bookkeepingSectionConfigs.marketing;
    if (eventValue === "other_income") return bookkeepingSectionConfigs.otherIncome;
    if (eventValue === "operating_cost") return { ...bookkeepingSectionConfigs.expense, reportSection: "Current Assets", parentAccount: prepaidOperatingCostAccountName, accountType: "asset" as const, sourceEntity: "Bank statement prepaid operating cost" };
    if (eventValue === "owner_contribution" || eventValue === "owner_drawings") return bookkeepingSectionConfigs.ownerEquity;
    return bookkeepingSectionConfigs.expense;
  }
  function bankStatementAccountOptions(eventValue: string) {
    if (eventValue === "payment_processor_paid") return ["Stripe", "Xendit", "TikTok"];
    if (eventValue === "internal_transfer") return ["Owner Transfer", "Personal Bank Transfer"];
    if (eventValue === "operating_cost") return [prepaidOperatingCostAccountName];
    if (eventValue === "owner_contribution") return ["Owner Capital"];
    if (eventValue === "owner_drawings") return ["Owner Drawings"];
    const config = bankStatementUiConfigForEvent(eventValue);
    const saved = categories
      .filter((category) => category.active && (category.reportSection === config.reportSection || category.accountType === config.accountType))
      .map((category) => category.name);
    return [...new Set([...(("defaults" in config ? config.defaults : []) ?? []), ...saved, config.parentAccount])].filter(Boolean).sort((a, b) => a.localeCompare(b));
  }
  function quickMarketingAccountForLine(line: AccountingBankStatementLine) {
    const description = line.description.toLowerCase();
    const options = bankStatementAccountOptions("marketing_expense");
    const preferred = description.includes("tiktok")
      ? options.find((option) => option.toLowerCase().includes("tiktok"))
      : description.includes("facebk") || description.includes("facebook") || description.includes("meta")
        ? options.find((option) => option.toLowerCase().includes("meta"))
        : "";
    return preferred || options[0] || "Meta ads";
  }
  function bankLineBankName(line: AccountingBankStatementLine) {
    const value = line.rawData.bank_name || line.rawData["bank_name"] || line.rawData["Bank Name"] || line.rawData.bank || line.rawData.Bank || line.rawData.bank_account_name || line.rawData["Bank Account Name"];
    return typeof value === "string" && value.trim() ? value : "-";
  }
  function candidateTransactionsForBankLine(line: AccountingBankStatementLine) {
    const lineDate = Date.parse(line.transactionDate);
    const currentIds = new Set(getBankMatchedTransactionIds(line));
    const linkedElsewhereIds = new Set(bankStatementLines.filter((item) => item.id !== line.id).flatMap(getBankMatchedTransactionIds));
    const amount = getBankRemainingAmount(line, transactions) || getBankLineAmount(line);
    return transactions
      .filter((transaction) => !currentIds.has(transaction.id) && !linkedElsewhereIds.has(transaction.id))
      .filter((transaction) => {
        const transactionDate = Date.parse(transaction.transactionDate);
        if (Number.isNaN(lineDate) || Number.isNaN(transactionDate)) return false;
        return Math.abs(transactionDate - lineDate) <= 3 * 24 * 60 * 60 * 1000;
      })
      .sort((a, b) => Math.abs(a.amount - amount) - Math.abs(b.amount - amount) || dateKey(a.transactionDate).localeCompare(dateKey(b.transactionDate)));
  }
  function candidateInternalTransfersForBankLine(line: AccountingBankStatementLine) {
    const lineDate = Date.parse(line.transactionDate);
    const amount = getBankLineAmount(line);
    if (!amount || Number.isNaN(lineDate)) return [];
    return bankStatementLines.filter((candidate) => {
      if (candidate.id === line.id || candidate.matchStatus !== "unmatched") return false;
      const candidateDate = Date.parse(candidate.transactionDate);
      const oppositeDirection = (line.moneyIn > 0 && candidate.moneyOut > 0) || (line.moneyOut > 0 && candidate.moneyIn > 0);
      const sameAmount = Math.abs(getBankLineAmount(candidate) - amount) < 0.005;
      const closeDate = !Number.isNaN(candidateDate) && Math.abs(candidateDate - lineDate) <= 24 * 60 * 60 * 1000;
      return oppositeDirection && sameAmount && closeDate;
    }).sort((a, b) => Math.abs(Date.parse(a.transactionDate) - lineDate) - Math.abs(Date.parse(b.transactionDate) - lineDate) || a.rowNumber - b.rowNumber);
  }
  const transactionEditPanel = editingTransactionForm ? <section className="accounting-form card">
    <div className="accounting-form-heading"><div><h3>{t("Edit transaction")}</h3><p>{t("Update the transaction details or attach a replacement source document.")}</p></div><button className="view-button" onClick={onCancelEditTransaction}>{t("Cancel")}</button></div>
    <div className="accounting-two-cols"><label>{t("Date")}<input type="date" value={editingTransactionForm.transactionDate} onChange={(input) => onEditingTransactionFormChange({ transactionDate: input.target.value })} /></label><label>{t("Amount")}<input type="number" min="0" step="0.01" value={editingTransactionForm.amount} onChange={(input) => onEditingTransactionFormChange({ amount: input.target.value })} /></label></div>
    <div className="accounting-two-cols"><label>{t("Account")}<select value={editingTransactionForm.categoryId} onChange={(input) => onEditingTransactionFormChange({ categoryId: input.target.value, accountName: "" })}><option value="">{t("Choose account")}</option>{categories.filter((category) => category.active && Object.values(bookkeepingSectionConfigs).some((config) => config.reportSection === category.reportSection)).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>{t("Account name")}<input value={editingTransactionForm.accountName} onChange={(input) => onEditingTransactionFormChange({ accountName: input.target.value })} placeholder={t("Use this if no saved account applies")} /></label></div>
    <div className="accounting-two-cols"><label>{t("Supplier / customer")}<input value={editingTransactionForm.supplier} onChange={(input) => onEditingTransactionFormChange({ supplier: input.target.value })} /></label><label>{t("Invoice number")}<input value={editingTransactionForm.invoiceNumber} onChange={(input) => onEditingTransactionFormChange({ invoiceNumber: input.target.value })} /></label></div>
    <label>{t("Description")}<input value={editingTransactionForm.description} onChange={(input) => onEditingTransactionFormChange({ description: input.target.value })} /></label>
    <div className="accounting-two-cols"><label>{t("Quantity")}<input type="number" min="0" step="0.0001" value={editingTransactionForm.quantity} onChange={(input) => onEditingTransactionFormChange({ quantity: input.target.value })} /></label><label>{t("Unit cost")}<input type="number" min="0" step="0.01" value={editingTransactionForm.unitCost} onChange={(input) => onEditingTransactionFormChange({ unitCost: input.target.value })} /></label></div>
    <label>{t("Payment type")}<select value={editingTransactionForm.paymentStatus} onChange={(input) => onEditingTransactionFormChange({ paymentStatus: input.target.value as AccountingTransactionForm["paymentStatus"] })}><option value="paid_in_full">{t("Paid In Full")}</option><option value="deposit_paid">{t("Deposit Paid")}</option><option value="on_credit">{t("On Credit")}</option></select></label>
    {editingTransactionForm.paymentStatus !== "on_credit" && <label>{t("Funding source")}<select value={editingTransactionForm.paymentMethod} onChange={(input) => onEditingTransactionFormChange({ paymentMethod: input.target.value })}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label>}
    {editingTransactionForm.paymentStatus === "deposit_paid" && <label>{t("Deposit amount")}<input type="number" min="0" step="0.01" value={editingTransactionForm.depositAmount} onChange={(input) => onEditingTransactionFormChange({ depositAmount: input.target.value })} /></label>}
    {editingTransactionForm.paymentStatus === "on_credit" && <div className="accounting-two-cols"><label>{t("Due date")}<input type="date" value={editingTransactionForm.dueDate} onChange={(input) => onEditingTransactionFormChange({ dueDate: input.target.value })} /></label><label>{t("Supplier terms")}<input value={editingTransactionForm.supplierTerms} onChange={(input) => onEditingTransactionFormChange({ supplierTerms: input.target.value })} /></label></div>}
    <label>{t("Notes")}<textarea value={editingTransactionForm.notes} onChange={(input) => onEditingTransactionFormChange({ notes: input.target.value })} /></label>
    <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Replace or add source document")} description={t("Choose or drop a new file if you want to update the linked document")} selectedName={editingTransactionFile?.name} onFile={onEditingTransactionFileChange} />
    <button className="button primary" disabled={saving} onClick={onSaveEditedTransaction}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save transaction changes")}</button>
  </section> : null;
  const bankInProgressPanelFor = (eventValue: string) => {
    const rows = bankStatementInProgressLines
      .filter((line) => bankLineStagedEvent(line) === eventValue)
      .sort((a, b) => dateKey(a.transactionDate).localeCompare(dateKey(b.transactionDate)) || a.rowNumber - b.rowNumber);
    return <BankStatementInProgressPanel rows={rows} onUse={onUseBankStatementLine} />;
  };

  if (view === "accounting_dashboard") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("BOOK KEEPING BOOK")}</p><h2>{t("All transactions")}</h2><span>{t("Every money-in and money-out record saved from the bookkeeping category pages.")}</span></div><div className="accounting-status-pill">{transactions.length} {" " + t("records")}</div></div>
    <section className="accounting-summary-grid">
      <MoneyStat label={t("Money in")} value={income} tone="collected" />
      <MoneyStat label={t("Money out")} value={expenses} tone="fees" />
      <MoneyStat label={t("Net")} value={profit} tone={profit < 0 ? "fees" : "sales"} />
    </section>
    <div className="ledger-export-actions no-print"><button className="button secondary" disabled={!transactions.length} onClick={downloadBookkeepingLedgerCsv}>{t("Download CSV")}</button><button className="button primary" disabled={!transactions.length} onClick={() => printView("print-bookkeeping-ledger")}>{t("Print / Save PDF")}</button></div>
    {transactionEditPanel}
    <AccountingTransactionsTable transactions={transactions} ledgerEntries={ledgerEntries} documents={transactionDocuments} bankStatementLines={bankStatementLines} categoryName={categoryName} onOpenDocument={onOpenDocument} onEdit={onEditTransaction} onDelete={onDeleteTransaction} onBulkPaymentMethodChange={onBulkTransactionPaymentMethodChange} />
    <section className="bookkeeping-ledger-print card">
      <header className="financial-statement-title"><p>{t("Meaningful Plushies")}</p><h2>{t("Book Keeping Transaction Ledger")}</h2><span>{t("Generated on") + " "}{formatDate(new Date().toISOString(), true)}</span></header>
      <table className="bookkeeping-ledger-print-table">
        <thead><tr><th>{t("Date")}</th><th>{t("Description")}</th><th>{t("Business Event")}</th><th>{t("Account")}</th><th>{t("Payment")}</th><th>{t("Ledger Posting")}</th><th>{t("Amount")}</th><th>{t("Document")}</th></tr></thead>
        <tbody>{bookkeepingLedgerRows().map(({ transaction, document, paymentLabel, eventLabel, accountName, ledgerPosting }) => <tr key={transaction.id}>
          <td>{formatDate(transaction.transactionDate)}</td>
          <td><strong>{transaction.description}</strong><small>{transaction.supplier || transaction.source}{transaction.invoiceNumber ? ` - Invoice ${transaction.invoiceNumber}` : ""}</small></td>
          <td>{eventLabel}</td>
          <td>{accountName}</td>
          <td>{paymentLabel}<small>{transaction.paymentStatus === "on_credit" ? transaction.dueDate || transaction.supplierTerms || t("Outstanding") : transaction.paymentMethod || t("Bank Account")}</small></td>
          <td>{ledgerPosting}</td>
          <td>{formatMoney(transaction.amount)}</td>
          <td>{document?.fileName || "-"}</td>
        </tr>)}</tbody>
      </table>
    </section>
  </section>;

  if (view === "accounting_payable") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("UNSETTLED PAYMENTS")}</p><h2>{t("Deposits and credit purchases")}</h2><span>{t("Transactions stay here until the remaining payment is marked paid. Upload the payment proof when you settle it.")}</span></div><div className="accounting-status-pill">{unsettledTransactions.length} {" " + t("unsettled")}</div></div>
    <UnsettledPaymentsTable transactions={unsettledTransactions} files={settlementFiles} saving={saving} onFileChange={onSettlementFileChange} onSettle={onSettleTransaction} />
  </section>;

  if (view === "accounting_operating_costs") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("OPERATING COST")}</p><h2>{t("Pre-paid operating costs")}</h2><span>{t("Record operating-cost purchases as prepaid first. At month end, enter the amount used to move it into Operating Expense.")}</span></div><div className="accounting-status-pill">{formatMoney(operatingCostRemaining)} {" " + t("prepaid left")}</div></div>
    <section className="accounting-summary-grid">
      <MoneyStat label={t("Prepaid operating cost added")} value={operatingCostAdded} tone="sales" />
      <MoneyStat label={t("Paid into prepaid")} value={operatingCostPaid} tone="collected" />
      <MoneyStat label={t("Released to expense")} value={operatingCostUsed} tone="fees" />
      <MoneyStat label={t("Prepaid remaining")} value={operatingCostRemaining} tone="transfer" />
    </section>
    {bankInProgressPanelFor("operating_cost")}
    <section className="accounting-form-grid">
      <div className="accounting-form card">
        <h3>{t("Add prepaid operating cost")}</h3>
        <label>{t("Date")}<input type="date" value={transactionForm.transactionDate} onChange={(input) => onTransactionFormChange({ transactionDate: input.target.value })} /></label>
        <label>{t("Amount added to prepaid")}<input type="number" min="0" step="0.01" value={transactionForm.amount} onChange={(input) => onTransactionFormChange({ amount: input.target.value })} /></label>
        <label>{t("Supplier / source")}<input value={transactionForm.supplier} onChange={(input) => onTransactionFormChange({ supplier: input.target.value })} placeholder={t("Supplier or source")} /></label>
        <label>{t("Description")}<input value={transactionForm.description} onChange={(input) => onTransactionFormChange({ description: input.target.value })} placeholder={t("Example: Carton handling cost, fulfilment materials...")} /></label>
        <h3>{t("Payment")}</h3>
        <label>{t("Payment type")}<select value={transactionForm.paymentStatus} onChange={(input) => onTransactionFormChange({ paymentStatus: input.target.value as AccountingTransactionForm["paymentStatus"] })}><option value="paid_in_full">{t("Paid in full")}</option><option value="deposit_paid">{t("Deposit Paid")}</option><option value="on_credit">{t("On Credit")}</option></select></label>
        {transactionForm.paymentStatus !== "on_credit" && <label>{t("Paid from")}<select value={transactionForm.paymentMethod} onChange={(input) => onTransactionFormChange({ paymentMethod: input.target.value })}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label>}
        {transactionForm.paymentStatus === "deposit_paid" && <div className="accounting-two-cols"><label>{t("Deposit paid")}<input type="number" min="0" step="0.01" value={transactionForm.depositAmount} onChange={(input) => onTransactionFormChange({ depositAmount: input.target.value })} /></label><label>{t("Remaining")}<input readOnly value={formatMoney(Math.max(0, (Number(transactionForm.amount) || 0) - (Number(transactionForm.depositAmount) || 0)))} /></label></div>}
        {transactionForm.paymentStatus === "on_credit" && <div className="accounting-two-cols"><label>{t("Due date")}<input type="date" value={transactionForm.dueDate} onChange={(input) => onTransactionFormChange({ dueDate: input.target.value })} /></label><label>{t("Supplier terms")}<input value={transactionForm.supplierTerms} onChange={(input) => onTransactionFormChange({ supplierTerms: input.target.value })} placeholder={t("30 days, monthly...")} /></label></div>}
        <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Source document")} description={t("Choose or drop receipt, invoice, CSV, or image")} selectedName={transactionFile?.name} onFile={onTransactionFileChange} />
        <section className="posting-preview">
          <h3>{t("Posting preview")}</h3>
          {postingPreview.length ? postingPreview.map((entry) => <div key={entry.id}><span>{entry.entryType === "debit" ? t("Debit") : t("Credit")} {entry.accountName}</span><strong>{formatMoney(entry.amount)}</strong></div>) : <div><span>{t("Enter an amount to preview posting")}</span><strong>{formatMoney(0)}</strong></div>}
        </section>
        <button className="button primary" disabled={saving} onClick={onCreateTransaction}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save prepaid cost")}</button>
      </div>
      <div>
        <section className="accounting-form card operating-release-card">
          <h3>{t("Release monthly operating cost")}</h3>
          <p className="accounting-file-name">{t("This reduces") + " "}{prepaidOperatingCostAccountName} {" " + t("and records the amount as Operating Expense.")}</p>
          <label>{t("Month / date used")}<input type="date" value={operatingCostReleaseForm.transactionDate} onChange={(input) => onOperatingCostReleaseFormChange({ transactionDate: input.target.value })} /></label>
          <label>{t("Amount used this month")}<input type="number" min="0" step="0.01" value={operatingCostReleaseForm.amount} onChange={(input) => onOperatingCostReleaseFormChange({ amount: input.target.value })} placeholder={t("RM 0.00")} /></label>
          <label>{t("Description")}<input value={operatingCostReleaseForm.description} onChange={(input) => onOperatingCostReleaseFormChange({ description: input.target.value })} placeholder={`Operating cost used for ${formatMonthLabel(operatingCostReleaseForm.transactionDate)}`} /></label>
          <section className="posting-preview">
            <h3>{t("Posting preview")}</h3>
            <div><span>{t("Debit Operating Expense")}</span><strong>{formatMoney(Number(operatingCostReleaseForm.amount) || 0)}</strong></div>
            <div><span>{t("Credit") + " "}{prepaidOperatingCostAccountName}</span><strong>{formatMoney(Number(operatingCostReleaseForm.amount) || 0)}</strong></div>
          </section>
          <button className="button primary" disabled={saving} onClick={onReleaseOperatingCost}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Release to expense")}</button>
        </section>
        {transactionEditPanel}
        <AccountingTransactionsTable transactions={operatingCostPageTransactions} ledgerEntries={ledgerEntries} documents={transactionDocuments} bankStatementLines={bankStatementLines} categoryName={categoryName} onOpenDocument={onOpenDocument} onEdit={onEditTransaction} onDelete={onDeleteTransaction} onBulkPaymentMethodChange={onBulkTransactionPaymentMethodChange} />
      </div>
    </section>
  </section>;

  if (view === "accounting_files") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("SOURCE DOCUMENTS")}</p><h2>{t("Files linked to transactions")}</h2><span>{t("Every receipt, invoice, payment proof, or source document attached to a bookkeeping transaction appears here.")}</span></div><div className="accounting-status-pill">{documents.filter((document) => transactions.some((transaction) => transaction.documentId === document.id)).length} {" " + t("files")}</div></div>
    <AccountingFilesTable documents={documents} transactions={transactions} ledgerEntries={ledgerEntries} categoryName={categoryName} onOpen={onOpenDocument} />
  </section>;

  if (view === "accounting_bank_reconciliation") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("BANK STATEMENT MATCHING")}</p><h2>{t("Import bank rows, then decide row by row")}</h2><span>{t("Each row can be matched to an existing transaction, used to create a new entry, marked as sales already recorded, ignored, or removed.")}</span></div><div className="accounting-status-pill">{bankStatementUnmatched.length} {" " + t("unmatched")}</div></div>
    <section className="accounting-summary-grid">
      <article className="money-stat fees"><span>{t("Unmatched")}</span><strong>{bankStatementUnmatched.length}</strong></article>
      <article className="money-stat transfer"><span>{t("In progress")}</span><strong>{bankStatementInProgressLines.length}</strong></article>
      <article className="money-stat collected"><span>{t("Shopee")}</span><strong>{bankStatementShopeeLines.length}</strong></article>
      <article className="money-stat transfer"><span>{t("Accounts")}</span><strong>{bankStatementAccountLines.length}</strong></article>
      <article className="money-stat sales"><span>{t("Payment processor")}</span><strong>{bankStatementPaymentProcessorLines.length}</strong></article>
      <article className="money-stat collected"><span>{t("Sales")}</span><strong>{bankStatementSalesLines.length}</strong></article>
      <article className="money-stat fees"><span>{t("Transfer within accounts")}</span><strong>{bankStatementTransferLines.length}</strong></article>
    </section>
    <section className="csv-import-layout bank-statement-layout">
      <div className="accounting-form card">
        <h3>{t("Import bank statement")}</h3>
        <FileDropZone accept="application/pdf,.pdf,.csv,text/csv" title={t("Choose or drop bank statement")} description={bankStatementFileName || t("PDF or CSV from your bank")} onFile={(file) => onReadBankStatement(file ?? undefined)} className="compact-file-drop" />
        <label>{t("Or paste CSV content")}<textarea value={bankStatementCsv} onChange={(event) => onBankStatementCsvChange(event.target.value)} placeholder={t("Date, Description, Debit, Credit, Balance...")} /></label>
        <div className="csv-import-actions"><button className="button primary" disabled={saving || !bankStatementCsv.trim()} onClick={() => onReadBankStatement()}>{saving ? <LoadingIndicator>{t("Importing...")}</LoadingIndicator> : t("Import pasted CSV")}</button><button className="button secondary" type="button" onClick={onClearBankStatement}>{t("Clear")}</button></div>
        <section className="posting-preview">
          <h3>{t("How this works")}</h3>
          <div><span>{t("Match")}</span><strong>{t("Link the bank row to an existing unlinked transaction within +/- 3 days")}</strong></div>
          <div><span>{t("New")}</span><strong>{t("Create a bookkeeping transaction from this bank row")}</strong></div>
          <div><span>{t("Sales")}</span><strong>{t("Mark customer bank-transfer sales as already recorded from fulfilment")}</strong></div>
        </section>
      </div>
      <section className={`card accounting-table-card bank-statement-card ${bankStatementFocusMode ? "bank-statement-fullscreen" : ""} lock-${lockedBankStatementColumn}`}>
        <div className="bank-lines-heading">
          <div><h3>{selectedBankStatementSectionLabel}</h3><span>{shownBankStatementLines.length} {" " + t("shown from") + " "}{bankStatementLines.length} {" " + t("imported row")}{bankStatementLines.length === 1 ? "" : t("s")}</span></div>
          <div className="bank-lines-controls no-print">
            <div className="bank-section-pills" aria-label={t("Bank statement sections")}>{bankStatementSections.map((section) => <button key={section.value} className={selectedBankStatementSection === section.value ? "active" : ""} onClick={() => setSelectedBankStatementSection(section.value)}>{section.label}</button>)}</div>
            <div className="bank-lines-tool-row">
              <label>{t("Lock column")}<select value={lockedBankStatementColumn} onChange={(event) => setLockedBankStatementColumn(event.target.value as "none" | "status" | "date" | "description")}><option value="none">{t("No locked column")}</option><option value="status">{t("Status")}</option><option value="date">{t("Date")}</option><option value="description">{t("Description")}</option></select></label>
              <button className="button secondary" disabled={!bankStatementLines.length} onClick={() => setBankStatementFocusMode((current) => !current)}>{bankStatementFocusMode ? t("Exit full screen") : t("Full screen")}</button>
            </div>
          </div>
        </div>
        <div className="bank-bulk-actions no-print">
          <label className="bank-select-all"><input type="checkbox" checked={allShownBankLinesSelected} disabled={!shownBankStatementLines.length} onChange={(event) => toggleShownBankLineSelection(event.target.checked)} /> {" " + t("Select shown")}</label>
          <span>{selectedShownBankLines.length} {" " + t("selected")}</span>
          <button className="view-button" disabled={saving || !selectedActionableBankLines.some((line) => line.moneyOut > 0)} onClick={() => applyBulkBankStatementAction("ads")}>{t("Ads")}</button>
          <button className="view-button" disabled={saving || !selectedActionableBankLines.some((line) => line.moneyOut > 0)} onClick={() => applyBulkBankStatementAction("drawings")}>{t("Drawings")}</button>
          <button className="view-button" disabled={saving || !selectedActionableBankLines.length} onClick={() => applyBulkBankStatementAction("shopee")}>{t("Shopee")}</button>
          <button className="view-button" disabled={saving || !selectedActionableBankLines.some((line) => line.moneyIn > 0)} onClick={() => applyBulkBankStatementAction("sales")}>{t("Sales")}</button>
          <button className="view-button" disabled={saving || !selectedActionableBankLines.length} onClick={() => applyBulkBankStatementAction("ignore")}>{t("Ignore")}</button>
          <button className="view-button danger-text" disabled={saving || !selectedShownBankLines.length} onClick={() => applyBulkBankStatementAction("remove")}>{t("Remove")}</button>
          <button className="view-button" disabled={!selectedShownBankLines.length} onClick={() => setSelectedBankLineIds((current) => current.filter((id) => !shownBankLineIds.includes(id)))}>{t("Clear")}</button>
        </div>
        <div className="table-scroll bank-statement-lines-scroll"><table className="orders-table bank-statement-table"><thead><tr><th><input type="checkbox" checked={allShownBankLinesSelected} disabled={!shownBankStatementLines.length} onChange={(event) => toggleShownBankLineSelection(event.target.checked)} /></th><th>{t("Status")}</th><th>{t("Date")}</th><th>{t("Bank")}</th><th>{t("Description")}</th><th>{t("Amount")}</th><th>{t("Action")}</th></tr></thead><tbody>{shownBankStatementLines.map((line) => {
          const form = bankStatementMatchForms[line.id] ?? { businessEvent: line.suggestedEvent || (line.moneyIn > 0 ? "other_income" : "expense"), accountName: line.suggestedAccount || "", notes: "" };
          const options = bankStatementAccountOptions(form.businessEvent);
          const selectedFormAccount = options.includes(form.accountName) ? form.accountName : options[0] || "";
          const action = bankLineActions[line.id] || "";
          const candidates = candidateTransactionsForBankLine(line);
          const pairCandidates = candidateInternalTransfersForBankLine(line);
          const selectedPair = bankStatementLines.find((candidate) => candidate.id === bankLineSelectedPairs[line.id]);
          const selectedTransaction = transactions.find((transaction) => transaction.id === bankLineSelectedTransactions[line.id]);
          const selectedMatchAmount = bankLineMatchAmounts[line.id] ?? (selectedTransaction ? String(selectedTransaction.amount) : "");
          const noteValue = bankStatementNoteDrafts[line.id] ?? line.notes ?? "";
          const noteChanged = noteValue !== (line.notes ?? "");
          const matchedTransactionIds = getBankMatchedTransactionIds(line);
          const matchedTransactions = transactions.filter((transaction) => matchedTransactionIds.includes(transaction.id));
          const matchedTotal = getBankMatchedTotal(line, transactions);
          const remainingAmount = getBankRemainingAmount(line, transactions);
          const hasLinkedTransactions = matchedTransactions.length > 0;
          const isPartialMatch = hasLinkedTransactions && remainingAmount > 0.01 && line.matchStatus !== "ignored";
          const statusLabel = bankLineStatusLabel(line, isPartialMatch);
          const statusClass = statusLabel.replace(/\s+/g, "-");
          const canOpenLinked = hasLinkedTransactions;
          const inProgress = bankLineSection(line) === "in_progress";
          return <Fragment key={line.id}>
          <tr className={`bank-line-${line.matchStatus} ${canOpenLinked ? "clickable-bank-line" : ""}`} onClick={(event) => { if (!canOpenLinked || (event.target as HTMLElement).closest("button,a,input,textarea,select")) return; onOpenLinkedBankTransaction(line); }}>
            <td><input type="checkbox" checked={selectedBankLineIds.includes(line.id)} onChange={(event) => toggleBankLineSelection(line.id, event.target.checked)} onClick={(event) => event.stopPropagation()} /></td>
            <td><span className={`source-document-pill ${statusClass}`}>{statusLabel}</span></td>
            <td>{formatDate(line.transactionDate)}<br /><small>{line.reference || `Row ${line.rowNumber}`}</small></td>
            <td>{bankLineBankName(line)}</td>
            <td><strong>{line.description}</strong>{line.notes && <><br /><small>{line.notes}</small></>}{canOpenLinked && <small className="linked-transaction-hint">{t("Click row to view linked transaction")}</small>}</td>
            <td><strong className={`bank-amount ${line.moneyIn > 0 ? "money-in" : "money-out"}`}>{formatMoney(line.moneyIn > 0 ? line.moneyIn : line.moneyOut)}</strong><br /><small>{line.moneyIn > 0 ? t("money in") : t("money out")}</small></td>
            <td><div className="bank-row-actions">{inProgress ? <button className="view-button" disabled={saving} onClick={() => onUseBankStatementLine(line)}>{t("Use row")}</button> : <><button className="view-button" disabled={saving || line.matchStatus !== "unmatched"} onClick={() => setBankLineActions((current) => ({ ...current, [line.id]: current[line.id] === "match" ? "" : "match" }))}>{t("Match")}</button><button className="view-button" disabled={saving || line.matchStatus !== "unmatched"} onClick={() => setBankLineActions((current) => ({ ...current, [line.id]: current[line.id] === "new" ? "" : "new" }))}>{t("New")}</button><button className="view-button" disabled={saving || line.matchStatus !== "unmatched" || line.moneyOut <= 0} onClick={() => onMatchBankStatementLine(line, { businessEvent: "marketing_expense", accountName: quickMarketingAccountForLine(line), notes: noteValue })}>{t("Ads")}</button><button className="view-button" disabled={saving || line.matchStatus !== "unmatched" || line.moneyOut <= 0} onClick={() => onMatchBankStatementLine(line, { businessEvent: "owner_drawings", accountName: "Owner Drawings", notes: noteValue })}>{t("Drawings")}</button><button className="view-button" disabled={saving || line.matchStatus !== "unmatched"} onClick={() => onStageBankStatementLine(line, "Shopee Pay")}>{t("Shopee")}</button><button className="view-button" disabled={saving || line.matchStatus !== "unmatched"} onClick={() => setBankLineActions((current) => ({ ...current, [line.id]: current[line.id] === "pair" ? "" : "pair" }))}>{t("Pair")}</button><button className="view-button" disabled={saving || line.matchStatus !== "unmatched" || line.moneyIn <= 0} onClick={() => onMarkBankStatementSales(line)}>{t("Sales")}</button><button className="view-button" disabled={saving || line.matchStatus !== "unmatched"} onClick={() => onIgnoreBankStatementLine(line)}>{t("Ignore")}</button></>}<button className="view-button" disabled={saving} onClick={() => setBankLineActions((current) => ({ ...current, [line.id]: current[line.id] === "note" ? "" : "note" }))}>{t("Note")}</button><button className="view-button danger-text" disabled={saving} onClick={() => onDeleteBankStatementLine(line)}>{t("Remove")}</button></div>{hasLinkedTransactions && <div className={`bank-match-counter ${remainingAmount > 0.01 ? "partial" : "balanced"}`}><span>{formatMoney(matchedTotal)} {" " + t("matched")}</span><strong>{remainingAmount > 0.01 ? `${formatMoney(remainingAmount)} left` : t("Balanced")}</strong></div>}</td>
          </tr>
          {action === "note" && <tr className="bank-line-detail-row"><td colSpan={7}><section className="posting-preview bank-line-action-panel bank-line-note-panel"><h3>{t("Bank row note")}</h3><p>{t("Add a reminder or explanation for this statement row.")}</p><div className="bank-line-note"><textarea value={noteValue} onChange={(event) => onBankStatementNoteChange(line.id, event.target.value)} placeholder={t("Add note for this bank row...")} /><button className="button primary" disabled={!noteChanged || saving} onClick={() => onSaveBankStatementNote(line)}>{t("Save note")}</button></div></section></td></tr>}
          {action === "match" && line.matchStatus === "unmatched" && <tr className="bank-line-detail-row"><td colSpan={7}><section className="posting-preview bank-line-action-panel"><h3>{t("Match existing transaction")}</h3><p>{t("Showing unlinked bookkeeping transactions within +/- 3 days of this bank row. You can correct the selected transaction amount before matching.")}</p><div className="bank-match-summary"><span>{t("Bank amount") + " "}{formatMoney(getBankLineAmount(line))}</span><span>{t("Matched") + " "}{formatMoney(matchedTotal)}</span><strong>{remainingAmount > 0.01 ? `${formatMoney(remainingAmount)} left` : t("Balanced")}</strong></div>{matchedTransactions.length > 0 && <div className="bank-linked-list">{matchedTransactions.map((transaction) => <div key={transaction.id}><span>{formatDate(transaction.transactionDate)}</span><strong>{transaction.description}</strong><em>{formatMoney(transaction.amount)}</em></div>)}</div>}<div className="bank-match-edit-grid"><label>{t("Existing transaction")}<select value={bankLineSelectedTransactions[line.id] || ""} onChange={(event) => { const transactionId = event.target.value; const nextTransaction = transactions.find((item) => item.id === transactionId); setBankLineSelectedTransactions((current) => ({ ...current, [line.id]: transactionId })); setBankLineMatchAmounts((current) => ({ ...current, [line.id]: nextTransaction ? String(nextTransaction.amount) : "" })); }}><option value="">{t("Choose transaction")}</option>{candidates.map((transaction) => <option key={transaction.id} value={transaction.id}>{formatDate(transaction.transactionDate)} | {transaction.description} | {displayAccountingAccountName(transaction.accountName)} | {formatMoney(transaction.amount)}</option>)}</select></label><label>{t("Amount to match / update")}<input type="number" min="0" step="0.01" value={selectedMatchAmount} disabled={!selectedTransaction} onChange={(event) => setBankLineMatchAmounts((current) => ({ ...current, [line.id]: event.target.value }))} placeholder={selectedTransaction ? String(selectedTransaction.amount) : t("Choose transaction first")} /></label></div>{selectedTransaction && Math.abs((Number(selectedMatchAmount) || 0) - selectedTransaction.amount) >= 0.005 && <p className="bank-match-edit-note">{t("This will update the selected transaction from") + " "}{formatMoney(selectedTransaction.amount)} {" " + t("to") + " "}{formatMoney(Number(selectedMatchAmount) || 0)} {" " + t("before matching.")}</p>}<div className="csv-import-actions"><button className="button primary" disabled={!selectedTransaction || saving || !(Number(selectedMatchAmount) > 0)} onClick={() => selectedTransaction && onLinkBankStatementLine(line, selectedTransaction, Number(selectedMatchAmount))}>{t("Match and update amount")}</button>{!candidates.length && <span>{t("No unlinked transactions found within +/- 3 days.")}</span>}</div></section></td></tr>}
          {action === "pair" && line.matchStatus === "unmatched" && <tr className="bank-line-detail-row"><td colSpan={7}><section className="posting-preview bank-line-action-panel"><h3>{t("Pair internal bank transfer")}</h3><p>{t("Choose the matching money-in or money-out row from another bank account. Both rows will be marked as internal transfer and excluded from income/expenses.")}</p><div className="bank-match-summary"><span>{t("This row") + " "}{formatMoney(getBankLineAmount(line))}</span><span>{line.moneyIn > 0 ? t("Money in") : t("Money out")}</span><strong>{t("Same day or 1 day apart")}</strong></div><label>{t("Matching bank row")}<select value={bankLineSelectedPairs[line.id] || ""} onChange={(event) => setBankLineSelectedPairs((current) => ({ ...current, [line.id]: event.target.value }))}><option value="">{t("Choose matching bank row")}</option>{pairCandidates.map((candidate) => <option key={candidate.id} value={candidate.id}>{formatDate(candidate.transactionDate)} | {bankLineBankName(candidate)} | {candidate.moneyIn > 0 ? t("Money in") : t("Money out")} | {formatMoney(getBankLineAmount(candidate))} {" " + t("| Row") + " "}{candidate.rowNumber}</option>)}</select></label>{pairCandidates.length > 0 && <div className="bank-linked-list">{pairCandidates.map((candidate) => <div key={candidate.id}><span>{formatDate(candidate.transactionDate)}</span><strong>{bankLineBankName(candidate)} | {candidate.description}</strong><em>{formatMoney(getBankLineAmount(candidate))}</em></div>)}</div>}<div className="csv-import-actions"><button className="button primary" disabled={!selectedPair || saving} onClick={() => selectedPair && onPairInternalTransferLine(line, selectedPair)}>{t("Pair selected rows")}</button>{!pairCandidates.length && <span>{t("No exact opposite row found within 1 day. Import the other bank statement first, or ignore manually.")}</span>}</div></section></td></tr>}
          {action === "new" && line.matchStatus === "unmatched" && !inProgress && <tr className="bank-line-detail-row"><td colSpan={7}><section className="posting-preview bank-line-action-panel"><h3>{t("Send to in progress")}</h3><p>{t("Choose which bookkeeping section should finish this bank row. The row will appear on that page, separate from the transaction ledger, until you save the final entry.")}</p><div className="accounting-two-cols"><label>{t("Bookkeeping section")}<select value={form.businessEvent} onChange={(event) => onBankStatementMatchFormChange(line.id, { businessEvent: event.target.value, accountName: "" })}><option value="expense">{t("Expenses")}</option><option value="inventory_purchase">{t("Inventory")}</option><option value="asset_purchase">{t("Assets")}</option><option value="marketing_expense">{t("Marketing")}</option><option value="operating_cost">{t("Operating cost")}</option><option value="other_income">{t("Other income")}</option><option value="owner_contribution">{t("Owner capital")}</option><option value="owner_drawings">{t("Owner drawings")}</option><option value="payment_processor_paid">{t("Payment processor")}</option><option value="internal_transfer">{t("Transfer within accounts")}</option><option value="ignore">{t("Ignore")}</option></select></label><label>{form.businessEvent === "payment_processor_paid" ? t("Processor") : t("Suggested account")}<select value={selectedFormAccount} disabled={form.businessEvent === "ignore"} onChange={(event) => onBankStatementMatchFormChange(line.id, { accountName: event.target.value })}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label></div><label>{t("Notes")}<input value={form.notes} onChange={(event) => onBankStatementMatchFormChange(line.id, { notes: event.target.value })} placeholder={t("Optional note")} /></label><button className="button primary" disabled={saving} onClick={() => onStageBankStatementLine(line)}>{form.businessEvent === "internal_transfer" ? t("Pair internal transfer") : t("Move to in progress")}</button></section></td></tr>}
          </Fragment>;
        })}</tbody></table>{!shownBankStatementLines.length && <div className="empty"><strong>{t("No") + " "}{selectedBankStatementSectionLabel.toLowerCase()} {" " + t("rows yet")}</strong><p>{bankStatementLines.length ? t("Rows will move here when you mark or pair them.") : t("Drop a PDF or CSV statement to start matching transactions from your bank.")}</p></div>}</div>
      </section>
    </section>
    <section className="card bank-statement-reference bank-statement-reference-print">
      <div className="bank-reference-heading">
        <div><p>{t("BANK STATEMENT REFERENCE")}</p><h3>{t("Monthly statement view")}</h3><span>{t("Saved imported rows in the original statement format for checking and PDF reference.")}</span></div>
        <div className="bank-reference-actions no-print">
          <label>{t("Month")}<select value={selectedBankStatementMonth} onChange={(event) => setSelectedBankStatementMonth(event.target.value)}><option value="all">{t("All months")}</option>{bankStatementMonthOptions.map((month) => <option key={month} value={month}>{formatMonthLabel(`${month}-01`)}</option>)}</select></label>
          <button className="button primary" disabled={!bankStatementLines.length} onClick={() => printView("print-bank-statement")}>{t("Print / Save PDF")}</button>
        </div>
      </div>
      <div className="bank-reference-print-title">
        <p>{t("Meaningful Plushies")}</p>
        <h2>{t("Bank Statement Reference")}</h2>
        <span>{selectedBankStatementMonth === "all" ? t("All imported months") : formatMonthLabel(`${selectedBankStatementMonth}-01`)}</span>
      </div>
      <div className="bank-reference-months">
        {shownBankStatementGroups.map((group) => {
          const debitTotal = group.lines.reduce((total, line) => total + line.moneyOut, 0);
          const creditTotal = group.lines.reduce((total, line) => total + line.moneyIn, 0);
          return <section className="bank-reference-month" key={group.month}>
            <div className="bank-month-title"><strong>{formatMonthLabel(`${group.month}-01`)}</strong><span>{group.lines.length} {" " + t("transaction")}{group.lines.length === 1 ? "" : t("s")}</span></div>
            <div className="bank-reference-table-wrap">
              <table className="bank-reference-table">
                <thead><tr><th>{t("Date")}</th><th>{t("Transaction")}</th><th>{t("Debit")}</th><th>{t("Credit")}</th><th>{t("Balance")}</th></tr></thead>
                <tbody>
                  {group.lines.map((line) => <tr key={line.id}>
                    <td>{formatStatementDate(line.transactionDate)}</td>
                    <td><strong>{line.description}</strong>{line.reference && <small>{line.reference}</small>}{line.notes && <em>{line.notes}</em>}</td>
                    <td>{line.moneyOut > 0 ? <span className="statement-amount money-out">{formatStatementNumber(line.moneyOut)}</span> : ""}</td>
                    <td>{line.moneyIn > 0 ? <span className="statement-amount money-in">{formatStatementNumber(line.moneyIn)}</span> : ""}</td>
                    <td>{formatStatementNumber(line.balance)}</td>
                  </tr>)}
                </tbody>
                <tfoot><tr><td colSpan={2}>{t("Monthly total")}</td><td>{formatStatementNumber(debitTotal)}</td><td>{formatStatementNumber(creditTotal)}</td><td /></tr></tfoot>
              </table>
            </div>
          </section>;
        })}
        {!shownBankStatementGroups.length && <div className="empty"><strong>{t("No monthly reference yet")}</strong><p>{t("Import a bank statement first, then the monthly reference will appear here.")}</p></div>}
      </div>
    </section>
  </section>;

  if (view === "accounting_csv_import") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("BOOK KEEPING CSV IMPORT")}</p><h2>{t("Import transactions automatically")}</h2><span>{t("Upload either the simple bookkeeping CSV or the strict AI Accountant CSV. The AI import never guesses categories: uncertain rows go to review.")}</span></div><div className="accounting-status-pill">{csvRows.length + aiRows.length} {" " + t("rows")}</div></div>
    <section className="card accounting-table-card">
      <div className="accounting-form-heading">
        <div><h3>{t("AI Accountant CSV")}</h3><p>{t("Use the accountant template with exact columns. Create, match, ignore, internal transfer, and manual review rows are handled separately.")}</p></div>
        <div className="csv-import-actions"><button className="button primary" disabled={!aiImportCanSave || saving} onClick={onImportAiAccountantCsv}>{saving ? <LoadingIndicator>{t("Importing...")}</LoadingIndicator> : t("Confirm AI import")}</button><button className="button secondary" type="button" onClick={onClearAiAccountantCsv}>{t("Clear")}</button></div>
      </div>
      <FileDropZone accept=".csv,text/csv" title={t("Choose or drop AI Accountant CSV")} description={aiFileName || t("Uses the exact AI accountant import template")} selectedName={aiFileName} onFile={(file) => onReadAiAccountantCsv(file ?? undefined)} className="compact-file-drop" />
      <section className="sales-stats ai-import-stats">
        {(Object.keys(aiGroupLabels) as AiImportGroup[]).map((group) => <article key={group} className={`money-stat ${group === "ready" || group === "matched" ? "sales" : group === "error" || group === "duplicate" ? "fees" : "transfer"}`}><span>{aiGroupLabels[group]}</span><strong>{(aiGroupCounts[group] ?? 0).toLocaleString("en-MY")}</strong></article>)}
      </section>
      <div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Row")}</th><th>{t("Status")}</th><th>{t("Action")}</th><th>{t("Date")}</th><th>{t("Bank description")}</th><th>{t("Business event")}</th><th>{t("Account")}</th><th>{t("Amount")}</th><th>{t("Issue / AI reason")}</th></tr></thead><tbody>{aiRows.map((row) => <tr key={row.id} className={row.group === "error" || row.group === "duplicate" || row.group === "manual" ? "csv-warning-row" : ""}><td>{row.rowNumber}</td><td><span className={`source-document-pill ${row.group === "ready" || row.group === "matched" ? "matched" : row.group === "ignored" || row.group === "internal" ? "ignored" : ""}`}>{aiGroupLabels[row.group]}</span></td><td>{row.importAction || "-"}</td><td>{row.bankDate ? formatDate(row.bankDate) : "-"}</td><td><strong>{row.bankDescription || row.description}</strong><br /><small>{row.counterparty || row.bankReference || "-"}</small></td><td>{row.businessEvent || "-"}</td><td>{row.account || "-"}</td><td><strong>{formatMoney(row.amount || row.bankAmount)}</strong><br /><small>{row.bankDirection || "-"}</small></td><td>{[...row.errors, ...row.warnings, row.aiReason].filter(Boolean).join(" | ") || "-"}</td></tr>)}</tbody></table>{!aiRows.length && <div className="empty"><strong>{t("No AI Accountant CSV loaded yet")}</strong><p>{t("Drop the accountant CSV here to validate every row before it touches the book.")}</p></div>}</div>
      {aiReviews.length > 0 && <section className="posting-preview">
        <h3>{t("Saved review queue")}</h3>
        <p>{aiReviews.length} {" " + t("row")}{aiReviews.length === 1 ? "" : t("s")} {" " + t("were held back because they need manual checking, looked duplicated, or had an error.")}</p>
        <div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Date")}</th><th>{t("Status")}</th><th>{t("Description")}</th><th>{t("Account")}</th><th>{t("Amount")}</th><th>{t("Reason")}</th></tr></thead><tbody>{aiReviews.slice(0, 20).map((row) => <tr key={row.id}><td>{row.bankDate ? formatDate(row.bankDate) : "-"}</td><td><span className="source-document-pill ignored">{row.status.replace(/_/g, " ")}</span></td><td><strong>{row.bankDescription || row.description}</strong><br /><small>{row.bankTransactionId || row.duplicateCheckKey || "-"}</small></td><td>{row.account || "-"}</td><td><strong>{formatMoney(row.amount || row.bankAmount)}</strong></td><td>{row.notes || row.aiReason || "-"}</td></tr>)}</tbody></table></div>
      </section>}
    </section>
    <section className="csv-import-layout">
      <div className="accounting-form card">
        <h3>{t("Simple bookkeeping CSV")}</h3>
        <FileDropZone accept=".csv,text/csv" title={t("Choose or drop bookkeeping CSV")} description={csvFileName || t("CSV columns can be in any order")} onFile={(file) => onReadBookkeepingCsv(file ?? undefined)} className="compact-file-drop" />
        <section className="posting-preview">
          <h3>{t("Accepted columns")}</h3>
          <p>{t("Use any of these common headers. Extra columns are ignored.")}</p>
          <div><span>{t("Date")}</span><strong>{t("date, transaction date")}</strong></div>
          <div><span>{t("Details")}</span><strong>{t("description, memo, notes")}</strong></div>
          <div><span>{t("Category")}</span><strong>{t("category, account, item")}</strong></div>
          <div><span>{t("Amount")}</span><strong>{t("amount, total, debit, credit")}</strong></div>
          <div><span>{t("Inventory")}</span><strong>{t("quantity, unit cost")}</strong></div>
        </section>
        <div className="csv-import-actions"><button className="button primary" disabled={!csvRows.some((row) => row.amount > 0) || saving} onClick={onImportBookkeepingCsv}>{saving ? <LoadingIndicator>{t("Importing...")}</LoadingIndicator> : `Import ${csvRows.filter((row) => row.amount > 0).length} rows`}</button><button className="button secondary" type="button" onClick={onClearBookkeepingCsv}>{t("Clear")}</button></div>
      </div>
      <section className="card accounting-table-card">
        <h3>{t("Import preview")}</h3>
        <div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Row")}</th><th>{t("Date")}</th><th>{t("Detected type")}</th><th>{t("Category")}</th><th>{t("Description")}</th><th>{t("Amount")}</th><th>{t("Payment")}</th><th>{t("Warnings")}</th></tr></thead><tbody>{csvRows.map((row) => <tr key={row.id} className={row.warnings.length ? "csv-warning-row" : ""}><td>{row.rowNumber}</td><td>{formatDate(row.transactionDate)}</td><td>{businessEvents.find((event) => event.value === row.businessEvent)?.label}</td><td><strong>{row.categoryName}</strong>{row.quantity > 0 && <><br /><small>{row.quantity} {" " + t("x") + " "}{formatMoney(row.unitCost)}</small></>}</td><td>{row.description}<br /><small>{row.supplier || "-"}</small></td><td><strong>{formatMoney(row.amount)}</strong></td><td>{row.paymentStatus.replace(/_/g, " ")}<br /><small>{row.paymentMethod}</small></td><td>{row.warnings.length ? row.warnings.join(", ") : "-"}</td></tr>)}</tbody></table>{!csvRows.length && <div className="empty"><strong>{t("No CSV loaded yet")}</strong><p>{t("Upload a CSV to preview the bookkeeping entries before importing.")}</p></div>}</div>
      </section>
    </section>
  </section>;

  if (view === "accounting_owner_equity") {
    const ownerEvent = transactionForm.businessEvent === "owner_drawings" ? "owner_drawings" : "owner_contribution";
    const ownerTransactions = transactions
      .filter((transaction) => transaction.businessEvent === "owner_contribution" || transaction.businessEvent === "owner_drawings" || (transaction.businessEvent === "payment_processor_paid" && ["Owner's Equity", "Drawings", "Owner Capital", "Owner Drawings"].includes(transaction.accountName)))
      .sort((a, b) => dateKey(a.transactionDate).localeCompare(dateKey(b.transactionDate)) || a.createdAt.localeCompare(b.createdAt));
    const ownerCapitalTotal = ownerTransactions
      .filter((transaction) => transaction.businessEvent === "owner_contribution" || ["Owner's Equity", "Owner Capital"].includes(transaction.accountName))
      .reduce((total, transaction) => total + transaction.amount, 0);
    const ownerDrawingsTotal = ownerTransactions
      .filter((transaction) => transaction.businessEvent === "owner_drawings" || ["Drawings", "Owner Drawings"].includes(transaction.accountName))
      .reduce((total, transaction) => total + transaction.amount, 0);
    const ownerInProgressRows = bankStatementInProgressLines
      .filter((line) => ["owner_contribution", "owner_drawings"].includes(bankLineStagedEvent(line)))
      .sort((a, b) => dateKey(a.transactionDate).localeCompare(dateKey(b.transactionDate)) || a.rowNumber - b.rowNumber);
    const ownerAmount = Number(transactionForm.amount) || 0;
    return <section className="accounting-workspace">
      <div className="accounting-hero card"><div><p>{t("OWNER'S EQUITY")}</p><h2>{t("Capital and drawings")}</h2><span>{t("Record money you put into the business, and money you take out from the business. These go to equity, not sales or expenses.")}</span></div><div className="accounting-status-pill">{formatMoney(ownerCapitalTotal - ownerDrawingsTotal)}</div></div>
      <section className="accounting-summary-grid">
        <MoneyStat label={t("Owner capital put in")} value={ownerCapitalTotal} tone="sales" />
        <MoneyStat label={t("Owner drawings taken out")} value={ownerDrawingsTotal} tone="fees" />
        <MoneyStat label={t("Net owner equity movement")} value={ownerCapitalTotal - ownerDrawingsTotal} tone={ownerCapitalTotal - ownerDrawingsTotal < 0 ? "fees" : "collected"} />
      </section>
      <BankStatementInProgressPanel rows={ownerInProgressRows} onUse={onUseBankStatementLine} />
      <section className="accounting-form-grid">
        <div className="accounting-form card">
          <h3>{t("New owner's equity record")}</h3>
          <label>{t("Date")}<input type="date" value={transactionForm.transactionDate} onChange={(input) => onTransactionFormChange({ transactionDate: input.target.value })} /></label>
          <label>{t("Transaction type")}<select value={ownerEvent} onChange={(input) => onTransactionFormChange({ businessEvent: input.target.value as AccountingTransactionForm["businessEvent"], categoryId: "", accountName: "", paymentStatus: "paid_in_full" })}><option value="owner_contribution">{t("Capital put into business")}</option><option value="owner_drawings">{t("Money taken from business")}</option></select></label>
          <label>{ownerEvent === "owner_drawings" ? t("Paid from") : t("Money received into")}<select value={transactionForm.paymentMethod} onChange={(input) => onTransactionFormChange({ paymentMethod: input.target.value })}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label>
          <label>{ownerEvent === "owner_drawings" ? t("Amount taken out") : t("Capital amount")}<input type="number" min="0" step="0.01" value={transactionForm.amount} onChange={(input) => onTransactionFormChange({ amount: input.target.value })} /></label>
          <label>{t("Description")}<input value={transactionForm.description} onChange={(input) => onTransactionFormChange({ description: input.target.value })} placeholder={ownerEvent === "owner_drawings" ? t("Example: Owner withdrawal for personal use") : t("Example: Owner capital injection")} /></label>
          <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Source document")} description={t("Choose or drop transfer proof, receipt, bank slip, or image")} selectedName={transactionFile?.name} onFile={onTransactionFileChange} />
          <label>{t("Notes")}<textarea value={transactionForm.notes} onChange={(event) => onTransactionFormChange({ notes: event.target.value })} /></label>
          <section className="posting-preview">
            <h3>{t("Posting preview")}</h3>
            {ownerEvent === "owner_drawings" ? <>
              <div><span>{t("Debit Owner Drawings")}</span><strong>{formatMoney(ownerAmount)}</strong></div>
              <div><span>{t("Credit") + " "}{transactionForm.paymentMethod || t("Bank Account")}</span><strong>{formatMoney(ownerAmount)}</strong></div>
            </> : <>
              <div><span>{t("Debit") + " "}{transactionForm.paymentMethod || t("Bank Account")}</span><strong>{formatMoney(ownerAmount)}</strong></div>
              <div><span>{t("Credit Owner Capital")}</span><strong>{formatMoney(ownerAmount)}</strong></div>
            </>}
          </section>
          <button className="button primary" disabled={saving} onClick={onCreateTransaction}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save owner's equity record")}</button>
        </div>
        <div>
          {transactionEditPanel}
          <AccountingTransactionsTable transactions={ownerTransactions} ledgerEntries={ledgerEntries} documents={transactionDocuments} bankStatementLines={bankStatementLines} categoryName={categoryName} onOpenDocument={onOpenDocument} onEdit={onEditTransaction} onDelete={onDeleteTransaction} onBulkPaymentMethodChange={onBulkTransactionPaymentMethodChange} />
        </div>
      </section>
    </section>;
  }

  if (categoryEvent) {
    const isInventory = categoryEvent.value === "inventory_purchase";
    const isAsset = categoryEvent.value === "asset_purchase";
    const isMoneyIn = categoryEvent.value === "payment_processor_paid";
    const isOtherIncome = categoryEvent.value === "other_income";
    const newAccountLabel = isAsset ? "New asset name" : isInventory ? "New inventory account name" : isOtherIncome ? "New income account name" : categoryEvent.value === "marketing_expense" ? "New marketing account name" : "New expense account name";
    const otherIncomeTotal = otherIncomeSaleLines.reduce((total, line) => total + (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0), 0);
    const otherIncomeUnits = otherIncomeSaleLines.reduce((total, line) => total + (Number(line.quantity) || 0), 0);
    const calculatedAmount = isOtherIncome ? otherIncomeTotal : Number(transactionForm.amount) || ((Number(transactionForm.quantity) || 0) * (Number(transactionForm.unitCost) || 0));
    const processorPayouts = transactions.filter((transaction) => transaction.businessEvent === "payment_processor_paid");
    const processorPayoutIds = new Set(processorPayouts.map((transaction) => transaction.id));
    const stripePaid = processorPayouts.filter((transaction) => transaction.accountName === "Stripe").reduce((total, transaction) => total + transaction.amount, 0);
    const xenditPaid = processorPayouts.filter((transaction) => transaction.accountName === "Xendit").reduce((total, transaction) => total + transaction.amount, 0);
    const ownerEquity = transactions.filter((transaction) => transaction.businessEvent === "owner_contribution" || ["Owner's Equity", "Owner Capital"].includes(transaction.accountName)).reduce((total, transaction) => total + transaction.amount, 0);
    const drawings = transactions.filter((transaction) => transaction.businessEvent === "owner_drawings" || ["Drawings", "Owner Drawings"].includes(transaction.accountName)).reduce((total, transaction) => total + transaction.amount, 0);
    const bankLedgerNet = ledgerEntries
      .filter((entry) => processorPayoutIds.has(entry.transactionId) && entry.accountName === "Bank Account")
      .reduce((total, entry) => total + (entry.entryType === "debit" ? entry.amount : -entry.amount), 0);
    const shopeePayBalance = ledgerEntries
      .filter((entry) => entry.accountName === "Shopee Pay")
      .reduce((total, entry) => total + (entry.entryType === "debit" ? entry.amount : -entry.amount), 0);
    const bankBalance = sales.bankTransfer + bankLedgerNet;
    const stripeBalance = Math.max(0, processorAccountingTotals.stripeCollected - processorAccountingTotals.stripeProcessingFees - stripePaid);
    const xenditBalance = Math.max(0, processorAccountingTotals.xenditCollected - processorAccountingTotals.xenditProcessingFees - xenditPaid);
    const processorFeeBalance = processorAccountingTotals.stripeProcessingFees + processorAccountingTotals.xenditProcessingFees;
    const processorBalance = transactionForm.categoryId === "Stripe"
      ? stripeBalance
      : transactionForm.categoryId === "Xendit"
        ? xenditBalance
        : transactionForm.categoryId === "TikTok"
          ? 0
        : transactionForm.categoryId === "Bank Transfer"
          ? sales.bankTransfer
          : transactionForm.categoryId === "Owner's Equity" || transactionForm.categoryId === "Drawings"
            ? 0
          : 0;
    const marketingTransactions = transactions.filter((transaction) => transaction.businessEvent === "marketing_expense");
    const monthlyMarketingGroups = Array.from(marketingTransactions.reduce((groups, transaction) => {
      const accountText = `${transaction.accountName} ${categoryName(transaction.categoryId)} ${transaction.description}`;
      const accountName = marketingAdAccountName(accountText);
      const month = monthKey(transaction.transactionDate);
      if (!month || !isMonthlyMarketingAdAccount(accountName)) return groups;
      const groupKey = `${month}|${accountName}`;
      const existing = groups.get(groupKey) ?? { key: groupKey, month, accountName, transactions: [] as AccountingTransaction[], total: 0, documentIds: new Set<string>() };
      existing.transactions.push(transaction);
      existing.total += transaction.amount;
      if (transaction.documentId) existing.documentIds.add(transaction.documentId);
      groups.set(groupKey, existing);
      return groups;
    }, new Map<string, { key: string; month: string; accountName: string; transactions: AccountingTransaction[]; total: number; documentIds: Set<string> }>()).values())
      .sort((a, b) => b.month.localeCompare(a.month) || a.accountName.localeCompare(b.accountName));
    const marketingAdAccountOptions = accountOptions.filter((account) => account.value === newAssetOptionValue || isMonthlyMarketingAdAccount(`${account.label} ${account.value}`));
    const visibleMarketingAccountOptions = marketingAdAccountOptions.length > 1 ? marketingAdAccountOptions : accountOptions;
    const selectedMarketingAccount = accountOptions.find((account) => account.value === transactionForm.categoryId);
    const selectedMarketingAccountName = marketingAdAccountName(selectedMarketingAccount?.label || transactionForm.accountName || "Meta Ads");
    const selectedMarketingMonth = monthKey(transactionForm.transactionDate) || monthKey(localDateKey(new Date()));
    if (categoryEvent.value === "marketing_expense") return <section className="accounting-workspace">
      <div className="accounting-hero card"><div><p>{t("MONTHLY ADS")}</p><h2>{t("Marketing")}</h2><span>{t("Meta Ads and TikTok Ads are handled by month. Existing ad charges are grouped below, and one source document can be attached to the whole month.")}</span></div><div className="accounting-status-pill">{formatMoney(marketingTransactions.reduce((total, transaction) => total + transaction.amount, 0))}</div></div>
      {bankInProgressPanelFor("marketing_expense")}
      <section className="accounting-form-grid">
        <div className="accounting-form card">
          <h3>{t("New monthly ad record")}</h3>
          <label>{t("Month")}<input type="month" value={selectedMarketingMonth} onChange={(input) => {
            const nextMonth = input.target.value || selectedMarketingMonth;
            onTransactionFormChange({
              transactionDate: `${nextMonth}-01`,
              description: transactionForm.description.trim() ? transactionForm.description : `${selectedMarketingAccountName} - ${formatMonthLabel(`${nextMonth}-01`)}`,
            });
          }} /></label>
          <label>{t("Ad account")}<select value={transactionForm.categoryId} onChange={(input) => {
            const selected = accountOptions.find((account) => account.value === input.target.value);
            const accountName = marketingAdAccountName(selected?.label || "");
            const patch: Partial<AccountingTransactionForm> = { categoryId: input.target.value, accountName: "", supplier: accountName };
            if (!transactionForm.description.trim() && selectedMarketingMonth) patch.description = `${accountName || "Marketing Ads"} - ${formatMonthLabel(`${selectedMarketingMonth}-01`)}`;
            onTransactionFormChange(patch);
          }}><option value="">{t("Choose ad account")}</option>{visibleMarketingAccountOptions.map((account) => <option key={account.value} value={account.value}>{account.label}</option>)}</select></label>
          {transactionForm.categoryId === newAssetOptionValue && <label>{newAccountLabel}<input value={transactionForm.accountName} onChange={(input) => onTransactionFormChange({ accountName: input.target.value })} placeholder={t("Example: Meta Ads, TikTok Ads...")} /></label>}
          <label>{t("Total monthly spend")}<input type="number" min="0" step="0.01" value={transactionForm.amount} onChange={(input) => onTransactionFormChange({ amount: input.target.value })} /></label>
          <label>{t("Supplier / source")}<input value={transactionForm.supplier} onChange={(input) => onTransactionFormChange({ supplier: input.target.value })} placeholder={t("Meta, TikTok, agency...")} /></label>
          <label>{t("Description")}<input value={transactionForm.description} onChange={(input) => onTransactionFormChange({ description: input.target.value })} placeholder={t("Example: Meta Ads - July 2026")} /></label>
          <h3>{t("Payment")}</h3>
          <label>{t("Payment type")}<select value={transactionForm.paymentStatus} onChange={(input) => onTransactionFormChange({ paymentStatus: input.target.value as AccountingTransactionForm["paymentStatus"] })}><option value="paid_in_full">{t("Paid in full")}</option><option value="deposit_paid">{t("Deposit Paid")}</option><option value="on_credit">{t("On Credit")}</option></select></label>
          {transactionForm.paymentStatus !== "on_credit" && <label>{t("Paid from")}<select value={transactionForm.paymentMethod} onChange={(input) => onTransactionFormChange({ paymentMethod: input.target.value })}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label>}
          <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Monthly source document")} description={t("Choose or drop the monthly Meta/TikTok invoice or report")} selectedName={transactionFile?.name} onFile={onTransactionFileChange} />
          <label>{t("Notes")}<textarea value={transactionForm.notes} onChange={(event) => onTransactionFormChange({ notes: event.target.value })} /></label>
          <button className="button primary" disabled={saving} onClick={onCreateTransaction}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save monthly ad record")}</button>
        </div>
        <div className="marketing-monthly-panel">
          {transactionEditPanel}
          <section className="card accounting-table-card">
            <div className="ledger-table-heading"><div><h3>{t("Monthly Meta/TikTok totals")}</h3><p>{t("These totals are added up from the existing ad transactions. Attach one invoice/report to the whole month without creating a duplicate expense.")}</p></div></div>
            <div className="monthly-marketing-list">
              {monthlyMarketingGroups.map((group) => {
                const groupDocuments = [...group.documentIds]
                  .map((documentId) => transactionDocuments.find((document) => document.id === documentId))
                  .filter((document): document is AccountingDocument => Boolean(document));
                const selectedFile = monthlyMarketingDocumentFiles[group.key];
                return <article className="monthly-marketing-row" key={group.key}>
                  <div className="monthly-marketing-summary">
                    <strong>{formatMonthLabel(`${group.month}-01`)} · {group.accountName}</strong>
                    <span>{group.transactions.length} {" " + t("transaction")}{group.transactions.length === 1 ? "" : t("s")} {" " + t("added up")}</span>
                  </div>
                  <strong className="monthly-marketing-total">{formatMoney(group.total)}</strong>
                  <div className="monthly-marketing-documents">
                    {groupDocuments.length ? groupDocuments.map((document) => <button key={document.id} className="view-button document-link" onClick={() => onOpenDocument(document)}>{document.fileName}</button>) : <span>{t("No source document yet")}</span>}
                  </div>
                  <FileDropZone className="compact-file-drop monthly-marketing-drop" accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Attach source document")} description={t("Drop the monthly proof here")} selectedName={selectedFile?.name} onFile={(file) => onMonthlyMarketingDocumentFileChange(group.key, file)} />
                  <button className="button primary" disabled={saving || !selectedFile} onClick={() => onAttachMonthlyMarketingDocument({ groupKey: group.key, month: group.month, accountName: group.accountName, transactionIds: group.transactions.map((transaction) => transaction.id), amount: group.total })}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Attach to month")}</button>
                </article>;
              })}
              {!monthlyMarketingGroups.length && <div className="empty"><strong>{t("No monthly ad totals yet")}</strong><p>{t("When Meta Ads or TikTok Ads transactions are recorded, they will appear here grouped by month.")}</p></div>}
            </div>
          </section>
          <AccountingTransactionsTable transactions={marketingTransactions} ledgerEntries={ledgerEntries} documents={transactionDocuments} bankStatementLines={bankStatementLines} categoryName={categoryName} onOpenDocument={onOpenDocument} onEdit={onEditTransaction} onDelete={onDeleteTransaction} onBulkPaymentMethodChange={onBulkTransactionPaymentMethodChange} />
        </div>
      </section>
    </section>;
    if (isOtherIncome) return <section className="accounting-workspace">
      <div className="accounting-hero card"><div><p>{t("MONEY IN")}</p><h2>{t("Other Income")}</h2><span>{t("Record sales that were not keyed into Shopify. These entries post as income and consume inventory through FIFO like normal sales.")}</span></div><div className="accounting-status-pill">{formatMoney(otherIncomeTotal)}</div></div>
      {bankInProgressPanelFor("other_income")}
      <section className="accounting-form-grid">
        <div className="accounting-form card">
          <h3>{t("New other income sale")}</h3>
          <label>{t("Date")}<input type="date" value={transactionForm.transactionDate} onChange={(input) => onTransactionFormChange({ transactionDate: input.target.value })} /></label>
          <label>{t("Income account")}<select value={transactionForm.categoryId} onChange={(input) => onTransactionFormChange({ categoryId: input.target.value, accountName: "" })}><option value="">{t("Choose")}</option>{accountOptions.map((account) => <option key={account.value} value={account.value}>{account.label}</option>)}</select></label>
          {transactionForm.categoryId === newAssetOptionValue && <label>{newAccountLabel}<input value={transactionForm.accountName} onChange={(input) => onTransactionFormChange({ accountName: input.target.value })} placeholder={t("Example: Pop-up booth sales, manual sales...")} /></label>}
          <label>{t("Description")}<input value={transactionForm.description} onChange={(input) => onTransactionFormChange({ description: input.target.value })} placeholder={t("Example: Weekend booth sales")} /></label>
          <label>{t("Money received into")}<select value={transactionForm.paymentMethod} onChange={(input) => onTransactionFormChange({ paymentMethod: input.target.value })}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label>
          <section className="card accounting-table-card">
            <h3>{t("Characters sold")}</h3>
            <div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Character")}</th><th>{t("Quantity sold")}</th><th>{t("Price each")}</th><th>{t("Total")}</th></tr></thead><tbody>{otherIncomeSaleLines.map((line) => {
              const lineTotal = (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0);
              return <tr key={line.character}><td><strong>{line.character}</strong></td><td><input type="number" min="0" step="1" value={line.quantity} onChange={(input) => onOtherIncomeSaleLineChange(line.character, { quantity: input.target.value })} /></td><td><input type="number" min="0" step="0.01" value={line.unitPrice} onChange={(input) => onOtherIncomeSaleLineChange(line.character, { unitPrice: input.target.value })} /></td><td><strong>{formatMoney(lineTotal)}</strong></td></tr>;
            })}</tbody></table></div>
          </section>
          <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Source document")} description={t("Choose or drop receipt, proof, CSV, or image")} selectedName={transactionFile?.name} onFile={onTransactionFileChange} />
          <label>{t("Notes")}<textarea value={transactionForm.notes} onChange={(event) => onTransactionFormChange({ notes: event.target.value })} /></label>
          <section className="posting-preview">
            <h3>{t("Posting preview")}</h3>
            <div><span>{t("Debit") + " "}{transactionForm.paymentMethod || t("Bank Account")}</span><strong>{formatMoney(otherIncomeTotal)}</strong></div>
            <div><span>{t("Credit") + " "}{(accountOptions.find((account) => account.value === transactionForm.categoryId)?.label ?? transactionForm.accountName) || t("Other income account")}</span><strong>{formatMoney(otherIncomeTotal)}</strong></div>
            <p>{otherIncomeUnits.toLocaleString("en-MY")} {" " + t("unit")}{otherIncomeUnits === 1 ? "" : t("s")} {" " + t("will be counted as sold for FIFO inventory.")}</p>
          </section>
          <button className="button primary" disabled={saving} onClick={onCreateTransaction}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save other income")}</button>
        </div>
        <div>
          {transactionEditPanel}
          <AccountingTransactionsTable transactions={transactions.filter((transaction) => transaction.businessEvent === "other_income")} ledgerEntries={ledgerEntries} documents={transactionDocuments} bankStatementLines={bankStatementLines} categoryName={categoryName} onOpenDocument={onOpenDocument} onEdit={onEditTransaction} onDelete={onDeleteTransaction} onBulkPaymentMethodChange={onBulkTransactionPaymentMethodChange} />
        </div>
      </section>
    </section>;
    if (isMoneyIn) return <section className="accounting-workspace">
      <div className="accounting-hero card"><div><p>{t("CASH")}</p><h2>{t("Payment processor payouts")}</h2><span>{t("Collection totals come from the fulfilment sales report. When Stripe, Xendit, or TikTok pays out, record the payout here: debit Bank, credit the payment processor.")}</span></div><div className="accounting-status-pill">{formatMoney(sales.totalCollected)}</div></div>
      <section className="sales-stats">
        <MoneyStat label={t("Bank transfer collected")} value={sales.bankTransfer} tone="transfer" />
        <MoneyStat label={t("Stripe collected")} value={sales.stripeCollected} tone="sales" />
        <MoneyStat label={t("Xendit collected")} value={sales.xenditCollected} tone="collected" />
        <MoneyStat label={t("Total collected")} value={sales.totalCollected} tone="sales" />
        <MoneyStat label={t("Cash after processor fees")} value={sales.totalCollected - sales.processingFees} tone="collected" />
      </section>
      <section className="bookkeeping-balance-row">
        <MoneyStat label={t("Bank Account")} value={bankBalance} tone="collected" />
        <MoneyStat label={t("Shopee Pay")} value={shopeePayBalance} tone="collected" />
        <MoneyStat label={t("Stripe")} value={stripeBalance} tone="sales" />
        <MoneyStat label={t("Xendit")} value={xenditBalance} tone="transfer" />
        <MoneyStat label={t("Payment Processing Fees")} value={processorFeeBalance} tone="fees" />
        <MoneyStat label={t("Owner's Equity")} value={ownerEquity} tone="sales" />
        <MoneyStat label={t("Drawings")} value={drawings} tone="fees" />
      </section>
      {bankInProgressPanelFor("payment_processor_paid")}
      <section className="accounting-form-grid">
        <div className="accounting-form card">
          <h3>{t("Record payment received")}</h3>
          <label>{t("Date received")}<input type="date" value={transactionForm.transactionDate} onChange={(input) => onTransactionFormChange({ transactionDate: input.target.value })} /></label>
          <label>{t("Transaction type")}<select value={transactionForm.categoryId} onChange={(input) => onTransactionFormChange({ categoryId: input.target.value, accountName: "", amount: input.target.value === "Stripe" ? String(stripeBalance || "") : input.target.value === "Xendit" ? String(xenditBalance || "") : "" })}><option value="">{t("Choose transaction")}</option><option value="Stripe">{t("Stripe payout")}</option><option value="Xendit">{t("Xendit payout")}</option><option value="TikTok">{t("TikTok payout")}</option><option value="Bank Transfer">{t("Bank transfer received")}</option><option value="Owner's Equity">{t("Owner's Equity")}</option><option value="Drawings">{t("Drawings")}</option></select></label>
          <label>{transactionForm.categoryId === "Drawings" ? t("Paid from") : t("Money received into")}<select value={transactionForm.paymentMethod} onChange={(input) => onTransactionFormChange({ paymentMethod: input.target.value })}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label>
          {transactionForm.categoryId && <p className="accounting-file-name">{transactionForm.categoryId === "Bank Transfer" ? t("Bank transfer sales are already in bank. Use this only if you want to record a manual received amount.") : `Unrecorded balance from sales report: ${formatMoney(processorBalance)}`}</p>}
          <label>{transactionForm.categoryId === "Stripe" || transactionForm.categoryId === "Xendit" || transactionForm.categoryId === "TikTok" ? t("Net amount received") : transactionForm.categoryId === "Drawings" ? t("Amount withdrawn") : t("Amount received")}<input type="number" min="0" step="0.01" value={transactionForm.amount} onChange={(input) => onTransactionFormChange({ amount: input.target.value })} /></label>
          <label>{t("Description")}<input value={transactionForm.description} onChange={(input) => onTransactionFormChange({ description: input.target.value })} placeholder={t("Example: Stripe payout to bank")} /></label>
          <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Source document")} description={t("Choose or drop receipt, invoice, CSV, or image")} selectedName={transactionFile?.name} onFile={onTransactionFileChange} />
          <section className="posting-preview">
            <h3>{t("Posting preview")}</h3>
            {transactionForm.categoryId === "Drawings" ? <><div><span>{t("Debit Drawings")}</span><strong>{formatMoney(calculatedAmount || 0)}</strong></div><div><span>{t("Credit") + " "}{transactionForm.paymentMethod || t("Bank Account")}</span><strong>{formatMoney(calculatedAmount || 0)}</strong></div></> : transactionForm.categoryId === "Stripe" || transactionForm.categoryId === "Xendit" || transactionForm.categoryId === "TikTok" ? <><div><span>{t("Debit") + " "}{transactionForm.paymentMethod || t("Bank Account")}</span><strong>{formatMoney(calculatedAmount || 0)}</strong></div><div><span>{t("Credit") + " "}{transactionForm.categoryId}</span><strong>{formatMoney(calculatedAmount || 0)}</strong></div></> : <><div><span>{t("Debit") + " "}{transactionForm.paymentMethod || t("Bank Account")}</span><strong>{formatMoney(calculatedAmount || 0)}</strong></div><div><span>{t("Credit") + " "}{transactionForm.categoryId || t("payment processor")}</span><strong>{formatMoney(calculatedAmount || 0)}</strong></div></>}
          </section>
          <button className="button primary" disabled={saving} onClick={onCreateTransaction}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save payout")}</button>
        </div>
        <div>
          {transactionEditPanel}
          <AccountingTransactionsTable transactions={processorPayouts} ledgerEntries={ledgerEntries} documents={transactionDocuments} bankStatementLines={bankStatementLines} categoryName={categoryName} onOpenDocument={onOpenDocument} onEdit={onEditTransaction} onDelete={onDeleteTransaction} onBulkPaymentMethodChange={onBulkTransactionPaymentMethodChange} />
        </div>
      </section>
    </section>;
    return <section className="accounting-workspace">
      <div className="accounting-hero card"><div><p>{categoryEvent.group.toUpperCase()}</p><h2>{categoryEvent.label}</h2><span>{isInventory ? t("Record stock bought by batch. Quantity updates the inventory stock settings after saving.") : isMoneyIn ? t("Record payout money received from payment processors or sales reports.") : t("Record a simple bookkeeping transaction with source document proof.")}</span></div><div className="accounting-status-pill">{formatMoney(calculatedAmount || 0)}</div></div>
      {bankInProgressPanelFor(categoryEvent.value)}
      <section className="accounting-form-grid">
        <div className="accounting-form card">
          <h3>{t("New") + " "}{categoryEvent.label} {" " + t("record")}</h3>
          <label>{t("Date")}<input type="date" value={transactionForm.transactionDate} onChange={(input) => onTransactionFormChange({ transactionDate: input.target.value })} /></label>
          <label>{isInventory ? t("Inventory item") : isMoneyIn ? t("Money in type") : isAsset ? t("Asset") : t("Category")}<select value={transactionForm.categoryId} onChange={(input) => onTransactionFormChange({ categoryId: input.target.value, accountName: "" })}><option value="">{t("Choose")}</option>{accountOptions.map((account) => <option key={account.value} value={account.value}>{account.label}</option>)}</select></label>
          {isInventory && transactionForm.categoryId === rejectedInventoryOption && <label>{t("Rejected item")}<select value={transactionForm.accountName} onChange={(input) => onTransactionFormChange({ accountName: input.target.value })}><option value="">{t("Choose rejected item")}</option><option value="BILLY">{t("BILLY")}</option><option value="TOOTSIE">{t("TOOTSIE")}</option><option value="HUNNIE">{t("HUNNIE")}</option><option value="DRAGON WARRIOR">{t("DRAGON WARRIOR")}</option><option value="PACKAGING">{t("PACKAGING")}</option><option value="BOXES">{t("BOXES")}</option><option value="BUBBLE WRAP">{t("BUBBLE WRAP")}</option><option value="WAX SEAL">{t("WAX SEAL")}</option></select></label>}
          {transactionForm.categoryId === newAssetOptionValue && <label>{newAccountLabel}<input value={transactionForm.accountName} onChange={(input) => onTransactionFormChange({ accountName: input.target.value })} placeholder={isAsset ? t("Example: Printer, heat press machine...") : isInventory ? t("Example: Speaker, wax seal, bubble wrap...") : t("Example: Labour, samples, JnT...")} /></label>}
          <div className="accounting-two-cols"><label>{isInventory ? t("Unit price") : t("Amount")}<input type="number" min="0" step="0.01" value={isInventory ? transactionForm.unitCost : transactionForm.amount} onChange={(input) => isInventory ? onInventoryCostFieldChange("unitCost", input.target.value) : onTransactionFormChange({ amount: input.target.value })} /></label>{isInventory ? <label>{transactionForm.categoryId === rejectedInventoryOption ? t("Quantity rejected") : t("Quantity bought")}<input type="number" min="0" step="1" value={transactionForm.quantity} onChange={(input) => onInventoryCostFieldChange("quantity", input.target.value)} /></label> : <label>{t("Supplier / source")}<input value={transactionForm.supplier} onChange={(input) => onTransactionFormChange({ supplier: input.target.value })} placeholder={isMoneyIn ? t("Stripe, Xendit, TikTok Shop...") : t("Supplier name")} /></label>}</div>
          {isInventory && <label>{t("Total batch cost")}<input type="number" min="0" step="0.01" value={transactionForm.amount} onChange={(input) => onInventoryCostFieldChange("amount", input.target.value)} placeholder={t("Enter any 2 fields and the missing one calculates")} /></label>}
          {isInventory && <label>{t("Supplier")}<input value={transactionForm.supplier} onChange={(input) => onTransactionFormChange({ supplier: input.target.value })} placeholder={t("Supplier name")} /></label>}
          <label>{t("Description")}<input value={transactionForm.description} onChange={(input) => onTransactionFormChange({ description: input.target.value })} placeholder={isInventory ? t("Example: June Billy plush batch") : t("Short note for the book")} /></label>
          {!isMoneyIn && <><h3>{t("Payment")}</h3><label>{t("Payment type")}<select value={transactionForm.paymentStatus} onChange={(input) => onTransactionFormChange({ paymentStatus: input.target.value as AccountingTransactionForm["paymentStatus"] })}><option value="paid_in_full">{t("Paid in full")}</option><option value="deposit_paid">{t("Deposit Paid")}</option><option value="on_credit">{t("On Credit")}</option></select></label>{transactionForm.paymentStatus !== "on_credit" && <label>{t("Paid from")}<select value={transactionForm.paymentMethod} onChange={(input) => onTransactionFormChange({ paymentMethod: input.target.value })}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label>}</>}
          {transactionForm.paymentStatus === "deposit_paid" && <div className="accounting-two-cols"><label>{t("Deposit paid")}<input type="number" min="0" step="0.01" value={transactionForm.depositAmount} onChange={(input) => onTransactionFormChange({ depositAmount: input.target.value })} /></label><label>{t("Remaining")}<input readOnly value={formatMoney(Math.max(0, calculatedAmount - (Number(transactionForm.depositAmount) || 0)))} /></label></div>}
          <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Source document")} description={t("Choose or drop receipt, invoice, CSV, or image")} selectedName={transactionFile?.name} onFile={onTransactionFileChange} />
          <label>{t("Notes")}<textarea value={transactionForm.notes} onChange={(event) => onTransactionFormChange({ notes: event.target.value })} /></label>
          <button className="button primary" disabled={saving} onClick={onCreateTransaction}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save to book")}</button>
        </div>
        {transactionEditPanel}
        <AccountingTransactionsTable transactions={transactions.filter((transaction) => transaction.businessEvent === categoryEvent.value || (categoryEvent.value === "inventory_purchase" && transaction.businessEvent === "inventory_rejected"))} ledgerEntries={ledgerEntries} documents={transactionDocuments} bankStatementLines={bankStatementLines} categoryName={categoryName} onOpenDocument={onOpenDocument} onEdit={onEditTransaction} onDelete={onDeleteTransaction} onBulkPaymentMethodChange={onBulkTransactionPaymentMethodChange} />
      </section>
    </section>;
  }

  if (view === "accounting_documents") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("DOCUMENT INBOX")}</p><h2>{t("Upload accounting documents")}</h2><span>{t("Upload receipts, invoices, bank statements, or expense proof. Each upload also creates a transaction.")}</span></div><div className="accounting-status-pill">{documents.length} {" " + t("documents")}</div></div>
    <section className="accounting-form-grid">
      <div className="accounting-form card">
        <h3>{t("New document")}</h3>
        <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp" title={t("File")} description={t("Choose or drop receipt, invoice, statement, or image")} selectedName={selectedFile?.name} onFile={onFileChange} />
        <label>{t("Name")}<input value={documentForm.name} onChange={(event) => onDocumentFormChange({ name: event.target.value })} placeholder={t("June supplier invoice")} /></label>
        <label>{t("Supplier / source")}<input value={documentForm.supplier} onChange={(event) => onDocumentFormChange({ supplier: event.target.value })} placeholder={t("Shopify, Meta, supplier name...")} /></label>
        <label>{t("Description")}<input value={documentForm.description} onChange={(event) => onDocumentFormChange({ description: event.target.value })} placeholder={t("What is this for?")} /></label>
        <div className="accounting-two-cols"><label>{t("Date")}<input type="date" value={documentForm.documentDate} onChange={(event) => onDocumentFormChange({ documentDate: event.target.value })} /></label><label>{t("Amount")}<input type="number" min="0" step="0.01" value={documentForm.amount} onChange={(event) => onDocumentFormChange({ amount: event.target.value })} /></label></div>
        <div className="accounting-two-cols"><label>{t("Type")}<select value={documentForm.transactionType} onChange={(event) => onDocumentFormChange({ transactionType: event.target.value as "income" | "expense" })}><option value="expense">{t("Expense")}</option><option value="income">{t("Income")}</option></select></label><label>{t("Category")}<select value={documentForm.categoryId} onChange={(event) => onDocumentFormChange({ categoryId: event.target.value })}><option value="">{t("Uncategorised")}</option>{categoryOptions}</select></label></div>
        <label>{t("Notes")}<textarea value={documentForm.notes} onChange={(event) => onDocumentFormChange({ notes: event.target.value })} /></label>
        <button className="button primary" disabled={saving} onClick={onUploadDocument}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Upload document")}</button>
      </div>
      <AccountingDocumentsTable documents={documents} categoryName={categoryName} onOpen={onOpenDocument} onDelete={onDeleteDocument} />
    </section>
  </section>;

  if (view === "accounting_transactions") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("TRANSACTION ENTRY ENGINE")}</p><h2>{t("Record what happened")}</h2><span>{t("Use normal business language. The system creates the accounting entries behind the scenes.")}</span></div><div className="accounting-status-pill">{transactions.length} {" " + t("transactions")}</div></div>
    <section className="accounting-form-grid">
      <div className="accounting-form card">
        <h3>{t("Step 1: Choose category")}</h3>
        <div className="business-event-grid">{businessEvents.map((item) => <button type="button" key={item.value} className={transactionForm.businessEvent === item.value ? "selected" : ""} onClick={() => onTransactionFormChange({ businessEvent: item.value, categoryId: "", accountName: "" })}><strong>{t(item.label)}</strong><span>{item.accountingMapping}</span></button>)}</div>
        <h3>{t("Step 2: Select item / account")}</h3>
        <label>{t("Account")}<select value={transactionForm.categoryId} onChange={(input) => onTransactionFormChange({ categoryId: input.target.value, accountName: "" })}><option value="">{t("Choose account")}</option>{accountOptions.map((account) => <option key={account.value} value={account.value}>{account.label}</option>)}</select></label>
        {event.value === "inventory_purchase" && transactionForm.categoryId === "Plushie" && <label>{t("Which plushie / character?")}<input value={transactionForm.accountName} onChange={(input) => onTransactionFormChange({ accountName: input.target.value })} placeholder={t("Billy, Tootsie, Hunnie, Dragon Warrior...")} /></label>}
        {!accountOptions.length && <p className="accounting-file-name">{t("No accounts are configured for this category yet.")}</p>}
        <h3>{t("Step 3: Transaction details")}</h3>
        <div className="accounting-two-cols"><label>{t("Date")}<input type="date" value={transactionForm.transactionDate} onChange={(input) => onTransactionFormChange({ transactionDate: input.target.value })} /></label><label>{t("Total amount")}<input type="number" min="0" step="0.01" value={transactionForm.amount} onChange={(input) => event.value === "inventory_purchase" ? onInventoryCostFieldChange("amount", input.target.value) : onTransactionFormChange({ amount: input.target.value })} /></label></div>
        <div className="accounting-two-cols"><label>{t("Supplier / customer")}<input value={transactionForm.supplier} onChange={(input) => onTransactionFormChange({ supplier: input.target.value })} placeholder={t("Supplier, customer, platform...")} /></label><label>{t("Invoice number")}<input value={transactionForm.invoiceNumber} onChange={(input) => onTransactionFormChange({ invoiceNumber: input.target.value })} placeholder={t("Optional")} /></label></div>
        <label>{t("Description")}<input value={transactionForm.description} onChange={(input) => onTransactionFormChange({ description: input.target.value })} placeholder={t("Boxes purchase, Meta ad spend, payout...")} /></label>
        <FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Receipt / invoice / payment slip")} description={t("Choose or drop the source document")} selectedName={transactionFile?.name} onFile={onTransactionFileChange} />
        {event.value === "inventory_purchase" && <div className="accounting-two-cols"><label>{t("Quantity")}<input type="number" min="0" step="1" value={transactionForm.quantity} onChange={(input) => onInventoryCostFieldChange("quantity", input.target.value)} /></label><label>{t("Unit cost")}<input type="number" min="0" step="0.01" value={transactionForm.unitCost} onChange={(input) => onInventoryCostFieldChange("unitCost", input.target.value)} /></label></div>}
        <h3>{t("Step 4: Payment terms")}</h3>
        <label>{t("Payment type")}<select value={transactionForm.paymentStatus} onChange={(input) => onTransactionFormChange({ paymentStatus: input.target.value as AccountingTransactionForm["paymentStatus"] })}><option value="paid_in_full">{t("Paid In Full")}</option><option value="deposit_paid">{t("Deposit Paid")}</option><option value="on_credit">{t("On Credit")}</option></select></label>
        {transactionForm.paymentStatus !== "on_credit" && <label>{t("Funding source")}<select value={transactionForm.paymentMethod} onChange={(input) => onTransactionFormChange({ paymentMethod: input.target.value })}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label>}
        {transactionForm.paymentStatus === "deposit_paid" && <div className="accounting-two-cols"><label>{t("Deposit amount")}<input type="number" min="0" step="0.01" value={transactionForm.depositAmount} onChange={(input) => onTransactionFormChange({ depositAmount: input.target.value })} /></label><label>{t("Remaining amount")}<input disabled value={formatMoney(Math.max(0, (Number(transactionForm.amount) || 0) - (Number(transactionForm.depositAmount) || 0)))} readOnly /></label></div>}
        {transactionForm.paymentStatus === "on_credit" && <div className="accounting-two-cols"><label>{t("Due date")}<input type="date" value={transactionForm.dueDate} onChange={(input) => onTransactionFormChange({ dueDate: input.target.value })} /></label><label>{t("Supplier terms")}<input value={transactionForm.supplierTerms} onChange={(input) => onTransactionFormChange({ supplierTerms: input.target.value })} placeholder={t("30 days, COD, monthly...")} /></label></div>}
        <label>{t("Notes")}<textarea value={transactionForm.notes} onChange={(event) => onTransactionFormChange({ notes: event.target.value })} /></label>
        <section className="posting-preview">
          <h3>{t("Step 5: Posting preview")}</h3>
          <p>{t("You are recording:") + " "}<strong>{event.label}</strong>{transactionForm.quantity ? `, quantity ${transactionForm.quantity}` : ""}{transactionForm.unitCost ? `, cost ${formatMoney(Number(transactionForm.unitCost))} each` : ""}.</p>
          {postingPreview.length ? postingPreview.map((entry, index) => <div key={entry.id}><span>{index === 0 ? `Increase / record ${entry.accountName}` : entry.accountName.includes("Payable") || entry.accountName.includes("Receivable") ? `Create outstanding balance in ${entry.accountName}` : `Record payment from ${entry.accountName}`}</span><strong>{formatMoney(entry.amount)}</strong></div>) : <p>{t("Enter an amount and select an account to preview what the system will do.")}</p>}
        </section>
        <button className="button primary" disabled={saving} onClick={onCreateTransaction}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save transaction")}</button>
      </div>
      {transactionEditPanel}
      <AccountingTransactionsTable transactions={transactions} ledgerEntries={ledgerEntries} documents={transactionDocuments} bankStatementLines={bankStatementLines} categoryName={categoryName} onOpenDocument={onOpenDocument} onEdit={onEditTransaction} onDelete={onDeleteTransaction} onBulkPaymentMethodChange={onBulkTransactionPaymentMethodChange} />
    </section>
  </section>;

  if (view === "accounting_settings") {
    const sectionEntries = Object.entries(bookkeepingSectionConfigs) as [BookkeepingSectionKey, typeof bookkeepingSectionConfigs[BookkeepingSectionKey]][];
    return <section className="accounting-workspace">
      <div className="accounting-hero card"><div><p>{t("BOOK KEEPING SETTINGS")}</p><h2>{t("Saved accounts")}</h2><span>{t("Create new accounts directly from Inventory, Expenses, Assets, or Marketing by choosing + New account in the entry form.")}</span></div><div className="accounting-status-pill">{categories.filter((category) => Object.values(bookkeepingSectionConfigs).some((config) => config.reportSection === category.reportSection) || expenseOptionReportSections.includes(category.reportSection)).length} {" " + t("items")}</div></div>
      <section>
        <section className="accounting-form card">
          <div className="accounting-form-heading"><div><h3>{accountForm.id ? t("Edit account") : t("Account details")}</h3><p>{t("Change the account name or section used in the Choose account dropdowns.")}</p></div>{accountForm.id && <button className="view-button" onClick={() => onAccountFormChange({ id: "", name: "", accountType: "expense", reportSection: "Expenses", parentId: "", dataSourceType: "manual", sourceModule: "Manual Transactions", sourceEntity: "", postingTrigger: "Manual Entry", allowSubAccounts: false, active: true })}>{t("Cancel edit")}</button>}</div>
          <div className="accounting-form-grid compact">
            <label>{t("Name")}<input value={accountForm.name} onChange={(input) => onAccountFormChange({ name: input.target.value })} placeholder={t("Example: NFC Cards, Labour, Meta Ads")} /></label>
            <label>{t("Type")}<select value={accountForm.accountType} onChange={(input) => onAccountFormChange({ accountType: input.target.value as AccountingCategory["accountType"] })}><option value="asset">{t("Asset")}</option><option value="expense">{t("Expense")}</option><option value="revenue">{t("Revenue")}</option><option value="cost_of_sales">{t("Cost of sales")}</option><option value="liability">{t("Liability")}</option><option value="equity">{t("Equity")}</option></select></label>
            <label>{t("Section")}<select value={accountForm.reportSection} onChange={(input) => onAccountFormChange({ reportSection: input.target.value })}>{Object.entries(bookkeepingSectionConfigs).map(([key, config]) => <option key={key} value={config.reportSection}>{t(config.label)}</option>)}<option value="Software Expenses">{t("Software Expenses")}</option><option value="Admin Fees">{t("Admin Fees")}</option><option value="Salary">{t("Salary")}</option><option value="Tax">{t("Tax")}</option><option value="COGS">{t("COGS")}</option><option value="Current Assets">{t("Current Assets")}</option><option value="Revenue">{t("Revenue")}</option></select></label>
            <label>{t("Active")}<select value={accountForm.active ? "yes" : "no"} onChange={(input) => onAccountFormChange({ active: input.target.value === "yes" })}><option value="yes">{t("Active")}</option><option value="no">{t("Inactive")}</option></select></label>
          </div>
          <button className="button primary" disabled={saving} onClick={onSaveAccount}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : accountForm.id ? t("Save account changes") : t("Add account")}</button>
        </section>
        <section className="card accounting-table-card"><h3>{t("Saved category accounts")}</h3><div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Section")}</th><th>{t("Account item")}</th><th>{t("Type")}</th><th>{t("Parent")}</th><th /></tr></thead><tbody>{sectionEntries.flatMap(([key, config]) => {
          const sectionRows = categories.filter((category) => key === "expense" ? category.accountType === "expense" && expenseOptionReportSections.includes(category.reportSection) : category.reportSection === config.reportSection).filter((category) => key !== "inventory" || Boolean(inventoryAccountKey(category.name))).sort((a, b) => a.name.localeCompare(b.name));
          const rows = key === "inventory"
            ? sectionRows.filter((account, index, accounts) => accounts.findIndex((item) => inventoryAccountKey(item.name) === inventoryAccountKey(account.name)) === index)
            : sectionRows;
          return rows.map((account) => <tr key={account.id}><td>{t(config.label)}</td><td><strong>{key === "inventory" ? inventoryAccountKey(account.name) : account.name}</strong><br /><small>{t("Used by") + " "}{config.sourceEntity}</small></td><td>{account.accountType}</td><td>{account.parentId ? categoryName(account.parentId) : config.parentAccount}</td><td><button className="view-button" onClick={() => onEditAccount(account)}>{t("Edit")}</button></td></tr>);
        })}</tbody></table>{!categories.some((category) => Object.values(bookkeepingSectionConfigs).some((config) => config.reportSection === category.reportSection) || expenseOptionReportSections.includes(category.reportSection)) && <div className="empty"><strong>{t("No saved category accounts yet")}</strong><p>{t("Create one from a bookkeeping entry form using + New account.")}</p></div>}</div></section>
      </section>
    </section>;
  }

  if (view === "accounting_profit_loss") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("PROFIT & LOSS")}</p><h2>{t("Current profit and loss")}</h2><span>{t("Based on all active accounting transactions currently saved in Supabase.")}</span></div><div className={`accounting-status-pill ${profit < 0 ? "loss" : ""}`}>{formatMoney(profit)}</div></div>
    <section className="accounting-summary-grid">
      <MoneyStat label={t("Income")} value={income} tone="collected" />
      <MoneyStat label={t("Expenses")} value={expenses} tone="fees" />
      <MoneyStat label={t("Net profit")} value={profit} tone={profit < 0 ? "fees" : "sales"} />
    </section>
    <section className="accounting-report card">
      <h3>{t("Expense breakdown")}</h3>
      {Object.entries(expenseByCategory).length ? Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]).map(([name, amount]) => <div key={name}><span>{name}</span><strong>{formatMoney(amount)}</strong></div>) : <div className="empty"><strong>{t("No expenses yet")}</strong><p>{t("Upload documents or add expense transactions to build this report.")}</p></div>}
    </section>
  </section>;

  return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("ACCOUNTING MVP")}</p><h2>{t("Accounting overview")}</h2><span>{t("Start by uploading documents, adding transactions, then review the Profit & Loss page.")}</span></div><div className="accounting-status-pill">{t("Live in Supabase")}</div></div>
    <div className="accounting-module-grid">
      <article className="accounting-module-card card"><Icon name="documents" /><strong>{documents.length} {" " + t("documents")}</strong><span>{t("Receipts, invoices, and statements uploaded.")}</span></article>
      <article className="accounting-module-card card"><Icon name="cash" /><strong>{transactions.length} {" " + t("transactions")}</strong><span>{t("Manual and document-linked entries.")}</span></article>
      <article className="accounting-module-card card"><Icon name="report" /><strong>{formatMoney(profit)}</strong><span>{t("Current net profit from saved transactions.")}</span></article>
      <article className="accounting-module-card card"><Icon name="ledger" /><strong>{categories.length} {" " + t("categories")}</strong><span>{t("Accounting categories available for coding.")}</span></article>
    </div>
  </section>;
}

function BankStatementInProgressPanel({ rows, onUse }: { rows: AccountingBankStatementLine[]; onUse: (line: AccountingBankStatementLine) => void }) {
  const { t } = useLanguage();
  if (!rows.length) return null;
  return <section className="card bank-in-progress-panel">
    <div className="ledger-table-heading">
      <div><h3>{t("In progress bank rows")}</h3><p>{t("Click a row to load its date, description, amount, and bank details into the form below.")}</p></div>
      <span className="accounting-status-pill">{rows.length} {" " + t("pending")}</span>
    </div>
    <div className="bank-in-progress-list">
      {rows.map((line) => <button key={line.id} type="button" className="bank-in-progress-item" onClick={() => onUse(line)}>
        <span>{formatDate(line.transactionDate)}<small>{bankLineRawString(line, "bank") || bankLineRawString(line, "bank_account") || t("Bank")}</small></span>
        <strong>{line.description}</strong>
        <em className={line.moneyIn > 0 ? "money-in" : "money-out"}>{formatMoney(getBankLineAmount(line))}</em>
        <span className="source-document-pill in-progress">{t("Use row")}</span>
      </button>)}
    </div>
  </section>;
}

function AccountingDocumentsTable({ documents, categoryName, onOpen, onDelete }: { documents: AccountingDocument[]; categoryName: (categoryId: string) => string; onOpen: (document: AccountingDocument) => void; onDelete: (document: AccountingDocument) => void }) {
  const { t } = useLanguage();
  return <section className="card accounting-table-card"><h3>{t("Uploaded documents")}</h3><div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Date")}</th><th>{t("Name")}</th><th>{t("Supplier")}</th><th>{t("Category")}</th><th>{t("Type")}</th><th>{t("Amount")}</th><th>{t("File")}</th><th /></tr></thead><tbody>{documents.map((document) => <tr key={document.id}><td>{formatDate(document.documentDate)}</td><td><strong>{document.name}</strong><br /><small>{document.description || document.fileName}</small></td><td>{document.supplier || "-"}</td><td>{categoryName(document.categoryId)}</td><td>{document.transactionType}</td><td><strong>{formatMoney(document.amount)}</strong></td><td><button className="view-button" onClick={() => onOpen(document)}>{t("Open")}</button></td><td><button className="view-button danger-text" onClick={() => onDelete(document)}>{t("Delete")}</button></td></tr>)}</tbody></table>{!documents.length && <div className="empty"><strong>{t("No documents uploaded yet")}</strong><p>{t("Use the form to upload the first receipt or invoice.")}</p></div>}</div></section>;
}

function AccountingFilesTable({ documents, transactions, ledgerEntries, categoryName, onOpen }: { documents: AccountingDocument[]; transactions: AccountingTransaction[]; ledgerEntries: AccountingLedgerEntry[]; categoryName: (categoryId: string) => string; onOpen: (document: AccountingDocument) => void }) {
  const { t } = useLanguage();
  const rows = documents
    .map((document) => ({ document, transaction: transactions.find((item) => item.documentId === document.id) }))
    .filter((row): row is { document: AccountingDocument; transaction: AccountingTransaction } => Boolean(row.transaction))
    .sort((a, b) => {
      const dateCompare = dateKey(a.transaction.transactionDate).localeCompare(dateKey(b.transaction.transactionDate));
      return dateCompare || a.transaction.createdAt.localeCompare(b.transaction.createdAt) || a.document.fileName.localeCompare(b.document.fileName);
    });
  return <section className="card accounting-table-card file-library-card">
    <h3>{t("Linked source documents")}</h3>
    <div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Date")}</th><th>{t("File")}</th><th>{t("Linked transaction")}</th><th>{t("Account")}</th><th>{t("Posting")}</th><th>{t("Amount")}</th><th>{t("Preview")}</th></tr></thead><tbody>{rows.map(({ document, transaction }) => {
      const entries = ledgerEntries.filter((entry) => entry.transactionId === transaction.id);
      return <tr key={document.id} className="has-source-document" onClick={(event) => { if ((event.target as HTMLElement).closest("button,a,input")) return; onOpen(document); }}>
        <td>{formatDate(transaction.transactionDate)}</td>
        <td><strong className="source-document-text">{document.name || document.fileName}</strong><br /><small>{document.fileName} | {formatFileSize(document.fileSize)}</small></td>
        <td><strong>{transaction.description}</strong><br /><small>{transaction.supplier || transaction.source || "-"}</small></td>
        <td>{displayAccountingAccountName(transaction.accountName || categoryName(transaction.categoryId))}</td>
        <td>{entries.length ? entries.map((entry) => <div key={entry.id} className="ledger-line"><span>{entry.entryType === "debit" ? t("Debit") : t("Credit")} {displayAccountingAccountName(entry.accountName)}</span><strong>{formatMoney(entry.amount)}</strong></div>) : "-"}</td>
        <td><strong>{formatMoney(transaction.amount)}</strong></td>
        <td><button className="view-button document-link" onClick={() => onOpen(document)}>{t("View file")}</button></td>
      </tr>;
    })}</tbody></table>{!rows.length && <div className="empty"><strong>{t("No linked source documents yet")}</strong><p>{t("Attach a file when creating a bookkeeping transaction, and it will appear here.")}</p></div>}</div>
  </section>;
}

function AccountingTransactionsTable({ transactions, ledgerEntries, documents, bankStatementLines = [], categoryName, onOpenDocument, onEdit, onDelete, onBulkPaymentMethodChange }: { transactions: AccountingTransaction[]; ledgerEntries: AccountingLedgerEntry[]; documents: AccountingDocument[]; bankStatementLines?: AccountingBankStatementLine[]; categoryName: (categoryId: string) => string; onOpenDocument: (document: AccountingDocument) => void; onEdit: (transaction: AccountingTransaction) => void; onDelete: (transaction: AccountingTransaction) => void; onBulkPaymentMethodChange?: (transactionIds: string[], paymentMethod: string) => Promise<void> }) {
  const { t } = useLanguage();
  const [selectedTransactionIds, setSelectedTransactionIds] = useState<string[]>([]);
  const [bulkPaymentMethod, setBulkPaymentMethod] = useState(paymentAccounts[0]);
  const [bulkSaving, setBulkSaving] = useState(false);
  const sortedTransactions = [...transactions].sort((a, b) => {
    const dateCompare = dateKey(a.transactionDate).localeCompare(dateKey(b.transactionDate));
    return dateCompare || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
  });
  const visibleTransactionIds = sortedTransactions.map((transaction) => transaction.id);
  const selectedVisibleIds = selectedTransactionIds.filter((id) => visibleTransactionIds.includes(id));
  const allVisibleSelected = Boolean(visibleTransactionIds.length) && visibleTransactionIds.every((id) => selectedTransactionIds.includes(id));
  const toggleTransaction = (transactionId: string) => setSelectedTransactionIds((current) => current.includes(transactionId) ? current.filter((id) => id !== transactionId) : [...current, transactionId]);
  const toggleAllVisible = () => setSelectedTransactionIds((current) => allVisibleSelected ? current.filter((id) => !visibleTransactionIds.includes(id)) : [...new Set([...current, ...visibleTransactionIds])]);
  async function applyBulkPaymentMethod() {
    if (!onBulkPaymentMethodChange || !selectedVisibleIds.length) return;
    setBulkSaving(true);
    try {
      await onBulkPaymentMethodChange(selectedVisibleIds, bulkPaymentMethod);
      setSelectedTransactionIds((current) => current.filter((id) => !selectedVisibleIds.includes(id)));
    } finally {
      setBulkSaving(false);
    }
  }
  const linkedBankRows = new Map<string, AccountingBankStatementLine>();
  for (const line of bankStatementLines) {
    for (const transactionId of getBankMatchedTransactionIds(line)) linkedBankRows.set(transactionId, line);
  }
  return <section className="card accounting-table-card"><div className="ledger-table-heading"><h3>{t("Transaction ledger")}</h3>{onBulkPaymentMethodChange && <div className="bulk-ledger-actions"><span>{selectedVisibleIds.length} {" " + t("selected")}</span><label>{t("Change payment to")}<select value={bulkPaymentMethod} onChange={(event) => setBulkPaymentMethod(event.target.value)}>{paymentAccounts.map((account) => <option key={account} value={account}>{account}</option>)}</select></label><button className="button primary" disabled={!selectedVisibleIds.length || bulkSaving} onClick={applyBulkPaymentMethod}>{bulkSaving ? t("Updating...") : t("Apply")}</button><button className="button secondary" disabled={!selectedVisibleIds.length || bulkSaving} onClick={() => setSelectedTransactionIds((current) => current.filter((id) => !visibleTransactionIds.includes(id)))}>{t("Clear")}</button></div>}</div><div className="table-scroll"><table className="orders-table"><thead><tr>{onBulkPaymentMethodChange && <th><input type="checkbox" aria-label={t("Select visible transactions")} checked={allVisibleSelected} onChange={toggleAllVisible} /></th>}<th>{t("Date")}</th><th>{t("Description")}</th><th>{t("Business event")}</th><th>{t("Account")}</th><th>{t("Payment")}</th><th>{t("Ledger posting")}</th><th>{t("Document")}</th><th /></tr></thead><tbody>{sortedTransactions.map((transaction) => {
    const entries = ledgerEntries.filter((entry) => entry.transactionId === transaction.id);
    const document = documents.find((item) => item.id === transaction.documentId);
    const linkedBankRow = linkedBankRows.get(transaction.id);
    const bankLinked = Boolean(linkedBankRow || transaction.source === "bank_statement");
    const selected = selectedTransactionIds.includes(transaction.id);
    const paymentLabel = transaction.paymentStatus === "deposit_paid" ? `Deposit ${formatMoney(transaction.depositAmount)}` : transaction.paymentStatus === "on_credit" ? "On Credit" : "Paid In Full";
    const ledgerLines = entries.length ? entries.map((entry, index) => {
      const accountName = displayAccountingAccountName(entry.accountName);
      return <div key={entry.id} className="ledger-line"><span>{index === 0 ? `Record ${accountName}` : accountName.includes("Payable") || accountName.includes("Receivable") ? `Outstanding ${accountName}` : `Payment from ${accountName}`}</span><strong>{formatMoney(entry.amount)}</strong></div>;
    }) : <small>{formatMoney(transaction.amount)}</small>;
    return <tr key={transaction.id} className={`${document ? "has-source-document" : ""} ${bankLinked ? "bank-linked-transaction" : ""} ${selected ? "selected-row" : ""}`} onClick={(event) => { if (!document || (event.target as HTMLElement).closest("button,a,input")) return; onOpenDocument(document); }}>
      {onBulkPaymentMethodChange && <td><input type="checkbox" aria-label={`Select transaction ${transaction.description}`} checked={selected} onChange={() => toggleTransaction(transaction.id)} /></td>}
      <td>{formatDate(transaction.transactionDate)}</td>
      <td><strong className={document ? "source-document-text" : ""}>{transaction.description}</strong>{document && <span className="source-document-pill">{t("Source document")}</span>}{bankLinked && <span className="source-document-pill bank-linked-pill">{t("Bank linked")}</span>}<br /><small>{transaction.supplier || transaction.source}{transaction.invoiceNumber ? ` - Invoice ${transaction.invoiceNumber}` : ""}{linkedBankRow ? ` | ${linkedBankRow.description}` : ""}</small></td>
      <td>{businessEvents.find((event) => event.value === transaction.businessEvent)?.label ?? (transaction.businessEvent || "-")}</td>
      <td>{displayAccountingAccountName(transaction.accountName || categoryName(transaction.categoryId))}</td>
      <td>{paymentLabel}<br /><small>{transaction.paymentStatus === "on_credit" ? transaction.dueDate || transaction.supplierTerms || t("Outstanding") : transaction.paymentMethod || t("Bank Account")}</small></td>
      <td>{ledgerLines}</td>
      <td>{document ? <button className="view-button document-link" onClick={() => onOpenDocument(document)}>{t("View file")}</button> : "-"}</td>
      <td><button className="view-button" onClick={() => onEdit(transaction)}>{t("Edit")}</button><button className="view-button danger-text" onClick={() => onDelete(transaction)}>{t("Delete")}</button></td>
    </tr>;
  })}</tbody></table>{!transactions.length && <div className="empty"><strong>{t("No transactions yet")}</strong><p>{t("Record a business event to start the ledger.")}</p></div>}</div></section>;
}

function LinkedBankTransactionModal({
  line,
  transactions,
  documents,
  ledgerEntries,
  onOpenDocument,
  onClose
}: {
  line: AccountingBankStatementLine;
  transactions: AccountingTransaction[];
  documents: AccountingDocument[];
  ledgerEntries: AccountingLedgerEntry[];
  onOpenDocument: (document: AccountingDocument) => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const matchedTotal = getBankMatchedTotal(line, transactions);
  const remaining = getBankRemainingAmount(line, transactions);
  return <div className="document-preview-backdrop" role="dialog" aria-modal="true" aria-label={t("Linked transaction summary")} onClick={onClose}>
    <section className="linked-transaction-modal" onClick={(event) => event.stopPropagation()}>
      <header>
        <div><p>{t("LINKED TRANSACTIONS")}</p><h2>{transactions.length} {" " + t("transaction")}{transactions.length === 1 ? "" : t("s")} {" " + t("linked")}</h2><span>{formatMoney(matchedTotal)} {" " + t("matched |") + " "}{remaining > 0.01 ? `${formatMoney(remaining)} left` : t("Balanced")}</span></div>
        <button className="view-button" onClick={onClose}>{t("Close")}</button>
      </header>
      <div className="linked-transaction-body">
        <section className="linked-summary-grid">
          <div><span>{t("Bank row")}</span><strong>{line.description}</strong></div>
          <div><span>{t("Bank amount")}</span><strong className={`bank-amount ${line.moneyIn > 0 ? "money-in" : "money-out"}`}>{formatMoney(line.moneyIn > 0 ? line.moneyIn : line.moneyOut)}</strong></div>
          <div><span>{t("Linked total")}</span><strong>{formatMoney(matchedTotal)}</strong></div>
          <div><span>{t("Remaining")}</span><strong>{remaining > 0.01 ? formatMoney(remaining) : t("Balanced")}</strong></div>
          <div><span>{t("Reference")}</span><strong>{line.reference || "-"}</strong></div>
          <div><span>{t("Status")}</span><strong>{remaining > 0.01 ? t("Partially matched") : t("Fully matched")}</strong></div>
        </section>
        {line.notes && <section className="linked-note-panel"><span>{t("Bank row note")}</span><p>{line.notes}</p></section>}
        <section className="linked-ledger-panel">
          <h3>{t("Linked transactions")}</h3>
          <div className="linked-ledger-list">
            {transactions.map((transaction) => <div key={transaction.id}><span>{formatDate(transaction.transactionDate)}</span><strong>{transaction.description}</strong><em>{formatMoney(transaction.amount)}</em><small>{displayAccountingAccountName(transaction.accountName)} | {transaction.businessEvent.replace(/_/g, " ")}{transaction.notes ? ` | ${transaction.notes}` : ""}</small></div>)}
          </div>
        </section>
        <section className="linked-ledger-panel">
          <h3>{t("Ledger posting")}</h3>
          <div className="linked-ledger-list">
            {ledgerEntries.map((entry) => <div key={entry.id}><span>{entry.entryType}</span><strong>{entry.accountName}</strong><em>{formatMoney(entry.amount)}</em><small>{entry.memo}</small></div>)}
            {!ledgerEntries.length && <p>{t("No ledger entries found for this transaction.")}</p>}
          </div>
        </section>
        <section className="linked-document-panel">
          <h3>{t("Source document")}</h3>
          {transactions.map((transaction) => {
            const document = transaction.documentId ? documents.find((item) => item.id === transaction.documentId) : undefined;
            return document ? <div className="linked-document-card" key={document.id}><div><strong>{document.name || document.fileName}</strong><span>{transaction.description} | {document.fileName} | {formatFileSize(document.fileSize)}</span></div><button className="button primary" onClick={() => onOpenDocument(document)}>{t("View source document")}</button></div> : null;
          })}
          {!transactions.some((transaction) => transaction.documentId && documents.some((item) => item.id === transaction.documentId)) && <p>{t("No source document linked to these transactions.")}</p>}
        </section>
      </div>
    </section>
  </div>;
}

function DocumentPreviewModal({ document, url, error, onClose }: { document: AccountingDocument; url: string; error: string; onClose: () => void }) {
  const { t } = useLanguage();
  const isImage = document.fileType.startsWith("image/");
  const isPdf = document.fileType === "application/pdf" || document.fileName.toLowerCase().endsWith(".pdf");
  return <div className="document-preview-backdrop" role="dialog" aria-modal="true" aria-label={`Preview ${document.name}`} onClick={onClose}>
    <section className="document-preview-modal" onClick={(event) => event.stopPropagation()}>
      <header>
        <div><p>{t("SOURCE DOCUMENT")}</p><h2>{document.name || document.fileName}</h2><span>{document.fileName} | {formatFileSize(document.fileSize)}</span></div>
        <button className="view-button" onClick={onClose}>{t("Close")}</button>
      </header>
      {error && <div className="notice document-preview-error"><span>{t(error)}</span></div>}
      {!error && !url && <div className="preview-empty"><strong>{t("Loading file...")}</strong><p>{t("Creating a secure preview link from Supabase.")}</p></div>}
      {!error && url && isImage && <img className="document-preview-image" src={url} alt={document.name || document.fileName} />}
      {!error && url && isPdf && <iframe className="document-preview-frame" src={url} title={document.name || document.fileName} />}
      {!error && url && !isImage && !isPdf && <div className="preview-empty"><strong>{t("Preview not available for this file type")}</strong><p>{t("You can still open or download the source document.")}</p><a className="button primary" href={url} target="_blank" rel="noreferrer">{t("Open file")}</a></div>}
      {url && <footer><a className="view-button document-link" href={url} target="_blank" rel="noreferrer">{t("Open in new tab")}</a></footer>}
    </section>
  </div>;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-MY").format(Math.round(value));
}

function formatRatio(value: number) {
  return Number.isFinite(value) && value > 0 ? `${value.toFixed(2)}x` : "-";
}

function formatPercent(value: number) {
  return Number.isFinite(value) ? `${(value * 100).toFixed(2)}%` : "-";
}

function ContentPlanWorkspacePage({
  view,
  items,
  form,
  ideas,
  ideaForm,
  onFormChange,
  onIdeaFormChange,
  onSave,
  onTogglePosted,
  onDelete,
  onAddIdeaReference,
  onRemoveIdeaReference,
  onSaveIdea,
  onDeleteIdea,
  onMoveIdeaToPlanned,
}: {
  view: View;
  items: ContentPlanItem[];
  form: ContentPlanForm;
  ideas: ContentIdeaItem[];
  ideaForm: ContentIdeaForm;
  onFormChange: (patch: Partial<ContentPlanForm>) => void;
  onIdeaFormChange: (patch: Partial<ContentIdeaForm>) => void;
  onSave: () => void;
  onTogglePosted: (item: ContentPlanItem) => void;
  onDelete: (item: ContentPlanItem) => void;
  onAddIdeaReference: () => void;
  onRemoveIdeaReference: (referenceId: string) => void;
  onSaveIdea: () => void;
  onDeleteIdea: (item: ContentIdeaItem) => void;
  onMoveIdeaToPlanned: (item: ContentIdeaItem, plannedDate: string) => void;
}) {
  const { t } = useLanguage();
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const date = form.plannedDate ? new Date(`${form.plannedDate}T00:00:00`) : new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  if (view === "content_dashboard") return <ContentDashboardPage
    items={items}
    ideas={ideas}
    onTogglePosted={onTogglePosted}
    onMoveIdeaToPlanned={onMoveIdeaToPlanned}
  />;
  if (view === "content_ideas") return <ContentIdeaBrainstormingPage
    ideas={ideas}
    form={ideaForm}
    onFormChange={onIdeaFormChange}
    onAddReference={onAddIdeaReference}
    onRemoveReference={onRemoveIdeaReference}
    onSave={onSaveIdea}
    onDelete={onDeleteIdea}
  />;
  const sortedItems = [...items].sort((a, b) => a.plannedDate.localeCompare(b.plannedDate) || a.createdAt.localeCompare(b.createdAt));
  const monthStart = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const calendarStart = new Date(monthStart);
  calendarStart.setDate(calendarStart.getDate() - calendarStart.getDay());
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(calendarStart);
    date.setDate(calendarStart.getDate() + index);
    const key = localDateKey(date);
    return {
      key,
      date,
      inMonth: date.getMonth() === visibleMonth.getMonth(),
      items: sortedItems.filter((item) => item.plannedDate === key),
    };
  });
  const plannedCount = items.filter((item) => !item.posted).length;
  const postedCount = items.filter((item) => item.posted).length;
  const monthLabel = new Intl.DateTimeFormat("en-MY", { month: "long", year: "numeric" }).format(visibleMonth);
  const changeMonth = (offset: number) => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  function submit(event: FormEvent) {
    event.preventDefault();
    onSave();
  }
  return <section className="content-plan-workspace">
    <div className="accounting-hero card"><div><p>{t("CONTENT PLAN")}</p><h2>{t("Content calendar")}</h2><span>{t("Plan what to post, keep notes for each idea, and mark each item as posted once it goes live.")}</span></div><div className="content-plan-status"><strong>{plannedCount}</strong><span>{t("planned")}</span><strong>{postedCount}</strong><span>{t("posted")}</span></div></div>
    <section className="content-plan-grid">
      <form className="content-plan-form card" onSubmit={submit}>
        <h3>{t("Plan a content item")}</h3>
        <label>{t("Title")}<input value={form.title} onChange={(event) => onFormChange({ title: event.target.value })} placeholder={t("Example: Father's Day plushie story")} /></label>
        <label>{t("Planned date")}<input type="date" value={form.plannedDate} onChange={(event) => onFormChange({ plannedDate: event.target.value })} /></label>
        <div className="accounting-two-cols">
          <label>{t("Platform")}<select value={form.platform} onChange={(event) => onFormChange({ platform: event.target.value })}><option value={"Instagram"}>{t("Instagram")}</option><option value={"TikTok"}>{t("TikTok")}</option><option value={"Facebook"}>{t("Facebook")}</option><option value={"Threads"}>{t("Threads")}</option><option value={"Email"}>{t("Email")}</option><option value={"Other"}>{t("Other")}</option></select></label>
          <label>{t("Content type")}<select value={form.contentType} onChange={(event) => onFormChange({ contentType: event.target.value })}><option value={"Post"}>{t("Post")}</option><option value={"Reel"}>{t("Reel")}</option><option value={"Story"}>{t("Story")}</option><option value={"Carousel"}>{t("Carousel")}</option><option value={"Video"}>{t("Video")}</option><option value={"Live"}>{t("Live")}</option><option value={"Email"}>{t("Email")}</option></select></label>
        </div>
        <label>{t("Notes")}<textarea value={form.notes} onChange={(event) => onFormChange({ notes: event.target.value })} placeholder={t("Caption angle, hook, props, offer, or anything to remember...")} /></label>
        <button className="button primary" type="submit">{t("Add to calendar")}</button>
      </form>
      <section className="content-calendar card">
        <div className="content-calendar-header">
          <button className="view-button" onClick={() => changeMonth(-1)}>{t("Previous")}</button>
          <div><strong>{monthLabel}</strong><span>{sortedItems.length} {" " + t("total content item")}{sortedItems.length === 1 ? "" : t("s")}</span></div>
          <button className="view-button" onClick={() => changeMonth(1)}>{t("Next")}</button>
        </div>
        <div className="content-calendar-weekdays">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}</div>
        <div className="content-calendar-grid">
          {calendarDays.map((day) => <article key={day.key} className={`content-calendar-day ${day.inMonth ? "" : "muted"} ${day.key === form.plannedDate ? "selected" : ""}`} onClick={() => onFormChange({ plannedDate: day.key })}>
            <strong>{day.date.getDate()}</strong>
            <div>{day.items.slice(0, 3).map((item) => <span key={item.id} className={item.posted ? "posted" : ""}>{item.platform}: {item.title}</span>)}</div>
            {day.items.length > 3 && <small>+{day.items.length - 3} {" " + t("more")}</small>}
          </article>)}
        </div>
      </section>
    </section>
    <section className="card accounting-table-card content-plan-list">
      <h3>{t("Planned content")}</h3>
      <div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Date")}</th><th>{t("Content")}</th><th>{t("Platform")}</th><th>{t("Type")}</th><th>{t("Status")}</th><th>{t("Notes")}</th><th /></tr></thead><tbody>{sortedItems.map((item) => <tr key={item.id} className={item.posted ? "posted-content-row" : ""}>
        <td>{formatDate(item.plannedDate)}</td>
        <td><strong>{item.title}</strong><br /><small>{t("Created by") + " "}{item.createdBy}</small></td>
        <td>{item.platform || "-"}</td>
        <td>{item.contentType || "-"}</td>
        <td><button className={`content-status-button ${item.posted ? "posted" : ""}`} onClick={() => onTogglePosted(item)}>{item.posted ? t("Posted") : t("Mark posted")}</button>{item.postedAt && <small>{formatDate(item.postedAt, true)}</small>}</td>
        <td className="content-notes-cell">{item.notes || "-"}</td>
        <td><button className="view-button danger-text" onClick={() => onDelete(item)}>{t("Delete")}</button></td>
      </tr>)}</tbody></table>{!items.length && <div className="empty"><strong>{t("No content planned yet")}</strong><p>{t("Add your first idea and it will appear on the calendar.")}</p></div>}</div>
    </section>
  </section>;
}

function ContentDashboardPage({
  items,
  ideas,
  onTogglePosted,
  onMoveIdeaToPlanned,
}: {
  items: ContentPlanItem[];
  ideas: ContentIdeaItem[];
  onTogglePosted: (item: ContentPlanItem) => void;
  onMoveIdeaToPlanned: (item: ContentIdeaItem, plannedDate: string) => void;
}) {
  const { t } = useLanguage();
  const [ideaPlanDates, setIdeaPlanDates] = useState<Record<string, string>>({});
  const plannedItems = [...items].filter((item) => !item.posted).sort((a, b) => a.plannedDate.localeCompare(b.plannedDate) || a.createdAt.localeCompare(b.createdAt));
  const doneItems = [...items].filter((item) => item.posted).sort((a, b) => (b.postedAt || b.updatedAt).localeCompare(a.postedAt || a.updatedAt));
  const sortedIdeas = [...ideas].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.createdAt.localeCompare(a.createdAt));
  return <section className="content-plan-workspace">
    <div className="accounting-hero card"><div><p>{t("CONTENT DASHBOARD")}</p><h2>{t("Plan, brainstorm, and finish content")}</h2><span>{t("See planned posts and raw ideas in one place. Move good ideas into the calendar, then mark planned content as done once it has been posted.")}</span></div><div className="content-plan-status"><strong>{plannedItems.length}</strong><span>{t("planned")}</span><strong>{ideas.length}</strong><span>{t("ideas")}</span><strong>{doneItems.length}</strong><span>{t("done")}</span></div></div>
    <section className="content-dashboard-grid">
      <section className="card content-dashboard-panel">
        <div className="content-panel-header"><div><p>{t("PLANNED CONTENT")}</p><h3>{t("Ready to post")}</h3></div><span>{plannedItems.length} {" " + t("active")}</span></div>
        <div className="content-dashboard-list">
          {plannedItems.map((item) => <article key={item.id} className="content-dashboard-card planned">
            <div><strong>{item.title}</strong><span>{formatDate(item.plannedDate)} | {item.platform || "-"} | {item.contentType || "-"}</span></div>
            {item.notes && <p>{item.notes}</p>}
            <button className="content-status-button posted" onClick={() => onTogglePosted(item)}>{t("Move to done")}</button>
          </article>)}
          {!plannedItems.length && <div className="empty compact"><strong>{t("No planned content waiting")}</strong><p>{t("Move ideas here or add posts in Planned Content.")}</p></div>}
        </div>
      </section>
      <section className="card content-dashboard-panel">
        <div className="content-panel-header"><div><p>{t("BRAINSTORM IDEAS")}</p><h3>{t("Move ideas into the calendar")}</h3></div><span>{ideas.length} {" " + t("ideas")}</span></div>
        <div className="content-dashboard-list">
          {sortedIdeas.map((idea) => {
            const plannedDate = ideaPlanDates[idea.id] ?? localDateKey(new Date());
            return <article key={idea.id} className="content-dashboard-card idea">
              <div><strong>{idea.title}</strong><span>{t("Updated") + " "}{formatDate(idea.updatedAt, true)}</span></div>
              <p>{idea.idea}</p>
              {idea.references.length > 0 && <div className="dashboard-reference-row">{idea.references.slice(0, 3).map((reference) => <a key={reference.id} href={reference.url} target="_blank" rel="noreferrer">{reference.name || reference.url}</a>)}</div>}
              <div className="dashboard-move-row"><label>{t("Plan date")}<input type="date" value={plannedDate} onChange={(event) => setIdeaPlanDates((current) => ({ ...current, [idea.id]: event.target.value }))} /></label><button className="button primary" onClick={() => onMoveIdeaToPlanned(idea, plannedDate)}>{t("Move to planned")}</button></div>
            </article>;
          })}
          {!ideas.length && <div className="empty compact"><strong>{t("No brainstorm ideas yet")}</strong><p>{t("Add rough ideas in Idea Brainstorming.")}</p></div>}
        </div>
      </section>
    </section>
    <section className="card content-dashboard-panel done-panel">
      <div className="content-panel-header"><div><p>{t("DONE")}</p><h3>{t("Posted content")}</h3></div><span>{doneItems.length} {" " + t("posted")}</span></div>
      <div className="content-done-list">{doneItems.slice(0, 12).map((item) => <article key={item.id}><strong>{item.title}</strong><span>{formatDate(item.postedAt || item.updatedAt, true)} {" " + t("| planned") + " "}{formatDate(item.plannedDate)}</span></article>)}{!doneItems.length && <div className="empty compact"><strong>{t("No posted content yet")}</strong><p>{t("Mark planned items as done after posting.")}</p></div>}</div>
    </section>
  </section>;
}

function ContentIdeaBrainstormingPage({
  ideas,
  form,
  onFormChange,
  onAddReference,
  onRemoveReference,
  onSave,
  onDelete,
}: {
  ideas: ContentIdeaItem[];
  form: ContentIdeaForm;
  onFormChange: (patch: Partial<ContentIdeaForm>) => void;
  onAddReference: () => void;
  onRemoveReference: (referenceId: string) => void;
  onSave: () => void;
  onDelete: (item: ContentIdeaItem) => void;
}) {
  const { t } = useLanguage();
  const sortedIdeas = [...ideas].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.createdAt.localeCompare(a.createdAt));
  function submit(event: FormEvent) {
    event.preventDefault();
    onSave();
  }
  return <section className="content-plan-workspace">
    <div className="accounting-hero card"><div><p>{t("IDEA BRAINSTORMING")}</p><h2>{t("Content ideas and references")}</h2><span>{t("Capture rough ideas before they become planned posts. Add named links so every reference stays attached to the idea.")}</span></div><div className="accounting-status-pill">{ideas.length} {" " + t("idea")}{ideas.length === 1 ? "" : t("s")}</div></div>
    <section className="content-plan-grid">
      <form className="content-plan-form card" onSubmit={submit}>
        <h3>{t("New idea")}</h3>
        <label>{t("Idea title")}<input value={form.title} onChange={(event) => onFormChange({ title: event.target.value })} placeholder={t("Example: Customer story angle")} /></label>
        <label>{t("Brainstorming notes")}<textarea value={form.idea} onChange={(event) => onFormChange({ idea: event.target.value })} placeholder={t("Write the hook, concept, caption angle, shot list, or rough thought...")} /></label>
        <div className="idea-reference-box">
          <h3>{t("Reference links")}</h3>
          <label>{t("Reference name")}<input value={form.referenceName} onChange={(event) => onFormChange({ referenceName: event.target.value })} placeholder={t("Example: TikTok hook example")} /></label>
          <label>{t("Reference link")}<input value={form.referenceUrl} onChange={(event) => onFormChange({ referenceUrl: event.target.value })} placeholder="https://..." /></label>
          <button className="button secondary" type="button" onClick={onAddReference}>{t("Add reference")}</button>
          {form.references.length > 0 && <div className="idea-reference-list">{form.references.map((reference) => <div key={reference.id}><a href={reference.url} target="_blank" rel="noreferrer">{reference.name || reference.url}</a><button type="button" onClick={() => onRemoveReference(reference.id)}>{t("Remove")}</button></div>)}</div>}
        </div>
        <button className="button primary" type="submit">{t("Save idea")}</button>
      </form>
      <section className="idea-board">
        {sortedIdeas.map((idea) => <article key={idea.id} className="idea-card card">
          <div className="idea-card-header"><div><strong>{idea.title}</strong><span>{t("Updated") + " "}{formatDate(idea.updatedAt, true)} {" " + t("by") + " "}{idea.createdBy}</span></div><button className="view-button danger-text" onClick={() => onDelete(idea)}>{t("Delete")}</button></div>
          <p>{idea.idea}</p>
          {idea.references.length > 0 && <div className="saved-reference-list"><span>{t("References")}</span>{idea.references.map((reference) => <a key={reference.id} href={reference.url} target="_blank" rel="noreferrer">{reference.name || reference.url}</a>)}</div>}
        </article>)}
        {!ideas.length && <div className="empty card"><strong>{t("No brainstorming ideas yet")}</strong><p>{t("Save ideas here first, then move the best ones into Planned Content when you are ready.")}</p></div>}
      </section>
    </section>
  </section>;
}

function isExpressShipping(order: Pick<Order, "shippingMethod">) {
  return (order.shippingMethod || "").toLowerCase().includes("express");
}

const whatsAppLeadStatusLabels: Record<WhatsAppLeadStatus, string> = {
  open: "Open",
  bought: "Bought",
  not_bought: "Not bought",
  follow_up: "Follow up",
  lost: "Lost",
};

function WhatsAppLeadsWorkspacePage({
  leads,
  manualOrders,
  query,
  csvName,
  busy,
  noteDrafts,
  onQueryChange,
  onImport,
  onStatusChange,
  onNoteDraftChange,
  onSaveNotes,
}: {
  leads: WhatsAppLead[];
  manualOrders: ManualOrder[];
  query: string;
  csvName: string;
  busy: string;
  noteDrafts: Record<string, string>;
  onQueryChange: (value: string) => void;
  onImport: (file: File) => Promise<void>;
  onStatusChange: (lead: WhatsAppLead, status: WhatsAppLeadStatus) => Promise<void>;
  onNoteDraftChange: (leadId: string, value: string) => void;
  onSaveNotes: (lead: WhatsAppLead) => Promise<void>;
}) {
  const { t } = useLanguage();
  const matchedOrderByPhone = new Map<string, ManualOrder>();
  manualOrders
    .filter((order) => order.status !== "cancelled")
    .forEach((order) => {
      if (!matchedOrderByPhone.has(order.phoneNormalized)) matchedOrderByPhone.set(order.phoneNormalized, order);
    });
  const leadRows = leads.map((lead) => {
    const matchedOrder = matchedOrderByPhone.get(lead.phoneNormalized);
    const effectiveStatus: WhatsAppLeadStatus = matchedOrder ? "bought" : lead.status;
    return { lead, matchedOrder, effectiveStatus };
  });
  const normalizedQuery = query.trim().toLowerCase();
  const visibleRows = leadRows.filter(({ lead, matchedOrder, effectiveStatus }) => {
    if (!normalizedQuery) return true;
    return [
      lead.name,
      lead.phoneOriginal,
      lead.phoneNormalized,
      lead.source,
      lead.campaign,
      lead.adName,
      lead.notes,
      whatsAppLeadStatusLabels[effectiveStatus],
      matchedOrder?.customerName ?? "",
      matchedOrder?.productDiscountCode ?? "",
      matchedOrder?.shopifyOrderName ?? "",
    ].some((value) => value.toLowerCase().includes(normalizedQuery));
  });
  const boughtCount = leadRows.filter((row) => row.effectiveStatus === "bought").length;
  const openCount = leadRows.filter((row) => row.effectiveStatus !== "bought" && row.effectiveStatus !== "lost").length;
  const conversionRate = leads.length ? Math.round((boughtCount / leads.length) * 1000) / 10 : 0;

  return <section className="manual-orders-workspace whatsapp-leads-workspace">
    <div className="manual-order-hero card">
      <div>
        <p>{t("WHATSAPP LEADS")}</p>
        <h2>{t("Track who texted you and who bought")}</h2>
        <span>{t("Import a CSV of WhatsApp texters. The app matches phone numbers against Manual Orders, so you can see which leads became buyers and keep notes for follow-up.")}</span>
      </div>
      <div className="accounting-status-pill">{leads.length} {" " + t("lead")}{leads.length === 1 ? "" : t("s")}</div>
    </div>

    <div className="whatsapp-lead-summary-grid">
      <article className="card whatsapp-lead-summary-card"><span>{t("Total leads")}</span><strong>{leads.length}</strong></article>
      <article className="card whatsapp-lead-summary-card bought"><span>{t("Bought")}</span><strong>{boughtCount}</strong></article>
      <article className="card whatsapp-lead-summary-card"><span>{t("Open / follow up")}</span><strong>{openCount}</strong></article>
      <article className="card whatsapp-lead-summary-card"><span>{t("Conversion")}</span><strong>{conversionRate}%</strong></article>
    </div>

    <section className="card whatsapp-lead-import-card">
      <div>
        <h3>{t("Import WhatsApp leads CSV")}</h3>
        <p>{t("Required column: phone. Optional columns: name, source, campaign, ad_name, first_message_date, notes.")}</p>
        {csvName && <small>{t("Last selected:") + " "}{csvName}</small>}
      </div>
      <label className="button primary">
        {busy === "import" ? t("Importing...") : t("Choose CSV")}
        <input
          type="file"
          accept=".csv,text/csv"
          disabled={busy === "import"}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void onImport(file);
          }}
        />
      </label>
    </section>

    <section className="card accounting-table-card manual-order-table-card">
      <div className="manual-order-table-toolbar">
        <div><h3>{t("Lead records")}</h3><p>{t("Search by name, phone, source, notes, or matched order.")}</p></div>
        <div className="manual-order-search-actions">
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder={t("Search leads...")} />
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th>{t("Imported")}</th><th>{t("Lead")}</th><th>{t("Source")}</th><th>{t("Status")}</th><th>{t("Matched Order")}</th><th>{t("Notes")}</th><th>{t("Actions")}</th></tr></thead>
          <tbody>
            {visibleRows.map(({ lead, matchedOrder, effectiveStatus }) => {
              const noteDraft = noteDrafts[lead.id] ?? lead.notes;
              return <tr key={lead.id}>
                <td>{formatDate(lead.importedAt, true)}</td>
                <td><strong>{lead.name || "-"}</strong><small>{lead.phoneNormalized}</small><small>{lead.phoneOriginal}</small></td>
                <td><strong>{lead.source || "-"}</strong><small>{[lead.campaign, lead.adName].filter(Boolean).join(" / ") || "-"}</small></td>
                <td>
                  {matchedOrder
                    ? <span className="manual-order-status used">{t("Bought")}</span>
                    : <select className="whatsapp-lead-status-select" value={lead.status} disabled={busy === lead.id} onChange={(event) => void onStatusChange(lead, event.target.value as WhatsAppLeadStatus)}>
                      {Object.entries(whatsAppLeadStatusLabels).filter(([status]) => status !== "bought").map(([status, label]) => <option key={status} value={status}>{t(label)}</option>)}
                    </select>}
                  {effectiveStatus === "follow_up" && <small>{t("Needs follow-up")}</small>}
                </td>
                <td>{matchedOrder ? <div><strong>{matchedOrder.customerName}</strong><small>{matchedOrder.shopifyOrderName || matchedOrder.productDiscountCode}</small><small>{matchedOrder.productDisplayName}</small></div> : "-"}</td>
                <td><textarea className="whatsapp-lead-notes" value={noteDraft} onChange={(event) => onNoteDraftChange(lead.id, event.target.value)} placeholder={t("Add notes...")} /></td>
                <td><div className="manual-order-row-actions">
                  <button className="button secondary small" type="button" disabled={busy === lead.id || noteDraft === lead.notes} onClick={() => onSaveNotes(lead)}>{busy === lead.id ? t("Saving...") : t("Save Notes")}</button>
                </div></td>
              </tr>;
            })}
            {!visibleRows.length && <tr><td colSpan={7}>{t("No WhatsApp leads found.")}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  </section>;
}

function ManualOrdersWorkspacePage({
  manualOrders,
  form,
  query,
  busy,
  lastManualOrderId,
  onFormChange,
  onQueryChange,
  onCreate,
  onCopy,
  onCancel,
  onRefresh,
  onExport,
  whatsAppLink,
  receiptFiles,
  onReceiptFilesChange,
  sessionToken,
}: {
  manualOrders: ManualOrder[];
  form: { customerName: string; phone: string; character: string; productKey: string; shippingRegion: "WEST" | "EAST"; isCod: boolean };
  query: string;
  busy: string;
  lastManualOrderId: string;
  onFormChange: (patch: Partial<{ customerName: string; phone: string; character: string; productKey: string; shippingRegion: "WEST" | "EAST"; isCod: boolean }>) => void;
  onQueryChange: (value: string) => void;
  onCreate: (event: FormEvent) => Promise<void>;
  onCopy: (value: string, label: string) => Promise<void>;
  onCancel: (order: ManualOrder) => Promise<void>;
  onRefresh: () => Promise<void>;
  onExport: () => Promise<void>;
  whatsAppLink: (order: ManualOrder) => string;
  receiptFiles: File[];
  onReceiptFilesChange: (files: File[]) => void;
  sessionToken: string;
}) {
  const { t } = useLanguage();
  const normalizedQuery = query.trim().toLowerCase();
  const [receiptPreview, setReceiptPreview] = useState<{ fileName: string; url: string; customerName: string } | null>(null);
  const visibleOrders = manualOrders.filter((order) => {
    if (!normalizedQuery) return true;
    return [
      order.customerName,
      order.phoneOriginal,
      order.phoneNormalized,
      order.productDisplayName,
      order.productDiscountCode,
      order.shippingDiscountCode,
      order.shopifyOrderName,
    ].some((value) => value.toLowerCase().includes(normalizedQuery));
  });
  const lastOrder = manualOrders.find((order) => order.id === lastManualOrderId);
  const selectedProduct = manualOrderProducts.find((product) => product.key === form.productKey) ?? manualOrderProducts[0];
  const selectedProductFamily = selectedProduct ? manualOrderProductFamily(selectedProduct) : "classic_plushie";
  const productsForSelectedFamily = manualOrderProducts.filter((product) => manualOrderProductFamily(product) === selectedProductFamily);
  const characterChoices = selectedProduct ? manualOrderCharactersForProduct(selectedProduct) : manualOrderCharacters;
  const chooseProduct = (product: typeof manualOrderProducts[number]) => {
    const choices = manualOrderCharactersForProduct(product);
    const preferredCharacter = choices.some((character) => character === form.character)
      ? form.character
      : product.character || choices[0];
    onFormChange({ productKey: product.key, character: preferredCharacter });
  };
  const chooseCharmCharacter = (character: string) => {
    const matchingProduct = productsForSelectedFamily.find((product) => product.character?.toLowerCase() === character.toLowerCase());
    onFormChange({ character, productKey: matchingProduct?.key || selectedProduct?.key || form.productKey });
  };
  const statusLabel = (status: ManualOrder["status"]) => {
    if (status === "used") return "Done";
    if (status === "cancelled") return "Cancelled";
    if (status === "expired") return "Expired";
    return "Active";
  };
  const speakerLabel = (productName: string) => {
    const match = productName.match(/(\d+)\s*seconds?/i);
    return match ? `${match[1]}s` : productName;
  };

  return <section className="manual-orders-workspace">
    <div className="manual-order-hero card">
      <div>
        <p>{t("MANUAL ORDERS")}</p>
        <h2>{t("Generate a paid customer checkout link")}</h2>
        <span>{t("Use this when someone already paid you by WhatsApp, bank transfer, or another manual method. Shopify still collects their Upload-Lift details, but the customer pays RM0 at checkout.")}</span>
      </div>
      <div className="accounting-status-pill">{manualOrders.length} {" " + t("manual order")}{manualOrders.length === 1 ? "" : t("s")}</div>
    </div>

    <div className="manual-order-grid">
      <form className="card manual-order-form" onSubmit={onCreate}>
        <h3>{t("Create manual order")}</h3>
        <label>{t("Customer name")}<input value={form.customerName} onChange={(event) => onFormChange({ customerName: event.target.value })} placeholder={t("Sarah Lim")} required /></label>
        <label>{t("Phone")}<input value={form.phone} onChange={(event) => onFormChange({ phone: event.target.value })} placeholder="0123456789" required /></label>
        <div className="manual-order-choice">
          <span>{t("Product")}</span>
          <div className="manual-order-pill-group" aria-label={t("Manual order product family")}>
            {(["classic_plushie", "plush_charm"] as const).map((family) => {
              const firstProduct = manualOrderProducts.find((product) => manualOrderProductFamily(product) === family);
              return <button type="button" key={family} disabled={!firstProduct} className={selectedProductFamily === family ? "active" : ""} onClick={() => firstProduct && chooseProduct(firstProduct)}>{family === "plush_charm" ? t("Plush Charm") : t("Classic Plushie")}</button>;
            })}
          </div>
        </div>
        <div className="manual-order-choice">
          <span>{t("Character")}</span>
          <div className="manual-order-pill-group" aria-label={t("Manual order character")}>
            {characterChoices.map((character) => <button type="button" key={character} className={form.character === character ? "active" : ""} onClick={() => selectedProductFamily === "plush_charm" ? chooseCharmCharacter(character) : onFormChange({ character })}>{character}</button>)}
          </div>
        </div>
        {selectedProductFamily === "classic_plushie" ? <div className="manual-order-choice">
          <span>{t("Speaker")}</span>
          <div className="manual-order-pill-group" aria-label={t("Manual order speaker length")}>
            {productsForSelectedFamily.map((product) => <button type="button" key={product.key} className={selectedProduct?.key === product.key ? "active" : ""} onClick={() => chooseProduct(product)}>{speakerLabel(product.displayName)}</button>)}
          </div>
        </div> : <div className="manual-order-choice"><span>{t("Voice length")}</span><small>{t("5 seconds voice is included with every Plush Charm.")}</small></div>}
        <label>{t("Shipping region")}<select value={form.shippingRegion} onChange={(event) => onFormChange({ shippingRegion: event.target.value === "EAST" ? "EAST" : "WEST" })}><option value="WEST">{t("West Malaysia")}</option><option value="EAST">{t("East Malaysia")}</option></select></label>
        <div className="manual-order-choice"><span>{t("Cash on delivery")}</span><div className="manual-order-pill-group"><button type="button" className={!form.isCod ? "active" : ""} onClick={() => onFormChange({ isCod: false })}>{t("No")}</button><button type="button" className={form.isCod ? "active" : ""} onClick={() => onFormChange({ isCod: true })}>{t("COD — RM10 fee")}</button></div><small>{t("Internal record only. The Shopify checkout link remains unchanged.")}</small></div>
        <label>{t("Payment receipt files (PDF or images)")}<input type="file" multiple accept="application/pdf,image/png,image/jpeg,image/webp" onChange={(event) => onReceiptFilesChange(Array.from(event.target.files || []))} /></label>
        {receiptFiles.length > 0 && <small>{receiptFiles.length} {" " + t("file")}{receiptFiles.length === 1 ? "" : t("s")} {" " + t("attached:") + " "}{receiptFiles.map((file) => file.name).join(", ")}</small>}
        <button className="button primary large" disabled={busy === "create"} type="submit">{busy === "create" ? t("Creating...") : t("Generate Shopify link")}</button>
        <p className="manual-order-note">{t("The app creates one 100% product discount. It expires after 14 days and can only be used once.")}</p>
      </form>

      <section className="card manual-order-result">
        <div className="accounting-form-heading"><div><h3>{t("Latest generated link")}</h3><p>{t("Copy this to send the customer back to Shopify.")}</p></div></div>
        {lastOrder ? <div className="manual-order-created-card">
          <div className="manual-order-created-header">
            <div>
              <span>{t("Ready to send")}</span>
              <strong>{lastOrder.customerName}</strong>
            </div>
            <em>{statusLabel(lastOrder.status)}</em>
          </div>
          <div className="manual-order-summary-grid">
            <div><span>{t("Product")}</span><strong>{lastOrder.productDisplayName}</strong></div>
            <div><span>{t("Region")}</span><strong>{lastOrder.shippingRegion === "EAST" ? t("East Malaysia") : t("West Malaysia")}</strong></div>
            <div><span>{t("Discount code")}</span><strong>{lastOrder.productDiscountCode}</strong></div>
          </div>
          <div className="manual-order-link-box">
            <span>{t("Checkout link")}</span>
            <code>{lastOrder.customerLink}</code>
          </div>
          <div className="manual-order-actions">
            <button className="button primary small" type="button" onClick={() => onCopy(lastOrder.customerLink, "Customer link")}>{t("Copy Link")}</button>
            <button className="button secondary small" type="button" onClick={() => onCopy(lastOrder.productDiscountCode, "Product discount")}>{t("Copy Product Code")}</button>
            <a className="button secondary small" href={whatsAppLink(lastOrder)} target="_blank" rel="noreferrer">{t("WhatsApp")}</a>
            <a className="button secondary small" href={lastOrder.customerLink} target="_blank" rel="noreferrer">{t("Open Link")}</a>
          </div>
        </div> : <div className="empty compact"><strong>{t("No link generated yet")}</strong><p>{t("Create the first manual order on the left.")}</p></div>}
      </section>
    </div>

    <section className="card accounting-table-card manual-order-table-card">
      <div className="manual-order-table-toolbar">
        <div><h3>{t("Manual order records")}</h3><p>{t("Search by name, phone, discount code, or Shopify order.")}</p></div>
        <div className="manual-order-search-actions">
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder={t("Search manual orders...")} />
          <button className="button secondary" type="button" onClick={() => void onRefresh()}>{t("Refresh Status")}</button>
          <button className="button secondary" disabled={busy === "export"} type="button" onClick={() => void onExport()}>{busy === "export" ? t("Exporting...") : t("Export manual orders")}</button>
        </div>
      </div>
      <div className="table-scroll">
        <table className="orders-table manual-orders-records-table">
          <thead><tr><th>{t("Created")}</th><th>{t("Customer")}</th><th>{t("Phone")}</th><th>{t("Product")}</th><th>{t("Shipping")}</th><th>{t("Discount")}</th><th>{t("Status")}</th><th>{t("Shopify Order")}</th><th>{t("Actions")}</th></tr></thead>
          <tbody>
            {visibleOrders.map((order) => {
              const firstReceipt = (order.paymentReceipts || [])[0];
              return <tr key={order.id} className={firstReceipt ? "has-source-document" : ""} onClick={(event) => {
                if (!firstReceipt || (event.target as HTMLElement).closest("button,a,input")) return;
                setReceiptPreview({ ...firstReceipt, customerName: order.customerName });
              }}>
              <td>{formatDate(order.createdAt, true)}</td>
              <td><strong>{order.customerName}</strong></td>
              <td>{order.phoneNormalized}<small>{order.phoneOriginal}</small></td>
              <td>{order.productDisplayName}</td>
              <td>{order.shippingRegion === "EAST" ? t("East Malaysia") : t("West Malaysia")}</td>
              <td><code>{order.productDiscountCode}</code></td>
              <td><span className={`manual-order-status ${order.status}`}>{statusLabel(order.status)}</span>{order.isCod && <span className="shipping-badge">{t("COD")}</span>}</td>
              <td>{order.shopifyOrderName ? <strong>{order.shopifyOrderName}</strong> : "-"}</td>
              <td><div className="manual-order-row-actions">
                <button className="button secondary small" type="button" onClick={() => onCopy(order.customerLink, "Customer link")}>{t("Copy Link")}</button>
                <button className="button secondary small" type="button" onClick={() => onCopy(order.productDiscountCode, "Discount code")}>{t("Copy Code")}</button>
                <a className="button secondary small" href={whatsAppLink(order)} target="_blank" rel="noreferrer">{t("WhatsApp")}</a>
                <a className="button secondary small" href={order.customerLink} target="_blank" rel="noreferrer">{t("Open")}</a>
                {(order.paymentReceipts || []).map((receipt, index) => <button key={receipt.url} className="source-document-pill" type="button" onClick={() => setReceiptPreview({ ...receipt, customerName: order.customerName })}>{(order.paymentReceipts || []).length > 1 ? `Source document ${index + 1}` : t("Source document")}</button>)}
                {order.shopifyOrderId && <a className="button secondary small" href={`https://admin.shopify.com/store/${(process.env.NEXT_PUBLIC_SHOPIFY_ADMIN_STORE_HANDLE || "").trim()}/orders/${order.shopifyOrderId.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{t("Shopify")}</a>}
                {order.status === "active" && <button className="button danger small" type="button" disabled={busy === order.id} onClick={() => onCancel(order)}>{busy === order.id ? t("Cancelling...") : t("Cancel")}</button>}
              </div></td>
            </tr>;
            })}
            {!visibleOrders.length && <tr><td colSpan={9}>{t("No manual orders found.")}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
    <ManualOrderIntakeRecords sessionToken={sessionToken} />
    {receiptPreview && <ReceiptPreviewModal receipt={receiptPreview} onClose={() => setReceiptPreview(null)} />}
  </section>;
}

function ReceiptPreviewModal({ receipt, onClose }: { receipt: { fileName: string; url: string; customerName: string }; onClose: () => void }) {
  const { t } = useLanguage();
  const isImage = /\.(png|jpe?g|webp)$/i.test(receipt.fileName);
  const isPdf = /\.pdf$/i.test(receipt.fileName);
  return <div className="document-preview-backdrop" role="dialog" aria-modal="true" aria-label={`Payment receipt for ${receipt.customerName}`} onClick={onClose}>
    <section className="document-preview-modal" onClick={(event) => event.stopPropagation()}>
      <header>
        <div><p>{t("SOURCE DOCUMENT")}</p><h2>{t("Payment receipt —") + " "}{receipt.customerName}</h2><span>{receipt.fileName}</span></div>
        <button className="view-button" type="button" onClick={onClose}>{t("Close")}</button>
      </header>
      {isImage && <img className="document-preview-image" src={receipt.url} alt={`Payment receipt for ${receipt.customerName}`} />}
      {isPdf && <iframe className="document-preview-frame" src={receipt.url} title={`Payment receipt for ${receipt.customerName}`} />}
      {!isImage && !isPdf && <div className="preview-empty"><strong>{t("Preview not available for this file type")}</strong><p>{t("You can still open the source document in a new tab.")}</p></div>}
      <footer><a className="view-button document-link" href={receipt.url} target="_blank" rel="noreferrer">{t("Open in new tab")}</a></footer>
    </section>
  </div>;
}

function PreordersWorkspacePage() {
  const { t } = useLanguage();
  type Preorder = { id: string; customer_name: string; phone: string; character: string; product_key: string; shipping_region: "WEST" | "EAST"; total_amount: number; deposit_amount: number; balance_due_date: string | null; status: string; payment_receipts: { fileName: string; url: string }[] };
  const [orders, setOrders] = useState<Preorder[]>([]); const [files, setFiles] = useState<File[]>([]); const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ customerName: "", phone: "", character: "Billy", productKey: manualOrderProducts[0]?.key ?? "", shippingRegion: "WEST", totalAmount: "", depositAmount: "", balanceDueDate: "" });
  const speakerPrices: Record<string, number> = { plushie_5s: 115, plushie_10s: 125, plushie_20s: 135 };
  const productPrice = speakerPrices[form.productKey] ?? 115;
  const shippingPrice = form.shippingRegion === "EAST" ? 30 : 0;
  const totalPrice = productPrice + shippingPrice;
  const balance = Math.max(0, totalPrice - Number(form.depositAmount || 0));
  const load = useCallback(async () => { const response = await fetch("/api/preorders"); const result = await response.json(); if (result.ok) setOrders(result.preorders); else setNotice(result.error || "Could not load preorders."); }, []);
  useEffect(() => { void load(); }, [load]);
  async function submit(event: FormEvent) { event.preventDefault(); try { const paymentReceipts: { fileName: string; url: string }[] = []; for (const file of files) { const data = new FormData(); data.append("file", file); const upload = await fetch("/api/media-assets", { method: "POST", body: data }).then((r) => r.json()); if (!upload.ok) throw new Error(upload.error || `Could not upload ${file.name}.`); paymentReceipts.push({ fileName: file.name, url: upload.asset.originalUrl }); } const result = await fetch("/api/preorders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, totalAmount: String(totalPrice), paymentReceipts }) }).then((r) => r.json()); if (!result.ok) throw new Error(result.error); setFiles([]); setNotice("Preorder saved."); await load(); } catch (e) { setNotice(e instanceof Error ? e.message : "Could not save preorder."); } }
  async function markPaid(preorder: Preorder) { const result = await fetch("/api/preorders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ preorder }) }).then((r) => r.json()); if (!result.ok) return setNotice(result.error || "Could not create Manual Order."); setNotice("Balance marked paid — Manual Order link created."); await load(); }
  const selectedProduct = manualOrderProducts.find((product) => product.key === form.productKey) ?? manualOrderProducts[0];
  const speakerLabel = (name: string) => name.match(/(\d+)\s*seconds?/i)?.[1] ? `${name.match(/(\d+)\s*seconds?/i)?.[1]}s` : name;
  return <section className="manual-orders-workspace">
    <div className="manual-order-hero card"><div><p>{t("PREORDERS")}</p><h2>{t("Record a customer deposit")}</h2><span>{t("Use the same customer and product details as Manual Orders, then add the deposit, balance due date, and payment proof.")}</span></div><div className="accounting-status-pill">{orders.length} {" " + t("preorder")}{orders.length === 1 ? "" : t("s")}</div></div>
    {notice && <NotificationMessage><div className="notice"><span>{t(notice)}</span></div></NotificationMessage>}
    <div className="manual-order-grid"><form className="card manual-order-form" onSubmit={submit}>
      <h3>{t("Create preorder")}</h3>
      <label>{t("Customer name")}<input required placeholder={t("Sarah Lim")} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })}/></label>
      <label>{t("Phone")}<input required placeholder="0123456789" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}/></label>
      <div className="manual-order-choice"><span>{t("Character")}</span><div className="manual-order-pill-group">{manualOrderCharacters.map((character) => <button type="button" key={character} className={form.character === character ? "active" : ""} onClick={() => setForm({ ...form, character })}>{character}</button>)}</div></div>
      <div className="manual-order-choice"><span>{t("Speaker")}</span><div className="manual-order-pill-group">{manualOrderProducts.map((product) => <button type="button" key={product.key} className={selectedProduct.key === product.key ? "active" : ""} onClick={() => setForm({ ...form, productKey: product.key })}>{speakerLabel(product.displayName)}</button>)}</div></div>
      <label>{t("Shipping region")}<select value={form.shippingRegion} onChange={(e) => setForm({ ...form, shippingRegion: e.target.value === "EAST" ? "EAST" : "WEST" })}><option value="WEST">{t("West Malaysia")}</option><option value="EAST">{t("East Malaysia")}</option></select></label>
      <div className="manual-order-price-breakdown"><span>{t("Normal order price")}</span><strong>{t("RM") + " "}{productPrice.toFixed(2)}</strong><small>{selectedProduct.displayName}</small><span>{t("Shipping")}</span><strong>{shippingPrice ? `RM ${shippingPrice.toFixed(2)}` : t("Free")}</strong><small>{form.shippingRegion === "EAST" ? t("East Malaysia") : t("West Malaysia")}</small><span>{t("Total preorder price")}</span><strong>{t("RM") + " "}{totalPrice.toFixed(2)}</strong></div>
      <label>{t("Deposit received (RM)")}<input required type="number" min="0" step="0.01" value={form.depositAmount} onChange={(e) => setForm({ ...form, depositAmount: e.target.value })}/></label>
      <strong>{t("Balance remaining: RM") + " "}{balance.toFixed(2)}</strong>
      <label>{t("Balance payment date")}<input type="date" value={form.balanceDueDate} onChange={(e) => setForm({ ...form, balanceDueDate: e.target.value })}/></label>
      <label className="file-drop-zone" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); setFiles(Array.from(e.dataTransfer.files)); }}>{t("Drag payment PDFs/images here, or choose files")}<input type="file" multiple accept="application/pdf,image/png,image/jpeg,image/webp" onChange={(e) => setFiles(Array.from(e.target.files || []))}/></label>
      {files.length > 0 && <small>{files.length} {" " + t("file")}{files.length === 1 ? "" : t("s")} {" " + t("attached:") + " "}{files.map((file) => file.name).join(", ")}</small>}
      <button className="button primary large">{t("Save preorder")}</button>
    </form><section className="card manual-order-result"><div className="accounting-form-heading"><div><h3>{t("Preorder details")}</h3><p>{t("Payment proof stays attached to this preorder.")}</p></div></div><div className="empty compact"><strong>{t("Waiting for balance payment")}</strong><p>{t("When the balance is fully paid, choose Mark paid in the preorder records below. A Manual Order checkout link will then be created automatically.")}</p></div></section></div>
    <section className="card accounting-table-card manual-order-table-card"><div className="manual-order-table-toolbar"><div><h3>{t("Preorder records")}</h3><p>{t("Payment receipts remain attached to the preorder and its generated Manual Order.")}</p></div></div><div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Customer")}</th><th>{t("Product")}</th><th>{t("Deposit")}</th><th>{t("Balance")}</th><th>{t("Due")}</th><th>{t("Receipts")}</th><th>{t("Status")}</th><th /></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong>{order.customer_name}</strong><small>{order.phone}</small></td><td>{order.character} · {speakerLabel(manualOrderProducts.find((p) => p.key === order.product_key)?.displayName || order.product_key)}</td><td>{t("RM") + " "}{Number(order.deposit_amount).toFixed(2)}</td><td>{t("RM") + " "}{(Number(order.total_amount) - Number(order.deposit_amount)).toFixed(2)}</td><td>{order.balance_due_date || "-"}</td><td>{(order.payment_receipts || []).map((receipt) => <a key={receipt.url} href={receipt.url} target="_blank" rel="noreferrer">{receipt.fileName} </a>) || "-"}</td><td>{order.status.replace(/_/g, " ")}</td><td>{order.status === "deposit_paid" && <button className="button primary small" onClick={() => void markPaid(order)}>{t("Mark paid & create Manual Order")}</button>}</td></tr>)}{!orders.length && <tr><td colSpan={8}>{t("No preorders yet.")}</td></tr>}</tbody></table></div></section>
  </section>;
}

function FormalAccountingWorkspacePage({
  view,
  orders,
  transactions,
  ledgerEntries,
  categories,
  salesRows,
  salesConsumptionMappings,
  salesConsumptionMappingForm,
  saving,
  onSalesConsumptionMappingFormChange,
  onSaveSalesConsumptionRule,
  onRemoveSalesConsumptionRule,
  categoryName,
}: {
  view: View;
  orders: Order[];
  transactions: AccountingTransaction[];
  ledgerEntries: AccountingLedgerEntry[];
  categories: AccountingCategory[];
  salesRows: SalesReportRow[];
  salesConsumptionMappings: SalesConsumptionMapping[];
  salesConsumptionMappingForm: SalesConsumptionMappingForm;
  saving: boolean;
  onSalesConsumptionMappingFormChange: (patch: Partial<SalesConsumptionMappingForm>) => void;
  onSaveSalesConsumptionRule: () => void;
  onRemoveSalesConsumptionRule: (mapping: SalesConsumptionMapping) => void;
  categoryName: (categoryId: string) => string;
}) {
  const { t } = useLanguage();
  const [selectedTAccountSection, setSelectedTAccountSection] = useState("Cash");
  const [selectedTAccountName, setSelectedTAccountName] = useState("all");
  const [selectedUnitCostItem, setSelectedUnitCostItem] = useState("all");
  const [selectedFinancialReport, setSelectedFinancialReport] = useState<FinancialReportType>("income_statement");
  const [accountingPeriodMode, setAccountingPeriodMode] = useState<AccountingPeriodMode>("this_month");
  const [accountingStartDate, setAccountingStartDate] = useState(monthStartKey());
  const [accountingEndDate, setAccountingEndDate] = useState(monthEndKey());
  const inventoryItemName = inventoryAccountKey;
  const sortedTransactions = [...transactions].sort((a, b) => {
    const dateCompare = new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime();
    return dateCompare || a.createdAt.localeCompare(b.createdAt);
  });
  const entriesByTransaction = ledgerEntries.reduce<Record<string, AccountingLedgerEntry[]>>((groups, entry) => {
    groups[entry.transactionId] = [...(groups[entry.transactionId] ?? []), entry];
    return groups;
  }, {});
  const generatedSalesGroups = Object.values(salesRows.reduce<Record<string, { id: string; date: string; processor: string; salePrice: number; processingFees: number }>>((groups, row) => {
    const date = dateKey(row.orderDate);
    const salePrice = Number(row.salePrice) || 0;
    if (!date || salePrice <= 0) return groups;
    const processor = row.paymentProcessor === "Bank Transfer" ? "Bank Transfer" : row.paymentProcessor === "Stripe" ? "Stripe" : row.paymentProcessor === "Xendit" ? "Xendit" : row.paymentProcessor || "Unassigned";
    const key = `${date}-${processor}`;
    groups[key] = groups[key] ?? { id: `sales-${key}`, date, processor, salePrice: 0, processingFees: 0 };
    groups[key].salePrice += salePrice;
    groups[key].processingFees += Number(row.processingFee) || 0;
    return groups;
  }, {})).sort((a, b) => a.date.localeCompare(b.date) || a.processor.localeCompare(b.processor)).map((group) => {
    const cashAccount = group.processor === "Bank Transfer" ? "Bank Account" : group.processor;
    const processorFee = group.processor === "Stripe" || group.processor === "Xendit" ? group.processingFees : 0;
    const cashAmount = Math.max(0, group.salePrice - processorFee);
    const entries: AccountingLedgerEntry[] = [
      { id: `${group.id}-cash`, transactionId: group.id, accountId: "", accountName: cashAccount, entryType: "debit", amount: cashAmount, memo: `${group.processor} sales collected`, createdAt: group.date },
      { id: `${group.id}-sales`, transactionId: group.id, accountId: "", accountName: "Sales", entryType: "credit", amount: group.salePrice, memo: `${group.processor} daily sales`, createdAt: group.date },
    ];
    if (processorFee > 0) {
      entries.push(
        { id: `${group.id}-fee-expense`, transactionId: group.id, accountId: "", accountName: "Payment Processing Fees", entryType: "debit", amount: processorFee, memo: `${group.processor} processing fees`, createdAt: group.date },
      );
    }
    return { ...group, description: `${group.processor} sales`, entries };
  });
  const purchaseBatchSources = sortedTransactions
    .filter((transaction) => transaction.businessEvent === "inventory_purchase" && (!accountingEndDate || dateKey(transaction.transactionDate) <= accountingEndDate))
    .map((transaction) => {
      const quantityBought = Number(transaction.quantity) || 0;
      const unitCost = Number(transaction.unitCost) || (quantityBought > 0 ? transaction.amount / quantityBought : 0);
      const itemName = inventoryItemName(transaction.accountName || categoryName(transaction.categoryId));
      return {
        id: transaction.id,
        date: dateKey(transaction.transactionDate),
        createdAt: transaction.createdAt,
        itemName,
        description: transaction.description,
        supplier: transaction.supplier,
        quantityBought,
        quantityLeft: quantityBought,
        quantitySold: 0,
        quantityRejected: 0,
        unitCost,
        totalCost: Number(transaction.amount) || quantityBought * unitCost,
      };
    })
    .filter((batch) => batch.itemName && batch.quantityBought > 0)
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  const batchCounters = new Map<string, number>();
  const purchaseBatchStates = purchaseBatchSources.map((batch) => {
    const batchNumber = (batchCounters.get(batch.itemName) ?? 0) + 1;
    batchCounters.set(batch.itemName, batchNumber);
    return { ...batch, batchNumber };
  });
  const cogsGroups: { id: string; date: string; description: string; entries: AccountingLedgerEntry[] }[] = [];
  const activeSalesMappingsBySku = salesConsumptionMappings
    .filter((mapping) => mapping.active)
    .reduce<Record<string, SalesConsumptionMapping[]>>((groups, mapping) => {
      const sku = inventoryItemName(mapping.sku);
      groups[sku] = [...(groups[sku] ?? []), mapping];
      return groups;
    }, {});
  const consumptionEvents = [
    ...orders
      .flatMap((order) => {
        const date = dateKey(order.orderDate);
        const sku = inventoryItemName(order.character);
        if (!sku || (accountingEndDate && date > accountingEndDate)) return [];
        const mappings = activeSalesMappingsBySku[sku] ?? [];
        const consumptionMappings: SalesConsumptionMapping[] = mappings.length ? mappings : [{
          id: `fallback-${sku}`,
          sku,
          inventoryItem: sku,
          quantityPerSale: 1,
          operatingExpensePerSale: 0,
          active: true,
          createdAt: "",
          updatedAt: "",
        }];
        const inPeriod = (!accountingStartDate || date >= accountingStartDate) && (!accountingEndDate || date <= accountingEndDate);
        return consumptionMappings.flatMap((mapping) => {
          const events: { id: string; date: string; itemName: string; quantity: number; type: "sale"; inPeriod: boolean; sku: string }[] = [];
          const itemName = inventoryItemName(mapping.inventoryItem);
          if (itemName && mapping.quantityPerSale > 0) {
            events.push({ id: `sale-${order.id}-${mapping.id}-inventory`, date, itemName, quantity: mapping.quantityPerSale, type: "sale", inPeriod, sku });
          }
          return events;
        });
      }),
    ...sortedTransactions
      .filter((transaction) => transaction.businessEvent === "inventory_rejected" && (!accountingEndDate || dateKey(transaction.transactionDate) <= accountingEndDate))
      .map((transaction) => ({ id: `reject-${transaction.id}`, date: dateKey(transaction.transactionDate), itemName: inventoryItemName(transaction.accountName), quantity: Number(transaction.quantity) || (transaction.unitCost > 0 ? transaction.amount / transaction.unitCost : 0), type: "reject" as const, inPeriod: false, sku: "" })),
    ...sortedTransactions
      .filter((transaction) => transaction.businessEvent === "other_income" && (!accountingEndDate || dateKey(transaction.transactionDate) <= accountingEndDate))
      .flatMap((transaction) => {
        const date = dateKey(transaction.transactionDate);
        const sku = inventoryItemName(transaction.supplier || transaction.description);
        const quantitySold = Number(transaction.quantity) || 0;
        if (!sku || quantitySold <= 0) return [];
        const mappings = activeSalesMappingsBySku[sku] ?? [];
        const consumptionMappings: SalesConsumptionMapping[] = mappings.length ? mappings : [{
          id: `fallback-other-income-${sku}`,
          sku,
          inventoryItem: sku,
          quantityPerSale: 1,
          operatingExpensePerSale: 0,
          active: true,
          createdAt: "",
          updatedAt: "",
        }];
        const inPeriod = (!accountingStartDate || date >= accountingStartDate) && (!accountingEndDate || date <= accountingEndDate);
        return consumptionMappings.map((mapping) => ({ id: `other-income-${transaction.id}-${mapping.id}`, date, itemName: inventoryItemName(mapping.inventoryItem), quantity: quantitySold * mapping.quantityPerSale, type: "sale" as const, inPeriod, sku }));
      }),
  ].filter((event) => event.itemName && event.quantity > 0).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  consumptionEvents.forEach((event) => {
    let remaining = event.quantity;
    for (const batch of purchaseBatchStates) {
      if (remaining <= 0) break;
      if (batch.itemName !== event.itemName || batch.quantityLeft <= 0) continue;
      const used = Math.min(batch.quantityLeft, remaining);
      batch.quantityLeft -= used;
      remaining -= used;
      if (event.type === "reject") {
        batch.quantityRejected += used;
      } else {
        batch.quantitySold += used;
        if (event.inPeriod) {
          const amount = used * batch.unitCost;
          cogsGroups.push({
            id: `cogs-${event.id}-${batch.id}`,
            date: event.date,
            description: `${batch.itemName} FIFO cost from batch ${batch.batchNumber}`,
            entries: [
              { id: `cogs-${event.id}-${batch.id}-debit`, transactionId: `cogs-${event.id}-${batch.id}`, accountId: "", accountName: cogsAccountForInventoryItem(batch.itemName), entryType: "debit", amount, memo: `${batch.itemName} sold from batch ${batch.batchNumber}`, createdAt: event.date },
              { id: `cogs-${event.id}-${batch.id}-credit`, transactionId: `cogs-${event.id}-${batch.id}`, accountId: "", accountName: batch.itemName, entryType: "credit", amount, memo: "Inventory consumed by sale", createdAt: event.date },
            ],
          });
        }
      }
    }
  });
  const transactionById = new Map(transactions.map((transaction) => [transaction.id, transaction]));
  const formalLedgerEntries = ledgerEntries.map((entry) => {
    const transaction = transactionById.get(entry.transactionId);
    if (isPrepaidOperatingCostAccountName(entry.accountName) && (transaction?.businessEvent === "operating_cost" || entry.entryType === "credit")) {
      return { ...entry, accountId: entry.accountId, accountName: prepaidOperatingCostAccountName, memo: entry.memo || "Pre-paid operating cost recorded" };
    }
    return entry;
  });
  const allLedgerEntries = [...formalLedgerEntries, ...generatedSalesGroups.flatMap((group) => group.entries), ...cogsGroups.flatMap((group) => group.entries)];
  const generatedTransactionDescriptions = new Map([...generatedSalesGroups.map((group) => [group.id, group.description] as const), ...cogsGroups.map((group) => [group.id, group.description] as const)]);
  const entryDate = (entry: AccountingLedgerEntry) => dateKey(transactionById.get(entry.transactionId)?.transactionDate || entry.createdAt);
  const isInAccountingRange = (date: string) => Boolean(date) && (!accountingStartDate || date >= accountingStartDate) && (!accountingEndDate || date <= accountingEndDate);
  const isBeforeAccountingRange = (date: string) => Boolean(date) && Boolean(accountingStartDate) && date < accountingStartDate;
  const periodLedgerEntries = allLedgerEntries.filter((entry) => isInAccountingRange(entryDate(entry)));
  const totalDebits = periodLedgerEntries.filter((entry) => entry.entryType === "debit").reduce((total, entry) => total + entry.amount, 0);
  const totalCredits = periodLedgerEntries.filter((entry) => entry.entryType === "credit").reduce((total, entry) => total + entry.amount, 0);
  const accountGroups = allLedgerEntries.reduce<Record<string, AccountingLedgerEntry[]>>((groups, entry) => {
    groups[entry.accountName] = [...(groups[entry.accountName] ?? []), entry];
    return groups;
  }, {});
  const tAccountSections: { title: string; reportSections: string[]; names: string[]; eventValues?: AccountingTransaction["businessEvent"][] }[] = [
    { title: "Inventory", reportSections: [bookkeepingSectionConfigs.inventory.reportSection], names: [], eventValues: ["inventory_purchase"] },
    { title: "Expense", reportSections: [bookkeepingSectionConfigs.expense.reportSection, "COGS", "Admin Fees"], names: [], eventValues: ["expense", "inventory_rejected"] },
    { title: "Assets", reportSections: [bookkeepingSectionConfigs.asset.reportSection], names: [], eventValues: ["asset_purchase"] },
    { title: "Marketing", reportSections: [bookkeepingSectionConfigs.marketing.reportSection], names: [], eventValues: ["marketing_expense"] },
    { title: "Cash", reportSections: [], names: [], eventValues: ["payment_processor_paid"] },
    { title: "Equity", reportSections: ["Equity"], names: ["Owner Capital", "Owner Drawings"], eventValues: ["owner_contribution", "owner_drawings"] },
    { title: "Sales", reportSections: ["Revenue"], names: [] },
  ];
  const cashStatementAccountNames = ["Bank Account", "Shopee Pay"];
  const cashAccountNames = new Set(["Bank Account", "Shopee Pay", "Payment Processors", "Stripe", "Xendit", "TikTok"]);
  const automaticTAccountNames = new Set(["Bank Account", "Shopee Pay", "Stripe", "Xendit", "TikTok", "Owner Capital", "Owner Drawings", "Owner's Equity", "Drawings", "Sales", "Payment Processing Fees", prepaidOperatingCostAccountName, "Operating Expense", "Accounts Payable", ...cogsAccounts]);
  const categoryBelongsToSection = (category: AccountingCategory, section: typeof tAccountSections[number]) => {
    if (!category.active) return false;
    const parentName = category.parentId ? categoryName(category.parentId) : "";
    if (section.title === "Cash") return cashAccountNames.has(category.name) || cashAccountNames.has(parentName);
    if (section.title === "Inventory") return category.name === "Inventory" || parentName === "Inventory" || category.reportSection === bookkeepingSectionConfigs.inventory.reportSection;
    if (section.title === "Marketing") return category.reportSection === bookkeepingSectionConfigs.marketing.reportSection || category.reportSection === "Marketing Expenses";
    if (section.title === "Assets") return category.accountType === "asset" && !cashAccountNames.has(category.name) && !cashAccountNames.has(parentName) && category.name !== "Inventory" && parentName !== "Inventory";
    if (section.title === "Expense") return category.accountType === "expense" && category.reportSection !== "Marketing Expenses" && category.reportSection !== bookkeepingSectionConfigs.marketing.reportSection;
    if (section.title === "Equity") return category.accountType === "equity" || category.reportSection === "Equity";
    if (section.title === "Sales") return category.accountType === "revenue" || category.reportSection === "Revenue";
    return section.reportSections.includes(category.reportSection);
  };
  const sectionAccountNames = (section: typeof tAccountSections[number]) => {
    const hasLedger = (name: string) => Boolean(accountGroups[name]?.length);
    const savedNames = categories
      .filter((category) => categoryBelongsToSection(category, section))
      .filter((category) => section.title === "Cash" || Object.values(bookkeepingSectionConfigs).some((config) => config.reportSection === category.reportSection) || hasLedger(category.name))
      .map((category) => category.name);
    const allNames = new Set([...section.names, ...savedNames]);
    transactions.forEach((transaction) => {
      if (!section.eventValues?.includes(transaction.businessEvent)) return;
      const transactionCategory = categories.find((category) => category.id === transaction.categoryId);
      if (transactionCategory && Object.values(bookkeepingSectionConfigs).some((config) => config.reportSection === transactionCategory.reportSection)) allNames.add(transaction.accountName || categoryName(transaction.categoryId));
    });
    allLedgerEntries.forEach((entry) => {
      const category = categories.find((item) => item.id === entry.accountId);
      if (category && categoryBelongsToSection(category, section)) allNames.add(entry.accountName);
      if (automaticTAccountNames.has(entry.accountName)) {
        if (section.title === "Cash" && ["Bank Account", "Shopee Pay", "Stripe", "Xendit", "TikTok"].includes(entry.accountName)) allNames.add(entry.accountName);
        if (section.title === "Equity" && ["Owner Capital", "Owner Drawings", "Owner's Equity", "Drawings"].includes(entry.accountName)) allNames.add(displayAccountingAccountName(entry.accountName));
        if (section.title === "Sales" && entry.accountName === "Sales") allNames.add(entry.accountName);
        if (section.title === "Expense" && (entry.accountName === "Payment Processing Fees" || entry.accountName === "Operating Expense" || cogsAccounts.includes(entry.accountName as (typeof cogsAccounts)[number]))) allNames.add(entry.accountName);
        if (section.title === "Assets" && entry.accountName === prepaidOperatingCostAccountName) allNames.add(entry.accountName);
      }
    });
    return [...allNames].filter(Boolean).sort((a, b) => a.localeCompare(b));
  };
  const totalTAccounts = tAccountSections.reduce((total, section) => total + sectionAccountNames(section).length, 0);
  const selectedSection = tAccountSections.find((section) => section.title === selectedTAccountSection) ?? tAccountSections[0];
  const selectedSectionAccountNames = sectionAccountNames(selectedSection);
  const visibleAccountNames = selectedTAccountName === "all" ? selectedSectionAccountNames : selectedSectionAccountNames.filter((name) => name === selectedTAccountName);
  const filteredTransactions = sortedTransactions.filter((transaction) => isInAccountingRange(dateKey(transaction.transactionDate)));
  const filteredGeneratedSalesGroups = generatedSalesGroups.filter((group) => isInAccountingRange(group.date));
  const manualJournalRows = filteredTransactions.flatMap((transaction) => {
    const entries = entriesByTransaction[transaction.id] ?? [];
    if (!entries.length) return [{
      id: transaction.id,
      date: dateKey(transaction.transactionDate),
      reference: transaction.id.slice(0, 8),
      account: transaction.accountName || categoryName(transaction.categoryId),
      accountNote: "Posted from book keeping",
      description: transaction.description,
      debit: transaction.debit,
      credit: transaction.credit,
      lineIndex: 0,
    }];
    return entries.map((entry, index) => ({
      id: entry.id,
      date: dateKey(transaction.transactionDate),
      reference: transaction.id.slice(0, 8),
      account: entry.accountName,
      accountNote: categories.find((category) => category.id === entry.accountId)?.reportSection || "Posted from book keeping",
      description: index === 0 ? transaction.description : entry.memo,
      debit: entry.entryType === "debit" ? entry.amount : 0,
      credit: entry.entryType === "credit" ? entry.amount : 0,
      lineIndex: index,
    }));
  });
  const generatedJournalRows = filteredGeneratedSalesGroups.flatMap((group) => group.entries.map((entry, index) => ({
    id: entry.id,
    date: group.date,
    reference: group.id.replace("sales-", "").slice(0, 14),
    account: entry.accountName,
    accountNote: entry.accountName === "Sales" ? "Automatic Sales" : entry.accountName === "Payment Processing Fees" ? "Automatic Expense" : "Automatic Cash",
    description: index === 0 ? group.description : entry.memo,
    debit: entry.entryType === "debit" ? entry.amount : 0,
    credit: entry.entryType === "credit" ? entry.amount : 0,
    lineIndex: index,
  })));
  const generatedCogsJournalRows = cogsGroups
    .filter((group) => (!accountingStartDate || group.date >= accountingStartDate) && (!accountingEndDate || group.date <= accountingEndDate))
    .flatMap((group) => group.entries.map((entry, index) => ({
      id: entry.id,
      date: group.date,
      reference: group.id.replace("cogs-", "").slice(0, 14),
      account: entry.accountName,
      accountNote: cogsAccounts.includes(entry.accountName as (typeof cogsAccounts)[number]) ? "Automatic COGS" : "Automatic Inventory",
      description: index === 0 ? group.description : entry.memo,
      debit: entry.entryType === "debit" ? entry.amount : 0,
      credit: entry.entryType === "credit" ? entry.amount : 0,
      lineIndex: index,
    })));
  const journalRows = [...manualJournalRows, ...generatedJournalRows, ...generatedCogsJournalRows].sort((a, b) => a.date.localeCompare(b.date) || a.reference.localeCompare(b.reference) || a.lineIndex - b.lineIndex || a.id.localeCompare(b.id));
  function downloadGeneralJournalCsv() {
    const csvCell = (value: string | number) => {
      const text = String(value ?? "");
      return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const headers = ["Date", "Reference", "Account", "Account section", "Description", "Debit (RM)", "Credit (RM)"];
    const lines = journalRows.map((row) => [
      row.date,
      row.reference,
      row.account,
      row.accountNote,
      row.description,
      row.debit ? row.debit.toFixed(2) : "",
      row.credit ? row.credit.toFixed(2) : "",
    ].map(csvCell).join(","));
    const csv = [headers.map(csvCell).join(","), ...lines].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `meaningful-plushies-general-journal-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  function useThisMonthPeriod() {
    setAccountingPeriodMode("this_month");
    setAccountingStartDate(monthStartKey());
    setAccountingEndDate(monthEndKey());
  }
  function useLifetimePeriod() {
    setAccountingPeriodMode("lifetime");
    setAccountingStartDate("");
    setAccountingEndDate("");
  }
  function useCustomPeriod() {
    setAccountingPeriodMode("custom");
  }
  const periodLabel = accountingStartDate || accountingEndDate
    ? `${accountingStartDate ? formatDate(accountingStartDate) : "Beginning"} to ${accountingEndDate ? formatDate(accountingEndDate) : "Today"}`
    : "All dates";
  const dateInputsDisabled = accountingPeriodMode !== "custom";
  const dateFilter = <section className="card accounting-date-filter"><div className="accounting-date-copy"><strong>{t("Accounting period")}</strong><span>{t("This date range is shared by General Journal, T Accounts, Unit Costs, and Financial Reports.")}</span></div><div className="accounting-period-panel"><div className="accounting-period-selector"><button className={accountingPeriodMode === "this_month" ? "active" : ""} onClick={useThisMonthPeriod}>{t("This month")}</button><button className={accountingPeriodMode === "lifetime" ? "active" : ""} onClick={useLifetimePeriod}>{t("Lifetime")}</button><button className={accountingPeriodMode === "custom" ? "active" : ""} onClick={useCustomPeriod}>{t("Calendar")}</button></div><label className={dateInputsDisabled ? "locked" : ""}>{t("From")}<input type="date" value={accountingStartDate} disabled={dateInputsDisabled} onChange={(event) => setAccountingStartDate(event.target.value)} /></label><label className={dateInputsDisabled ? "locked" : ""}>{t("To")}<input type="date" value={accountingEndDate} disabled={dateInputsDisabled} onChange={(event) => setAccountingEndDate(event.target.value)} /></label></div></section>;
  const unitCostRows = purchaseBatchStates
    .filter((batch) => (!accountingStartDate || batch.date >= accountingStartDate) && (!accountingEndDate || batch.date <= accountingEndDate));
  const unitCostSummaries = Object.values(unitCostRows.reduce<Record<string, { itemName: string; purchaseCount: number; totalQuantity: number; quantityLeft: number; quantityRejected: number; totalCost: number; latestUnitCost: number; latestPurchaseDate: string }>>((groups, row) => {
    const current = groups[row.itemName] ?? { itemName: row.itemName, purchaseCount: 0, totalQuantity: 0, quantityLeft: 0, quantityRejected: 0, totalCost: 0, latestUnitCost: 0, latestPurchaseDate: "" };
    current.purchaseCount += 1;
    current.totalQuantity += row.quantityBought;
    current.quantityLeft += row.quantityLeft;
    current.quantityRejected += row.quantityRejected;
    current.totalCost += row.totalCost;
    if (!current.latestPurchaseDate || row.date >= current.latestPurchaseDate) {
      current.latestPurchaseDate = row.date;
      current.latestUnitCost = row.unitCost;
    }
    groups[row.itemName] = current;
    return groups;
  }, {})).sort((a, b) => a.itemName.localeCompare(b.itemName));
  const visibleUnitCostRows = (selectedUnitCostItem === "all" ? unitCostRows : unitCostRows.filter((row) => row.itemName === selectedUnitCostItem))
    .sort((a, b) => a.itemName.localeCompare(b.itemName) || a.date.localeCompare(b.date) || a.batchNumber - b.batchNumber);
  const inventoryMappingOptions = [...new Set([
    ...stockCharacters,
    ...categories
      .filter((category) => category.active)
      .filter((category) => category.reportSection === bookkeepingSectionConfigs.inventory.reportSection || (category.parentId && categoryName(category.parentId) === "Inventory"))
      .map((category) => inventoryAccountKey(category.name))
      .filter((name) => name && name !== "INVENTORY"),
  ])]
    .sort((a, b) => a.localeCompare(b));
  const nextFifoBatchForItem = (itemName: string) => purchaseBatchStates
    .filter((batch) => inventoryAccountKey(batch.itemName) === inventoryAccountKey(itemName) && batch.quantityLeft > 0)
    .sort((a, b) => a.date.localeCompare(b.date) || a.batchNumber - b.batchNumber)[0];
  const selectedCogsSku = normalizeAccountingItem(salesConsumptionMappingForm.sku || stockCharacters[0]);
  const selectedSalesConsumptionMappings = salesConsumptionMappings.filter((mapping) => normalizeAccountingItem(mapping.sku) === selectedCogsSku);
  const balanceForAccount = (accountName: string, entries = periodLedgerEntries) => entries
    .filter((entry) => entry.accountName === accountName)
    .reduce((total, entry) => total + (entry.entryType === "debit" ? entry.amount : -entry.amount), 0);
  const cashMovementForEntry = (entry: AccountingLedgerEntry) => entry.entryType === "debit" ? entry.amount : -entry.amount;
  const openingCashBalance = allLedgerEntries
    .filter((entry) => cashStatementAccountNames.includes(entry.accountName) && isBeforeAccountingRange(entryDate(entry)))
    .reduce((total, entry) => total + cashMovementForEntry(entry), 0);
  const cashPeriodEntries = allLedgerEntries.filter((entry) => cashStatementAccountNames.includes(entry.accountName) && isInAccountingRange(entryDate(entry)));
  const cashFlowActivityForEntry = (entry: AccountingLedgerEntry): CashFlowActivity => {
    const transaction = transactionById.get(entry.transactionId);
    const event = transaction?.businessEvent ?? "";
    const category = transaction?.categoryId ?? transaction?.accountName ?? "";
    const text = `${event} ${category} ${transaction?.description ?? ""} ${entry.memo}`.toLowerCase();
    if (event === "asset_purchase" || text.includes("equipment") || text.includes("asset")) return "investing";
    if (text.includes("owner") || text.includes("drawing") || text.includes("loan")) return "financing";
    return "operating";
  };
  const cashFlowDetailForEntry = (entry: AccountingLedgerEntry) => {
    const transaction = transactionById.get(entry.transactionId);
    const generatedDescription = generatedTransactionDescriptions.get(entry.transactionId);
    if (generatedDescription) return generatedDescription;
    if (transaction?.businessEvent === "payment_processor_paid" && transaction.accountName) return `${transaction.accountName} payout received`;
    return transaction?.description || entry.memo || entry.accountName;
  };
  const rawCashFlowRows = cashPeriodEntries
    .map((entry) => ({
      id: entry.id,
      date: entryDate(entry),
      activity: cashFlowActivityForEntry(entry),
      details: cashFlowDetailForEntry(entry),
      amount: cashMovementForEntry(entry),
    }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.details.localeCompare(b.details) || a.id.localeCompare(b.id));
  const bankTransferSalesRows = rawCashFlowRows.filter((row) => row.details === "Bank Transfer sales");
  const cashFlowRows = [
    ...(bankTransferSalesRows.length ? [{
      id: "cash-flow-bank-transfer-sales",
      date: bankTransferSalesRows[0].date,
      activity: "operating" as CashFlowActivity,
      details: "Bank Transfer sales",
      amount: bankTransferSalesRows.reduce((total, row) => total + row.amount, 0),
    }] : []),
    ...rawCashFlowRows.filter((row) => row.details !== "Bank Transfer sales"),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.details.localeCompare(b.details) || a.id.localeCompare(b.id));
  const cashFlowSections: { key: CashFlowActivity; title: string }[] = [
    { key: "operating", title: "Cash Flows From Operating Activities" },
    { key: "investing", title: "Cash Flows From Investing Activities" },
    { key: "financing", title: "Cash Flows From Financing Activities" },
  ];
  const cashFlowSectionTotal = (activity: CashFlowActivity) => cashFlowRows
    .filter((row) => row.activity === activity)
    .reduce((total, row) => total + row.amount, 0);
  const netCashFlow = cashFlowRows.reduce((total, row) => total + row.amount, 0);
  const closingCashBalance = openingCashBalance + netCashFlow;
  const cashAccountsClosingBalance = cashStatementAccountNames.reduce((total, name) => total + balanceForAccount(name, allLedgerEntries.filter((entry) => !accountingEndDate || entryDate(entry) <= accountingEndDate)), 0);
  const cashReconciles = Math.abs(closingCashBalance - cashAccountsClosingBalance) < 0.01;
  const balancesForNames = (names: string[]) => names.map((name) => ({ name, balance: balanceForAccount(name) })).filter((item) => Math.abs(item.balance) > 0.005);
  const inventoryBalances = balancesForNames(sectionAccountNames(tAccountSections[0]));
  const expenseBalances = balancesForNames(sectionAccountNames(tAccountSections[1]));
  const assetBalances = balancesForNames(sectionAccountNames(tAccountSections[2]));
  const marketingBalances = balancesForNames(sectionAccountNames(tAccountSections[3]));
  const cashBalances = balancesForNames(sectionAccountNames(tAccountSections[4]));
  const ownerEquityBalances = balancesForNames(sectionAccountNames(tAccountSections[5]));
  const salesRevenueRows = balancesForNames(sectionAccountNames(tAccountSections[6]));
  const salesRevenue = salesRevenueRows.reduce((total, item) => total + Math.abs(item.balance), 0);
  const cogsAccountNames = [...new Set([
    ...cogsAccounts,
    ...categories.filter((category) => category.accountType === "cost_of_sales" || category.reportSection === "COGS").map((category) => category.name),
  ])];
  const costOfGoodsSoldRows = balancesForNames(cogsAccountNames);
  const totalCostOfGoodsSold = costOfGoodsSoldRows.reduce((total, item) => total + Math.abs(item.balance), 0);
  const grossProfit = salesRevenue - totalCostOfGoodsSold;
  const operatingExpenses = [...expenseBalances, ...marketingBalances];
  const totalExpenses = operatingExpenses.reduce((total, item) => total + Math.max(0, item.balance), 0);
  const netProfit = grossProfit - totalExpenses;
  const balanceSheetCashBalances = cashBalances.filter((item) => item.name !== "Payment Processing Fees");
  const assetReportRows = [...balanceSheetCashBalances, ...inventoryBalances, ...assetBalances];
  const totalAssets = assetReportRows.reduce((total, item) => total + item.balance, 0);
  const equityRows = [...ownerEquityBalances, ...balancesForNames(["Owner's Equity", "Drawings"]).filter((item) => !ownerEquityBalances.some((row) => row.name === item.name))];
  const totalEquity = equityRows.reduce((total, item) => total + (item.name.includes("Drawing") ? -Math.abs(item.balance) : Math.abs(item.balance)), 0) + netProfit;
  const financialReportLabels: Record<FinancialReportType, string> = {
    income_statement: "Income Statement",
    balance_sheet: "Balance Sheet",
    cash_summary: "Cash Flow Statement",
  };

  if (view === "accounting_unit_costs") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("ACCOUNTING")}</p><h2>{t("Unit Costs")}</h2><span>{t("Each inventory item is shown by FIFO batch. Sales consume the earliest batch first; rejected inventory is removed as an expense.")}</span></div><div className="accounting-status-pill">{unitCostRows.length} {" " + t("batches")}</div></div>
    {dateFilter}
    <section className="accounting-summary-grid">
      <MoneyStat label={t("Inventory purchases")} value={unitCostRows.reduce((total, row) => total + row.totalCost, 0)} tone="sales" />
      <Stat label={t("Items tracked")} value={unitCostSummaries.length} color="navy" />
      <Stat label={t("Units left")} value={unitCostRows.reduce((total, row) => total + row.quantityLeft, 0)} color="green" />
    </section>
    <section className="card accounting-table-card">
      <div className="accounting-form-heading">
        <div>
          <h3>{t("COGS settings")}</h3>
          <p>{t("Map each sold character to the inventory it consumes. COGS follows FIFO: the earliest batch price is used first, then the next batch once it runs out.")}</p>
        </div>
      </div>
      <div className="range-tabs t-account-tabs">
        {stockCharacters.map((character) => <button key={character} className={selectedCogsSku === character ? "active" : ""} onClick={() => onSalesConsumptionMappingFormChange({ sku: character })}>{character}</button>)}
      </div>
      <div className="cogs-rule-form">
        <label className="cogs-rule-field">{t("Inventory account used")}<select value={salesConsumptionMappingForm.inventoryItem} onChange={(input) => onSalesConsumptionMappingFormChange({ inventoryItem: input.target.value })}><option value="">{t("Choose inventory account")}</option>{inventoryMappingOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label className="cogs-rule-field">{t("Units used per sale")}<input type="number" min="0" step="0.0001" value={salesConsumptionMappingForm.quantityPerSale} onChange={(input) => onSalesConsumptionMappingFormChange({ quantityPerSale: input.target.value })} /></label>
      </div>
      {!inventoryMappingOptions.length && <p className="accounting-file-name">{t("No inventory accounts found yet. Add inventory items in Book Keeping first.")}</p>}
      <button className="button primary" disabled={saving} onClick={onSaveSalesConsumptionRule}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : `Add item for ${selectedCogsSku}`}</button>
      <div className="table-scroll"><table className="orders-table unit-cost-table"><thead><tr><th>{t("Inventory used")}</th><th>{t("Units per sale")}</th><th>{t("COGS account")}</th><th>{t("Next FIFO batch")}</th><th /></tr></thead><tbody>{selectedSalesConsumptionMappings.map((mapping) => {
        const inventoryUsed = inventoryAccountKey(mapping.inventoryItem);
        const nextBatch = inventoryUsed ? nextFifoBatchForItem(inventoryUsed) : undefined;
        return <tr key={mapping.id}><td>{inventoryUsed || "-"}</td><td>{mapping.quantityPerSale.toLocaleString("en-MY")}</td><td>{inventoryUsed ? cogsAccountForInventoryItem(inventoryUsed) : "-"}</td><td>{nextBatch ? `Batch ${nextBatch.batchNumber} - ${formatMoney(nextBatch.unitCost)} (${nextBatch.quantityLeft.toLocaleString("en-MY")} left)` : inventoryUsed ? t("No stock batch left") : "-"}</td><td><button className="view-button danger-text" onClick={() => onRemoveSalesConsumptionRule(mapping)}>{t("Delete")}</button></td></tr>;
      })}</tbody></table>{!selectedSalesConsumptionMappings.length && <div className="empty"><strong>{t("No COGS mappings for") + " "}{selectedCogsSku} {" " + t("yet")}</strong><p>{t("Add inventory items above. Example: Billy uses 1 NFC Card, then FIFO pulls from the oldest NFC Card batch first.")}</p></div>}</div>
    </section>
    <section className="card accounting-table-card">
      <div className="accounting-form-heading"><div><h3>{t("Inventory item overview")}</h3><p>{t("Quantity left is calculated after FIFO sales and rejected inventory removals.")}</p></div><label className="unit-cost-filter">{t("Item")}<select value={selectedUnitCostItem} onChange={(event) => setSelectedUnitCostItem(event.target.value)}><option value="all">{t("View all")}</option>{unitCostSummaries.map((summary) => <option key={summary.itemName} value={summary.itemName}>{summary.itemName}</option>)}</select></label></div>
      <div className="table-scroll"><table className="orders-table unit-cost-table"><thead><tr><th>{t("Item")}</th><th>{t("Batches")}</th><th>{t("Quantity bought")}</th><th>{t("Quantity rejected")}</th><th>{t("Quantity left")}</th><th>{t("Weighted avg unit cost")}</th><th>{t("Latest unit cost")}</th></tr></thead><tbody>
        {unitCostSummaries.filter((summary) => selectedUnitCostItem === "all" || summary.itemName === selectedUnitCostItem).map((summary) => <tr key={summary.itemName}><td><strong>{summary.itemName}</strong></td><td>{summary.purchaseCount}</td><td>{summary.totalQuantity.toLocaleString("en-MY")}</td><td>{summary.quantityRejected.toLocaleString("en-MY")}</td><td><strong>{summary.quantityLeft.toLocaleString("en-MY")}</strong></td><td>{formatMoney(summary.totalQuantity > 0 ? summary.totalCost / summary.totalQuantity : 0)}</td><td>{formatMoney(summary.latestUnitCost)}</td></tr>)}
        {!unitCostSummaries.length && <tr><td colSpan={7}>{t("No inventory purchase batches found for this period.")}</td></tr>}
      </tbody></table></div>
    </section>
    <section className="card accounting-table-card">
      <h3>{t("FIFO batch details")}</h3>
      <div className="table-scroll"><table className="orders-table unit-cost-table"><thead><tr><th>{t("Item")}</th><th>{t("Date bought")}</th><th>{t("Batch no.")}</th><th>{t("Quantity bought")}</th><th>{t("Quantity sold")}</th><th>{t("Quantity rejected")}</th><th>{t("Quantity left")}</th><th>{t("Price")}</th><th>{t("Batch cost")}</th></tr></thead><tbody>
        {visibleUnitCostRows.map((row) => <tr key={row.id}><td><strong>{row.itemName}</strong></td><td>{formatDate(row.date)}</td><td>{t("Batch") + " "}{row.batchNumber}</td><td>{row.quantityBought.toLocaleString("en-MY")}</td><td>{row.quantitySold.toLocaleString("en-MY")}</td><td>{row.quantityRejected.toLocaleString("en-MY")}</td><td><strong>{row.quantityLeft.toLocaleString("en-MY")}</strong></td><td>{formatMoney(row.unitCost)}</td><td>{formatMoney(row.totalCost)}</td></tr>)}
        {!visibleUnitCostRows.length && <tr><td colSpan={9}>{t("No purchase details match this item and period.")}</td></tr>}
      </tbody></table></div>
    </section>
  </section>;

  if (view === "accounting_financial_reports") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("ACCOUNTING")}</p><h2>{t("Financial Reports")}</h2><span>{t("Choose one statement, set the accounting period, then print or save as PDF.")}</span></div><div className="accounting-status-pill">{financialReportLabels[selectedFinancialReport]}</div></div>
    {dateFilter}
    <div className="range-tabs t-account-tabs no-print">{(Object.entries(financialReportLabels) as [FinancialReportType, string][]).map(([key, label]) => <button key={key} className={selectedFinancialReport === key ? "active" : ""} onClick={() => setSelectedFinancialReport(key)}>{t(label)}</button>)}</div>
    <div className="financial-report-actions no-print"><button className="button primary" onClick={() => printView("print-financial-report")}>{t("Print / Save PDF")}</button></div>
    <section className="financial-statement card">
      <header className="financial-statement-title"><p>{t("Meaningful Plushies")}</p><h2>{financialReportLabels[selectedFinancialReport]}</h2><span>{selectedFinancialReport === "balance_sheet" ? `As at ${accountingEndDate ? formatDate(accountingEndDate) : formatDate(dateKey(new Date().toISOString()))}` : `For the period ${periodLabel}`}</span></header>
      {selectedFinancialReport === "income_statement" && <div className="statement-table">
        <div className="statement-section-title">{t("Revenue")}</div>
        {salesRevenueRows.map((item) => <div className="statement-row" key={item.name}><span>{item.name}</span><strong>{formatMoney(Math.abs(item.balance))}</strong></div>)}
        {!salesRevenueRows.length && <div className="statement-row muted"><span>{t("No revenue recorded")}</span><strong>{formatMoney(0)}</strong></div>}
        <div className="statement-total"><span>{t("Total revenue")}</span><strong>{formatMoney(salesRevenue)}</strong></div>
        <div className="statement-section-title">{t("Less: Cost of Goods Sold")}</div>
        {costOfGoodsSoldRows.map((item) => <div className="statement-row" key={item.name}><span>{item.name}</span><strong>{formatMoney(Math.abs(item.balance))}</strong></div>)}
        {!costOfGoodsSoldRows.length && <div className="statement-row muted"><span>{t("No cost of goods sold recorded")}</span><strong>{formatMoney(0)}</strong></div>}
        <div className="statement-total"><span>{t("Total cost of goods sold")}</span><strong>{formatMoney(totalCostOfGoodsSold)}</strong></div>
        <div className="statement-grand-total statement-gross-profit"><span>{t("Gross profit")}</span><strong>{formatMoney(grossProfit)}</strong></div>
        <div className="statement-section-title">{t("Less: Operating Expenses")}</div>
        {operatingExpenses.map((item) => <div className="statement-row" key={item.name}><span>{item.name}</span><strong>{formatMoney(Math.abs(item.balance))}</strong></div>)}
        {!operatingExpenses.length && <div className="statement-row muted"><span>{t("No expenses recorded")}</span><strong>{formatMoney(0)}</strong></div>}
        <div className="statement-total"><span>{t("Total expenses")}</span><strong>{formatMoney(totalExpenses)}</strong></div>
        <div className="statement-grand-total"><span>{t("Net profit / (loss)")}</span><strong>{formatMoney(netProfit)}</strong></div>
      </div>}
      {selectedFinancialReport === "balance_sheet" && <div className="statement-table">
        <div className="statement-section-title">{t("Assets")}</div>
        {assetReportRows.map((item) => <div className="statement-row" key={item.name}><span>{item.name}</span><strong>{formatMoney(item.balance)}</strong></div>)}
        {!assetReportRows.length && <div className="statement-row muted"><span>{t("No assets recorded")}</span><strong>{formatMoney(0)}</strong></div>}
        <div className="statement-total"><span>{t("Total assets")}</span><strong>{formatMoney(totalAssets)}</strong></div>
        <div className="statement-section-title">{t("Equity")}</div>
        <div className="statement-row"><span>{t("Current year earnings")}</span><strong>{formatMoney(netProfit)}</strong></div>
        {equityRows.map((item) => <div className="statement-row" key={item.name}><span>{item.name}</span><strong>{formatMoney(item.name.includes("Drawing") ? -Math.abs(item.balance) : Math.abs(item.balance))}</strong></div>)}
        <div className="statement-total"><span>{t("Total equity")}</span><strong>{formatMoney(totalEquity)}</strong></div>
        <div className="statement-grand-total"><span>{t("Total equity and liabilities")}</span><strong>{formatMoney(totalEquity)}</strong></div>
      </div>}
      {selectedFinancialReport === "cash_summary" && <div className="statement-table">
        <div className="statement-row"><span>{t("Opening cash balance")}</span><strong>{formatMoney(openingCashBalance)}</strong></div>
        {cashFlowSections.map((section) => {
          const rows = cashFlowRows.filter((row) => row.activity === section.key);
          const total = cashFlowSectionTotal(section.key);
          return <div className="cash-flow-section" key={section.key}>
            <div className="statement-section-title">{section.title}</div>
            {rows.map((row) => <div className="statement-row cash-flow-row" key={row.id}><span><small>{formatDate(row.date)}</small>{row.details}</span><strong>{formatMoney(row.amount)}</strong></div>)}
            {!rows.length && <div className="statement-row muted"><span>{t("No cash movements recorded")}</span><strong>{formatMoney(0)}</strong></div>}
            <div className="statement-total"><span>{t("Net cash from") + " "}{section.key} {" " + t("activities")}</span><strong>{formatMoney(total)}</strong></div>
          </div>;
        })}
        <div className="statement-grand-total"><span>{t("Net increase / (decrease) in cash")}</span><strong>{formatMoney(netCashFlow)}</strong></div>
        <div className="statement-total"><span>{t("Closing cash balance")}</span><strong>{formatMoney(closingCashBalance)}</strong></div>
        <div className={`statement-reconciliation ${cashReconciles ? "ok" : "error"}`}><span>{t("Reconciliation to cash accounts")}</span><strong>{cashReconciles ? t("Matched") : `Difference ${formatMoney(closingCashBalance - cashAccountsClosingBalance)}`}</strong></div>
      </div>}
    </section>
  </section>;

  if (view === "accounting_t_accounts") return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("ACCOUNTING")}</p><h2>{t("T Accounts")}</h2><span>{t("All created bookkeeping accounts appear here, even before they have transactions. Debits and credits are grouped by account section.")}</span></div><div className="accounting-status-pill">{totalTAccounts} {" " + t("accounts")}</div></div>
    {dateFilter}
    <section className="accounting-summary-grid">
      <MoneyStat label={t("Total debits")} value={totalDebits} tone="sales" />
      <MoneyStat label={t("Total credits")} value={totalCredits} tone="collected" />
      <MoneyStat label={t("Difference")} value={Math.abs(totalDebits - totalCredits)} tone={Math.abs(totalDebits - totalCredits) > 0.01 ? "fees" : "transfer"} />
    </section>
    <div className="range-tabs t-account-tabs">{tAccountSections.map((section) => <button key={section.title} className={selectedTAccountSection === section.title ? "active" : ""} onClick={() => { setSelectedTAccountSection(section.title); setSelectedTAccountName("all"); }}>{section.title}</button>)}</div>
    <label className="t-account-selector">{t("T account")}<select value={selectedTAccountName} onChange={(event) => setSelectedTAccountName(event.target.value)}><option value="all">{t("View all")}</option>{selectedSectionAccountNames.map((accountName) => <option key={accountName} value={accountName}>{accountName}</option>)}</select></label>
    {[selectedSection].map((section) => {
      const accountNames = visibleAccountNames;
      return <section className="accounting-workspace" key={section.title}>
        <div className="reporting-header"><div><strong>{section.title}</strong><span>{accountNames.length} {" " + t("T account")}{accountNames.length === 1 ? "" : t("s")}</span></div></div>
        <section className="t-account-list">
          {accountNames.map((accountName) => {
            const entries = [...(accountGroups[accountName] ?? [])].sort((a, b) => {
              const dateCompare = entryDate(a).localeCompare(entryDate(b));
              return dateCompare || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
            });
            const openingBalance = entries.filter((entry) => isBeforeAccountingRange(entryDate(entry))).reduce((total, entry) => total + (entry.entryType === "debit" ? entry.amount : -entry.amount), 0);
            const periodEntries = entries.filter((entry) => isInAccountingRange(entryDate(entry)));
            const debits = periodEntries.filter((entry) => entry.entryType === "debit");
            const credits = periodEntries.filter((entry) => entry.entryType === "credit");
            const debitTotal = debits.reduce((total, entry) => total + entry.amount, 0);
            const creditTotal = credits.reduce((total, entry) => total + entry.amount, 0);
            const closingBalance = openingBalance + debitTotal - creditTotal;
            const details = (entry: AccountingLedgerEntry) => transactionById.get(entry.transactionId)?.description || generatedTransactionDescriptions.get(entry.transactionId) || entry.memo;
            const debitRows = [
              ...(openingBalance > 0 ? [{ id: `${accountName}-bd-debit`, date: accountingStartDate, details: "Balance b/d", amount: openingBalance }] : []),
              ...debits.map((entry) => ({ id: entry.id, date: entryDate(entry), details: details(entry), amount: entry.amount })),
              ...(closingBalance < 0 ? [{ id: `${accountName}-cd-debit`, date: accountingEndDate || dateKey(new Date().toISOString()), details: "Balance c/d", amount: Math.abs(closingBalance) }] : []),
            ];
            const creditRows = [
              ...(openingBalance < 0 ? [{ id: `${accountName}-bd-credit`, date: accountingStartDate, details: "Balance b/d", amount: Math.abs(openingBalance) }] : []),
              ...credits.map((entry) => ({ id: entry.id, date: entryDate(entry), details: details(entry), amount: entry.amount })),
              ...(closingBalance > 0 ? [{ id: `${accountName}-cd-credit`, date: accountingEndDate || dateKey(new Date().toISOString()), details: "Balance c/d", amount: closingBalance }] : []),
            ];
            const rowCount = Math.max(debitRows.length, creditRows.length, 1);
            const sideTotal = Math.max(debitRows.reduce((total, row) => total + row.amount, 0), creditRows.reduce((total, row) => total + row.amount, 0));
            return <article className="card accounting-table-card t-account-card" key={`${section.title}-${accountName}`}>
              <h3>{accountName}</h3>
              <div className="table-scroll t-account-scroll"><table className="orders-table t-account-table"><colgroup><col className="t-date-col" /><col className="t-details-col" /><col className="t-amount-col" /><col className="t-date-col" /><col className="t-details-col" /><col className="t-amount-col" /></colgroup><thead><tr><th colSpan={3}>{t("Debit")}</th><th colSpan={3}>{t("Credit")}</th></tr><tr><th>{t("Date")}</th><th>{t("Details")}</th><th>{t("Amount")}</th><th>{t("Date")}</th><th>{t("Details")}</th><th>{t("Amount")}</th></tr></thead><tbody>{Array.from({ length: rowCount }).map((_, index) => {
                const debit = debitRows[index];
                const credit = creditRows[index];
                return <tr key={`${accountName}-${index}`}><td>{debit?.date ? formatDate(debit.date) : ""}</td><td>{debit?.details ?? ""}</td><td>{debit ? formatMoney(debit.amount) : ""}</td><td>{credit?.date ? formatDate(credit.date) : ""}</td><td>{credit?.details ?? ""}</td><td>{credit ? formatMoney(credit.amount) : ""}</td></tr>;
              })}<tr><td /><td><strong>{t("Total")}</strong></td><td><strong>{formatMoney(sideTotal)}</strong></td><td /><td><strong>{t("Total")}</strong></td><td><strong>{formatMoney(sideTotal)}</strong></td></tr><tr className="t-account-balance-row"><td colSpan={6}><strong>{t("Balance:") + " "}{formatMoney(Math.abs(closingBalance))} {closingBalance >= 0 ? t("debit") : t("credit")}</strong></td></tr></tbody></table></div>
            </article>;
          })}
          {!accountNames.length && <div className="empty"><strong>{t("No") + " "}{section.title.toLowerCase()} {" " + t("accounts yet")}</strong><p>{t("Add category items in Book Keeping Settings and they will appear here.")}</p></div>}
        </section>
      </section>;
    })}
  </section>;

  return <section className="accounting-workspace">
    <div className="accounting-hero card"><div><p>{t("ACCOUNTING")}</p><h2>{t("General Journal")}</h2><span>{t("Every bookkeeping transaction is converted into debit and credit journal lines. This is the formal journal before posting to T accounts.")}</span></div><div className="accounting-status-pill">{ledgerEntries.length} {" " + t("lines")}</div></div>
    {dateFilter}
    <section className="accounting-summary-grid">
      <MoneyStat label={t("Journal debits")} value={totalDebits} tone="sales" />
      <MoneyStat label={t("Journal credits")} value={totalCredits} tone="collected" />
      <MoneyStat label={t("Out of balance")} value={Math.abs(totalDebits - totalCredits)} tone={Math.abs(totalDebits - totalCredits) > 0.01 ? "fees" : "transfer"} />
    </section>
    <div className="ledger-export-actions no-print"><button className="button primary" disabled={!journalRows.length} onClick={downloadGeneralJournalCsv}>{t("Download General Journal CSV")}</button></div>
    <section className="card accounting-table-card general-journal-card"><h3>{t("Journal entries")}</h3><div className="table-scroll general-journal-scroll"><table className="orders-table general-journal-table"><colgroup><col className="journal-date-col" /><col className="journal-ref-col" /><col className="journal-account-col" /><col className="journal-description-col" /><col className="journal-money-col" /><col className="journal-money-col" /></colgroup><thead><tr><th>{t("Date")}</th><th>{t("Reference")}</th><th>{t("Account")}</th><th>{t("Description")}</th><th>{t("Debit")}</th><th>{t("Credit")}</th></tr></thead><tbody>{journalRows.map((row, index) => {
      const nextRow = journalRows[index + 1];
      const isGroupEnd = !nextRow || nextRow.reference !== row.reference || nextRow.date !== row.date;
      return <tr key={row.id} className={isGroupEnd ? "journal-group-end" : ""}><td>{formatDate(row.date)}</td><td>{row.reference}</td><td><strong>{row.account}</strong><br /><small>{row.accountNote}</small></td><td>{row.description}</td><td>{row.debit ? formatMoney(row.debit) : "-"}</td><td>{row.credit ? formatMoney(row.credit) : "-"}</td></tr>;
    })}</tbody></table>{!journalRows.length && <div className="empty"><strong>{t("No journal entries in this period")}</strong><p>{t("Change the date range or save more bookkeeping transactions.")}</p></div>}</div></section>
  </section>;
}

function UnsettledPaymentsTable({ transactions, files, saving, onFileChange, onSettle }: { transactions: AccountingTransaction[]; files: Record<string, File | null>; saving: boolean; onFileChange: (transactionId: string, file: File | null) => void; onSettle: (transaction: AccountingTransaction) => void }) {
  const { t } = useLanguage();
  function remaining(transaction: AccountingTransaction) {
    if (transaction.paymentStatus === "deposit_paid") return Math.max(0, transaction.amount - transaction.depositAmount);
    return transaction.amount;
  }
  return <section className="card accounting-table-card"><h3>{t("To be paid")}</h3><div className="table-scroll"><table className="orders-table"><thead><tr><th>{t("Date")}</th><th>{t("Description")}</th><th>{t("Supplier")}</th><th>{t("Total")}</th><th>{t("Paid")}</th><th>{t("Remaining")}</th><th>{t("Payment proof")}</th><th /></tr></thead><tbody>{transactions.map((transaction) => <tr key={transaction.id}><td>{formatDate(transaction.transactionDate)}</td><td><strong>{transaction.description}</strong><br /><small>{transaction.invoiceNumber ? `Invoice ${transaction.invoiceNumber}` : transaction.businessEvent}</small></td><td>{transaction.supplier || "-"}</td><td>{formatMoney(transaction.amount)}</td><td>{transaction.paymentStatus === "deposit_paid" ? formatMoney(transaction.depositAmount) : "-"}</td><td><strong>{formatMoney(remaining(transaction))}</strong></td><td><FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.csv,.xlsx,.xls,.doc,.docx" title={t("Upload proof")} description={t("Drop file here")} selectedName={files[transaction.id]?.name} onFile={(file) => onFileChange(transaction.id, file)} className="inline-file-drop-zone" /></td><td><button className="view-button" disabled={saving} onClick={() => onSettle(transaction)}>{t("Mark paid")}</button></td></tr>)}</tbody></table>{!transactions.length && <div className="empty"><strong>{t("No unsettled payments")}</strong><p>{t("Deposit-paid and on-credit transactions will appear here until they are marked paid.")}</p></div>}</div></section>;
}

const creatorTierDefaults: Record<CreatorTier, { label: string; rate: number; requirement: string }> = {
  tier_1: { label: "Tier 1", rate: 10, requirement: "Default creator tier" },
  tier_2: { label: "Tier 2", rate: 15, requirement: "50 lifetime sales and 20 monthly sales" },
  tier_3: { label: "Tier 3", rate: 20, requirement: "100 monthly sales and RM500 upgrade bonus" },
  tier_4: { label: "Tier 4", rate: 25, requirement: "500 monthly sales and RM2,000 monthly retainer" },
};

const creatorFormDefaults = {
  username: "",
  password: "",
  userId: "",
  displayName: "",
  email: "",
  phone: "",
  tiktokUrl: "",
  instagramUrl: "",
  discountCode: "",
  commissionRate: "10",
  currentTier: "tier_1" as CreatorTier,
  status: "active" as CreatorStatus,
  internalNotes: "",
};

function creatorCommissionSummary(commissions: CreatorCommission[]) {
  const monthKey = new Date().toISOString().slice(0, 7);
  return commissions.reduce((summary, commission) => {
    const sameMonth = (commission.orderDate || commission.createdAt).slice(0, 7) === monthKey;
    summary.lifetimeSales += 1;
    summary.lifetimeRevenue += commission.eligibleSubtotal;
    summary.lifetimeCommission += commission.commissionAmount;
    if (sameMonth) {
      summary.monthSales += 1;
      summary.monthRevenue += commission.eligibleSubtotal;
      summary.monthCommission += commission.commissionAmount;
    }
    summary.byStatus[commission.status] = (summary.byStatus[commission.status] ?? 0) + commission.commissionAmount;
    return summary;
  }, {
    lifetimeSales: 0,
    lifetimeRevenue: 0,
    lifetimeCommission: 0,
    monthSales: 0,
    monthRevenue: 0,
    monthCommission: 0,
    byStatus: {} as Record<CommissionStatus, number>,
  });
}

function CreatorProgramWorkspacePage({
  view,
  session,
  accounts,
  creatorProfiles,
  creatorCommissions,
  creatorPayouts,
  orders,
  onCreateAccount,
  onUpdateAccount,
  onDeleteAccount,
  onSaveProfile,
  onUpdateCommission,
  onSavePayoutInfo,
  onSavePayout,
  onSyncLocalFreeCreatorSamples,
}: {
  view: View;
  session: Session;
  accounts: DashboardAccount[];
  creatorProfiles: CreatorProfile[];
  creatorCommissions: CreatorCommission[];
  creatorPayouts: CreatorPayout[];
  orders: Order[];
  onCreateAccount: (account: Omit<DashboardAccount, "id" | "active">, password: string) => Promise<DashboardAccount[]>;
  onUpdateAccount: (account: DashboardAccount, password?: string) => Promise<void>;
  onDeleteAccount: (accountId: string) => Promise<void>;
  onSaveProfile: (profile: CreatorProfile) => Promise<void>;
  onUpdateCommission: (commission: CreatorCommission) => Promise<void>;
  onSavePayoutInfo: (profile: CreatorProfile) => Promise<void>;
  onSavePayout: (payout: CreatorPayout) => Promise<void>;
  onSyncLocalFreeCreatorSamples: () => Promise<{ samples: FreeCreatorSample[]; imported: number; skipped: number; failed: number }>;
}) {
  const { t } = useLanguage();
  const admin = session.role === "admin";
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(creatorFormDefaults);
  const [showCreatorPassword, setShowCreatorPassword] = useState(false);
  const [creatorPasswordEdits, setCreatorPasswordEdits] = useState<Record<string, string>>({});
  const [creatorPasswordVisible, setCreatorPasswordVisible] = useState<Record<string, boolean>>({});
  const [payoutInfoForm, setPayoutInfoForm] = useState({ payoutMethod: "", payoutAccountName: "", payoutAccountNumber: "", payoutNotes: "" });
  const [payoutForm, setPayoutForm] = useState({
    creatorId: "",
    payoutMonth: new Date().toISOString().slice(0, 7),
    approvedCommissionAmount: "",
    bonusAmount: "0",
    retainerAmount: "0",
    paymentReference: "",
    proofFileName: "",
    proofFileType: "",
    proofFileDataUrl: "",
  });
  const [freeCreatorSamples, setFreeCreatorSamples] = useState<FreeCreatorSample[]>([]);
  const [freeCreatorSampleForm, setFreeCreatorSampleForm] = useState({ creatorName: "", creatorUrl: "", sampleCode: "", productCollection: "classics" as "classics" | "plush_charms_v1", notes: "" });
  const [creatingFreeCreatorSample, setCreatingFreeCreatorSample] = useState(false);
  const [upgradingCreatorShipping, setUpgradingCreatorShipping] = useState(false);
  const [syncingFreeCreatorSamples, setSyncingFreeCreatorSamples] = useState(false);
  const visibleProfiles = admin ? creatorProfiles : creatorProfiles.filter((profile) => profile.userId === session.id);
  const currentProfile = visibleProfiles[0];
  const visibleCommissions = admin
    ? creatorCommissions
    : currentProfile ? creatorCommissions.filter((commission) => commission.creatorId === currentProfile.id) : [];
  const summary = creatorCommissionSummary(visibleCommissions);
  const creatorAccounts = accounts.filter((account) => account.role === "creator");
  const attributedOrderCount = orders.filter((order) => order.discountCodes?.some((code) => creatorProfiles.some((profile) => profile.discountCode.toLowerCase() === code.toLowerCase()))).length;
  useEffect(() => {
    if (!currentProfile) return;
    setPayoutInfoForm({
      payoutMethod: currentProfile.payoutMethod,
      payoutAccountName: currentProfile.payoutAccountName,
      payoutAccountNumber: currentProfile.payoutAccountNumber,
      payoutNotes: currentProfile.payoutNotes,
    });
  }, [currentProfile?.id, currentProfile?.payoutMethod, currentProfile?.payoutAccountName, currentProfile?.payoutAccountNumber, currentProfile?.payoutNotes]);
  useEffect(() => {
    writeJson(freeCreatorSamplesStorageKey, freeCreatorSamples);
    // Fulfilment reads this compact code list to show the Influencer badge.
    // Keep it in sync immediately after an admin creates or imports a sample;
    // waiting for a later reload made newly created codes look untracked.
    window.dispatchEvent(new Event("meaningful-plushies-free-creator-samples"));
  }, [freeCreatorSamples]);
  useEffect(() => {
    if (!admin || view !== "creator_free_samples") return;
    let cancelled = false;
    const refreshSamples = () => {
      void fetchCreatorFreeSamples(session.token).then((samples) => {
        if (!cancelled) setFreeCreatorSamples(samples);
      }).catch((error) => {
        if (!cancelled) setMessage(readableError(error, "Free Creator Samples could not be loaded from the shared database."));
      });
    };
    const refreshWhenActive = () => {
      if (!document.hidden) refreshSamples();
    };
    refreshSamples();
    window.addEventListener("focus", refreshWhenActive);
    document.addEventListener("visibilitychange", refreshWhenActive);
    window.addEventListener("meaningful-plushies-free-creator-samples", refreshSamples);
    const interval = window.setInterval(refreshSamples, 2 * 60_000);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", refreshWhenActive);
      document.removeEventListener("visibilitychange", refreshWhenActive);
      window.removeEventListener("meaningful-plushies-free-creator-samples", refreshSamples);
      window.clearInterval(interval);
    };
  }, [admin, session.token, view]);

  function updateForm(patch: Partial<typeof creatorFormDefaults>) {
    setForm((current) => {
      const next = { ...current, ...patch };
      if (patch.currentTier && !patch.commissionRate) next.commissionRate = String(creatorTierDefaults[patch.currentTier].rate);
      return next;
    });
  }

  function editProfile(profile: CreatorProfile) {
    setForm({
      username: accounts.find((account) => account.id === profile.userId)?.username ?? "",
      password: "",
      userId: profile.userId,
      displayName: profile.displayName,
      email: profile.email,
      phone: profile.phone,
      tiktokUrl: profile.tiktokUrl,
      instagramUrl: profile.instagramUrl,
      discountCode: profile.discountCode,
      commissionRate: String(profile.commissionRate),
      currentTier: profile.currentTier,
      status: profile.status,
      internalNotes: profile.internalNotes,
    });
  }

  async function saveCreator(event: FormEvent) {
    event.preventDefault();
    if (!admin) return;
    if (!form.displayName.trim() || !form.discountCode.trim()) return setMessage("Add a creator name and discount code first.");
    try {
      let userId = form.userId;
      if (!userId) {
        const loginEmail = form.email.trim().toLowerCase();
        if (!loginEmail || !loginEmail.includes("@") || form.password.length < 8) return setMessage("New creator accounts need an email login and password of at least 8 characters.");
        const refreshedAccounts = await onCreateAccount({
          username: loginEmail,
          displayName: form.displayName.trim(),
          role: "creator",
        }, form.password);
        const createdAccount = refreshedAccounts.find((account) => account.username === loginEmail);
        userId = createdAccount?.id ?? "";
        if (!userId) return setMessage("Creator login was created. Reload once, then save the creator profile.");
      }
      const now = new Date().toISOString();
      const existing = creatorProfiles.find((profile) => profile.userId === userId);
      await onSaveProfile({
        id: existing?.id ?? "",
        userId,
        displayName: form.displayName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        tiktokUrl: form.tiktokUrl.trim(),
        instagramUrl: form.instagramUrl.trim(),
        discountCode: form.discountCode.trim().toUpperCase(),
        commissionRate: Math.max(0, Number(form.commissionRate || 0)),
        currentTier: form.currentTier,
        status: form.status,
        payoutMethod: existing?.payoutMethod ?? "",
        payoutAccountName: existing?.payoutAccountName ?? "",
        payoutAccountNumber: existing?.payoutAccountNumber ?? "",
        payoutNotes: existing?.payoutNotes ?? "",
        internalNotes: form.internalNotes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      });
      setForm(creatorFormDefaults);
      setMessage("Creator profile saved.");
    } catch (error) {
      setMessage(readableError(error, "Creator profile could not be saved."));
    }
  }

  async function changeCommissionStatus(commission: CreatorCommission, status: CommissionStatus) {
    try {
      await onUpdateCommission({
        ...commission,
        status,
        paidAt: status === "paid" ? new Date().toISOString() : commission.paidAt,
      });
      setMessage("Commission status updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Commission could not be updated.");
    }
  }

  async function updateCreatorAccount(profile: CreatorProfile, patch: Partial<DashboardAccount>, password = "") {
    const account = accounts.find((item) => item.id === profile.userId);
    if (!account) return setMessage("Creator login account was not found.");
    try {
      await onUpdateAccount({ ...account, ...patch }, password);
      if (password) setCreatorPasswordEdits((current) => ({ ...current, [account.id]: "" }));
      setMessage("Creator account updated.");
    } catch (error) {
      setMessage(readableError(error, "Creator account could not be updated."));
    }
  }

  async function deleteCreatorAccount(profile: CreatorProfile) {
    const account = accounts.find((item) => item.id === profile.userId);
    if (!account) return setMessage("Creator login account was not found.");
    if (!confirm(`Delete creator account for ${profile.displayName}? This removes their login and creator profile.`)) return;
    try {
      await onDeleteAccount(account.id);
      if (form.userId === account.id) setForm(creatorFormDefaults);
      setMessage("Creator account deleted.");
    } catch (error) {
      setMessage(readableError(error, "Creator account could not be deleted."));
    }
  }

  async function saveFreeCreatorSample(event: FormEvent) {
    event.preventDefault();
    if (!admin) return;
    const creatorName = freeCreatorSampleForm.creatorName.trim();
    const sampleCode = freeCreatorSampleForm.sampleCode.trim().toUpperCase();
    if (!creatorName || !sampleCode) {
      return setMessage("Add the creator name and the code you gave them.");
    }
    const sampleCodes = [sampleCode];
    if (freeCreatorSamples.some((sample) => sampleCodes.includes(sample.sampleCode.trim().toUpperCase()))) {
      return setMessage("This creator sample discount code is already logged.");
    }
    setCreatingFreeCreatorSample(true);
    try {
      const now = new Date().toISOString();
      const samples: FreeCreatorSample[] = sampleCodes.map((code) => ({
        id: crypto.randomUUID(),
        creatorName,
        creatorUrl: freeCreatorSampleForm.creatorUrl.trim(),
        sampleCode: code,
        productCollection: freeCreatorSampleForm.productCollection,
        shopifyDiscountId: "",
        orderNumber: "",
        givenAt: now,
        notes: freeCreatorSampleForm.notes.trim(),
      }));
      const response = await fetch("/api/shopify/creator-sample-discounts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionToken: session.token, samples }),
      });
      const result = await response.json().catch(() => ({})) as { ok?: boolean; saved?: boolean; discountIds?: string[]; samples?: FreeCreatorSample[]; error?: string };
      if (result.saved && result.samples) {
        setFreeCreatorSamples((current) => [...result.samples!, ...current.filter((item) => !result.samples!.some((saved) => saved.id === item.id))]);
        setFreeCreatorSampleForm({ creatorName: "", creatorUrl: "", sampleCode: "", productCollection: "classics", notes: "" });
      }
      if (!response.ok || !result.ok || !result.discountIds?.length) {
        if (!result.saved) throw new Error(result.error || "The creator sample could not be saved.");
        setMessage(`Creator sample saved in the shared ledger. Shopify could not create this discount code: ${result.error || "the code may already exist"}.`);
        return;
      }
      setMessage(`${sampleCodes.length} free ${freeCreatorSampleForm.productCollection === "plush_charms_v1" ? "Plush Charm" : "Classic Plushie"} claim code${sampleCodes.length === 1 ? "" : "s"} created with free shipping.`);
    } catch (error) {
      setMessage(readableError(error, "Free creator sample could not be saved in the shared ledger."));
    } finally {
      setCreatingFreeCreatorSample(false);
    }
  }

  async function deleteFreeCreatorSampleBundle(bundle: FreeCreatorSampleBundle) {
    try {
      await Promise.all(bundle.samples.map((sample) => deleteCreatorFreeSample(session.token, sample.id)));
      setFreeCreatorSamples((current) => current.filter((item) => !bundle.samples.some((sample) => sample.id === item.id)));
      void Promise.all(bundle.samples.filter((sample) => sample.shopifyDiscountId).map((sample) => fetch("/api/shopify/creator-sample-discounts", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "deactivate", discountId: sample.shopifyDiscountId }),
      })));
      setMessage(`${bundle.samples.length === 2 ? "Both Plush Charm codes" : "Free creator sample"} removed.`);
    } catch (error) {
      setMessage(readableError(error, "Free creator sample could not be removed."));
    }
  }

  async function retryFreeCreatorSampleBundle(bundle: FreeCreatorSampleBundle) {
    const pendingSamples = bundle.samples.filter((sample) => !sample.shopifyDiscountId);
    if (!pendingSamples.length) return;
    setCreatingFreeCreatorSample(true);
    try {
      const response = await fetch("/api/shopify/creator-sample-discounts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionToken: session.token, samples: pendingSamples }),
      });
      const result = await response.json().catch(() => ({})) as { ok?: boolean; saved?: boolean; samples?: FreeCreatorSample[]; error?: string };
      if (result.saved && result.samples) {
        setFreeCreatorSamples((current) => current.map((sample) => result.samples?.find((saved) => saved.id === sample.id) ?? sample));
      }
      if (!response.ok || !result.ok) throw new Error(result.error || "Shopify could not create the missing code.");
      setMessage(`${pendingSamples.length === 2 ? "Both Plush Charm codes" : "The Creator Sample code"} are now active in Shopify, with free shipping included.`);
    } catch (error) {
      setMessage(readableError(error, "Shopify could not create the missing code."));
    } finally {
      setCreatingFreeCreatorSample(false);
    }
  }

  async function upgradeActiveCreatorSampleShipping() {
    const candidates = freeCreatorSamples.filter((sample) => sample.shopifyDiscountId && !freeCreatorSampleClaims(sample.sampleCode).length);
    if (!candidates.length) return setMessage("There are no unused Creator Sample codes available to upgrade.");
    setUpgradingCreatorShipping(true);
    try {
      const response = await fetch("/api/shopify/creator-sample-discounts", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionToken: session.token, samples: candidates }),
      });
      const result = await response.json().catch(() => ({})) as {
        ok?: boolean;
        error?: string;
        samples?: FreeCreatorSample[];
        results?: { status?: string }[];
      };
      if (!response.ok || !result.ok) throw new Error(result.error || "Creator Sample codes could not be upgraded.");
      if (result.samples) setFreeCreatorSamples((current) => current.map((sample) => result.samples?.find((saved) => saved.id === sample.id) ?? sample));
      const upgraded = result.results?.filter((item) => item.status === "upgraded").length ?? 0;
      const already = result.results?.filter((item) => item.status === "already_includes_shipping").length ?? 0;
      const skipped = result.results?.filter((item) => item.status === "skipped_used" || item.status === "skipped_inactive").length ?? 0;
      const failed = result.results?.filter((item) => item.status === "failed").length ?? 0;
      setMessage(`${upgraded} active Creator Sample code${upgraded === 1 ? "" : "s"} now include free shipping.${already ? ` ${already} already included it.` : ""}${skipped ? ` ${skipped} used or inactive code${skipped === 1 ? " was" : "s were"} left unchanged.` : ""}${failed ? ` ${failed} code${failed === 1 ? " needs" : "s need"} a separate retry.` : ""}`);
    } catch (error) {
      setMessage(readableError(error, "Creator Sample codes could not be upgraded."));
    } finally {
      setUpgradingCreatorShipping(false);
    }
  }

  async function syncThisDeviceFreeCreatorSamples() {
    if (!admin) return;
    setSyncingFreeCreatorSamples(true);
    try {
      const result = await onSyncLocalFreeCreatorSamples();
      setFreeCreatorSamples(result.samples);
      if (result.imported) {
        setMessage(`${result.imported} local sample record${result.imported === 1 ? "" : "s"} synced to every device.${result.failed ? ` ${result.failed} older record${result.failed === 1 ? " could" : "s could"} not be synced.` : ""}`);
      } else if (result.failed) {
        setMessage(`${result.failed} older sample record${result.failed === 1 ? " could" : "s could"} not be synced. Sign out and back in, then try again.`);
      } else {
        setMessage("This device has no additional local sample records to sync.");
      }
    } catch (error) {
      setMessage(readableError(error, "This device's sample records could not be synced."));
    } finally {
      setSyncingFreeCreatorSamples(false);
    }
  }

  function updateFreeCreatorSample(sampleId: string, patch: Partial<FreeCreatorSample>) {
    const current = freeCreatorSamples.find((sample) => sample.id === sampleId);
    if (!current) return;
    const next = { ...current, ...patch };
    setFreeCreatorSamples((samples) => samples.map((sample) => sample.id === sampleId ? next : sample));
    void saveCreatorFreeSample(session.token, next).catch((error) => {
      setFreeCreatorSamples((samples) => samples.map((sample) => sample.id === sampleId ? current : sample));
      setMessage(readableError(error, "Free creator sample could not be saved."));
    });
  }

  function updateFreeCreatorSampleBundle(bundle: FreeCreatorSampleBundle, patch: Partial<FreeCreatorSample>) {
    const previous = bundle.samples;
    const next = previous.map((sample) => ({ ...sample, ...patch }));
    setFreeCreatorSamples((samples) => samples.map((sample) => next.find((item) => item.id === sample.id) ?? sample));
    void Promise.all(next.map((sample) => saveCreatorFreeSample(session.token, sample))).catch((error) => {
      setFreeCreatorSamples((samples) => samples.map((sample) => previous.find((item) => item.id === sample.id) ?? sample));
      setMessage(readableError(error, "Free creator sample could not be saved."));
    });
  }

  function freeCreatorSampleClaims(codeValue: string) {
    const code = codeValue.trim().toUpperCase();
    if (!code) return [];
    return orders.filter((order) => {
      const orderCodes = [...(order.discountCodes ?? []), order.discountCodeUsed ?? ""]
        .map((item) => item.trim().toUpperCase())
        .filter(Boolean);
      return orderCodes.includes(code);
    }).sort((left, right) => {
      const leftTime = new Date(left.orderDate || left.updatedAt || left.importedAt).getTime();
      const rightTime = new Date(right.orderDate || right.updatedAt || right.importedAt).getTime();
      return rightTime - leftTime;
    });
  }

  function freeCreatorSampleOrder(sample: FreeCreatorSample) {
    const number = (sample.orderNumber ?? "").trim().replace(/^#/, "").toLowerCase();
    if (!number) return freeCreatorSampleClaims(sample.sampleCode)[0];
    return orders.find((order) => order.orderNumber.toLowerCase() === number || orderLabel(order).replace(/^#/, "").toLowerCase() === number);
  }

  function freeCreatorSampleMessage(bundle: FreeCreatorSampleBundle) {
    const codes = bundle.samples.map((sample) => sample.sampleCode.trim().toUpperCase());
    if (bundle.productCollection === "plush_charms_v1") {
      if (codes.length === 1) return `${freeCreatorSampleProductLinks.plush_charms_v1}\n\nHere is your code:\n${codes[0]}\n\nCustomise your Meaningful Plush Charm and use this code at checkout for 100% off one charm, including free shipping.`;
      return `${freeCreatorSampleProductLinks.plush_charms_v1}\n\nhere is your code:\n${codes[0] ?? ""}\nHere is your partner's code:\n${codes[1] ?? ""}\n\nYou can customise your meaningful plush charm here. Send the link and 2nd code to your partner, so that both of you can surprise each other🤭. Checkout like usual and use the code at checkout to get the plush charm for 100% off, including free shipping.`;
    }
    return `${freeCreatorSampleProductLinks.classics}\n\nhere is your code:\n${codes[0] ?? ""}\n\nyou can checkout like usual, and use the code at checkout to get 100% off your meaningful plushie, including free shipping.`;
  }

  async function copyFreeCreatorSampleMessage(bundle: FreeCreatorSampleBundle) {
    try {
      await navigator.clipboard.writeText(freeCreatorSampleMessage(bundle));
      setMessage(`Message copied for ${bundle.creatorName}.`);
    } catch {
      setMessage("Could not copy the message. You can still select and copy it from the message box.");
    }
  }

  const freeCreatorSampleBundles = useMemo(() => {
    const bundles = new Map<string, FreeCreatorSampleBundle>();
    for (const sample of freeCreatorSamples) {
      const productCollection = sample.productCollection === "plush_charms_v1" ? "plush_charms_v1" : "classics";
      const code = sample.sampleCode.trim().toUpperCase();
      const baseCode = productCollection === "plush_charms_v1" ? code.replace(/-(?:1|2)$/, "") : code;
      const key = `${productCollection}|${sample.creatorName.trim().toLowerCase()}|${baseCode}`;
      const existing = bundles.get(key);
      if (existing) {
        existing.samples.push(sample);
      } else {
        bundles.set(key, { key, creatorName: sample.creatorName, creatorUrl: sample.creatorUrl, productCollection, baseCode, givenAt: sample.givenAt, notes: sample.notes, samples: [sample] });
      }
    }
    return [...bundles.values()].map((bundle) => ({ ...bundle, samples: [...bundle.samples].sort((left, right) => left.sampleCode.localeCompare(right.sampleCode, undefined, { numeric: true })) })).sort((left, right) => new Date(right.givenAt).getTime() - new Date(left.givenAt).getTime());
  }, [freeCreatorSamples, orders]);

  const freeCreatorSampleCodeRows = useMemo(() => freeCreatorSampleBundles.map((bundle) => {
    const ordersUsingCode = bundle.samples.reduce((count, sample) => count + freeCreatorSampleClaims(sample.sampleCode).length, 0);
    const pairedCreators = bundle.samples.filter((sample) => freeCreatorSampleOrder(sample)).length;
    return { code: bundle.samples.length > 1 ? `${bundle.baseCode} · ${bundle.samples.length} codes` : bundle.baseCode, creatorsGiven: 1, pairedCreators, ordersUsingCode };
  }).sort((left, right) => right.ordersUsingCode - left.ordersUsingCode || left.code.localeCompare(right.code)), [freeCreatorSampleBundles, orders]);

  async function saveOwnPayoutInfo(event: FormEvent) {
    event.preventDefault();
    if (!currentProfile) return;
    try {
      await onSavePayoutInfo({ ...currentProfile, ...payoutInfoForm });
      setMessage("Payout info saved.");
    } catch (error) {
      setMessage(readableError(error, "Payout info could not be saved."));
    }
  }

  function uploadPayoutProof(file: File | null) {
    if (!file) return setPayoutForm((current) => ({ ...current, proofFileName: "", proofFileType: "", proofFileDataUrl: "" }));
    if (file.size > 5_000_000) return setMessage("Please choose a payout proof file smaller than 5 MB.");
    const reader = new FileReader();
    reader.onload = () => setPayoutForm((current) => ({
      ...current,
      proofFileName: file.name,
      proofFileType: file.type || "application/octet-stream",
      proofFileDataUrl: String(reader.result),
    }));
    reader.onerror = () => setMessage("Could not load that payout proof file.");
    reader.readAsDataURL(file);
  }

  async function savePayoutRecord(event: FormEvent) {
    event.preventDefault();
    if (!payoutForm.creatorId) return setMessage("Choose a creator first.");
    const month = payoutForm.payoutMonth.length === 7 ? `${payoutForm.payoutMonth}-01` : payoutForm.payoutMonth;
    const now = new Date().toISOString();
    try {
      await onSavePayout({
        id: "",
        creatorId: payoutForm.creatorId,
        payoutMonth: month,
        approvedCommissionAmount: Math.max(0, Number(payoutForm.approvedCommissionAmount || 0)),
        bonusAmount: Math.max(0, Number(payoutForm.bonusAmount || 0)),
        retainerAmount: Math.max(0, Number(payoutForm.retainerAmount || 0)),
        totalPayoutAmount: Math.max(0, Number(payoutForm.approvedCommissionAmount || 0)) + Math.max(0, Number(payoutForm.bonusAmount || 0)) + Math.max(0, Number(payoutForm.retainerAmount || 0)),
        status: "paid",
        paymentReference: payoutForm.paymentReference.trim(),
        proofFileName: payoutForm.proofFileName,
        proofFileType: payoutForm.proofFileType,
        proofFileDataUrl: payoutForm.proofFileDataUrl,
        paidAt: now,
        createdAt: now,
      });
      setPayoutForm((current) => ({
        ...current,
        approvedCommissionAmount: "",
        bonusAmount: "0",
        retainerAmount: "0",
        paymentReference: "",
        proofFileName: "",
        proofFileType: "",
        proofFileDataUrl: "",
      }));
      setMessage("Creator payout saved.");
    } catch (error) {
      setMessage(readableError(error, "Creator payout could not be saved."));
    }
  }

  async function copyCreatorFreeOrder(profile: CreatorProfile) {
    await navigator.clipboard.writeText(creatorFreeOrderLink(profile));
    setMessage(`Free order link copied for ${profile.displayName}. Make sure Shopify has discount code ${creatorFreeOrderCode(profile)} set to 100% off.`);
  }

  if (!admin && !currentProfile) {
    return <section className="creator-workspace"><div className="creator-hero card"><div><p>{t("CREATOR PROGRAM")}</p><h2>{t("Creator profile not ready yet")}</h2><span>{t("Ask an admin to finish assigning your creator profile and discount code.")}</span></div></div></section>;
  }

  if (view === "creator_free_samples" && admin) {
    return <section className="creator-workspace">
      <div className="creator-hero card"><div><p>{t("CREATOR PROGRAM")}</p><h2>{t("Free Creator Sample")}</h2><span>{t("Track every creator who received a free sample code, then pair the row to the order once they claim it.")}</span></div><div className="creator-sample-hero-actions"><button className="button secondary small" type="button" onClick={upgradeActiveCreatorSampleShipping} disabled={upgradingCreatorShipping}>{upgradingCreatorShipping ? <LoadingIndicator>{t("Adding free shipping...")}</LoadingIndicator> : t("Add free shipping to active codes")}</button><button className="button secondary small" type="button" onClick={syncThisDeviceFreeCreatorSamples} disabled={syncingFreeCreatorSamples}>{syncingFreeCreatorSamples ? <LoadingIndicator>{t("Syncing this device...")}</LoadingIndicator> : t("Sync local samples")}</button><div className="accounting-status-pill">{freeCreatorSampleBundles.length} {" " + t("creators")}</div></div></div>
      {message && <div className="notice"><span>{message}</span><button onClick={() => setMessage("")}>{t("x")}</button></div>}
      <CreatorVipInvitations token={session.token} />
      <section className="creator-sample-ledger-layout">
        <form className="creator-form card creator-sample-entry-form" onSubmit={saveFreeCreatorSample}>
          <div className="accounting-form-heading"><div><h3>{t("New sample record")}</h3><p>{t("Choose the collection. Create one one-use code for one plushie or one Plush Charm, including free shipping.")}</p></div></div>
          <div className="creator-sample-form-fields">
            <label>{t("Creator")}<input value={freeCreatorSampleForm.creatorName} onChange={(event) => setFreeCreatorSampleForm((current) => ({ ...current, creatorName: event.target.value }))} placeholder={t("Creator name or handle")} /></label>
            <fieldset className="creator-sample-collection-picker">
              <legend>{t("Free product collection")}</legend>
              <div>
                <button type="button" className={freeCreatorSampleForm.productCollection === "classics" ? "selected" : ""} aria-pressed={freeCreatorSampleForm.productCollection === "classics"} onClick={() => setFreeCreatorSampleForm((current) => ({ ...current, productCollection: "classics" }))}>
                  <span className="creator-sample-collection-count">1</span><span><strong>{t("Meaningful Plushies")}</strong><small>{t("Classics · one code")}</small></span>
                </button>
                <button type="button" className={freeCreatorSampleForm.productCollection === "plush_charms_v1" ? "selected" : ""} aria-pressed={freeCreatorSampleForm.productCollection === "plush_charms_v1"} onClick={() => setFreeCreatorSampleForm((current) => ({ ...current, productCollection: "plush_charms_v1" }))}>
                  <span className="creator-sample-collection-count">1</span><span><strong>{t("Plush Charms V1")}</strong><small>{t("One code · one charm")}</small></span>
                </button>
              </div>
              <p>{freeCreatorSampleForm.productCollection === "plush_charms_v1" ? t("One one-use code for one Plush Charm, including free shipping.") : t("One one-use code for a Classic plushie, including free shipping.")}</p>
            </fieldset>
            <label>{t("Discount code")}{freeCreatorSampleForm.productCollection === "plush_charms_v1" && <small>{t("We will create -1 and -2 automatically.")}</small>}<input value={freeCreatorSampleForm.sampleCode} onChange={(event) => setFreeCreatorSampleForm((current) => ({ ...current, sampleCode: event.target.value.toUpperCase() }))} placeholder={t("FREE-IVAN10")} /></label>
            <label>{t("Creator link")}<input value={freeCreatorSampleForm.creatorUrl} onChange={(event) => setFreeCreatorSampleForm((current) => ({ ...current, creatorUrl: event.target.value }))} placeholder="https://www.tiktok.com/@creator" /></label>
            <label>{t("Notes")}<textarea value={freeCreatorSampleForm.notes} onChange={(event) => setFreeCreatorSampleForm((current) => ({ ...current, notes: event.target.value }))} placeholder={t("Sent link, waiting for order, etc.")} /></label>
            <button className="button primary" type="submit" disabled={creatingFreeCreatorSample}>{creatingFreeCreatorSample ? <LoadingIndicator>{t("Creating Shopify code...")}</LoadingIndicator> : freeCreatorSampleForm.productCollection === "plush_charms_v1" ? t("Create Plush Charm code") : t("Create Classic Plushie code")}</button>
          </div>
        </form>
        <section className="card accounting-table-card creator-sample-ledger-card">
          <div className="accounting-form-heading"><div><h3>{t("Sample code ledger")}</h3><p>{t("Enter the order number into a row to pull in the customer name, phone number, and address.")}</p></div></div>
          <div className="creator-code-summary-strip">
            {freeCreatorSampleCodeRows.map((row) => <article key={row.code}><span>{row.code}</span><strong>{row.ordersUsingCode}</strong><small>{row.pairedCreators} {" " + t("paired of") + " "}{row.creatorsGiven}</small></article>)}
            {!freeCreatorSampleCodeRows.length && <div className="empty compact"><strong>{t("No discount codes yet.")}</strong><p>{t("Add the first creator sample on the left.")}</p></div>}
          </div>
          <div className="creator-free-sample-table">
            <table><thead><tr><th>{t("Creator")}</th><th>{t("Free product")}</th><th>{t("Code")}</th><th>{t("Used")}</th><th>{t("Message")}</th><th>{t("Order number")}</th><th>{t("Paired customer info")}</th><th>{t("Notes")}</th><th /></tr></thead><tbody>
              {freeCreatorSampleBundles.map((bundle) => {
                const claims = bundle.samples.flatMap((sample) => freeCreatorSampleClaims(sample.sampleCode));
                const sampleMessage = freeCreatorSampleMessage(bundle);
                const missingShopifyCodes = bundle.samples.some((sample) => !sample.shopifyDiscountId);
                return <tr key={bundle.key}><td>{bundle.creatorUrl ? <a href={bundle.creatorUrl} target="_blank" rel="noreferrer"><strong>{bundle.creatorName}</strong></a> : <strong>{bundle.creatorName}</strong>}<small>{t("Added") + " "}{formatDate(bundle.givenAt)}</small></td><td>{freeCreatorSampleCollectionLabels[bundle.productCollection]}</td><td><div className="creator-sample-code-stack">{bundle.samples.map((sample, index) => <code key={sample.id}>{bundle.samples.length === 2 ? index === 0 ? t("You · ") : t("Partner · ") : ""}{sample.sampleCode}</code>)}</div></td><td><div className="creator-sample-claim-cell"><span className={`creator-sample-claim ${claims.length ? "claimed" : "pending"}`}>{claims.length}</span><small>{claims.length === 1 ? t("order") : t("orders")}</small></div></td><td><div className="creator-sample-message-cell"><textarea readOnly value={sampleMessage} /><button className="button secondary small" type="button" onClick={() => copyFreeCreatorSampleMessage(bundle)}>{t("Copy message")}</button></div></td><td><div className="creator-sample-order-stack">{bundle.samples.map((sample, index) => <label key={sample.id}>{bundle.samples.length === 2 && <span>{index === 0 ? t("You") : t("Partner")}</span>}<input className="creator-sample-order-input" value={sample.orderNumber ?? ""} onChange={(event) => updateFreeCreatorSample(sample.id, { orderNumber: event.target.value })} placeholder={freeCreatorSampleOrder(sample)?.orderNumber || t("Order #")} /></label>)}</div></td><td><div className="creator-sample-customer-stack">{bundle.samples.map((sample) => { const pairedOrder = freeCreatorSampleOrder(sample); return pairedOrder ? <div className="creator-sample-order-details" key={sample.id}><strong>{pairedOrder.customerName || "-"}</strong><span>{pairedOrder.phone || "-"}</span><small>{pairedOrder.address || "-"}</small></div> : <span className="creator-sample-unmatched" key={sample.id}>{sample.orderNumber ? t("No matching order found") : t("Enter order number")}</span>; })}</div></td><td><input className="creator-sample-notes-input" value={bundle.notes} onChange={(event) => updateFreeCreatorSampleBundle(bundle, { notes: event.target.value })} placeholder={t("Notes")} /></td><td>{missingShopifyCodes && <button className="button primary small" type="button" disabled={creatingFreeCreatorSample} onClick={() => retryFreeCreatorSampleBundle(bundle)}>{creatingFreeCreatorSample ? <LoadingIndicator>{t("Creating...")}</LoadingIndicator> : t("Create missing code")}</button>}<button className="button secondary small" type="button" onClick={() => deleteFreeCreatorSampleBundle(bundle)}>{t("Remove")}</button></td></tr>;
              })}
              {!freeCreatorSampleBundles.length && <tr><td colSpan={9}>{t("No free creator samples logged yet.")}</td></tr>}
            </tbody></table>
          </div>
        </section>
      </section>
    </section>;
  }

  if (view === "creator_accounts" && admin) {
    return <section className="creator-workspace">
      <div className="creator-hero card"><div><p>{t("CREATOR PROGRAM")}</p><h2>{t("Creator accounts")}</h2><span>{t("Create creator logins, assign unique discount codes, and control commission rates.")}</span></div><div className="accounting-status-pill">{creatorProfiles.length} {" " + t("creators")}</div></div>
      {message && <div className="notice"><span>{message}</span><button onClick={() => setMessage("")}>{t("x")}</button></div>}
      <form className="creator-form card" onSubmit={saveCreator}>
        <div className="accounting-form-heading"><div><h3>{form.userId ? t("Edit creator") : t("New creator")}</h3><p>{t("Discount codes are saved uppercase and must be unique.")}</p></div><button className="button primary" type="submit">{t("Save creator")}</button></div>
        <div className="accounting-form-grid">
          <label>{t("Existing creator account")}<select value={form.userId} onChange={(event) => updateForm({ userId: event.target.value })}><option value="">{t("Create new login")}</option>{creatorAccounts.map((account) => <option key={account.id} value={account.id}>@{account.username}</option>)}</select></label>
          <label>{t("Creator display name")}<input value={form.displayName} onChange={(event) => updateForm({ displayName: event.target.value })} placeholder={t("Creator name")} /></label>
          <label>{t("Email / login")}<input value={form.email} onChange={(event) => updateForm({ email: event.target.value.toLowerCase() })} placeholder={t("creator@email.com")} /></label>
          {!form.userId && <label>{t("Password")}<div className="password-reveal-field"><input type={showCreatorPassword ? "text" : "password"} value={form.password} onChange={(event) => updateForm({ password: event.target.value })} placeholder={t("8+ characters")} /><button type="button" onClick={() => setShowCreatorPassword((current) => !current)}>{showCreatorPassword ? t("Hide") : t("Show")}</button></div></label>}
          <label>{t("Phone")}<input value={form.phone} onChange={(event) => updateForm({ phone: event.target.value })} placeholder="+60..." /></label>
          <label>{t("Discount code")}<input value={form.discountCode} onChange={(event) => updateForm({ discountCode: event.target.value.toUpperCase() })} placeholder={t("CREATOR10")} /></label>
          <label>{t("Tier")}<select value={form.currentTier} onChange={(event) => updateForm({ currentTier: event.target.value as CreatorTier, commissionRate: String(creatorTierDefaults[event.target.value as CreatorTier].rate) })}>{Object.entries(creatorTierDefaults).map(([tier, detail]) => <option key={tier} value={tier}>{detail.label} - {detail.rate}%</option>)}</select></label>
          <label>{t("Commission rate %")}<input type="number" min="0" step="0.01" value={form.commissionRate} onChange={(event) => updateForm({ commissionRate: event.target.value })} /></label>
          <label>{t("Status")}<select value={form.status} onChange={(event) => updateForm({ status: event.target.value as CreatorStatus })}><option value="active">{t("Active")}</option><option value="pending">{t("Pending")}</option><option value="suspended">{t("Suspended")}</option></select></label>
          <label className="wide">{t("TikTok URL")}<input value={form.tiktokUrl} onChange={(event) => updateForm({ tiktokUrl: event.target.value })} /></label>
          <label className="wide">{t("Instagram URL")}<input value={form.instagramUrl} onChange={(event) => updateForm({ instagramUrl: event.target.value })} /></label>
          <label className="wide">{t("Internal notes")}<textarea value={form.internalNotes} onChange={(event) => updateForm({ internalNotes: event.target.value })} /></label>
        </div>
      </form>
      <section className="creator-account-grid">
        {creatorProfiles.map((profile) => {
          const creatorRows = creatorCommissions.filter((commission) => commission.creatorId === profile.id);
          const creatorSummary = creatorCommissionSummary(creatorRows);
          const account = accounts.find((item) => item.id === profile.userId);
          const passwordValue = account ? creatorPasswordEdits[account.id] ?? "" : "";
          const passwordVisible = account ? creatorPasswordVisible[account.id] : false;
          return <article className="creator-account-card card" key={profile.id}>
            <div className="creator-account-main">
              <div>
                <span className={`creator-status-dot ${account?.active === false ? "inactive" : profile.status}`}>{account?.active === false ? t("Inactive") : profile.status}</span>
                <h3>{profile.displayName}</h3>
                <p>{profile.email || account?.username || t("No email login")}</p>
              </div>
              <button className="button secondary small" type="button" onClick={() => editProfile(profile)}>{t("Edit profile")}</button>
            </div>
            <div className="creator-account-stats">
              <div><span>{t("Code")}</span><strong>{profile.discountCode}</strong></div>
              <div><span>{t("Free code")}</span><strong>{creatorFreeOrderCode(profile)}</strong></div>
              <div><span>{t("Tier")}</span><strong>{creatorTierDefaults[profile.currentTier]?.label ?? profile.currentTier}</strong></div>
              <div><span>{t("Rate")}</span><strong>{profile.commissionRate}%</strong></div>
              <div><span>{t("Sales")}</span><strong>{creatorSummary.lifetimeSales}</strong></div>
              <div><span>{t("Commission")}</span><strong>{formatMoney(creatorSummary.lifetimeCommission)}</strong></div>
            </div>
            <div className="creator-free-order-box">
              <div><span>{t("Influencer free order link")}</span><strong>{creatorFreeOrderLink(profile)}</strong><small>{t("Use this after creating the matching 100% Shopify discount code.")}</small></div>
              <button className="button primary small" type="button" onClick={() => copyCreatorFreeOrder(profile)}>{t("Copy link")}</button>
            </div>
            {account && <div className="creator-account-tools">
              <label>{t("New password")}<div className="password-reveal-field"><input type={passwordVisible ? "text" : "password"} value={passwordValue} onChange={(event) => setCreatorPasswordEdits((current) => ({ ...current, [account.id]: event.target.value }))} placeholder={t("8+ characters")} /><button type="button" onClick={() => setCreatorPasswordVisible((current) => ({ ...current, [account.id]: !current[account.id] }))}>{passwordVisible ? t("Hide") : t("Show")}</button></div></label>
              <button className="button primary" type="button" disabled={passwordValue.length < 8} onClick={() => updateCreatorAccount(profile, {}, passwordValue)}>{t("Change password")}</button>
              <button className="button secondary" type="button" onClick={() => updateCreatorAccount(profile, { active: !account.active })}>{account.active ? t("Deactivate") : t("Activate")}</button>
              <button className="button danger" type="button" onClick={() => deleteCreatorAccount(profile)}>{t("Delete")}</button>
            </div>}
          </article>;
        })}
        {!creatorProfiles.length && <div className="empty card"><strong>{t("No creator profiles yet.")}</strong><p>{t("Create your first creator above.")}</p></div>}
      </section>
    </section>;
  }

  if (view === "creator_sales" || view === "creator_commissions") {
    return <section className="creator-workspace">
      <div className="creator-hero card"><div><p>{t("CREATOR PROGRAM")}</p><h2>{view === "creator_sales" ? t("Creator sales") : t("Commission management")}</h2><span>{t("Orders attributed to creator discount codes. Creators only see their own rows.")}</span></div><div className="accounting-status-pill">{visibleCommissions.length} {" " + t("rows")}</div></div>
      {message && <div className="notice"><span>{message}</span><button onClick={() => setMessage("")}>{t("x")}</button></div>}
      <section className="card accounting-table-card creator-table"><table><thead><tr><th>{t("Date")}</th><th>{t("Creator")}</th><th>{t("Order")}</th><th>{t("Code")}</th><th>{t("Eligible subtotal")}</th><th>{t("Rate")}</th><th>{t("Commission")}</th><th>{t("Status")}</th><th /></tr></thead><tbody>
        {visibleCommissions.map((commission) => {
          const profile = creatorProfiles.find((item) => item.id === commission.creatorId);
          return <tr key={commission.id}><td>{formatDate(commission.orderDate)}</td><td>{profile?.displayName ?? t("Creator")}</td><td>#{commission.orderNumber}</td><td>{commission.discountCodeUsed}</td><td>{formatMoney(commission.eligibleSubtotal)}</td><td>{commission.commissionRateAtSale}%</td><td><strong>{formatMoney(commission.commissionAmount)}</strong></td><td>{commission.status}</td><td>{admin && <select value={commission.status} onChange={(event) => changeCommissionStatus(commission, event.target.value as CommissionStatus)}><option value="pending">{t("Pending")}</option><option value="approved">{t("Approved")}</option><option value="paid">{t("Paid")}</option><option value="cancelled">{t("Cancelled")}</option></select>}</td></tr>;
        })}
        {!visibleCommissions.length && <tr><td colSpan={9}>{t("No attributed creator sales yet. Shopify orders need a matching discount code.")}</td></tr>}
      </tbody></table></section>
    </section>;
  }

  if (view === "creator_payouts" && admin) {
    const rows = creatorProfiles.map((profile) => {
      const commissions = creatorCommissions.filter((commission) => commission.creatorId === profile.id);
      const payouts = creatorPayouts.filter((payout) => payout.creatorId === profile.id);
      const made = commissions.filter((commission) => commission.status !== "cancelled").reduce((total, commission) => total + commission.commissionAmount, 0);
      const owed = commissions.filter((commission) => commission.status === "pending" || commission.status === "approved").reduce((total, commission) => total + commission.commissionAmount, 0);
      const paid = payouts.filter((payout) => payout.status === "paid").reduce((total, payout) => total + payout.totalPayoutAmount, 0);
      return { profile, made, owed, paid, payouts };
    }).sort((left, right) => right.owed - left.owed);
    const selectedCreator = rows.find((row) => row.profile.id === payoutForm.creatorId);
    const suggestedAmount = selectedCreator?.owed ?? 0;
    return <section className="creator-workspace">
      <div className="creator-hero card"><div><p>{t("CREATOR PROGRAM")}</p><h2>{t("Payouts")}</h2><span>{t("See how much each creator made, how much is owed, and record paid payouts with proof.")}</span></div><div className="accounting-status-pill">{formatMoney(rows.reduce((total, row) => total + row.owed, 0))} {" " + t("owed")}</div></div>
      {message && <div className="notice"><span>{message}</span><button onClick={() => setMessage("")}>{t("x")}</button></div>}
      <form className="creator-form card" onSubmit={savePayoutRecord}>
        <div className="accounting-form-heading"><div><h3>{t("Record creator payout")}</h3><p>{t("Saving as paid will mark the creator's pending and approved commissions as paid.")}</p></div><button className="button primary" type="submit">{t("Save payout")}</button></div>
        <div className="accounting-form-grid">
          <label>{t("Creator")}<select value={payoutForm.creatorId} onChange={(event) => {
            const row = rows.find((item) => item.profile.id === event.target.value);
            setPayoutForm((current) => ({ ...current, creatorId: event.target.value, approvedCommissionAmount: row ? String(row.owed.toFixed(2)) : "" }));
          }}><option value="">{t("Choose creator")}</option>{rows.map((row) => <option key={row.profile.id} value={row.profile.id}>{row.profile.displayName} {" " + t("- owed") + " "}{formatMoney(row.owed)}</option>)}</select></label>
          <label>{t("Payout month")}<input type="month" value={payoutForm.payoutMonth} onChange={(event) => setPayoutForm((current) => ({ ...current, payoutMonth: event.target.value }))} /></label>
          <label>{t("Commission to pay")}<input type="number" min="0" step="0.01" value={payoutForm.approvedCommissionAmount} onChange={(event) => setPayoutForm((current) => ({ ...current, approvedCommissionAmount: event.target.value }))} placeholder={formatMoney(suggestedAmount)} /></label>
          <label>{t("Bonus")}<input type="number" min="0" step="0.01" value={payoutForm.bonusAmount} onChange={(event) => setPayoutForm((current) => ({ ...current, bonusAmount: event.target.value }))} /></label>
          <label>{t("Retainer")}<input type="number" min="0" step="0.01" value={payoutForm.retainerAmount} onChange={(event) => setPayoutForm((current) => ({ ...current, retainerAmount: event.target.value }))} /></label>
          <label>{t("Payment reference")}<input value={payoutForm.paymentReference} onChange={(event) => setPayoutForm((current) => ({ ...current, paymentReference: event.target.value }))} placeholder={t("Bank transfer ref / note")} /></label>
          <div className="wide"><FileDropZone accept="application/pdf,image/png,image/jpeg,image/webp,.txt,.doc,.docx" title={t("Upload payment proof")} description={t("Drop receipt or screenshot here")} selectedName={payoutForm.proofFileName} onFile={uploadPayoutProof} /></div>
        </div>
      </form>
      <section className="creator-account-grid">
        {rows.map((row) => <article className="creator-account-card card" key={row.profile.id}>
          <div className="creator-account-main"><div><span className="creator-status-dot active">{row.profile.currentTier}</span><h3>{row.profile.displayName}</h3><p>{row.profile.payoutMethod || t("No payout method")} {row.profile.payoutAccountNumber ? `| ${row.profile.payoutAccountNumber}` : ""}</p></div><button className="button secondary small" type="button" onClick={() => setPayoutForm((current) => ({ ...current, creatorId: row.profile.id, approvedCommissionAmount: row.owed.toFixed(2) }))}>{t("Pay this creator")}</button></div>
          <div className="creator-account-stats">
            <div><span>{t("Total made")}</span><strong>{formatMoney(row.made)}</strong></div>
            <div><span>{t("Owed now")}</span><strong>{formatMoney(row.owed)}</strong></div>
            <div><span>{t("Paid before")}</span><strong>{formatMoney(row.paid)}</strong></div>
            <div><span>{t("Account name")}</span><strong>{row.profile.payoutAccountName || "-"}</strong></div>
            <div><span>{t("Payment ref")}</span><strong>{row.payouts[0]?.paymentReference || "-"}</strong></div>
          </div>
          <div className="creator-payout-history">{row.payouts.slice(0, 3).map((payout) => <div key={payout.id}><span>{payout.payoutMonth}</span><strong>{formatMoney(payout.totalPayoutAmount)}</strong>{payout.proofFileDataUrl ? <a href={payout.proofFileDataUrl} download={payout.proofFileName || "creator-payout-proof"}>{t("Proof")}</a> : <em>{t("No proof")}</em>}</div>)}{!row.payouts.length && <p>{t("No payouts recorded yet.")}</p>}</div>
        </article>)}
      </section>
    </section>;
  }

  if (view === "creator_analytics" && admin) {
    const topCreators = creatorProfiles.map((profile) => {
      const rows = creatorCommissions.filter((commission) => commission.creatorId === profile.id);
      return { profile, summary: creatorCommissionSummary(rows) };
    }).sort((left, right) => right.summary.lifetimeRevenue - left.summary.lifetimeRevenue);
    return <section className="creator-workspace">
      <div className="creator-hero card"><div><p>{t("CREATOR PROGRAM")}</p><h2>{t("Creator analytics")}</h2><span>{t("A simple ranking of creator sales, revenue, and commission.")}</span></div><div className="accounting-status-pill">{attributedOrderCount} {" " + t("matched order records")}</div></div>
      <section className="stats unit-cost-stats"><MoneyStat label={t("Creator revenue")} value={summary.lifetimeRevenue} tone="blue" /><MoneyStat label={t("Pending commission")} value={summary.byStatus.pending ?? 0} tone="fees" /><MoneyStat label={t("Paid commission")} value={summary.byStatus.paid ?? 0} tone="collected" /><Stat label={t("Creator sales")} value={summary.lifetimeSales} color="navy" /></section>
      <section className="card accounting-table-card creator-table"><table><thead><tr><th>{t("Creator")}</th><th>{t("Sales")}</th><th>{t("Revenue")}</th><th>{t("Commission")}</th><th>{t("Code")}</th></tr></thead><tbody>{topCreators.map(({ profile, summary: creatorSummary }) => <tr key={profile.id}><td><strong>{profile.displayName}</strong></td><td>{creatorSummary.lifetimeSales}</td><td>{formatMoney(creatorSummary.lifetimeRevenue)}</td><td>{formatMoney(creatorSummary.lifetimeCommission)}</td><td>{profile.discountCode}</td></tr>)}</tbody></table></section>
    </section>;
  }

  const profile = currentProfile;
  const profileSummary = creatorCommissionSummary(visibleCommissions);
  const nextTierTarget = profile?.currentTier === "tier_1" ? 50 : profile?.currentTier === "tier_2" ? 100 : profile?.currentTier === "tier_3" ? 500 : profileSummary.lifetimeSales;
  const payoutsForProfile = admin || !profile ? creatorPayouts : creatorPayouts.filter((payout) => payout.creatorId === profile.id);
  return <section className="creator-workspace">
    <div className="creator-hero card"><div><p>{t("CREATOR PROGRAM")}</p><h2>{admin ? t("Creator overview") : `Welcome, ${profile?.displayName}`}</h2><span>{admin ? t("Use the left menu to manage creator accounts, sales, commissions, and analytics.") : t("Track your creator code, sales, commission, and payout history.")}</span></div><div className="creator-code">{profile?.discountCode ?? t("NO CODE")}</div></div>
    <section className="sales-stats">
      <MoneyStat label={t("This month's commission")} value={profileSummary.monthCommission} tone="sales" />
      <MoneyStat label={t("Pending commission")} value={profileSummary.byStatus.pending ?? 0} tone="fees" />
      <MoneyStat label={t("Approved commission")} value={profileSummary.byStatus.approved ?? 0} tone="transfer" />
      <MoneyStat label={t("Paid commission")} value={profileSummary.byStatus.paid ?? 0} tone="collected" />
      <article className="money-stat blue"><span>{t("Current tier")}</span><strong>{profile ? creatorTierDefaults[profile.currentTier].label : "-"}</strong></article>
    </section>
    {profile && <section className="card creator-profile-card"><div><span>{t("Creator code")}</span><strong>{profile.discountCode}</strong></div><div><span>{t("Free order code")}</span><strong>{creatorFreeOrderCode(profile)}</strong></div><div><span>{t("Commission rate")}</span><strong>{profile.commissionRate}%</strong></div><div><span>{t("This month's sales")}</span><strong>{profileSummary.monthSales}</strong></div><div><span>{t("Lifetime sales")}</span><strong>{profileSummary.lifetimeSales}</strong></div><div><span>{t("Next tier progress")}</span><strong>{Math.min(profileSummary.lifetimeSales, nextTierTarget)} / {nextTierTarget}</strong></div></section>}
    {profile && <section className="card creator-free-order-box creator-free-order-wide">
      <div><span>{t("Your free plushie order link")}</span><strong>{creatorFreeOrderLink(profile)}</strong><small>{t("Use this link after your free creator discount has been activated by the admin.")}</small></div>
      <button className="button primary" type="button" onClick={() => copyCreatorFreeOrder(profile)}>{t("Copy free order link")}</button>
    </section>}
    {!admin && profile && <form className="creator-form card" onSubmit={saveOwnPayoutInfo}>
      <div className="accounting-form-heading"><div><h3>{t("Payout info")}</h3><p>{t("Add the account you want payouts sent to. Only admins can see this for payment processing.")}</p></div><button className="button primary" type="submit">{t("Save payout info")}</button></div>
      <div className="accounting-form-grid">
        <label>{t("Payout method")}<input value={payoutInfoForm.payoutMethod} onChange={(event) => setPayoutInfoForm((current) => ({ ...current, payoutMethod: event.target.value }))} placeholder={t("Bank / TNG / DuitNow")} /></label>
        <label>{t("Account name")}<input value={payoutInfoForm.payoutAccountName} onChange={(event) => setPayoutInfoForm((current) => ({ ...current, payoutAccountName: event.target.value }))} placeholder={t("Name on account")} /></label>
        <label>{t("Account number / phone")}<input value={payoutInfoForm.payoutAccountNumber} onChange={(event) => setPayoutInfoForm((current) => ({ ...current, payoutAccountNumber: event.target.value }))} placeholder={t("Account number or DuitNow phone")} /></label>
        <label className="wide">{t("Notes")}<textarea value={payoutInfoForm.payoutNotes} onChange={(event) => setPayoutInfoForm((current) => ({ ...current, payoutNotes: event.target.value }))} placeholder={t("Any extra payment instructions")} /></label>
      </div>
    </form>}
    <section className="card accounting-table-card creator-table"><div className="accounting-form-heading"><div><h3>{t("Recent attributed orders")}</h3><p>{t("Creator view hides customer private details.")}</p></div></div><table><thead><tr><th>{t("Date")}</th><th>{t("Order")}</th><th>{t("Order amount")}</th><th>{t("Commission")}</th><th>{t("Status")}</th></tr></thead><tbody>{visibleCommissions.slice(0, 12).map((commission) => <tr key={commission.id}><td>{formatDate(commission.orderDate)}</td><td>#{commission.orderNumber}</td><td>{formatMoney(commission.eligibleSubtotal)}</td><td>{formatMoney(commission.commissionAmount)}</td><td>{commission.status}</td></tr>)}{!visibleCommissions.length && <tr><td colSpan={5}>{t("No attributed creator orders yet.")}</td></tr>}</tbody></table></section>
    <section className="card accounting-table-card creator-table"><div className="accounting-form-heading"><div><h3>{t("Payout history")}</h3><p>{t("Approved and paid creator payout records.")}</p></div></div><table><thead><tr><th>{t("Month")}</th><th>{t("Commission")}</th><th>{t("Bonus")}</th><th>{t("Retainer")}</th><th>{t("Total")}</th><th>{t("Status")}</th></tr></thead><tbody>{payoutsForProfile.map((payout) => <tr key={payout.id}><td>{payout.payoutMonth}</td><td>{formatMoney(payout.approvedCommissionAmount)}</td><td>{formatMoney(payout.bonusAmount)}</td><td>{formatMoney(payout.retainerAmount)}</td><td><strong>{formatMoney(payout.totalPayoutAmount)}</strong></td><td>{payout.status}</td></tr>)}{!payoutsForProfile.length && <tr><td colSpan={6}>{t("No payout history yet.")}</td></tr>}</tbody></table></section>
  </section>;
}

function Login({ onLogin }: { onLogin: (session: Session) => void }) {
  const { t } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [loginInputsReady, setLoginInputsReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setLoginInputsReady(true), 250);
    return () => window.clearTimeout(timer);
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setSigningIn(true);
    setError("");
    try { onLogin(await loginDashboardAccount(username, password)); }
    catch (loginError) { setError(loginError instanceof Error ? loginError.message : "Sign in failed."); }
    finally { setSigningIn(false); }
  }
  return <main className="login-page"><section className="login-brand"><div className="login-logo">{t("MP")}</div><p>{t("MEANINGFUL PLUSHIES")}</p><h1>{t("A calmer way to manage every plushie.")}</h1><span>{t("Track voice, production, packing and delivery from one simple workspace.")}</span></section><section className="login-panel"><LanguageSwitcher /><form onSubmit={submit} autoComplete="off"><input className="hidden-login-field" type="text" name="fake-username" autoComplete="username" tabIndex={-1} aria-hidden="true" /><input className="hidden-login-field" type="password" name="fake-password" autoComplete="current-password" tabIndex={-1} aria-hidden="true" /><p className="eyebrow">{t("STAFF PORTAL")}</p><h2>{t("Welcome back")}</h2><span>{t("Sign in with the account created by your administrator.")}</span>{error && <p className="login-error">{t(error)}</p>}<label>{t("Username")}<input name="mp-login-identifier" value={username} onChange={(event) => setUsername(event.target.value)} required autoComplete="off" readOnly={!loginInputsReady} /></label><label>{t("Password")}<input name="mp-login-secret" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="new-password" readOnly={!loginInputsReady} /></label><button className="button primary large" type="submit" disabled={signingIn}>{signingIn ? <LoadingIndicator>{t("Signing in...")}</LoadingIndicator> : t("Sign in")}</button></form></section></main>;
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  const { t } = useLanguage();
  return <article className={`stat ${color}`}><span>{t(label)}</span><strong>{value}</strong></article>;
}

function MoneyStat({ label, value, tone }: { label: string; value: number; tone: string }) {
  const { t } = useLanguage();
  return <article className={`money-stat ${tone}`}><span>{t(label)}</span><strong>{formatMoney(value)}</strong></article>;
}

function MoneyStatWithNote({ label, value, tone, note }: { label: string; value: number; tone: string; note: string }) {
  const { t } = useLanguage();
  return <article className={`money-stat ${tone}`}><span>{t(label)}</span><em>{note}</em><strong>{formatMoney(value)}</strong></article>;
}

function SelectableMoneyStat({ label, value, tone, selected, options, onChange }: { label: string; value: number; tone: string; selected: string; options: [string, string][]; onChange: (value: string) => void }) {
  const { t } = useLanguage();
  return <article className={`money-stat ${tone} selectable-money-stat`}><span>{t(label)}</span><select value={selected} onChange={(event) => onChange(event.target.value)}>{options.map(([value, optionLabel]) => <option key={value} value={value}>{optionLabel}</option>)}</select><strong>{formatMoney(value)}</strong></article>;
}

function SortControls({ sortKey, direction, onKey, onDirection }: { sortKey: SortKey; direction: SortDirection; onKey: (key: SortKey) => void; onDirection: (direction: SortDirection) => void }) {
  const { t } = useLanguage();
  const value: SortChoice = `${sortKey}:${direction}`;
  return <select className="combined-sort-select" aria-label={t("Sort orders")} value={value} onChange={(event) => { const [key, nextDirection] = event.target.value.split(":") as [SortKey, SortDirection]; onKey(key); onDirection(nextDirection); }}>{(Object.keys(sortChoiceLabels) as SortChoice[]).map((choice) => <option key={choice} value={choice}>{t(sortChoiceLabels[choice])}</option>)}</select>;
}

function OrderSearch({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  const { t } = useLanguage();
  return <div className="search order-search"><Icon name="search" /><input type="search" name="fulfilment-order-search" autoComplete="off" aria-label={placeholder} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />{value && <button type="button" className="button secondary clear-order-search" onClick={() => onChange("")}>{t("Clear search")}</button>}</div>;
}

function StatusFilterPills({ value, onChange }: { value: "all" | OrderStatus; onChange: (status: "all" | OrderStatus) => void }) {
  const { t } = useLanguage();
  return <div className="queue-stage-filter"><select className="status-filter-select" aria-label={t("Filter by stage")} value={value} onChange={event => onChange(event.target.value as "all" | OrderStatus)}>{(["all", ...orderStatuses] as ("all" | OrderStatus)[]).map(status => <option key={status} value={status}>{status === "all" ? t("All") : t(statusLabels[status])}</option>)}</select><div className="status-filter-pills" aria-label={t("Filter by stage")}>{(["all", ...orderStatuses] as ("all" | OrderStatus)[]).map((status) => <button type="button" key={status} className={value === status ? "active" : ""} aria-pressed={value === status} onClick={() => onChange(status)}>{status === "all" ? t("All") : t(statusLabels[status])}</button>)}</div></div>;
}

function SourceFilterSelect({ value, onChange, influencerOnly = false, onInfluencerChange }: { value: SourceFilter; onChange: (source: SourceFilter) => void; influencerOnly?: boolean; onInfluencerChange?: (enabled: boolean) => void }) {
  const { t } = useLanguage();
  const labels: Record<SourceFilter, string> = { all: "All", shopify: "Shopify", tiktok: "TikTok", whatsapp: "WhatsApp" };
  return <select className="source-filter-select" aria-label={t("Filter by source")} value={influencerOnly ? "influencer" : value} onChange={(event) => {
    const influencer = event.target.value === "influencer";
    onInfluencerChange?.(influencer);
    onChange(influencer ? "all" : event.target.value as SourceFilter);
  }}>{sourceFilterValues.map((source) => <option key={source} value={source}>{labels[source]}</option>)}{onInfluencerChange && <option value="influencer">{t("Influencer")}</option>}</select>;
}

function StatusPill({ status }: { status: OrderStatus }) {
  const { t } = useLanguage();
  return <span className={`status-pill status-${status}`}>{t(statusLabels[status] ?? "Unknown")}</span>;
}

function FileDropZone({ accept, title, description, selectedName, className = "", onFile }: { accept: string; title: string; description?: string; selectedName?: string; className?: string; onFile: (file: File | null) => void }) {
  const { t } = useLanguage();
  const [dragging, setDragging] = useState(false);
  function chooseFile(file: File | undefined) {
    onFile(file ?? null);
  }
  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files?.[0]);
  }
  return <label
    className={`file-drop file-drop-zone ${dragging ? "dragging" : ""} ${className}`}
    onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
    onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
    onDragLeave={(event) => { event.preventDefault(); setDragging(false); }}
    onDrop={onDrop}
  >
    <input type="file" accept={accept} onChange={(event) => chooseFile(event.target.files?.[0])} />
    <strong>{selectedName || title}</strong>
    <span>{selectedName ? t("File ready. Drop another file to replace it.") : description || t("Click to choose, or drag and drop a file here")}</span>
  </label>;
}

function ImportBox({ number, title, required, value, onChange, onFile, placeholder }: { number: string; title: string; required?: boolean; value: string; onChange: (value: string) => void; onFile: (file?: File) => void; placeholder: string }) {
  const { t } = useLanguage();
  return <article className="card import-box"><div className="import-heading"><span>{number}</span><div><h3>{t(title)}</h3><p>{required ? t("Required") : t("Optional, but recommended")}</p></div></div><FileDropZone accept=".csv,text/csv" title={t("Choose or drop CSV file")} description={t("or paste the CSV content below")} onFile={(file) => onFile(file ?? undefined)} /><textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder={t(placeholder || "")} /></article>;
}

function OrderDrawer({ order, manualOrders, role, actor, token, onClose, onUpdate, onStatus }: { order: Order; manualOrders: ManualOrder[]; role: UserRole; actor: string; token: string; onClose: () => void; onUpdate: (patch: Partial<Order>, expectedUpdatedAt: string) => Promise<Order>; onStatus: (status: OrderStatus) => void }) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState<Partial<Order>>({});
  const [saving, setSaving] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const readingFileRef = useRef(false);
  const [saveMessage, setSaveMessage] = useState("");
  const baseline = useRef<Order | null>(null);
  const savingRef = useRef(false);
  const dirty = Object.keys(draft).length > 0;
  const legacyCertificate = order.salesChannel === "tiktok" ? parseTikTokDetailsBlock(order.meaningfulMessage || "") : null;
  const displayOrder = { ...order,
    plushGender: order.plushGender ?? legacyCertificate?.gender,
    plushBirthDate: order.plushBirthDate ?? legacyCertificate?.birthDate,
    plushBirthPlace: order.plushBirthPlace ?? legacyCertificate?.birthPlace,
    plushFavouritePerson: order.plushFavouritePerson ?? legacyCertificate?.favouritePerson,
    plushBelongsTo: order.plushBelongsTo ?? legacyCertificate?.belongsTo,
    ...draft };

  function editDraft(patch: Partial<Order>) {
    if (savingRef.current) return;
    baseline.current ??= order;
    setDraft((current) => ({ ...current, ...patch }));
    setSaveMessage("");
  }

  async function saveDraft() {
    if (!dirty || savingRef.current || readingFileRef.current || !baseline.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      await onUpdate(draft, baseline.current.updatedAt);
      setDraft({});
      baseline.current = null;
      setSaveMessage("Saved.");
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : "Save failed. Your draft is kept.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function discardDraft() {
    if (savingRef.current || readingFileRef.current) return;
    setDraft({});
    baseline.current = null;
    setSaveMessage("");
  }

  function closeDrawer() {
    if (savingRef.current || readingFileRef.current) return;
    if (dirty && !window.confirm("Discard your unsaved order changes?")) return;
    onClose();
  }

  useEffect(() => {
    if (!dirty && !readingFile) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, readingFile]);
  const admin = role === "admin";
  const following = nextStatus[order.status];
  const messageLink = meaningfulMessageLink(displayOrder);
  const messageDownloadName = meaningfulMessageDownloadName(displayOrder);
  const fulfilmentChannel = fulfilmentSource(order, manualOrders);
  const source = fulfilmentSourceLabel(order, manualOrders);
  const isCod = isCodFulfilmentOrder(order, manualOrders);
  const paymentMethod = fulfilmentChannel === "tiktok" ? "Collected by TikTok Shop" : isCod ? "Cash on delivery (COD)" : order.paymentProcessor || "Unknown";
  const missingTikTokAttachment = tikTokAttachmentNeedsReupload(order);

  function uploadPhoto(file?: File) {
    if (!file || savingRef.current || readingFileRef.current) return;
    if (file.size > 3_000_000) return alert("Please choose an image smaller than 3 MB.");
    readingFileRef.current = true;
    setReadingFile(true);
    const reader = new FileReader();
    reader.onload = () => editDraft({ photoDataUrl: String(reader.result), photoName: file.name });
    reader.onerror = () => setSaveMessage("The file could not be read. Please choose it again.");
    reader.onloadend = () => { readingFileRef.current = false; setReadingFile(false); };
    reader.readAsDataURL(file);
  }

  function uploadTikTokOrderFile(file: File | null) {
    if (!file || savingRef.current || readingFileRef.current) return;
    if (file.size > 5_000_000) return alert("Please choose a TikTok order file smaller than 5 MB.");
    readingFileRef.current = true;
    setReadingFile(true);
    const reader = new FileReader();
    reader.onload = () => editDraft({
      tikTokFileDataUrl: String(reader.result),
      tikTokFileName: voiceBackupFileName(order, mediaFileExtension(file.name, file.type, String(reader.result))),
      tikTokFileType: file.type || "application/octet-stream",
    });
    reader.onerror = () => setSaveMessage("The file could not be read. Please choose it again.");
    reader.onloadend = () => { readingFileRef.current = false; setReadingFile(false); };
    reader.readAsDataURL(file);
  }

  return <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeDrawer()}><aside className="order-drawer"><div className="drawer-header"><div><p>{t("ORDER DETAIL")}</p><h2>{orderLabel(order)}</h2></div><button onClick={closeDrawer}>{t("x")}</button></div><div className="drawer-body">
    {admin && <section className="detail-section" aria-live="polite"><div className="toolbar"><button className="button primary" disabled={!dirty || saving || readingFile} onClick={() => void saveDraft()}>{saving ? <LoadingIndicator>{t("Saving...")}</LoadingIndicator> : t("Save changes")}</button><button className="button" disabled={!dirty || saving || readingFile} onClick={discardDraft}>{t("Discard draft")}</button></div><p>{readingFile ? <LoadingIndicator>{t("Reading file...")}</LoadingIndicator> : saveMessage || (dirty ? t("Unsaved changes") : t("No unsaved changes"))}</p>{dirty && baseline.current?.updatedAt !== order.updatedAt && <p>{t("The order has changed. Your draft is shown above. Discard the draft to review the latest saved values before editing again.")}</p>}</section>}
    <section className="detail-summary"><div><span>{t("Current status")}</span><StatusPill status={order.status} /></div><div><span>{t("Last updated")}</span><strong>{formatDate(order.updatedAt, true)}</strong></div></section>
    <section className="detail-section"><h3>{t("Quick actions")}</h3><div className="status-actions">{admin && order.salesChannel === "tiktok" && order.status === "new_order" && <button className="button secondary" disabled={dirty || saving || readingFile} onClick={() => onStatus("awaiting_customisation")}>Undo customisation completion</button>}{following && <button className="button primary" disabled={dirty || saving || readingFile} onClick={() => onStatus(following)}>{t("Move to") + " "}{t(statusLabels[following])}</button>}{admin && <button className="button issue-button" disabled={dirty || saving || readingFile} onClick={() => onStatus("issue")}>{t("Mark issue")}</button>}{admin && order.status === "issue" && <button className="button secondary" disabled={dirty || saving || readingFile} onClick={() => onStatus("sent_for_sewing")}>{t("Resolve issue")}</button>}<a className="button whatsapp" href={whatsappLink(order)} target="_blank">{t("Open WhatsApp")}</a></div></section>
    <section className="detail-section"><h3>{t("Customer and order")}</h3><div className="field-grid"><Field label={t("Order number")} value={`#${order.orderNumber}`} /><Field label={t("Source")} value={source} /><Field label={t("Order date")} value={formatDate(order.orderDate, true)} /><Field label={t("Payment method")} value={paymentMethod} />{isCod && <Field label={t("Collection instruction")} value="COD — collect payment on delivery" />}<Editable label={t("Customer name")} value={displayOrder.customerName} disabled={!admin || saving} onChange={(value) => editDraft({ customerName: value })} /><Editable label={t("Phone")} value={displayOrder.phone} disabled={!admin || saving} onChange={(value) => editDraft({ phone: value })} /><Editable wide label={t("Address")} value={displayOrder.address} disabled={!admin || saving} onChange={(value) => editDraft({ address: value })} /></div></section>
    {order.salesChannel === "tiktok" && <section className="detail-section"><h3>{t("TikTok order file")}</h3>{order.status === "awaiting_customisation" && <p>Upload the customer voice and fill in the plush name and character, then save changes. This order will move to New Order when those details are complete.</p>}<div className="field-grid"><div className="field wide"><label>{t("Attached file")}</label>{missingTikTokAttachment ? <span>{t("This earlier attachment is unavailable. Upload it again below.")}</span> : messageLink ? <a href={messageLink} download={messageDownloadName} rel="noreferrer">{messageDownloadName || t("Download TikTok order file")}</a> : <span>{t("No file attached")}</span>}</div>{admin && <div className="field wide"><FileDropZone accept="audio/*,video/*,application/pdf,image/png,image/jpeg,image/webp,.txt,.doc,.docx" title={order.tikTokFileDataUrl ? t("Replace TikTok file") : t("Upload TikTok file")} description={t("Choose or drop the customer's audio, video, or document")} selectedName={order.tikTokFileDataUrl ? order.tikTokFileName : undefined} onFile={uploadTikTokOrderFile} className="compact-file-drop" /></div>}</div></section>}
    <section className="detail-section"><h3>{t("Birth certificate details")}</h3><div className="field-grid"><Field label={t("Certificate code")} value={order.certificateCode || ""} />{([
      ["Gender", "plushGender"], ["Birth date", "plushBirthDate"], ["Birthplace", "plushBirthPlace"],
      ["Favourite person", "plushFavouritePerson"], ["Belongs to", "plushBelongsTo"],
    ] as const).map(([label, key]) => <Editable key={key} label={t(label)} value={displayOrder[key] || ""} disabled={!admin || saving} onChange={value => editDraft({ [key]: value })} />)}</div><CertificateSyncStatus orderId={order.id} updatedAt={order.updatedAt} token={token} /><p>{t("Save changes to update the linked birth certificate automatically.")}</p></section>
    <section className="detail-section"><h3>{t("Plushie details")}</h3><div className="field-grid"><Editable label={t("Product name")} value={displayOrder.product} disabled={!admin || saving} onChange={(value) => editDraft({ product: value })} /><Editable label={t("Character")} value={displayOrder.character} disabled={!admin || saving} onChange={(value) => editDraft({ character: value })} /><Editable label={t("Set indicator")} value={displayOrder.setIndicator ?? ""} disabled={!admin || saving} onChange={(value) => editDraft({ setIndicator: value })} /><Editable label={t("ID website link")} value={displayOrder.idWebsiteLink ?? ""} disabled={!admin || saving} onChange={(value) => editDraft({ idWebsiteLink: value })} /><Editable label={t("Voice length")} value={String(displayOrder.voiceLength || "")} disabled={!admin || saving} onChange={(value) => editDraft({ voiceLength: Number(value) || 0 })} /><Editable label={t("Plush name")} value={displayOrder.plushName} disabled={!admin || saving} onChange={(value) => editDraft({ plushName: value })} /><Editable wide label={t("Remark")} value={displayOrder.remark ?? ""} disabled={!admin || saving} onChange={(value) => editDraft({ remark: value })} /><Editable wide textarea label={t("Meaningful note")} value={displayOrder.meaningfulNote} disabled={!admin || saving} onChange={(value) => editDraft({ meaningfulNote: value })} /><div className="field wide"><label>{t("Meaningful message")}</label>{missingTikTokAttachment ? <span>{t("Attachment needs to be uploaded again in the TikTok order file section.")}</span> : messageLink ? <a href={messageLink} download={messageDownloadName} target={messageDownloadName ? undefined : "_blank"} rel="noreferrer">{messageDownloadName ? t("Download customer message") : t("Open customer message")}</a> : <span>{order.salesChannel === "tiktok" ? t("No TikTok file uploaded") : t("Not provided")}</span>}</div><div className="field"><label>{t("Voice upload")}</label>{admin ? <select disabled={saving} value={displayOrder.voiceUploadStatus} onChange={(event) => editDraft({ voiceUploadStatus: event.target.value as Order["voiceUploadStatus"] })}><option value="missing">{t("Missing")}</option><option value="received">{t("Received")}</option><option value="checked">{t("Checked")}</option></select> : <strong>{order.voiceUploadStatus}</strong>}</div></div></section>
    <OrderDeliverySection order={displayOrder} editable={admin} busy={saving} onChange={editDraft} />
    <OrderPackingVideos orderId={order.id} token={token} />
    <section className="detail-section"><h3>{t("Tailor / packing photo")}</h3><div className="photo-field">{displayOrder.photoDataUrl ? <img src={displayOrder.photoDataUrl} alt="Tailor or packing evidence" /> : <div className="photo-placeholder">{t("No photo uploaded")}</div>}{admin && <FileDropZone accept="image/*" title={displayOrder.photoDataUrl ? t("Replace photo") : t("Upload photo")} description={t("Click or drop an image")} selectedName={displayOrder.photoName} onFile={(file) => uploadPhoto(file ?? undefined)} className="photo-file-drop" />}</div></section>
    <section className="detail-section"><h3>{t("Internal notes")}</h3><textarea className="notes" value={displayOrder.internalNotes} disabled={!admin || saving} onChange={(event) => editDraft({ internalNotes: event.target.value })} placeholder={t("Add notes visible to your team...")} /></section>
    <section className="detail-section"><h3>{t("Status history")}</h3><div className="history">{[...order.statusHistory].reverse().map((event) => <div key={event.id}><span></span><div><strong>{t(statusLabels[event.status])}</strong><p>{event.changedBy} | {formatDate(event.changedAt, true)}</p>{event.note && <small>{event.note}</small>}</div></div>)}</div></section>
    {!admin && <p className="permission-note">{t("Signed in as Staff. You can only move orders to the next stage.")}</p>}
  </div></aside></div>;
}

function Field({ label, value }: { label: string; value: string }) {
  const { t } = useLanguage();
  return <div className="field"><label>{t(label)}</label><strong>{value || "-"}</strong></div>;
}

function Editable({ label, value, onChange, disabled, placeholder, wide, textarea }: { label: string; value: string; onChange: (value: string) => void; disabled?: boolean; placeholder?: string; wide?: boolean; textarea?: boolean }) {
  const { t } = useLanguage();
  return <div className={`field ${wide ? "wide" : ""}`}><label>{t(label)}</label>{textarea ? <textarea value={value} disabled={disabled} placeholder={t(placeholder || "")} onChange={(event) => onChange(event.target.value)} /> : <input value={value} disabled={disabled} placeholder={t(placeholder || "")} onChange={(event) => onChange(event.target.value)} />}</div>;
}

function PackingSlip({ order, manualOrders }: { order: Order; manualOrders: ManualOrder[] }) {
  const isCod = isCodFulfilmentOrder(order, manualOrders);
  const charm = isPlushCharm(order);
  const creatorProfiles = useContext(CreatorProfilesContext);
  const sampleCodes = useContext(FreeCreatorSampleCodesContext);
  const influencer = isInfluencerFulfilmentOrder(order, creatorProfiles, sampleCodes);
  return <article className={`a6-slip${isCod ? " is-cod" : ""}${charm ? " is-plush-charm" : ""}`}>
    {isCod && <div className="cod-watermark" aria-hidden="true">COD</div>}
    <header><div className="slip-header-main"><div><span>ORDER ID</span><strong>{packingSlipOrderLabel(order)}</strong></div><div className="slip-order-markers"><OrderMarkers order={order} manualOrders={manualOrders} /></div></div>
      {influencer && <div className="slip-influencer-banner">INFLUENCER ORDER</div>}
    </header>
    <div className="slip-fields"><div className="primary-slip-field"><label>CHARACTER:</label><p>{displayedCharacter(order) || "-"}</p></div><div className="primary-slip-field"><label>PLUSH NAME:</label><p>{order.plushName || "-"}</p></div><div><label>CUSTOMER:</label><p>{order.customerName || "-"}</p></div><div><label>PHONE:</label><p>{order.phone || "-"}</p></div><div className="remark-row"><label>REMARK:</label><p>{packingSlipRemark(order)}</p></div></div>
    <OrderBarcode value={packingItemBarcodeValue(order)} compact />
  </article>;
}

function ShippingLabelPage({ order, manualOrders }: { order: Order; manualOrders: ManualOrder[] }) {
  const isCod = isCodFulfilmentOrder(order, manualOrders);
  if (order.shippingLabelUrl && !isCod) return <article className="shipping-label-page"><div className="shipping-label-preview-heading">Shipping label for {orderLabel(order)}</div><iframe src={order.shippingLabelUrl} title={`Shipping label for order ${order.orderNumber}`} /></article>;
  const amount = codCollectionAmount(order, manualOrders);
  return <article className="shipping-label-page shipping-label-placeholder"><div className="shipping-label-placeholder-arrow" aria-hidden="true">↑</div><h3>Please print {isCod ? "COD " : ""}shipping label for Order {orderLabel(order)}</h3>{isCod && <strong>COD amount to be collected: RM {amount.toFixed(2)}</strong>}<div><span>Customer</span><b>{order.customerName || "-"}</b></div><div><span>Phone</span><b>{order.phone || "-"}</b></div><div><span>Address</span><b>{order.address || "No address saved"}</b></div><p>Pair this page with the packing slip above.</p></article>;
}

function EnvelopeSettingsPanel({ settings, onChange, onFontUpload, onReset }: { settings: EnvelopePrintSettings; onChange: (patch: Partial<EnvelopePrintSettings>) => void; onFontUpload: (file: File | null) => void; onReset: () => void }) {
  const { t } = useLanguage();
  const numberChange = (key: keyof EnvelopePrintSettings) => (event: ChangeEvent<HTMLInputElement>) => onChange({ [key]: Number(event.target.value) } as Partial<EnvelopePrintSettings>);
  const previewFontFamily = settings.fontBase64 ? "EnvelopeUploadedFont" : undefined;
  return <section className="envelope-settings">
    {settings.fontBase64 && <style>{`@font-face{font-family:"EnvelopeUploadedFont";src:url(data:font/opentype;base64,${settings.fontBase64}) format("opentype");font-display:block;}`}</style>}
    <div className="envelope-settings-header"><div><strong>{t("Print Envelope")}</strong><span>{t("Upload any font, then tune the size and text box placement. Names are rendered as all caps before the PDF is created.")}</span></div><button className="view-button" type="button" onClick={onReset}>{t("Reset")}</button></div>
    <FileDropZone accept=".otf,.ttf,font/otf,font/ttf" title={t("Font file")} description={t("Use .otf or .ttf. Click or drop the font here.")} selectedName={settings.fontName || ""} onFile={onFontUpload} className="envelope-font-upload" />
    <div className="envelope-font-sample" style={{ fontFamily: previewFontFamily }}><span>{t("Font preview")}</span><strong style={{ WebkitTextStroke: settings.boldness ? `${settings.boldness / 2}px #425e75` : undefined }}>{t("SNUGGLEBEAR")}</strong><small>{settings.fontBase64 ? t("This is the all-caps style that will become the envelope name image.") : t("Upload a font to see the preview here.")}</small></div>
    <div className="envelope-settings-grid">
      <label>{t("Font size")}<input type="number" step="1" value={settings.fontSize} onChange={numberChange("fontSize")} /></label>
      <label>{t("Minimum size")}<input type="number" step="1" value={settings.minFontSize} onChange={numberChange("minFontSize")} /></label>
      <label>{t("Boldness")}<input type="number" min="0" max="8" step="0.25" value={settings.boldness} onChange={numberChange("boldness")} /></label>
      <label>{t("Letter spacing")}<input type="number" step="0.1" value={settings.letterSpacing} onChange={numberChange("letterSpacing")} /></label>
      <label>{t("Line height")}<input type="number" step="0.01" value={settings.lineHeight} onChange={numberChange("lineHeight")} /></label>
      <label>{t("Box width")}<input type="number" step="1" value={settings.textBoxWidth} onChange={numberChange("textBoxWidth")} /></label>
      <label>{t("Box height")}<input type="number" step="1" value={settings.textBoxHeight} onChange={numberChange("textBoxHeight")} /></label>
      <label>{t("Top X")}<input type="number" step="0.1" value={settings.topX} onChange={numberChange("topX")} /></label>
      <label>{t("Top Y")}<input type="number" step="0.1" value={settings.topY} onChange={numberChange("topY")} /></label>
      <label>{t("Bottom X")}<input type="number" step="0.1" value={settings.bottomX} onChange={numberChange("bottomX")} /></label>
      <label>{t("Bottom Y")}<input type="number" step="0.1" value={settings.bottomY} onChange={numberChange("bottomY")} /></label>
    </div>
  </section>;
}

function EnvelopeSheet({
  slots,
  pageNumber,
  slotOffset,
  settings,
  onManualNameChange,
}: {
  slots: EnvelopeSlot[];
  pageNumber: number;
  slotOffset: number;
  settings: EnvelopePrintSettings;
  onManualNameChange: (slotIndex: number, value: string) => void;
}) {
  const labels = [
    `TOP NAME | X ${settings.topX}, Y ${settings.topY}`,
    `BOTTOM NAME | X ${settings.bottomX}, Y ${settings.bottomY}`,
  ];
  return <article className="envelope-sheet"><span>PAGE {pageNumber}</span>{[0, 1].map((position) => {
    const slot = slots[position] ?? { order: null, manualName: "", name: "" };
    const slotIndex = slotOffset + position;
    return <div key={position}>
      <small>{labels[position]}</small>
      {slot.order
        ? <strong>{(slot.order.plushName || "-").toUpperCase()}</strong>
        : <input className="envelope-manual-name" value={slot.manualName} onChange={(event) => onManualNameChange(slotIndex, event.target.value.toUpperCase())} placeholder="Type name manually" />}
    </div>;
  })}</article>;
}

type IconName = "speaker" | "orders" | "fulfilment" | "packing" | "envelope" | "import" | "shipped" | "logout" | "search" | "history" | "drag" | "settings" | "stock" | "report" | "accounting" | "cash" | "documents" | "ledger" | "tax" | "calendar" | "idea" | "creator";

function Icon({ name }: { name: IconName }) {
  const common: SVGProps<SVGSVGElement> = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "speaker") return <svg {...common}><path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/></svg>;
  if (name === "orders") return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>;
  if (name === "fulfilment") return <svg {...common}><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>;
  if (name === "packing") return <svg {...common}><path d="M6 3h9l3 3v15H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>;
  if (name === "envelope") return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>;
  if (name === "import") return <svg {...common}><path d="M12 3v12M7 8l5-5 5 5M5 15v5h14v-5"/></svg>;
  if (name === "shipped") return <svg {...common}><path d="M20 6 9 17l-5-5"/></svg>;
  if (name === "logout") return <svg {...common}><path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9"/></svg>;
  if (name === "search") return <svg {...common}><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>;
  if (name === "settings") return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></svg>;
  if (name === "stock") return <svg {...common}><path d="m4 7 8-4 8 4-8 4-8-4Z"/><path d="m4 7v10l8 4 8-4V7M12 11v10"/></svg>;
  if (name === "report") return <svg {...common}><path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"/></svg>;
  if (name === "accounting") return <svg {...common}><path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h3"/></svg>;
  if (name === "cash") return <svg {...common}><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v0M18 15v0"/></svg>;
  if (name === "documents") return <svg {...common}><path d="M7 3h8l4 4v14H7z"/><path d="M15 3v5h4M10 12h6M10 16h6M5 7v14"/></svg>;
  if (name === "ledger") return <svg {...common}><path d="M5 4h14v16H5zM9 4v16M5 9h14M5 14h14"/></svg>;
  if (name === "tax") return <svg {...common}><path d="M7 17 17 7"/><circle cx="7" cy="7" r="2"/><circle cx="17" cy="17" r="2"/></svg>;
  if (name === "calendar") return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>;
  if (name === "idea") return <svg {...common}><path d="M9 18h6M10 22h4M8.5 14.5A6 6 0 1 1 15.5 14.5c-.9.7-1.5 1.7-1.5 2.8v.7h-4v-.7c0-1.1-.6-2.1-1.5-2.8Z"/></svg>;
  if (name === "creator") return <svg {...common}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="m17 4 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z"/></svg>;
  if (name === "drag") return <svg {...common}><circle cx="8" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="17" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="17" r="1" fill="currentColor" stroke="none"/></svg>;
  return <svg {...common}><path d="M12 8v5l3 2"/><circle cx="12" cy="12" r="9"/></svg>;
}
