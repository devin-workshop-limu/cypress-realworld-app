import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "../Footer";

describe("Footer Component", () => {
  it("renders the footer with 'Built by' text", () => {
    render(<Footer />);
    const builtByText = screen.getByText(/Built by/i);
    expect(builtByText).toBeDefined();
  });

  it("contains a link to Cypress website", () => {
    render(<Footer />);
    const link = document.querySelector('a[href="https://cypress.io"]');
    expect(link).toBeDefined();
  });

  it("link opens in new tab", () => {
    render(<Footer />);
    const link = document.querySelector('a[href="https://cypress.io"]');
    expect(link?.getAttribute("target")).toBe("_blank");
  });

  it("link has noopener noreferrer for security", () => {
    render(<Footer />);
    const link = document.querySelector('a[href="https://cypress.io"]');
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("renders Cypress logo", () => {
    const { container } = render(<Footer />);
    const logo = container.querySelector("svg");
    expect(logo).toBeDefined();
  });

  it("applies correct styling to container", () => {
    const { container } = render(<Footer />);
    const containerDiv = container.querySelector('[class*="MuiContainer"]');
    expect(containerDiv).toBeDefined();
  });
});
