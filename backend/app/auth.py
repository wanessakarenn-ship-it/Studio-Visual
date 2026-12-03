"""Signed short-lived sessions for a trusted external issuer; no browser-generated credentials."""
import os
import base64
import hashlib
import hmac
import json
import time
from uuid import UUID

def _decode(value):
    return base64.b64decode(value + "=" * (-len(value) % 4), altchars=b"-_", validate=True)

def verify_session(token: str, now=None):
    secret = os.environ.get("STUDIO_SESSION_SECRET", "")
    issuer = os.environ.get("STUDIO_SESSION_ISSUER", "")
    if len(secret.encode()) < 32 or not issuer or len(token) > 8192:
        raise ValueError("Identity provider unavailable")
    header, payload, signature = token.split(".")
    expected = hmac.digest(secret.encode(), (header + "." + payload).encode(), "sha256")
    if not hmac.compare_digest(expected, _decode(signature)):
        raise ValueError("Invalid signature")
    if json.loads(_decode(header)) != {"alg":"HS256","typ":"JWT"}:
        raise ValueError("Invalid header")
    claims = json.loads(_decode(payload))
    current = time.time() if now is None else now
    if claims.get("iss") != issuer or claims.get("aud") != "studio-visual-api":
        raise ValueError("Invalid issuer or audience")
    exp, iat = claims.get("exp"), claims.get("iat")
    if type(exp) is not int or type(iat) is not int or not iat <= current < exp or exp - iat > 900:
        raise ValueError("Invalid session lifetime")
    return UUID(claims["sub"])
