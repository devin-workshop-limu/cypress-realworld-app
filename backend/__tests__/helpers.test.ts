import { describe, expect, it, vi } from "vitest";
import { Request, Response, NextFunction } from "express";
import { ensureAuthenticated, validateMiddleware } from "../helpers";
import { validationResult } from "express-validator";

vi.mock("express-validator", () => ({
  validationResult: vi.fn(),
}));

describe("Backend Helpers", () => {
  describe("ensureAuthenticated", () => {
    it("calls next() when user is authenticated", () => {
      const req = {
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: { id: "test-user-123" },
      } as unknown as Request;
      const res = {} as Response;
      const next = vi.fn() as unknown as NextFunction;

      ensureAuthenticated(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.isAuthenticated).toHaveBeenCalled();
    });

    it("maps sub to id when user has sub property", () => {
      const req = {
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: { sub: "auth0-user-123" },
      } as unknown as Request;
      const res = {} as Response;
      const next = vi.fn() as unknown as NextFunction;

      ensureAuthenticated(req, res, next);

      expect(next).toHaveBeenCalled();
      expect((req.user as any).id).toBe("auth0-user-123");
    });

    it("returns 401 when user is not authenticated", () => {
      const req = {
        isAuthenticated: vi.fn().mockReturnValue(false),
      } as unknown as Request;
      const res = {
        status: vi.fn().mockReturnThis(),
        send: vi.fn(),
      } as unknown as Response;
      const next = vi.fn() as unknown as NextFunction;

      ensureAuthenticated(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.send).toHaveBeenCalledWith({ error: "Unauthorized" });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("validateMiddleware", () => {
    it("calls next() when validation passes", async () => {
      const mockValidation = {
        run: vi.fn().mockResolvedValue(undefined),
      };
      const validations = [mockValidation];

      vi.mocked(validationResult).mockReturnValue({
        isEmpty: () => true,
        array: () => [],
      } as any);

      const req = {} as Request;
      const res = {} as Response;
      const next = vi.fn() as unknown as NextFunction;

      const middleware = validateMiddleware(validations);
      await middleware(req, res, next);

      expect(mockValidation.run).toHaveBeenCalledWith(req);
      expect(next).toHaveBeenCalled();
    });

    it("returns 422 with errors when validation fails", async () => {
      const mockValidation = {
        run: vi.fn().mockResolvedValue(undefined),
      };
      const validations = [mockValidation];

      const mockErrors = [
        { msg: "Invalid field", param: "username" },
        { msg: "Required field", param: "password" },
      ];

      vi.mocked(validationResult).mockReturnValue({
        isEmpty: () => false,
        array: () => mockErrors,
      } as any);

      const req = {} as Request;
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as unknown as Response;
      const next = vi.fn() as unknown as NextFunction;

      const middleware = validateMiddleware(validations);
      await middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(422);
      expect(res.json).toHaveBeenCalledWith({ errors: mockErrors });
      expect(next).not.toHaveBeenCalled();
    });

    it("runs all validations before checking errors", async () => {
      const mockValidation1 = {
        run: vi.fn().mockResolvedValue(undefined),
      };
      const mockValidation2 = {
        run: vi.fn().mockResolvedValue(undefined),
      };
      const validations = [mockValidation1, mockValidation2];

      vi.mocked(validationResult).mockReturnValue({
        isEmpty: () => true,
        array: () => [],
      } as any);

      const req = {} as Request;
      const res = {} as Response;
      const next = vi.fn() as unknown as NextFunction;

      const middleware = validateMiddleware(validations);
      await middleware(req, res, next);

      expect(mockValidation1.run).toHaveBeenCalledWith(req);
      expect(mockValidation2.run).toHaveBeenCalledWith(req);
      expect(next).toHaveBeenCalled();
    });
  });
});
