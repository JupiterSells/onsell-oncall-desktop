/**
 * OS16 F6-23 · the desktop shell and the staff-feedback widget (class S, «main today: yes»).
 *
 * The app has no feedback code of its own: it shows call.onsell.ro, and the widget's requests and files are that
 * origin's. What the widget needs from the shell is that its own traffic (the gateway's feedback API, the blob: URLs of
 * its attachments and captures) stays in the app, and that a link to the backoffice (admin.onsell.ro) is never opened
 * in the app's window as an OnCall page. `classify` is the rule; `guardContents` (window.ts) turns it into
 * allow / system browser / deny.
 */
import { describe, expect, it } from "vitest";

import { classify } from "../../main/policy";

const ORIGIN = "https://call.onsell.ro";

describe("the desktop shell and the feedback widget", () => {
  it("keeps the feedback API (the gateway's /gw/api/internal-feedback) in the app, with its query", () => {
    expect(classify(`${ORIGIN}/gw/api/internal-feedback?route=%2Flive&status=open`, ORIGIN)).toBe("app");
    expect(classify(`${ORIGIN}/gw/api/internal-feedback/threads/t1/comments`, ORIGIN)).toBe("app");
  });

  it("keeps the feedback files, captures and recordings in the app", () => {
    expect(classify(`${ORIGIN}/gw/api/internal-feedback/comments/c1/screenshot`, ORIGIN)).toBe("app");
    expect(classify(`${ORIGIN}/gw/api/internal-feedback/comments/c1/attachments/0`, ORIGIN)).toBe("app");
    expect(classify(`${ORIGIN}/gw/api/internal-feedback/t1/artifacts/step-1.json.gz?v=3`, ORIGIN)).toBe("app");
  });

  it("keeps a blob: URL the page made (an attached image, a capture) in the app", () => {
    expect(classify(`blob:${ORIGIN}/3f0c1c1e-6a5e-4a43-9d2e-0a5c2f6d7b11`, ORIGIN)).toBe("app");
  });

  it("does not take a blob: URL of another origin for the app's", () => {
    expect(classify("blob:https://admin.onsell.ro/3f0c1c1e-6a5e-4a43-9d2e-0a5c2f6d7b11", ORIGIN)).not.toBe("app");
    expect(classify("blob:null/3f0c1c1e-6a5e-4a43-9d2e-0a5c2f6d7b11", ORIGIN)).not.toBe("app");
  });

  it("does not keep admin.onsell.ro in the app: it is not OnCall's origin, so a link opened from the page goes to the browser", () => {
    // window.ts setWindowOpenHandler: anything that is not "app" and not "blocked" is handed to the system browser.
    expect(classify("https://admin.onsell.ro/produse/toate", ORIGIN)).not.toBe("app");
    expect(classify("https://admin.onsell.ro/produse/toate", ORIGIN)).not.toBe("blocked");
  });

  it("does not take the API of a look-alike host for the app's", () => {
    // Never "app"; whether a stricter policy hands them to the browser or blocks them is not today's contract.
    expect(classify("https://call.onsell.ro.evil.com/gw/api/internal-feedback", ORIGIN)).not.toBe("app");
    expect(classify("http://call.onsell.ro/gw/api/internal-feedback", ORIGIN)).not.toBe("app");
  });
});
