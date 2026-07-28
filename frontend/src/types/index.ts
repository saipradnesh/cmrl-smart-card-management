// ============================================================
// CMRL Smart Card Management System — TypeScript type definitions
// ============================================================

// ── API Envelope ─────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PagedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

// ── Enums ────────────────────────────────────────────────────
export type CardStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'BLOCKED'
  | 'EXPIRED'
  | 'LOST'
  | 'DAMAGED';

export type CardType =
  | 'REGULAR'
  | 'STUDENT'
  | 'SENIOR_CITIZEN'
  | 'DIFFERENTLY_ABLED'
  | 'CORPORATE'
  | 'TOURIST';

export type TransactionType =
  | 'RECHARGE'
  | 'TRIP_DEBIT'
  | 'REFUND'
  | 'CARD_ISSUANCE'
  | 'CARD_BLOCK'
  | 'CARD_UNBLOCK'
  | 'BALANCE_INQUIRY'
  | 'CARD_REPLACEMENT'
  | 'CONCESSION_RECHARGE'
  | 'BALANCE_SYNC';

export type MetroLine = 'BLUE_LINE' | 'GREEN_LINE';

// ── Smart Card ───────────────────────────────────────────────
export interface SmartCardResponse {
  id: string;
  cardNumber: string;
  holderName: string;
  balance: number;
  status: CardStatus;
  cardType: CardType;
  issueDate: string;
  expiryDate: string;
  mobileNumber: string | null;
  email: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SmartCardRequest {
  holderName: string;
  cardType: CardType;
  expiryDate: string;
  mobileNumber?: string;
  email?: string;
}

// ── Transaction ──────────────────────────────────────────────
export interface TransactionResponse {
  id: string;
  smartCardId: string;
  cardNumber: string;
  transactionType: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  stationCode: string | null;
  operatorId: string | null;
  referenceNumber: string;
  transactionTime: string;
  remarks: string | null;
}

export interface RechargeRequest {
  cardNumber: string;
  amount: number;
  remarks?: string;
}

// ── Station ──────────────────────────────────────────────────
export interface StationResponse {
  id: string;
  stationCode: string;
  stationName: string;
  stationNameTamil: string | null;
  line: MetroLine;
  sequenceNumber: number;
  isInterchange: boolean;
  zone: string | null;
}

// ── UI State ─────────────────────────────────────────────────
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface PaginationParams {
  page: number;
  size: number;
  sortBy?: string;
  direction?: 'ASC' | 'DESC';
}

// ── Auth ─────────────────────────────────────────────────────
export type OperatorRole =
  | 'STATION_OPERATOR'
  | 'STATION_SUPERVISOR'
  | 'ADMIN';

export interface StationSummary {
  id: string;
  stationCode: string;
  stationName: string;
}

export interface OperatorProfile {
  id: string;
  employeeId: string;
  username: string;
  fullName: string;
  role: OperatorRole;
  email: string | null;
  mobileNumber: string | null;
  assignedStation: StationSummary | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  operator: OperatorProfile;
}

export interface AuthState {
  operator: OperatorProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ── Issue Card ────────────────────────────────────────────────
export type Gender =
  | 'MALE'
  | 'FEMALE'
  | 'OTHER'
  | 'PREFER_NOT_TO_SAY';

export type IdType =
  | 'AADHAAR'
  | 'PAN_CARD'
  | 'PASSPORT'
  | 'VOTER_ID'
  | 'DRIVING_LICENSE'
  | 'EMPLOYEE_ID';

export type CustomerCategory =
  | 'GENERAL'
  | 'STUDENT'
  | 'SENIOR_CITIZEN'
  | 'DIFFERENTLY_ABLED'
  | 'DEFENCE_PERSONNEL'
  | 'CORPORATE'
  | 'TOURIST';

export interface CardReadResponse {
  cardReferenceNumber: string;
  readAt: string;
}

export interface IssueCardRequest {
  cardReferenceNumber: string;
  cardType: CardType;
  title: string;
  firstName: string;
  lastName?: string;
  mobileNumber: string;
  gender: Gender;
  dateOfBirth: string;
  customerCategory: CustomerCategory;
  pan?: string;
  ovdType: IdType;
  ovdNumber: string;
}

export interface IssueCardResponse {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  cardStatus: CardStatus;
  balance: number;
  issueDate: string;
  expiryDate: string;
  customerId: string;
  holderName: string;
  mobileNumber: string;
  customerCategory: CustomerCategory;
  transactionId: string;
  referenceNumber: string;
  transactionTime: string;
  receiptNumber: string;
}

export interface CardDetailResponse {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  cardStatus: CardStatus;
  balance: number;
  issueDate: string;
  expiryDate: string;
  tripCount: number;
  totalRecharged: number;
  customerId: string | null;
  holderName: string;
  mobileNumber: string | null;
  email: string | null;
  customerCategory: CustomerCategory | null;
  ovdType: IdType | null;
  ovdNumber: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The three TOM tabs for card issuance */
export type IssueCardTab = 'NO_KYC' | 'E_FORM' | 'NEW_CUSTOMER';

/** Wizard step within the form */
export type IssueCardStep = 'FORM' | 'REVIEW' | 'SUCCESS';

// ── Recharge ──────────────────────────────────────────────────
export type PaymentMode =
  | 'CASH'
  | 'UPI'
  | 'DEBIT_CARD'
  | 'CREDIT_CARD'
  | 'NET_BANKING'
  | 'PAYTM'
  | 'PHONEPE'
  | 'GOOGLE_PAY'
  | 'OTHER_DIGITAL';

export interface RechargeRequest {
  cardNumber: string;
  amount: number;
  paymentMode: PaymentMode;
  tenderedAmount?: number;
  gatewayTransactionId?: string;
  remarks?: string;
}

export interface RechargeResponse {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  holderName: string;
  mobileNumber: string | null;
  rechargeAmount: number;
  balanceBefore: number;
  balanceAfter: number;
  paymentMode: PaymentMode;
  tenderedAmount: number | null;
  changeAmount: number;
  transactionId: string;
  transactionReference: string;
  transactionTime: string;
  receiptId: string;
  receiptNumber: string;
  stationName: string;
  operatorName: string;
}

export interface RechargeHistoryItem {
  transactionId: string;
  referenceNumber: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  paymentMode: PaymentMode;
  status: string;
  transactionTime: string;
  stationName: string;
  operatorName: string;
  receiptNumber: string | null;
}

export interface RechargeReceiptResponse {
  receiptId: string;
  receiptNumber: string;
  printStatus: string;
  reprintCount: number;
  issuedAt: string;
  cardNumber: string;
  holderName: string;
  rechargeAmount: number;
  balanceBefore: number;
  balanceAfter: number;
  paymentMode: PaymentMode;
  transactionReference: string;
  stationName: string;
  operatorName: string;
}

/** Wizard step for the Recharge flow */
export type RechargeStep = 'READ_CARD' | 'SELECT_AMOUNT' | 'PAYMENT' | 'SUCCESS';

// ── Card Analysis ─────────────────────────────────────────────
export type JourneyStatus =
  | 'IN_JOURNEY'
  | 'COMPLETED'
  | 'NO_JOURNEY'
  | 'INCOMPLETE';

export type AdjustmentType =
  | 'OVERCHARGE_CORRECTION'
  | 'FAILED_TRANSACTION_REFUND'
  | 'CARD_REPLACEMENT_TRANSFER'
  | 'CONCESSION_CREDIT'
  | 'BALANCE_WRITE_OFF'
  | 'GOODWILL_CREDIT'
  | 'OPERATIONAL_DEBIT'
  | 'OTHER';

export type AdjustmentStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'REVERSED';

export interface CardAnalysisCardInfo {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  cardStatus: CardStatus;
  issueDate: string;
  expiryDate: string;
  holderName: string;
  mobileNumber: string | null;
  email: string | null;
  tripCount: number;
  totalRecharged: number;
  createdAt: string;
  updatedAt: string;
  isExpired: boolean;
  daysToExpiry: number;
}

export interface CardAnalysisCustomerInfo {
  customerId: string;
  firstName: string;
  lastName: string | null;
  gender: Gender;
  dateOfBirth: string;
  mobileNumber: string;
  email: string | null;
  customerCategory: CustomerCategory;
  idType: IdType;
  idNumber: string;
  kycVerified: boolean;
  kycVerifiedAt: string | null;
}

export interface CardAnalysisBalanceInfo {
  chipBalance: number;
  hostBalance: number;
  balanceDifference: number;
  inSync: boolean;
  totalRecharged: number;
  totalSpent: number;
}

export interface CardAnalysisJourneyInfo {
  journeyStatus: JourneyStatus;
  entryStationCode: string | null;
  entryStationName: string | null;
  entryTime: string | null;
  exitStationCode: string | null;
  exitStationName: string | null;
  exitTime: string | null;
  fareCharged: number | null;
  journeyReference: string | null;
}

export interface CardAnalysisTransactionItem {
  id: string;
  referenceNumber: string;
  transactionType: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  stationName: string;
  operatorName: string;
  transactionTime: string;
  status: string;
  remarks: string | null;
}

export interface CardAnalysisResponse {
  card: CardAnalysisCardInfo;
  customer: CardAnalysisCustomerInfo | null;
  balance: CardAnalysisBalanceInfo;
  journey: CardAnalysisJourneyInfo;
  recentTransactions: CardAnalysisTransactionItem[];
}

export interface CardTransactionListResponse {
  id: string;
  referenceNumber: string;
  transactionType: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  stationName: string;
  stationCode: string;
  operatorName: string;
  transactionTime: string;
  status: string;
  remarks: string | null;
}

export interface AdjustmentRequest {
  adjustmentType: AdjustmentType;
  amount: number;
  reason: string;
  penaltyCode?: string;
  referenceTicket?: string;
}

export interface AdjustmentResponse {
  adjustmentId: string;
  cardNumber: string;
  holderName: string;
  adjustmentType: AdjustmentType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  newBalance: number;
  status: AdjustmentStatus;
  reason: string;
  referenceTicket: string | null;
  operatorName: string;
  adjustmentTime: string;
}

// ── Card Block ────────────────────────────────────────────────
export type BlockReason =
  | 'LOST'
  | 'STOLEN'
  | 'SUSPECTED_FRAUD'
  | 'DAMAGED_CHIP'
  | 'PERSONAL_REQUEST'
  | 'OTHER';

export type BlockStep =
  | 'SEARCH_CUSTOMER'
  | 'SELECT_CARD'
  | 'ENTER_REASON'
  | 'VERIFY_OTP'
  | 'SUCCESS';

export interface BlockCustomerCardSummary {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  cardStatus: CardStatus;
  balance: number;
  issueDate: string;
  expiryDate: string;
}

export interface BlockCustomerSearchResponse {
  customerId: string;
  fullName: string;
  mobileNumber: string;
  email: string | null;
  customerCategory: CustomerCategory;
  kycVerified: boolean;
  activeCards: BlockCustomerCardSummary[];
}

export interface GenerateOtpRequest {
  cardId: string;
  blockReason: BlockReason;
  remarks?: string;
}

export interface GenerateOtpResponse {
  otpId: string;
  maskedMobile: string;
  expiresAt: string;
  ttlMinutes: number;
  /** Present only in dev mode — null in production. */
  otpCode: string | null;
}

export interface VerifyOtpAndBlockRequest {
  otpId: string;
  otpCode: string;
  blockReason: BlockReason;
  remarks?: string;
}

export interface CardBlockResponse {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  cardStatus: CardStatus;
  balance: number;
  issueDate: string;
  expiryDate: string;
  holderName: string;
  mobileNumber: string | null;
  blockReason: BlockReason;
  remarks: string | null;
  transactionId: string;
  referenceNumber: string;
  transactionTime: string;
  receiptNumber: string;
  operatorName: string;
  stationName: string;
}
export type ReplacementReason =
  | 'DAMAGED'
  | 'LOST'
  | 'STOLEN'
  | 'CHIP_MALFUNCTION'
  | 'MAGNETIC_STRIPE_FAILURE'
  | 'CARD_EXPIRED'
  | 'OTHER';

export type ReplacementStep = 'SEARCH_OLD' | 'READ_NEW' | 'CONFIRM' | 'SUCCESS';

export interface CardReplacementRequest {
  oldCardNumber: string;
  newCardNumber: string;
  reason: ReplacementReason;
  remarks?: string;
}

export interface CardReplacementOldCardInfo {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  cardStatus: CardStatus;
  /** Old card balance that is forfeited (not transferred to new card). */
  forfeitedBalance: number;
  issueDate: string;
  expiryDate: string;
}

export interface CardReplacementNewCardInfo {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  cardStatus: CardStatus;
  /** Initial balance = ₹100 (equals replacement fee). */
  balance: number;
  issueDate: string;
  expiryDate: string;
}

export interface CardReplacementResponse {
  oldCard: CardReplacementOldCardInfo;
  newCard: CardReplacementNewCardInfo;
  customerId: string | null;
  holderName: string;
  mobileNumber: string | null;
  reason: ReplacementReason;
  remarks: string | null;
  /** Fixed replacement fee — always ₹100. */
  replacementFee: number;
  /** Old card balance that was forfeited. */
  forfeitedBalance: number;
  transactionId: string;
  referenceNumber: string;
  transactionTime: string;
  receiptNumber: string;
  operatorName: string;
  stationName: string;
}

export interface ReplacementHistoryItem {
  transactionId: string;
  referenceNumber: string;
  oldCardNumber: string;
  newCardNumber: string;
  /** Fixed fee — ₹100. */
  replacementFee: number;
  /** Balance forfeited from old blocked card. */
  forfeitedBalance: number;
  reason: ReplacementReason;
  remarks: string | null;
  status: string;
  replacementTime: string;
  operatorName: string;
  stationName: string;
  receiptNumber: string | null;
}

// ── Balance Sync ──────────────────────────────────────────────
export type BalanceSyncStep = 'READ_CARD' | 'PREVIEW' | 'PROCESSING' | 'SUCCESS';

export interface BalanceSyncInfoResponse {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  cardStatus: CardStatus;
  holderName: string;
  mobileNumber: string | null;
  issueDate: string;
  expiryDate: string;
  chipBalance: number;
  hostBalance: number;
  maxChipBalance: number;
  availableChipCapacity: number;
  pendingSyncAmount: number;
  canSync: boolean;
  syncStatusMessage: string;
}

export interface BalanceSyncResponse {
  cardId: string;
  cardNumber: string;
  cardType: CardType;
  holderName: string;
  mobileNumber: string | null;
  previousChipBalance: number;
  newChipBalance: number;
  previousHostBalance: number;
  newHostBalance: number;
  transferredAmount: number;
  transactionId: string;
  referenceNumber: string;
  transactionTime: string;
  receiptNumber: string;
  operatorName: string;
  stationName: string;
}

export interface SyncHistoryItem {
  transactionId: string;
  referenceNumber: string;
  transferredAmount: number;
  chipBalanceBefore: number;
  chipBalanceAfter: number;
  hostBalanceBefore: number;
  hostBalanceAfter: number;
  status: string;
  syncTime: string;
  operatorName: string;
  stationName: string;
  receiptNumber: string | null;
}

// ── End Of Shift (EOS) Types ────────────────────────────────
export type EosStep = 'LOADING' | 'SUMMARY' | 'RECONCILIATION' | 'CONFIRMATION' | 'SUCCESS';

export interface ShiftSummaryResponse {
  shiftId: string;
  operatorName: string;
  employeeId: string;
  stationName: string;
  stationCode: string;
  shiftStart: string;
  shiftType: string;
  cardsIssued: number;
  recharges: number;
  blocks: number;
  replacements: number;
  balanceSyncs: number;
  totalTransactions: number;
  totalCash: number;
  totalUpi: number;
  totalCard: number;
  grandTotal: number;
  expectedCash: number;
}

export interface ShiftCloseRequest {
  actualCash: number;
  remarks?: string;
}

export interface ShiftCloseResponse {
  shiftId: string;
  operatorName: string;
  stationName: string;
  shiftStart: string;
  shiftEnd: string;
  cardsIssued: number;
  recharges: number;
  blocks: number;
  replacements: number;
  balanceSyncs: number;
  totalTransactions: number;
  totalCash: number;
  totalUpi: number;
  totalCard: number;
  grandTotal: number;
  expectedCash: number;
  actualCash: number;
  cashDifference: number;
  remarks: string | null;
  reportGeneratedAt: string;
}

export interface EosReportResponse {
  shiftId: string;
  reportId: string;
  operatorName: string;
  employeeId: string;
  stationName: string;
  stationCode: string;
  shiftStart: string;
  shiftEnd: string | null;
  shiftType: string;
  shiftStatus: string;
  cardsIssued: number;
  recharges: number;
  blocks: number;
  replacements: number;
  balanceSyncs: number;
  totalTransactions: number;
  totalCash: number;
  totalUpi: number;
  totalCard: number;
  grandTotal: number;
  expectedCash: number;
  actualCash: number | null;
  cashDifference: number | null;
  remarks: string | null;
  reportGeneratedAt: string | null;
}

