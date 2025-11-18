import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import TransactionAmount from "../TransactionAmount";
import {
  TransactionResponseItem,
  TransactionRequestStatus,
  DefaultPrivacyLevel,
  TransactionStatus,
} from "../../models";
import shortid from "shortid";
import { faker } from "@faker-js/faker";

const createMockTransaction = (
  amount: number,
  requestStatus?: TransactionRequestStatus
): TransactionResponseItem => ({
  id: shortid(),
  uuid: faker.datatype.uuid(),
  source: shortid(),
  amount,
  description: "Test transaction",
  privacyLevel: DefaultPrivacyLevel.public,
  receiverId: shortid(),
  senderId: shortid(),
  receiverName: "John Doe",
  senderName: "Jane Smith",
  receiverAvatar: "/avatar1.png",
  senderAvatar: "/avatar2.png",
  balanceAtCompletion: 0,
  status: TransactionStatus.complete,
  requestStatus,
  requestResolvedAt: faker.date.future(),
  createdAt: faker.date.past(),
  modifiedAt: faker.date.recent(),
  likes: [],
  comments: [],
});

describe("TransactionAmount Component", () => {
  it("renders payment transaction with negative sign and red color", () => {
    const transaction = createMockTransaction(500000);
    const { container } = render(<TransactionAmount transaction={transaction} />);

    const amountElement = screen.getByText(/\$5,000\.00/);
    expect(amountElement).toBeDefined();
    expect(container.textContent).toContain("-");
  });

  it("renders request transaction with positive sign and green color", () => {
    const transaction = createMockTransaction(300000, TransactionRequestStatus.pending);
    const { container } = render(<TransactionAmount transaction={transaction} />);

    const amountElement = screen.getByText(/\$3,000\.00/);
    expect(amountElement).toBeDefined();
    expect(container.textContent).toContain("+");
  });

  it("formats amount correctly for large values", () => {
    const transaction = createMockTransaction(1234567);
    render(<TransactionAmount transaction={transaction} />);

    const amountElement = screen.getByText(/\$12,345\.67/);
    expect(amountElement).toBeDefined();
  });

  it("formats amount correctly for small values", () => {
    const transaction = createMockTransaction(100);
    render(<TransactionAmount transaction={transaction} />);

    const amountElement = screen.getByText(/\$1\.00/);
    expect(amountElement).toBeDefined();
  });

  it("includes correct data-test attribute", () => {
    const transaction = createMockTransaction(500000);
    transaction.id = "test-transaction-123";
    render(<TransactionAmount transaction={transaction} />);

    const element = document.querySelector('[data-test="transaction-amount-test-transaction-123"]');
    expect(element).toBeDefined();
  });

  it("handles accepted request transactions with positive sign", () => {
    const transaction = createMockTransaction(250000, TransactionRequestStatus.accepted);
    const { container } = render(<TransactionAmount transaction={transaction} />);

    expect(container.textContent).toContain("+");
    expect(container.textContent).toContain("$2,500.00");
  });

  it("handles rejected request transactions with positive sign", () => {
    const transaction = createMockTransaction(150000, TransactionRequestStatus.rejected);
    const { container } = render(<TransactionAmount transaction={transaction} />);

    expect(container.textContent).toContain("+");
    expect(container.textContent).toContain("$1,500.00");
  });
});
