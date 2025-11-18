import UserSettingsForm from "./UserSettingsForm";
import { User } from "../models";

describe("UserSettingsForm", () => {
  const mockUser: User = {
    id: "test-user-id",
    uuid: "test-uuid",
    firstName: "John",
    lastName: "Doe",
    username: "johndoe",
    password: "password",
    email: "john.doe@example.com",
    phoneNumber: "555-123-4567",
    balance: 1000,
    avatar: "",
    defaultPrivacyLevel: "public",
    createdAt: new Date(),
    modifiedAt: new Date(),
  };

  let updateUserSpy: any;

  beforeEach(() => {
    updateUserSpy = cy.spy().as("updateUser");
  });

  describe("Rendering Tests", () => {
    it("should render all four input fields", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').should("exist");
      cy.get('[data-test="user-settings-lastName-input"]').should("exist");
      cy.get('[data-test="user-settings-email-input"]').should("exist");
      cy.get('[data-test="user-settings-phoneNumber-input"]').should("exist");
    });

    it("should render submit button enabled when valid data is provided", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-submit"]').should("not.be.disabled");
    });

    it("should populate initial values from userProfile prop", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').should("have.value", "John");
      cy.get('[data-test="user-settings-lastName-input"]').should("have.value", "Doe");
      cy.get('[data-test="user-settings-email-input"]').should(
        "have.value",
        "john.doe@example.com"
      );
      cy.get('[data-test="user-settings-phoneNumber-input"]').should("have.value", "555-123-4567");
    });
  });

  describe("Validation Tests - First Name", () => {
    it("should display required field validation for firstName", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').clear();
      cy.get('[data-test="user-settings-firstName-input"]').blur();

      cy.get("#user-settings-firstName-input-helper-text")
        .should("be.visible")
        .and("contain", "Enter a first name");
    });

    it("should show error on blur after clearing firstName field", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').clear();
      cy.get('[data-test="user-settings-firstName-input"]').blur();

      cy.get("#user-settings-firstName-input-helper-text").should("be.visible");
    });
  });

  describe("Validation Tests - Last Name", () => {
    it("should display required field validation for lastName", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-lastName-input"]').clear();
      cy.get('[data-test="user-settings-lastName-input"]').blur();

      cy.get("#user-settings-lastName-input-helper-text")
        .should("be.visible")
        .and("contain", "Enter a last name");
    });

    it("should show error on blur after clearing lastName field", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-lastName-input"]').clear();
      cy.get('[data-test="user-settings-lastName-input"]').blur();

      cy.get("#user-settings-lastName-input-helper-text").should("be.visible");
    });
  });

  describe("Validation Tests - Email", () => {
    it("should display required field validation for email", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-email-input"]').clear();
      cy.get('[data-test="user-settings-email-input"]').blur();

      cy.get("#user-settings-email-input-helper-text")
        .should("be.visible")
        .and("contain", "Enter an email address");
    });

    it("should display email format validation for invalid email", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-email-input"]').clear();
      cy.get('[data-test="user-settings-email-input"]').type("abc@bob.");
      cy.get('[data-test="user-settings-email-input"]').blur();

      cy.get("#user-settings-email-input-helper-text")
        .should("be.visible")
        .and("contain", "Must contain a valid email address");
    });

    it("should show error on blur after clearing email field", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-email-input"]').clear();
      cy.get('[data-test="user-settings-email-input"]').blur();

      cy.get("#user-settings-email-input-helper-text").should("be.visible");
    });
  });

  describe("Validation Tests - Phone Number", () => {
    it("should display required field validation for phoneNumber", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-phoneNumber-input"]').clear();
      cy.get('[data-test="user-settings-phoneNumber-input"]').blur();

      cy.get("#user-settings-phoneNumber-input-helper-text")
        .should("be.visible")
        .and("contain", "Enter a phone number");
    });

    it("should display regex pattern validation for invalid phone number", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-phoneNumber-input"]').clear();
      cy.get('[data-test="user-settings-phoneNumber-input"]').type("615-555-");
      cy.get('[data-test="user-settings-phoneNumber-input"]').blur();

      cy.get("#user-settings-phoneNumber-input-helper-text")
        .should("be.visible")
        .and("contain", "Phone number is not valid");
    });

    it("should show error on blur after clearing phoneNumber field", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-phoneNumber-input"]').clear();
      cy.get('[data-test="user-settings-phoneNumber-input"]').blur();

      cy.get("#user-settings-phoneNumber-input-helper-text").should("be.visible");
    });
  });

  describe("Submit Button State Tests", () => {
    it("should disable submit button when form has validation errors", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').clear();
      cy.get('[data-test="user-settings-firstName-input"]').blur();

      cy.get('[data-test="user-settings-submit"]').should("be.disabled");
    });

    it("should disable submit button when multiple fields have errors", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').clear();
      cy.get('[data-test="user-settings-lastName-input"]').clear();
      cy.get('[data-test="user-settings-email-input"]').clear();
      cy.get('[data-test="user-settings-email-input"]').blur();

      cy.get('[data-test="user-settings-submit"]').should("be.disabled");
    });

    it("should enable submit button when all fields are valid", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').clear();
      cy.get('[data-test="user-settings-firstName-input"]').type("Jane");
      cy.get('[data-test="user-settings-lastName-input"]').clear();
      cy.get('[data-test="user-settings-lastName-input"]').type("Smith");
      cy.get('[data-test="user-settings-email-input"]').clear();
      cy.get('[data-test="user-settings-email-input"]').type("jane.smith@example.com");
      cy.get('[data-test="user-settings-phoneNumber-input"]').clear();
      cy.get('[data-test="user-settings-phoneNumber-input"]').type("555-987-6543");
      cy.get('[data-test="user-settings-phoneNumber-input"]').blur();

      cy.get('[data-test="user-settings-submit"]').should("not.be.disabled");
    });
  });

  describe("Form Submission Tests", () => {
    it("should call updateUser with correct payload on form submission", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').clear();
      cy.get('[data-test="user-settings-firstName-input"]').type("Jane");
      cy.get('[data-test="user-settings-lastName-input"]').clear();
      cy.get('[data-test="user-settings-lastName-input"]').type("Smith");
      cy.get('[data-test="user-settings-email-input"]').clear();
      cy.get('[data-test="user-settings-email-input"]').type("jane.smith@example.com");
      cy.get('[data-test="user-settings-phoneNumber-input"]').clear();
      cy.get('[data-test="user-settings-phoneNumber-input"]').type("555-987-6543");

      cy.get('[data-test="user-settings-submit"]').click();

      cy.get("@updateUser").should("have.been.calledOnce");
      cy.get("@updateUser").should("have.been.calledWith", {
        id: "test-user-id",
        firstName: "Jane",
        lastName: "Smith",
        email: "jane.smith@example.com",
        phoneNumber: "555-987-6543",
        defaultPrivacyLevel: "public",
      });
    });

    it("should include id from userProfile in submission payload", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-submit"]').click();

      cy.get("@updateUser").should("have.been.calledOnce");
      cy.get("@updateUser").its("firstCall.args.0").should("have.property", "id", "test-user-id");
    });

    it("should submit form with valid data and all fields populated", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      const newData = {
        firstName: "Updated",
        lastName: "User",
        email: "updated.user@example.com",
        phoneNumber: "123-456-7890",
      };

      cy.get('[data-test="user-settings-firstName-input"]').clear();
      cy.get('[data-test="user-settings-firstName-input"]').type(newData.firstName);
      cy.get('[data-test="user-settings-lastName-input"]').clear();
      cy.get('[data-test="user-settings-lastName-input"]').type(newData.lastName);
      cy.get('[data-test="user-settings-email-input"]').clear();
      cy.get('[data-test="user-settings-email-input"]').type(newData.email);
      cy.get('[data-test="user-settings-phoneNumber-input"]').clear();
      cy.get('[data-test="user-settings-phoneNumber-input"]').type(newData.phoneNumber);

      cy.get('[data-test="user-settings-submit"]').click();

      cy.get("@updateUser").should("have.been.calledWith", {
        id: mockUser.id,
        ...newData,
        defaultPrivacyLevel: mockUser.defaultPrivacyLevel,
      });
    });
  });

  describe("Additional Tests - Attributes and Accessibility", () => {
    it("should have proper id attributes for label association", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get("#user-settings-firstName-input").should("exist");
      cy.get("#user-settings-lastName-input").should("exist");
      cy.get("#user-settings-email-input").should("exist");
      cy.get("#user-settings-phoneNumber-input").should("exist");
    });

    it("should have data-test attributes for test selectors", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').should("exist");
      cy.get('[data-test="user-settings-lastName-input"]').should("exist");
      cy.get('[data-test="user-settings-email-input"]').should("exist");
      cy.get('[data-test="user-settings-phoneNumber-input"]').should("exist");
      cy.get('[data-test="user-settings-submit"]').should("exist");
    });

    it("should have proper helper text IDs for error messages", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-firstName-input"]').clear();
      cy.get('[data-test="user-settings-firstName-input"]').blur();

      cy.get("#user-settings-firstName-input-helper-text").should("exist");
    });

    it("should render form with data-test attribute", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get('[data-test="user-settings-form"]').should("exist");
    });

    it("should have required attribute on all input fields", () => {
      cy.mount(<UserSettingsForm userProfile={mockUser} updateUser={updateUserSpy} />);

      cy.get("#user-settings-firstName-input").should("have.attr", "required");
      cy.get("#user-settings-lastName-input").should("have.attr", "required");
      cy.get("#user-settings-email-input").should("have.attr", "required");
      cy.get("#user-settings-phoneNumber-input").should("have.attr", "required");
    });
  });
});
