import assert from "node:assert/strict";
import { test } from "node:test";
import {
  conversationTitle,
  isEmailAddress,
  isPreviewHost,
  magicLinkContinueUrl,
  magicLinkSender,
  messagesPath,
  parseDataBackend,
  userMessageBody,
  userProfilePath,
} from "./paths.ts";

test("unset or unknown backend stays on InsForge", () => {
  assert.equal(parseDataBackend(undefined), "insforge");
  assert.equal(parseDataBackend(""), "insforge");
  assert.equal(parseDataBackend("convex"), "insforge");
  assert.equal(parseDataBackend("FIREBASE"), "insforge");
  assert.equal(parseDataBackend("firebase"), "firebase");
});

test("owner paths nest chat under the user", () => {
  assert.equal(userProfilePath("uid1"), "users/uid1");
  assert.equal(messagesPath("uid1", "c1"), "users/uid1/conversations/c1/messages");
});

test("message body and title limits match the planned chat ticket", () => {
  assert.equal(userMessageBody("  hi  "), "hi");
  assert.equal(userMessageBody("   "), null);
  assert.equal(userMessageBody("x".repeat(4001)), null);
  assert.equal(conversationTitle(`${"a".repeat(50)}`), "a".repeat(40));
});

test("magic link uses Resend only when the key and the from address are both set", () => {
  assert.equal(magicLinkSender({ resendKeySet: false, resendFromSet: false }), "firebase");
  assert.equal(magicLinkSender({ resendKeySet: true, resendFromSet: false }), "firebase");
  assert.equal(magicLinkSender({ resendKeySet: true, resendFromSet: true }), "resend");
});

test("continue URL stays on a preview host and the finish path", () => {
  assert.equal(isPreviewHost("evil.example"), false);
  assert.equal(isPreviewHost("localhost"), true);
  assert.equal(
    isPreviewHost(
      "omniagent-git-cursor-firebase-backend-run2-cfb5-amit-levins-projects.vercel.app"
    ),
    true
  );
  assert.equal(magicLinkContinueUrl("https://evil.example/steal"), null);
  assert.equal(
    magicLinkContinueUrl("https://omniagent-abc-amit-levins-projects.vercel.app/firebase?x=1"),
    "https://omniagent-abc-amit-levins-projects.vercel.app/firebase/finish"
  );
});

test("email check rejects blanks", () => {
  assert.equal(isEmailAddress("a@b.co"), true);
  assert.equal(isEmailAddress("not-an-email"), false);
});
