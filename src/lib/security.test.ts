import { describe, expect, it } from "vitest";
import {
  createRateLimiter,
  getSafeUrl,
  isOriginAllowed,
  resolveSafeUploadExtension,
  sanitizeRoomCode,
  sanitizeVibe,
} from "./security";

describe("VibeRoom security helpers", () => {
  it("validates room codes and rejects traversal or invalid lengths", () => {
    expect(sanitizeRoomCode("84920")).toBe("84920");
    expect(sanitizeRoomCode("vibe-room_1")).toBe("vibe-room_1");
    expect(sanitizeRoomCode("../etc")).toBeNull();
    expect(sanitizeRoomCode("ab")).toBeNull();
    expect(sanitizeRoomCode("")).toBeNull();
  });

  it("blocks XSS schemes and internal SSRF hosts while allowing safe links", () => {
    expect(getSafeUrl("javascript:alert(1)")).toBeNull();
    expect(getSafeUrl("data:text/html,<script>1</script>")).toBeNull();
    expect(getSafeUrl("http://127.0.0.1:5051/secret")).toBeNull();
    expect(getSafeUrl("http://169.254.169.254/latest")).toBeNull();
    expect(getSafeUrl("/uploads/../secrets.txt")).toBeNull();
    expect(getSafeUrl("/uploads/demo-file.png")).toBe("/uploads/demo-file.png");
    expect(getSafeUrl("https://github.com/thekishandev")).toBe(
      "https://github.com/thekishandev"
    );
  });

  it("enforces safe upload MIME types including codec-qualified WebM", () => {
    expect(resolveSafeUploadExtension("image/png")).toBe(".png");
    expect(resolveSafeUploadExtension("audio/webm;codecs=opus")).toBe(".webm");
    expect(resolveSafeUploadExtension("image/svg+xml")).toBeNull();
    expect(resolveSafeUploadExtension("text/html")).toBeNull();
    expect(resolveSafeUploadExtension("application/javascript")).toBeNull();
  });

  it("enforces origin allowlist, vibe allowlist, and rate limits", () => {
    expect(sanitizeVibe("🌌")).toBe("🌌");
    expect(sanitizeVibe("invalid")).toBe("💬");
    expect(
      isOriginAllowed("https://viberoom-ai.vercel.app", "https://viberoom-ai.vercel.app")
    ).toBe(true);
    expect(
      isOriginAllowed("https://evil.example", "https://viberoom-ai.vercel.app")
    ).toBe(false);

    const limiter = createRateLimiter(2, 60_000);
    expect(limiter("1.2.3.4")).toBe(true);
    expect(limiter("1.2.3.4")).toBe(true);
    expect(limiter("1.2.3.4")).toBe(false);
  });
});
