import { describe, expect, it, beforeEach } from "vitest";
import { map } from "lodash/fp";
import {
  seedDatabase,
  getTransactionsForUserByObj,
  getTransactionsForUserContacts,
  getAllUsers,
  getAllTransactions,
  getAllPublicTransactions,
  getBankAccountsByUserId,
  createTransaction,
  getTransactionsByUserId,
  updateTransactionById,
  getTransactionById,
  getPublicTransactionsDefaultSort,
  getUserById,
  getBankTransferByTransactionId,
  transactionsWithinDateRange,
  transactionsWithinAmountRange,
  nonContactPublicTransactions,
  debitPayAppBalance,
  creditPayAppBalance,
} from "../../backend/database";

import {
  User,
  Transaction,
  TransactionRequestStatus,
  DefaultPrivacyLevel,
  BankTransferType,
  TransactionPayload,
  TransactionStatus,
} from "../../src/models";
import { getFakeAmount } from "../../src/utils/transactionUtils";
import { totalTransactions, transactionsPerUser } from "../../scripts/seedDataUtils";

describe("Transactions", () => {
  beforeEach(() => {
    seedDatabase();
  });

  it("should retrieve a list of all transactions", () => {
    expect(getAllTransactions().length).toBe(totalTransactions);
  });

  it("should retrieve a list of all public transactions", () => {
    expect(getAllPublicTransactions().length).toBeGreaterThan(transactionsPerUser);
    expect(getAllPublicTransactions().length).toBeLessThan(totalTransactions);
  });

  it("should retrieve a list of transactions for a user (user is receiver)", () => {
    const userToLookup: User = getAllUsers()[0];

    const result: Transaction[] = getTransactionsForUserByObj(userToLookup.id, {
      status: "complete",
    });
    expect(result[0].receiverId).toBe(userToLookup.id);
  });

  it("should retrieve a list of transactions for a user (user is sender)", () => {
    const userToLookup: User = getAllUsers()[0];

    const result: Transaction[] = getTransactionsForUserByObj(userToLookup.id, {});
    expect(result.pop()!.senderId).toBe(userToLookup.id);
  });

  it("should retrieve a list of transactions for a users contacts", () => {
    const userToLookup: User = getAllUsers()[0];
    const result: Transaction[] = getTransactionsForUserContacts(userToLookup.id);

    expect(result.length).toBeGreaterThan(transactionsPerUser);
    expect(result.length).toBeLessThan(totalTransactions);
  });

  it("should retrieve a list of transactions for a users contacts - between date range", () => {
    const userToLookup: User = getAllUsers()[0];
    const result: Transaction[] = getTransactionsForUserContacts(userToLookup.id, {
      dateRangeStart: new Date("Mar 09 2023"),
      dateRangeEnd: new Date("Mar 09 2024"),
    });
    expect(result.length).toBeGreaterThan(1);
  });

  it("should retrieve a list of public transactions, default sort", () => {
    const user: User = getAllUsers()[0];
    const contactsTransactions: Transaction[] = getTransactionsForUserContacts(user.id);
    expect(contactsTransactions.length).toBeGreaterThan(1);
    expect(contactsTransactions.length).toBeLessThan(totalTransactions);

    const response = getPublicTransactionsDefaultSort(user.id);

    expect(response.contactsTransactions.length).toBeGreaterThan(1);
    expect(response.contactsTransactions.length).toBeLessThan(totalTransactions);
    expect(response.publicTransactions.length).toBeGreaterThan(1);
    expect(response.publicTransactions.length).toBeLessThan(totalTransactions);

    const ids = map("id", contactsTransactions);
    expect(ids).toContain(response.contactsTransactions[9].id);
  });

  it("should create a payment", () => {
    const sender: User = getAllUsers()[0];
    const receiver: User = getAllUsers()[1];
    const senderBankAccount = getBankAccountsByUserId(sender.id)[0];

    const paymentDetails: TransactionPayload = {
      source: senderBankAccount.id!,
      senderId: sender.id,
      receiverId: receiver.id,
      description: `Payment: ${sender.id} to ${receiver.id}`,
      amount: getFakeAmount(),
      privacyLevel: DefaultPrivacyLevel.public,
      status: TransactionStatus.pending,
    };

    const result = createTransaction(sender.id, "payment", paymentDetails);
    expect(result.id).toBeDefined();
    expect(result.status).toEqual("complete");
    expect(result.requestStatus).not.toBeDefined();
  });

  it("should create a request", () => {
    const sender: User = getAllUsers()[0];
    const receiver: User = getAllUsers()[1];
    const senderBankAccount = getBankAccountsByUserId(sender.id)[0];

    const requestDetails: TransactionPayload = {
      source: senderBankAccount.id!,
      senderId: sender.id,
      receiverId: receiver.id,
      description: `Request: ${sender.id} to ${receiver.id}`,
      amount: getFakeAmount(),
      privacyLevel: DefaultPrivacyLevel.public,
      status: TransactionStatus.pending,
    };

    const result = createTransaction(sender.id, "request", requestDetails);
    expect(result.id).toBeDefined();
    expect(result.status).toEqual("pending");
    expect(result.requestStatus).toEqual("pending");
  });

  it("should create a payment and find it in the personal transactions", () => {
    const sender: User = getAllUsers()[0];
    const receiver: User = getAllUsers()[1];
    const senderBankAccount = getBankAccountsByUserId(sender.id)[0];

    const paymentDetails: TransactionPayload = {
      source: senderBankAccount.id!,
      senderId: sender.id,
      receiverId: receiver.id,
      description: `Payment: ${sender.id} to ${receiver.id}`,
      amount: getFakeAmount(),
      privacyLevel: DefaultPrivacyLevel.private,
      status: TransactionStatus.pending,
    };

    const payment = createTransaction(sender.id, "payment", paymentDetails);
    expect(payment.id).toBeDefined();

    const personalTransactions: Transaction[] = getTransactionsForUserByObj(sender.id, {});
    const ids = map("id", personalTransactions);
    expect(ids).toContain(payment.id);
  });

  it("should reject (update) a transaction", () => {
    const user: User = getAllUsers()[0];

    const transactions = getTransactionsByUserId(user.id);
    expect(transactions.length).toBeGreaterThanOrEqual(transactionsPerUser);

    const transaction = transactions[0];
    expect(transaction.requestStatus).not.toEqual("rejected");

    const edits: Partial<Transaction> = {
      requestStatus: TransactionRequestStatus.rejected,
    };
    updateTransactionById(transaction.id, edits);

    const updatedTransaction = getTransactionById(transaction.id);
    expect(updatedTransaction.requestStatus).toEqual("rejected");
  });

  it("should accept (update) a transaction", () => {
    const user: User = getAllUsers()[0];

    const transactions = getTransactionsByUserId(user.id);
    expect(transactions.length).toBeGreaterThanOrEqual(transactionsPerUser);

    const transaction = transactions[0];
    expect(transaction.requestStatus).not.toEqual("accepted");

    const edits: Partial<Transaction> = {
      requestStatus: TransactionRequestStatus.accepted,
    };
    updateTransactionById(transaction.id, edits);

    const updatedTransaction = getTransactionById(transaction.id);
    expect(updatedTransaction.requestStatus).toEqual("accepted");
  });

  it("should add additional fields (e.g. retreiverName, senderName, etc) to a list of transactions for a user for API response", () => {
    const userToLookup: User = getAllUsers()[0];

    const result = getPublicTransactionsDefaultSort(userToLookup.id);

    const transaction = result.publicTransactions[0];
    const { receiverId, senderId, receiverName, senderName } = transaction;
    const receiver = getUserById(receiverId);
    const sender = getUserById(senderId);

    expect(receiverName).toBe(`${receiver.firstName} ${receiver.lastName}`);
    expect(senderName).toBe(`${sender.firstName} ${sender.lastName}`);
    expect(transaction.likes).toBeDefined();
    expect(transaction.comments).toBeDefined();
  });

  it.skip("should create a payment and withdrawal (bank transfer) for remaining balance", () => {
    const sender: User = getAllUsers()[0];
    const receiver: User = getAllUsers()[1];
    const senderBankAccount = getBankAccountsByUserId(sender.id)[0];
    const firstPaymentAmount = 1000;
    const secondPaymentAmount = 500;

    const receiverTransactions = getTransactionsByUserId(receiver.id);
    expect(receiverTransactions.length).toBeGreaterThan(1);

    console.log("sender balance:", sender.balance + 1000);
    const paymentDetails: TransactionPayload = {
      source: senderBankAccount.id!,
      senderId: sender.id,
      receiverId: receiver.id,
      description: `Payment: ${sender.id} to ${receiver.id}`,
      amount: sender.balance + firstPaymentAmount,
      privacyLevel: DefaultPrivacyLevel.public,
      status: TransactionStatus.pending,
    };

    const transaction = createTransaction(sender.id, "payment", paymentDetails);
    expect(transaction.id).toBeDefined();
    expect(transaction.status).toEqual("complete");
    expect(transaction.requestStatus).not.toBeDefined();

    const updatedSender: User = getAllUsers()[0];
    expect(updatedSender.balance).toBe(0);

    const withdrawal = getBankTransferByTransactionId(transaction.id);
    expect(withdrawal.type).toBe(BankTransferType.withdrawal);
    expect(withdrawal.amount).toBe(firstPaymentAmount);

    // second transaction - $500
    const secondPaymentDetails: TransactionPayload = {
      source: senderBankAccount.id!,
      senderId: sender.id,
      receiverId: receiver.id,
      description: `Payment: ${sender.id} to ${receiver.id}`,
      amount: secondPaymentAmount,
      privacyLevel: DefaultPrivacyLevel.public,
      status: TransactionStatus.pending,
    };
    const secondTransaction = createTransaction(sender.id, "payment", secondPaymentDetails);
    expect(secondTransaction.id).toBeDefined();
    expect(secondTransaction.status).toEqual("complete");
    expect(secondTransaction.requestStatus).not.toBeDefined();

    const secondUpdatedSender: User = getAllUsers()[0];
    expect(secondUpdatedSender.balance).toBe(0);

    const secondWithdrawal = getBankTransferByTransactionId(secondTransaction.id);
    expect(secondWithdrawal.type).toBe(BankTransferType.withdrawal);
    expect(secondWithdrawal.amount).toBe(secondPaymentAmount);

    // Verify Deposit Transactions for Receiver
    const updatedReceiverTransactions = getTransactionsByUserId(receiver.id);

    expect(updatedReceiverTransactions.length).toBe(receiverTransactions.length + 2);

    // Verify Receiver's Updated App Balance
    const updatedReceiver: User = getAllUsers()[1];
    expect(updatedReceiver.balance).toBe(
      receiver.balance + firstPaymentAmount + secondPaymentAmount
    );
  });

  it.skip("should create a request and withdrawal (bank transfer) for remaining balance", () => {
    const sender: User = getAllUsers()[0];
    const receiver: User = getAllUsers()[1];
    const senderBankAccount = getBankAccountsByUserId(sender.id)[0];
    const requestAmount = 100;

    const receiverTransactions = getTransactionsByUserId(receiver.id);
    expect(receiverTransactions.length).toBeGreaterThan(1);

    const requestDetails: TransactionPayload = {
      source: senderBankAccount.id!,
      senderId: sender.id,
      receiverId: receiver.id,
      description: `Request: ${sender.id} to ${receiver.id}`,
      amount: requestAmount,
      privacyLevel: DefaultPrivacyLevel.public,
      status: TransactionStatus.pending,
    };

    const transaction = createTransaction(sender.id, "request", requestDetails);
    expect(transaction.id).toBeDefined();
    expect(transaction.status).toEqual("pending");
    expect(transaction.requestStatus).toBe(TransactionRequestStatus.pending);

    const edits: Partial<Transaction> = {
      requestStatus: TransactionRequestStatus.accepted,
    };
    updateTransactionById(transaction.id, edits);

    const updatedTransaction = getTransactionById(transaction.id);
    expect(updatedTransaction.requestStatus).toEqual("accepted");

    const updatedReceiver: User = getAllUsers()[1];
    expect(updatedReceiver.balance).toBe(receiver.balance + requestAmount);

    // Verify Deposit Transactions for Sender
    const updatedSenderTransactions = getTransactionsByUserId(sender.id);

    expect(updatedSenderTransactions.length).toBe(receiverTransactions.length + 2);

    // Verify Sender's Updated App Balance
    const updatedSender: User = getAllUsers()[0];
    expect(updatedSender.balance).toBe(sender.balance - requestAmount);
  });

  describe("transactionsWithinDateRange", () => {
    it("should filter transactions within a date range", () => {
      const allTransactions = getAllTransactions();
      const dateRangeStart = new Date("2020-01-01");
      const dateRangeEnd = new Date("2025-12-31");

      const result = transactionsWithinDateRange(
        dateRangeStart.toISOString(),
        dateRangeEnd.toISOString(),
        allTransactions
      );

      expect(result.length).toBeGreaterThan(0);
      result.forEach((transaction) => {
        const transactionDate = new Date(transaction.createdAt);
        expect(transactionDate >= dateRangeStart).toBe(true);
        expect(transactionDate <= dateRangeEnd).toBe(true);
      });
    });

    it("should return all transactions when no date range is provided", () => {
      const allTransactions = getAllTransactions();

      const result = transactionsWithinDateRange("", "", allTransactions);

      expect(result.length).toBe(allTransactions.length);
    });

    it("should return empty array when date range excludes all transactions", () => {
      const allTransactions = getAllTransactions();
      const dateRangeStart = new Date("2030-01-01");
      const dateRangeEnd = new Date("2030-12-31");

      const result = transactionsWithinDateRange(
        dateRangeStart.toISOString(),
        dateRangeEnd.toISOString(),
        allTransactions
      );

      expect(result.length).toBe(0);
    });

    it("should handle edge case with same start and end date", () => {
      const allTransactions = getAllTransactions();
      const sameDate = new Date();

      const result = transactionsWithinDateRange(
        sameDate.toISOString(),
        sameDate.toISOString(),
        allTransactions
      );

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("transactionsWithinAmountRange", () => {
    it("should filter transactions within an amount range", () => {
      const allTransactions = getAllTransactions();
      const amountMin = 100;
      const amountMax = 50000;

      const result = transactionsWithinAmountRange(amountMin, amountMax, allTransactions);

      expect(result.length).toBeGreaterThan(0);
      result.forEach((transaction) => {
        expect(transaction.amount >= amountMin).toBe(true);
        expect(transaction.amount < amountMax).toBe(true);
      });
    });

    it("should return all transactions when no amount range is provided", () => {
      const allTransactions = getAllTransactions();

      const result = transactionsWithinAmountRange(0, 0, allTransactions);

      expect(result.length).toBe(allTransactions.length);
    });

    it("should return empty array when amount range excludes all transactions", () => {
      const allTransactions = getAllTransactions();
      const amountMin = 9999999;
      const amountMax = 99999999;

      const result = transactionsWithinAmountRange(amountMin, amountMax, allTransactions);

      expect(result.length).toBe(0);
    });

    it("should handle boundary conditions correctly", () => {
      const allTransactions = getAllTransactions();
      const amountMin = 1;
      const amountMax = 100;

      const result = transactionsWithinAmountRange(amountMin, amountMax, allTransactions);

      expect(Array.isArray(result)).toBe(true);
      result.forEach((transaction) => {
        expect(transaction.amount >= amountMin).toBe(true);
        expect(transaction.amount < amountMax).toBe(true);
      });
    });
  });

  describe("nonContactPublicTransactions", () => {
    it("should retrieve public transactions excluding user's contacts", () => {
      const user: User = getAllUsers()[0];

      const result = nonContactPublicTransactions(user.id);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);

      const contactTransactions = getTransactionsForUserContacts(user.id);
      const contactTransactionIds = map("id", contactTransactions);

      result.forEach((transaction) => {
        expect(contactTransactionIds.includes(transaction.id)).toBe(false);
        expect(transaction.privacyLevel).toBe(DefaultPrivacyLevel.public);
      });
    });

    it("should only return public transactions", () => {
      const user: User = getAllUsers()[0];

      const result = nonContactPublicTransactions(user.id);

      result.forEach((transaction) => {
        expect(transaction.privacyLevel).toBe(DefaultPrivacyLevel.public);
      });
    });

    it("should not include transactions from user's contacts", () => {
      const user: User = getAllUsers()[0];

      const result = nonContactPublicTransactions(user.id);
      const contactTransactions = getTransactionsForUserContacts(user.id);
      const contactTransactionIds = map("id", contactTransactions);

      result.forEach((transaction) => {
        expect(contactTransactionIds.includes(transaction.id)).toBe(false);
      });
    });
  });

  describe("debitPayAppBalance and creditPayAppBalance", () => {
    it("should debit sender's balance when payment is made", () => {
      const sender: User = getAllUsers()[0];
      const receiver: User = getAllUsers()[1];
      const senderBankAccount = getBankAccountsByUserId(sender.id)[0];
      const originalBalance = sender.balance;
      const paymentAmount = 50;

      const paymentDetails: TransactionPayload = {
        source: senderBankAccount.id!,
        senderId: sender.id,
        receiverId: receiver.id,
        description: `Payment: ${sender.id} to ${receiver.id}`,
        amount: paymentAmount,
        privacyLevel: DefaultPrivacyLevel.public,
        status: TransactionStatus.pending,
      };

      const transaction = createTransaction(sender.id, "payment", paymentDetails);

      const updatedSender = getUserById(sender.id);
      expect(updatedSender.balance).toBe(originalBalance - paymentAmount * 100);
    });

    it("should credit receiver's balance when payment is received", () => {
      const sender: User = getAllUsers()[0];
      const receiver: User = getAllUsers()[1];
      const senderBankAccount = getBankAccountsByUserId(sender.id)[0];
      const originalReceiverBalance = receiver.balance;
      const paymentAmount = 50;

      const paymentDetails: TransactionPayload = {
        source: senderBankAccount.id!,
        senderId: sender.id,
        receiverId: receiver.id,
        description: `Payment: ${sender.id} to ${receiver.id}`,
        amount: paymentAmount,
        privacyLevel: DefaultPrivacyLevel.public,
        status: TransactionStatus.pending,
      };

      const transaction = createTransaction(sender.id, "payment", paymentDetails);

      const updatedReceiver = getUserById(receiver.id);
      expect(updatedReceiver.balance).toBe(originalReceiverBalance + paymentAmount * 100);
    });

    it("should handle balance operations correctly for small amounts", () => {
      const sender: User = getAllUsers()[0];
      const receiver: User = getAllUsers()[1];
      const senderBankAccount = getBankAccountsByUserId(sender.id)[0];
      const originalSenderBalance = sender.balance;
      const originalReceiverBalance = receiver.balance;
      const paymentAmount = 1;

      const paymentDetails: TransactionPayload = {
        source: senderBankAccount.id!,
        senderId: sender.id,
        receiverId: receiver.id,
        description: `Small payment: ${sender.id} to ${receiver.id}`,
        amount: paymentAmount,
        privacyLevel: DefaultPrivacyLevel.public,
        status: TransactionStatus.pending,
      };

      const transaction = createTransaction(sender.id, "payment", paymentDetails);

      const updatedSender = getUserById(sender.id);
      const updatedReceiver = getUserById(receiver.id);

      expect(updatedSender.balance).toBe(originalSenderBalance - paymentAmount * 100);
      expect(updatedReceiver.balance).toBe(originalReceiverBalance + paymentAmount * 100);
    });
  });
});
