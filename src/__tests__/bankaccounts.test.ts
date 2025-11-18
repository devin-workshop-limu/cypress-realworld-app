import { describe, expect, it, beforeEach } from "vitest";
import { faker } from "@faker-js/faker";
import {
  getBankAccountById,
  getBankAccountsByUserId,
  getRandomUser,
  seedDatabase,
  createBankAccountForUser,
  removeBankAccountById,
  getBankTransferByTransactionId,
  getBankTransfersByUserId,
  createBankTransfer,
  getAllUsers,
  createTransaction,
} from "../../backend/database";
import { User } from "../../src/models/user";
import { BankAccount } from "../../src/models/bankaccount";
import {
  BankTransferType,
  BankTransferPayload,
  DefaultPrivacyLevel,
  TransactionStatus,
  TransactionPayload,
} from "../../src/models";
describe("BankAccounts", () => {
  beforeEach(() => {
    seedDatabase();
  });

  it("should retrieve a list of bank accounts for a user", () => {
    const userToLookup: User = getRandomUser();

    const result = getBankAccountsByUserId(userToLookup.id);
    expect(result[0].userId).toBe(userToLookup.id);
  });

  it("should retrieve a bank accounts by id", () => {
    const userToLookup: User = getRandomUser();

    const accounts = getBankAccountsByUserId(userToLookup.id);
    const bankAccountId = accounts[0].id;

    const account = getBankAccountById(bankAccountId);

    expect(account.id).toEqual(bankAccountId);
  });

  it("should create a bank account for user", () => {
    const user: User = getRandomUser();
    const accountNumber = faker.finance.account(10);

    const accountDetails: Partial<BankAccount> = {
      bankName: `${faker.company.companyName()} Bank`,
      accountNumber,
      routingNumber: faker.finance.account(9),
    };
    const result = createBankAccountForUser(user.id, accountDetails);
    expect(result.userId).toBe(user.id);
  });

  it("should delete a bank account", () => {
    const userToLookup: User = getRandomUser();

    const accounts = getBankAccountsByUserId(userToLookup.id);
    const bankAccountId = accounts[0].id;

    removeBankAccountById(bankAccountId);

    const updatedBankAccounts = getBankAccountsByUserId(userToLookup.id);
    expect(updatedBankAccounts[0].isDeleted).toBe(true);
  });

  describe("Bank Transfers", () => {
    it("should create a bank transfer withdrawal", () => {
      const user: User = getRandomUser();
      const bankAccount = getBankAccountsByUserId(user.id)[0];

      const bankTransferDetails: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: 1000,
        type: BankTransferType.withdrawal,
        transactionId: "test-transaction-id",
      };

      const result = createBankTransfer(bankTransferDetails);

      expect(result.id).toBeDefined();
      expect(result.uuid).toBeDefined();
      expect(result.userId).toBe(user.id);
      expect(result.source).toBe(bankAccount.id);
      expect(result.amount).toBe(1000);
      expect(result.type).toBe(BankTransferType.withdrawal);
      expect(result.transactionId).toBe("test-transaction-id");
      expect(result.createdAt).toBeDefined();
      expect(result.modifiedAt).toBeDefined();
    });

    it("should create a bank transfer deposit", () => {
      const user: User = getRandomUser();
      const bankAccount = getBankAccountsByUserId(user.id)[0];

      const bankTransferDetails: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: 2000,
        type: BankTransferType.deposit,
        transactionId: "test-transaction-id-2",
      };

      const result = createBankTransfer(bankTransferDetails);

      expect(result.id).toBeDefined();
      expect(result.uuid).toBeDefined();
      expect(result.userId).toBe(user.id);
      expect(result.source).toBe(bankAccount.id);
      expect(result.amount).toBe(2000);
      expect(result.type).toBe(BankTransferType.deposit);
      expect(result.transactionId).toBe("test-transaction-id-2");
    });

    it("should retrieve bank transfers by user id", () => {
      const user: User = getRandomUser();
      const bankAccount = getBankAccountsByUserId(user.id)[0];

      const bankTransferDetails1: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: 500,
        type: BankTransferType.withdrawal,
        transactionId: "test-transaction-1",
      };

      const bankTransferDetails2: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: 750,
        type: BankTransferType.deposit,
        transactionId: "test-transaction-2",
      };

      createBankTransfer(bankTransferDetails1);
      createBankTransfer(bankTransferDetails2);

      const result = getBankTransfersByUserId(user.id);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(2);
      expect(result.some((transfer) => transfer.transactionId === "test-transaction-1")).toBe(true);
      expect(result.some((transfer) => transfer.transactionId === "test-transaction-2")).toBe(true);
    });

    it("should retrieve bank transfer by transaction id", () => {
      const user: User = getRandomUser();
      const bankAccount = getBankAccountsByUserId(user.id)[0];
      const transactionId = "unique-transaction-id-123";

      const bankTransferDetails: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: 1500,
        type: BankTransferType.withdrawal,
        transactionId: transactionId,
      };

      const createdTransfer = createBankTransfer(bankTransferDetails);

      const result = getBankTransferByTransactionId(transactionId);

      expect(result).toBeDefined();
      expect(result.id).toBe(createdTransfer.id);
      expect(result.transactionId).toBe(transactionId);
      expect(result.amount).toBe(1500);
      expect(result.type).toBe(BankTransferType.withdrawal);
    });

    it("should create unique id and uuid for each bank transfer", () => {
      const user: User = getRandomUser();
      const bankAccount = getBankAccountsByUserId(user.id)[0];

      const bankTransferDetails1: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: 100,
        type: BankTransferType.withdrawal,
        transactionId: "transaction-1",
      };

      const bankTransferDetails2: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: 200,
        type: BankTransferType.deposit,
        transactionId: "transaction-2",
      };

      const transfer1 = createBankTransfer(bankTransferDetails1);
      const transfer2 = createBankTransfer(bankTransferDetails2);

      expect(transfer1.id).not.toBe(transfer2.id);
      expect(transfer1.uuid).not.toBe(transfer2.uuid);
    });

    it("should handle bank transfers with different amounts", () => {
      const user: User = getRandomUser();
      const bankAccount = getBankAccountsByUserId(user.id)[0];

      const smallAmount = 1;
      const largeAmount = 999999;

      const smallTransferDetails: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: smallAmount,
        type: BankTransferType.withdrawal,
        transactionId: "small-transaction",
      };

      const largeTransferDetails: BankTransferPayload = {
        userId: user.id,
        source: bankAccount.id!,
        amount: largeAmount,
        type: BankTransferType.deposit,
        transactionId: "large-transaction",
      };

      const smallTransfer = createBankTransfer(smallTransferDetails);
      const largeTransfer = createBankTransfer(largeTransferDetails);

      expect(smallTransfer.amount).toBe(smallAmount);
      expect(largeTransfer.amount).toBe(largeAmount);
    });
  });
});
