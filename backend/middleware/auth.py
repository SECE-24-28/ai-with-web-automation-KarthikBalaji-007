import os
import json
import httpx
import jwt as pyjwt
from fastapi import HTTPException, Header
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
JWKS_URL = f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json"

# In-memory cache: kid -> public key object
_key_cache: dict = {}


async def _get_public_key(kid: str):
    """
    Fetch JWKS from Supabase and return the public key matching `kid`.
    Keys are cached after the first fetch to avoid repeated network calls.
    """
    global _key_cache

    # Refresh cache if key not found (handles key rotation)
    if kid not in _key_cache:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(JWKS_URL)
            resp.raise_for_status()
            jwks = resp.json()

        from jwt.algorithms import ECAlgorithm, RSAAlgorithm
        for jwk in jwks.get("keys", []):
            k_id = jwk.get("kid")
            kty  = jwk.get("kty", "EC")
            if kty == "RSA":
                _key_cache[k_id] = RSAAlgorithm.from_jwk(json.dumps(jwk))
            else:
                _key_cache[k_id] = ECAlgorithm.from_jwk(json.dumps(jwk))

    return _key_cache.get(kid)


async def get_current_user(authorization: str = Header(...)) -> dict:
    """
    Verify a Supabase JWT using the JWKS public keys from Supabase's well-known endpoint.
    Works with new ES256-signed tokens (sb_publishable / sb_secret key format).
    No JWT secret needed — uses asymmetric public-key verification.
    """
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid Authorization header. Expected: Bearer <token>")

    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Empty token")

    try:
        # 1. Read the unverified header to get kid + algorithm
        header = pyjwt.get_unverified_header(token)
        kid = header.get("kid")
        alg = header.get("alg", "ES256")

        if not kid:
            raise HTTPException(status_code=401, detail="Token is missing a key ID (kid)")

        # 2. Get matching public key from JWKS
        public_key = await _get_public_key(kid)
        if public_key is None:
            raise HTTPException(status_code=401, detail=f"No JWKS key found for kid={kid}")

        # 3. Verify signature + expiry
        payload = pyjwt.decode(
            token,
            public_key,
            algorithms=[alg],
            options={"verify_aud": False},  # Supabase doesn't always set aud
        )

        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Token has no subject (user ID)")

        return {"id": user_id, "email": payload.get("email", "")}

    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired — please sign in again")
    except pyjwt.InvalidTokenError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Auth error: {e}")

