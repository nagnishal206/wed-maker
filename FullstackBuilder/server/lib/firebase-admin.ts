// For development/demo purposes, we'll decode the Firebase ID token client-side
// In production, you would use Firebase Admin SDK with proper service account credentials

interface DecodedToken {
  uid: string;
  email?: string;
}

export async function verifyIdToken(token: string): Promise<DecodedToken> {
  try {
    // In development, we'll trust the client token and decode it
    // This is for MVP demonstration only - in production, use Firebase Admin SDK
    // with proper service account credentials
    
    // Decode the JWT payload (base64)
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error("Invalid token format");
    }

    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
    
    // Basic validation
    if (!payload.user_id && !payload.uid) {
      throw new Error("Invalid token: missing user ID");
    }

    return {
      uid: payload.user_id || payload.uid || payload.sub,
      email: payload.email,
    };
  } catch (error) {
    console.error("Token verification error:", error);
    throw new Error("Invalid authentication token");
  }
}
