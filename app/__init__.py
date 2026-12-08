"""Root package bridge so `uvicorn app.main:app` works from the repository root."""

import os

_BACKEND_APP = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "backend", "Capstone-Project", "app")
)
if os.path.isdir(_BACKEND_APP) and _BACKEND_APP not in __path__:
    __path__.insert(0, _BACKEND_APP)
