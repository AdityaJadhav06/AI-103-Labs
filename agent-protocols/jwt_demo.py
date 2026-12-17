import secrets
import jwt
import datetime

SECRET = secrets.token_bytes(32)

token = jwt.encode(
    {
        "user": "admin",
        "exp": datetime.datetime.now(datetime.timezone.utc)
        + datetime.timedelta(minutes=10)
    },
    SECRET,
    algorithm="HS256"
)




decoded = jwt.decode(
    token,
    SECRET,
    algorithms=["HS256"]
)

print("\nDecoded token:")
print(decoded)
