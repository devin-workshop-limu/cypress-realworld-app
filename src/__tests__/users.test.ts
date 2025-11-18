import { describe, expect, it, beforeEach } from "vitest";
import {
  seedDatabase,
  getAllUsers,
  searchUsers,
  cleanSearchQuery,
  getUserById,
  getUserByUsername,
  getUserBy,
  createUser,
  updateUserById,
} from "../../backend/database";

import { User, DefaultPrivacyLevel } from "../models";

describe("Users", () => {
  beforeEach(() => {
    seedDatabase();
  });

  describe("searchUsers", () => {
    it("should get a user by email address", () => {
      const userToLookup: User = getAllUsers()[0];
      const { email } = userToLookup;

      const users = searchUsers(email);

      expect(users.length).toBeGreaterThanOrEqual(1);
      expect(users[0].id).toBe(userToLookup.id);
    });

    it("should get a user by username", () => {
      const userToLookup: User = getAllUsers()[0];
      const { username } = userToLookup;

      const users = searchUsers(username);

      expect(users.length).toBeGreaterThanOrEqual(1);
      expect(users[0].id).toBe(userToLookup.id);
    });

    it("should get a user by phone number", () => {
      const userToLookup: User = getAllUsers()[0];
      const { phoneNumber } = userToLookup;

      const users = searchUsers(phoneNumber);

      expect(users.length).toBeGreaterThanOrEqual(1);
      expect(users[0].id).toBe(userToLookup.id);
    });

    it("should get a list of users by alpha (username, email) (fuzzy match)", () => {
      const userToLookup: User = getAllUsers()[0];
      const users = searchUsers(userToLookup.firstName);

      expect(users.length).toBeGreaterThanOrEqual(1);
    });

    it("should get a list of users by phone (fuzzy match)", () => {
      const users = searchUsers("201");

      expect(users.length).toBeGreaterThanOrEqual(1);
    });

    it("should search users by first name", () => {
      const users = getAllUsers();
      const userToFind = users[0];

      const results = searchUsers(userToFind.firstName);
      expect(results.length).toBeGreaterThan(0);
      expect(results.some((user) => user.id === userToFind.id)).toBe(true);
    });

    it("should search users by last name", () => {
      const users = getAllUsers();
      const userToFind = users[0];

      const results = searchUsers(userToFind.lastName);
      expect(results.length).toBeGreaterThan(0);
      expect(results.some((user) => user.id === userToFind.id)).toBe(true);
    });

    it("should return empty array for non-matching query", () => {
      const results = searchUsers("nonexistentuser12345xyz");
      expect(results.length).toBe(0);
    });

    it("should handle special characters in search query", () => {
      const results = searchUsers("user@#$%");
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe("cleanSearchQuery", () => {
    it("should remove special characters from query", () => {
      const query = "user@#$%^&*()";
      const cleaned = cleanSearchQuery(query);
      expect(cleaned).toBe("user");
    });

    it("should preserve alphanumeric characters", () => {
      const query = "user123";
      const cleaned = cleanSearchQuery(query);
      expect(cleaned).toBe("user123");
    });

    it("should remove spaces", () => {
      const query = "user name";
      const cleaned = cleanSearchQuery(query);
      expect(cleaned).toBe("username");
    });

    it("should handle empty string", () => {
      const query = "";
      const cleaned = cleanSearchQuery(query);
      expect(cleaned).toBe("");
    });
  });

  describe("getUserById", () => {
    it("should retrieve a user by id", () => {
      const users = getAllUsers();
      const userToFind = users[0];

      const result = getUserById(userToFind.id);
      expect(result.id).toBe(userToFind.id);
      expect(result.username).toBe(userToFind.username);
    });

    it("should return undefined for non-existent id", () => {
      const result = getUserById("nonexistentid");
      expect(result).toBeUndefined();
    });
  });

  describe("getUserByUsername", () => {
    it("should retrieve a user by username", () => {
      const users = getAllUsers();
      const userToFind = users[0];

      const result = getUserByUsername(userToFind.username);
      expect(result.id).toBe(userToFind.id);
      expect(result.username).toBe(userToFind.username);
    });

    it("should return undefined for non-existent username", () => {
      const result = getUserByUsername("nonexistentusername");
      expect(result).toBeUndefined();
    });
  });

  describe("getUserBy", () => {
    it("should retrieve a user by email", () => {
      const users = getAllUsers();
      const userToFind = users[0];

      const result = getUserBy("email", userToFind.email);
      expect(result.id).toBe(userToFind.id);
      expect(result.email).toBe(userToFind.email);
    });

    it("should retrieve a user by phone number", () => {
      const users = getAllUsers();
      const userToFind = users[0];

      const result = getUserBy("phoneNumber", userToFind.phoneNumber);
      expect(result.id).toBe(userToFind.id);
      expect(result.phoneNumber).toBe(userToFind.phoneNumber);
    });

    it("should return undefined for non-existent key-value pair", () => {
      const result = getUserBy("email", "nonexistent@example.com");
      expect(result).toBeUndefined();
    });
  });

  describe("createUser", () => {
    it("should create a new user with hashed password", () => {
      const userDetails: Partial<User> = {
        firstName: "Test",
        lastName: "User",
        username: "testuser123",
        password: "password123",
        email: "test@example.com",
        phoneNumber: "555-1234",
        balance: 1000,
        avatar: "http://example.com/avatar.png",
        defaultPrivacyLevel: DefaultPrivacyLevel.public,
      };

      const result = createUser(userDetails);
      expect(result.id).toBeDefined();
      expect(result.uuid).toBeDefined();
      expect(result.firstName).toBe(userDetails.firstName);
      expect(result.lastName).toBe(userDetails.lastName);
      expect(result.username).toBe(userDetails.username);
      expect(result.email).toBe(userDetails.email);
      expect(result.phoneNumber).toBe(userDetails.phoneNumber);
      expect(result.balance).toBe(1000);
      expect(result.password).not.toBe(userDetails.password);
      expect(result.password.length).toBeGreaterThan(20);
      expect(result.createdAt).toBeDefined();
      expect(result.modifiedAt).toBeDefined();
    });

    it("should create a user with default balance of 0 when not provided", () => {
      const userDetails: Partial<User> = {
        firstName: "Test",
        lastName: "User",
        username: "testuser456",
        password: "password123",
        email: "test2@example.com",
        phoneNumber: "555-5678",
        avatar: "http://example.com/avatar.png",
        defaultPrivacyLevel: DefaultPrivacyLevel.private,
      };

      const result = createUser(userDetails);
      expect(result.balance).toBe(0);
    });

    it("should generate unique id and uuid for each user", () => {
      const userDetails1: Partial<User> = {
        firstName: "User",
        lastName: "One",
        username: "user1unique",
        password: "password123",
        email: "user1@example.com",
        phoneNumber: "555-0001",
        avatar: "http://example.com/avatar.png",
        defaultPrivacyLevel: DefaultPrivacyLevel.public,
      };

      const userDetails2: Partial<User> = {
        firstName: "User",
        lastName: "Two",
        username: "user2unique",
        password: "password123",
        email: "user2@example.com",
        phoneNumber: "555-0002",
        avatar: "http://example.com/avatar.png",
        defaultPrivacyLevel: DefaultPrivacyLevel.public,
      };

      const user1 = createUser(userDetails1);
      const user2 = createUser(userDetails2);

      expect(user1.id).not.toBe(user2.id);
      expect(user1.uuid).not.toBe(user2.uuid);
    });

    it("should be retrievable after creation", () => {
      const userDetails: Partial<User> = {
        firstName: "Retrievable",
        lastName: "User",
        username: "retrievableuser",
        password: "password123",
        email: "retrievable@example.com",
        phoneNumber: "555-9999",
        avatar: "http://example.com/avatar.png",
        defaultPrivacyLevel: DefaultPrivacyLevel.contacts,
      };

      const createdUser = createUser(userDetails);
      const retrievedUser = getUserById(createdUser.id);

      expect(retrievedUser.id).toBe(createdUser.id);
      expect(retrievedUser.username).toBe(createdUser.username);
    });
  });

  describe("updateUserById", () => {
    it("should update user's first name", () => {
      const users = getAllUsers();
      const userToUpdate = users[0];
      const newFirstName = "UpdatedFirstName";

      updateUserById(userToUpdate.id, { firstName: newFirstName });

      const updatedUser = getUserById(userToUpdate.id);
      expect(updatedUser.firstName).toBe(newFirstName);
    });

    it("should update user's balance", () => {
      const users = getAllUsers();
      const userToUpdate = users[0];
      const newBalance = 5000;

      updateUserById(userToUpdate.id, { balance: newBalance });

      const updatedUser = getUserById(userToUpdate.id);
      expect(updatedUser.balance).toBe(newBalance);
    });

    it("should update user's default privacy level", () => {
      const users = getAllUsers();
      const userToUpdate = users[0];
      const newPrivacyLevel = DefaultPrivacyLevel.private;

      updateUserById(userToUpdate.id, { defaultPrivacyLevel: newPrivacyLevel });

      const updatedUser = getUserById(userToUpdate.id);
      expect(updatedUser.defaultPrivacyLevel).toBe(newPrivacyLevel);
    });

    it("should update multiple fields at once", () => {
      const users = getAllUsers();
      const userToUpdate = users[0];
      const edits = {
        firstName: "NewFirst",
        lastName: "NewLast",
        balance: 9999,
      };

      updateUserById(userToUpdate.id, edits);

      const updatedUser = getUserById(userToUpdate.id);
      expect(updatedUser.firstName).toBe(edits.firstName);
      expect(updatedUser.lastName).toBe(edits.lastName);
      expect(updatedUser.balance).toBe(edits.balance);
    });

    it("should preserve other fields when updating", () => {
      const users = getAllUsers();
      const userToUpdate = users[0];
      const originalEmail = userToUpdate.email;
      const originalUsername = userToUpdate.username;

      updateUserById(userToUpdate.id, { firstName: "ChangedName" });

      const updatedUser = getUserById(userToUpdate.id);
      expect(updatedUser.email).toBe(originalEmail);
      expect(updatedUser.username).toBe(originalUsername);
    });
  });
});
