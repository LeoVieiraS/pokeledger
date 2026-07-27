import { describe, expect, it } from "vitest";
import { buildEmailVerificationUrl, buildPasswordResetUrl } from "../account-urls";
import { renderEmailVerification } from "./email-verification";
import { escapeHtml } from "./layout";
import { renderPasswordReset } from "./password-reset";

const APP_URL = "https://pokeledger.test";

describe("account URLs", () => {
  it("points each flow at its own page", () => {
    expect(buildEmailVerificationUrl(APP_URL, "abc")).toBe(
      "https://pokeledger.test/verify-email?token=abc",
    );
    expect(buildPasswordResetUrl(APP_URL, "abc")).toBe(
      "https://pokeledger.test/reset-password?token=abc",
    );
  });

  it("survives a base url with a trailing slash", () => {
    expect(buildEmailVerificationUrl("https://pokeledger.test/", "abc")).toBe(
      "https://pokeledger.test/verify-email?token=abc",
    );
  });

  // Tokens em base64url contêm `-` e `_`, mas um encoding ruim quebraria o link silenciosamente.
  it("encodes tokens with url-unsafe characters", () => {
    const url = buildEmailVerificationUrl(APP_URL, "a+b/c=d");
    expect(url).toContain("token=a%2Bb%2Fc%3Dd");
    expect(new URL(url).searchParams.get("token")).toBe("a+b/c=d");
  });
});

describe("escapeHtml", () => {
  it("neutralizes markup coming from user input", () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;",
    );
  });
});

describe("renderEmailVerification", () => {
  const content = renderEmailVerification({
    name: "Ash",
    verificationUrl: buildEmailVerificationUrl(APP_URL, "token-1"),
  });

  it("has a subject and both html and text bodies", () => {
    expect(content.subject).toBeTruthy();
    expect(content.html).toContain("<!doctype html>");
    // A versão texto não é opcional: melhora entregabilidade e atende leitores sem HTML.
    expect(content.text.length).toBeGreaterThan(0);
    expect(content.text).not.toContain("<");
  });

  it("carries the link in both bodies", () => {
    const url = "https://pokeledger.test/verify-email?token=token-1";
    expect(content.html).toContain(url);
    expect(content.text).toContain(url);
  });

  it("escapes the user name in the html body", () => {
    const malicious = renderEmailVerification({
      name: '<img src=x onerror="alert(1)">',
      verificationUrl: APP_URL,
    });

    expect(malicious.html).not.toContain("<img src=x");
    expect(malicious.html).toContain("&lt;img src=x");
  });
});

describe("renderPasswordReset", () => {
  const content = renderPasswordReset({
    name: "Ash",
    resetUrl: buildPasswordResetUrl(APP_URL, "token-2"),
  });

  it("has a subject and both html and text bodies", () => {
    expect(content.subject).toBeTruthy();
    expect(content.html).toContain("<!doctype html>");
    expect(content.text.length).toBeGreaterThan(0);
  });

  it("tells the reader their current password still works if they did not ask", () => {
    expect(content.html).toContain("senha atual continua valendo");
    expect(content.text).toContain("senha atual continua valendo");
  });

  it("uses a different subject from the verification email", () => {
    const verification = renderEmailVerification({ name: "Ash", verificationUrl: APP_URL });
    expect(content.subject).not.toBe(verification.subject);
  });
});
