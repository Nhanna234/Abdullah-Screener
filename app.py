"""Streamlit host for the prebuilt EMA Reclaim Lab React dashboard."""
import importlib
from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

import dashboard as backend
import data
import engine
import lender_filter


def reload_changed_modules():
    """Re-import the backend files that changed since they were loaded.

    After a git push, Streamlit Cloud runs the new app.py but can keep the old data.py, engine.py
    and dashboard.py in memory, so the new screen would talk to old calculations. A file whose
    modification time changed is reloaded, and everything after it in the chain too.
    """
    changed = False
    for module in (data, engine, lender_filter, backend):          # dependency order
        mtime = Path(module.__file__).stat().st_mtime
        if changed or getattr(module, "__loaded_mtime__", mtime) != mtime:
            importlib.reload(module)
            changed = True
        module.__loaded_mtime__ = mtime


reload_changed_modules()
DIST = Path(__file__).resolve().parent / "frontend" / "dist"
HANDLERS = {"run": backend.run, "export": backend.export_report, "chart": backend.chart}

st.set_page_config(page_title="EMA Reclaim Lab", layout="wide", page_icon="📈")
if not (DIST / "index.html").is_file():
    st.error("The React build is missing. Run npm ci and npm run build in frontend.")
    st.stop()

st.markdown(
    """
    <style>
    header[data-testid="stHeader"] { display: none; }
    .stMainBlockContainer { max-width: none; padding: 0; }
    .stMainBlockContainer iframe { display: block; }
    </style>
    """,
    unsafe_allow_html=True,
)
dashboard = components.declare_component("ema_dashboard", path=str(DIST))
response = st.session_state.get("dashboard_response")
request = dashboard(config=backend.dashboard_config(), response=response, key="ema_dashboard")
if isinstance(request, dict) and request.get("id") and (not response or request["id"] != response["id"]):
    try:
        handler = HANDLERS.get(request.get("path"))
        if handler is None:
            raise ValueError("Unsupported dashboard request.")
        response = {"id": request["id"], "result": handler(request.get("body") or {})}
    except Exception as error:
        response = {"id": request["id"], "error": str(error)}
    st.session_state["dashboard_response"] = response
    st.rerun()
