import { describe, expect, test } from "vitest";
import {
  hasSufficientFunds,
  getChargeAmount,
  getTransferAmount,
  getPayAppCreditedAmount,
  formatFullName,
  hasDateQueryFields,
  getDateQueryFields,
  omitDateQueryFields,
  hasAmountQueryFields,
  getAmountQueryFields,
  omitAmountQueryFields,
  getPaginatedItems,
  isPayment,
  isPendingRequestTransaction,
  isAcceptedRequestTransaction,
  isRejectedRequestTransaction,
  isCommentNotification,
  isLikeNotification,
  isPaymentNotification,
} from "../transactionUtils";
import { faker } from "@faker-js/faker";
import {
  Transaction,
  User,
  TransactionRequestStatus,
  DefaultPrivacyLevel,
  TransactionStatus,
  NotificationType,
  PaymentNotificationStatus,
} from "../../models";
import shortid from "shortid";

const createFakeUser = (balance: number = 10000): User => ({
  id: shortid(),
  uuid: faker.datatype.uuid(),
  firstName: faker.name.firstName(),
  lastName: faker.name.lastName(),
  username: faker.internet.userName(),
  password: "password123",
  email: faker.internet.email(),
  phoneNumber: faker.phone.phoneNumber(),
  avatar: faker.internet.avatar(),
  defaultPrivacyLevel: DefaultPrivacyLevel.public,
  balance,
  createdAt: faker.date.past(),
  modifiedAt: faker.date.recent(),
});

const createFakeTransaction = (
  amount: number = 5000,
  requestStatus?: TransactionRequestStatus
): Transaction => ({
  id: shortid(),
  uuid: faker.datatype.uuid(),
  source: shortid(),
  amount,
  description: "Test transaction",
  privacyLevel: DefaultPrivacyLevel.public,
  receiverId: shortid(),
  senderId: shortid(),
  balanceAtCompletion: 0,
  status: TransactionStatus.pending,
  requestStatus,
  requestResolvedAt: faker.date.future(),
  createdAt: faker.date.past(),
  modifiedAt: faker.date.recent(),
});

