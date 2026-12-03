import base64
import json
import hmac
import pytest
from app.auth import verify_session
def enc(v):
    return base64.urlsafe_b64encode(v).decode().rstrip("=")
def test_signed_session(monkeypatch):
    secret="test-only-"+("a"*40)
    monkeypatch.setenv("STUDIO_SESSION_SECRET",secret)
    monkeypatch.setenv("STUDIO_SESSION_ISSUER","local-issuer")
    user="b5100800-0000-4000-8000-000000000001"
    header=enc(json.dumps({"alg":"HS256","typ":"JWT"}).encode())
    body=enc(json.dumps({"iss":"local-issuer","aud":"studio-visual-api","sub":user,"iat":100,"exp":200}).encode())
    raw=header+"."+body
    token=raw+"."+enc(hmac.digest(secret.encode(),raw.encode(),"sha256"))
    assert str(verify_session(token,now=150))==user
    with pytest.raises(ValueError):
        verify_session(token,now=200)
    with pytest.raises(ValueError):
        verify_session(raw+"."+enc(b"invalid"),now=150)
