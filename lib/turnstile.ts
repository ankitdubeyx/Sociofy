interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
}

export async function verifyTurnstileToken(
  token: string | undefined | null,
  remoteIp?: string | null
): Promise<{ ok: boolean; error?: string; skipped?: boolean }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();

  // Do not break live submissions before Cloudflare Turnstile keys are configured
  if (!secretKey) {
    return { ok: true, skipped: true };
  }

  const trimmedToken = token?.trim();
  if (!trimmedToken) {
    return {
      ok: false,
      error: "Please complete the human verification check before submitting.",
    };
  }

  try {
    const formData = new FormData();
    formData.append("secret", secretKey);
    formData.append("response", trimmedToken);
    if (remoteIp) {
      formData.append("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      return {
        ok: false,
        error: "Verification service is temporarily unavailable. Please try again.",
      };
    }

    const data = (await res.json()) as TurnstileVerifyResponse;
    if (!data.success) {
      return {
        ok: false,
        error: "Human verification failed or expired. Please try the check again.",
      };
    }

    return { ok: true };
  } catch (err) {
    console.error("[turnstile] verify error:", err);
    return {
      ok: false,
      error: "Could not verify CAPTCHA right now. Please try again.",
    };
  }
}