describe("Transaction Utils - Extended", () => {
  describe("Balance and Amount Functions", () => {
    test("hasSufficientFunds returns true when user has enough balance", () => {
      const user = createFakeUser(10000);
      const transaction = createFakeTransaction(5000);
      expect(hasSufficientFunds(user, transaction)).toBe(true);
    });

    test("hasSufficientFunds returns false when user has insufficient balance", () => {
      const user = createFakeUser(3000);
      const transaction = createFakeTransaction(5000);
      expect(hasSufficientFunds(user, transaction)).toBe(false);
    });

    test("getChargeAmount returns correct charge amount", () => {
      const user = createFakeUser(10000);
      const transaction = createFakeTransaction(3000);
      const chargeAmount = getChargeAmount(user, transaction);
      expect(chargeAmount).toBe(7000);
    });

    test("getTransferAmount returns correct transfer amount", () => {
      const user = createFakeUser(10000);
      const transaction = createFakeTransaction(3000);
      const transferAmount = getTransferAmount(user, transaction);
      expect(transferAmount).toBe(7000);
    });

    test("getPayAppCreditedAmount returns correct credited amount", () => {
      const user = createFakeUser(10000);
      const transaction = createFakeTransaction(3000);
      const creditedAmount = getPayAppCreditedAmount(user, transaction);
      expect(creditedAmount).toBe(13000);
    });
  });

  describe("User Functions", () => {
    test("formatFullName returns correctly formatted name", () => {
      const user = createFakeUser();
      user.firstName = "John";
      user.lastName = "Doe";
      expect(formatFullName(user)).toBe("John Doe");
    });

    test("formatFullName handles names with spaces", () => {
      const user = createFakeUser();
      user.firstName = "Mary Jane";
      user.lastName = "Watson";
      expect(formatFullName(user)).toBe("Mary Jane Watson");
    });
  });

  describe("Transaction Type Checks", () => {
    test("isPayment returns true for payment transactions", () => {
      const transaction = createFakeTransaction();
      expect(isPayment(transaction)).toBe(true);
    });

    test("isPayment returns false for request transactions", () => {
      const transaction = createFakeTransaction(5000, TransactionRequestStatus.pending);
      expect(isPayment(transaction)).toBe(false);
    });

    test("isPendingRequestTransaction returns true for pending requests", () => {
      const transaction = createFakeTransaction(5000, TransactionRequestStatus.pending);
      expect(isPendingRequestTransaction(transaction)).toBe(true);
    });

    test("isPendingRequestTransaction returns false for non-pending requests", () => {
      const transaction = createFakeTransaction(5000, TransactionRequestStatus.accepted);
      expect(isPendingRequestTransaction(transaction)).toBe(false);
    });

    test("isAcceptedRequestTransaction returns true for accepted requests", () => {
      const transaction = createFakeTransaction(5000, TransactionRequestStatus.accepted);
      expect(isAcceptedRequestTransaction(transaction)).toBe(true);
    });

    test("isRejectedRequestTransaction returns true for rejected requests", () => {
      const transaction = createFakeTransaction(5000, TransactionRequestStatus.rejected);
      expect(isRejectedRequestTransaction(transaction)).toBe(true);
    });
  });

  describe("Query Field Functions", () => {
    test("hasDateQueryFields returns true when both date fields present", () => {
      const query = {
        dateRangeStart: new Date().toString(),
        dateRangeEnd: new Date().toString(),
      };
      expect(hasDateQueryFields(query)).toBe(true);
    });

    test("hasDateQueryFields returns false when date fields missing", () => {
      const query = { status: TransactionStatus.complete };
      expect(hasDateQueryFields(query)).toBe(false);
    });

    test("getDateQueryFields extracts date fields", () => {
      const startDate = new Date().toString();
      const endDate = new Date().toString();
      const query = {
        dateRangeStart: startDate,
        dateRangeEnd: endDate,
        status: TransactionStatus.complete,
      };
      const dateFields = getDateQueryFields(query);
      expect(dateFields).toEqual({
        dateRangeStart: startDate,
        dateRangeEnd: endDate,
      });
    });

    test("omitDateQueryFields removes date fields", () => {
      const query = {
        dateRangeStart: new Date().toString(),
        dateRangeEnd: new Date().toString(),
        status: TransactionStatus.complete,
      };
      const result = omitDateQueryFields(query);
      expect(result).toEqual({ status: TransactionStatus.complete });
    });

    test("hasAmountQueryFields returns true when both amount fields present", () => {
      const query = { amountMin: 100, amountMax: 1000 };
      expect(hasAmountQueryFields(query)).toBe(true);
    });

    test("hasAmountQueryFields returns false when amount fields missing", () => {
      const query = { status: TransactionStatus.complete };
      expect(hasAmountQueryFields(query)).toBe(false);
    });

    test("getAmountQueryFields extracts amount fields", () => {
      const query = {
        amountMin: 100,
        amountMax: 1000,
        status: TransactionStatus.complete,
      };
      const amountFields = getAmountQueryFields(query);
      expect(amountFields).toEqual({ amountMin: 100, amountMax: 1000 });
    });

    test("omitAmountQueryFields removes amount fields", () => {
      const query = {
        amountMin: 100,
        amountMax: 1000,
        status: TransactionStatus.complete,
      };
      const result = omitAmountQueryFields(query);
      expect(result).toEqual({ status: TransactionStatus.complete });
    });
  });

  describe("Pagination Functions", () => {
    test("getPaginatedItems returns correct page of items", () => {
      const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = getPaginatedItems(1, 3, items);
      expect(result.data).toEqual([1, 2, 3]);
      expect(result.totalPages).toBe(4);
    });

    test("getPaginatedItems returns correct second page", () => {
      const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = getPaginatedItems(2, 3, items);
      expect(result.data).toEqual([4, 5, 6]);
      expect(result.totalPages).toBe(4);
    });

    test("getPaginatedItems handles last page correctly", () => {
      const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = getPaginatedItems(4, 3, items);
      expect(result.data).toEqual([10]);
      expect(result.totalPages).toBe(4);
    });

    test("getPaginatedItems handles empty array", () => {
      const items: number[] = [];
      const result = getPaginatedItems(1, 3, items);
      expect(result.data).toEqual([]);
      expect(result.totalPages).toBe(0);
    });
  });

  describe("Notification Type Checks", () => {
    test("isCommentNotification returns true for comment notifications", () => {
      const notification: NotificationType = {
        id: shortid(),
        uuid: faker.datatype.uuid(),
        userId: shortid(),
        transactionId: shortid(),
        commentId: shortid(),
        isRead: false,
        createdAt: new Date(),
        modifiedAt: new Date(),
      };
      expect(isCommentNotification(notification)).toBe(true);
    });

    test("isLikeNotification returns true for like notifications", () => {
      const notification: NotificationType = {
        id: shortid(),
        uuid: faker.datatype.uuid(),
        userId: shortid(),
        transactionId: shortid(),
        likeId: shortid(),
        isRead: false,
        createdAt: new Date(),
        modifiedAt: new Date(),
      };
      expect(isLikeNotification(notification)).toBe(true);
    });

    test("isPaymentNotification returns true for payment notifications", () => {
      const notification: NotificationType = {
        id: shortid(),
        uuid: faker.datatype.uuid(),
        userId: shortid(),
        transactionId: shortid(),
        status: PaymentNotificationStatus.received,
        isRead: false,
        createdAt: new Date(),
        modifiedAt: new Date(),
      };
      expect(isPaymentNotification(notification)).toBe(true);
    });
  });
});
