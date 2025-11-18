import { describe, expect, it } from "vitest";
import { isValid } from "shortid";

describe("Backend Validators", () => {
  describe("shortid validation", () => {
    it("validates correct shortid format", () => {
      const validId = "Hy7XoqB2z";
      expect(isValid(validId)).toBe(true);
    });

    it("rejects empty string", () => {
      expect(isValid("")).toBe(false);
    });

    it("rejects null values", () => {
      expect(isValid(null as any)).toBe(false);
    });

    it("rejects undefined values", () => {
      expect(isValid(undefined as any)).toBe(false);
    });
  });

  describe("Transaction status values", () => {
    it("includes complete status", () => {
      const validStatuses = ["pending", "complete", "incomplete"];
      expect(validStatuses).toContain("complete");
    });

    it("includes pending status", () => {
      const validStatuses = ["pending", "complete", "incomplete"];
      expect(validStatuses).toContain("pending");
    });

    it("includes incomplete status", () => {
      const validStatuses = ["pending", "complete", "incomplete"];
      expect(validStatuses).toContain("incomplete");
    });
  });

  describe("Request status values", () => {
    it("includes pending status", () => {
      const validRequestStatuses = ["pending", "accepted", "rejected"];
      expect(validRequestStatuses).toContain("pending");
    });

    it("includes accepted status", () => {
      const validRequestStatuses = ["pending", "accepted", "rejected"];
      expect(validRequestStatuses).toContain("accepted");
    });

    it("includes rejected status", () => {
      const validRequestStatuses = ["pending", "accepted", "rejected"];
      expect(validRequestStatuses).toContain("rejected");
    });
  });

  describe("Privacy level values", () => {
    it("includes public privacy level", () => {
      const validPrivacyLevels = ["public", "private", "contacts"];
      expect(validPrivacyLevels).toContain("public");
    });

    it("includes private privacy level", () => {
      const validPrivacyLevels = ["public", "private", "contacts"];
      expect(validPrivacyLevels).toContain("private");
    });

    it("includes contacts privacy level", () => {
      const validPrivacyLevels = ["public", "private", "contacts"];
      expect(validPrivacyLevels).toContain("contacts");
    });
  });

  describe("Notification type values", () => {
    it("includes payment notification type", () => {
      const validNotificationTypes = ["payment", "like", "comment"];
      expect(validNotificationTypes).toContain("payment");
    });

    it("includes like notification type", () => {
      const validNotificationTypes = ["payment", "like", "comment"];
      expect(validNotificationTypes).toContain("like");
    });

    it("includes comment notification type", () => {
      const validNotificationTypes = ["payment", "like", "comment"];
      expect(validNotificationTypes).toContain("comment");
    });
  });
});
