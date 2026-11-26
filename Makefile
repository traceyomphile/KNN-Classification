SHELL := /bin/bash

.PHONY: install install-backend install-frontend backend frontend dev clean

BACKEND_DIR := backend
FRONTEND_DIR := frontend
VENV := $(BACKEND_DIR)/.venv
PY := $(VENV)/bin/python
PIP := $(VENV)/bin/pip
BACKEND_PORT := 8000
FRONTEND_PORT := 5173

# Install everything (Python venv + npm deps)
install: install-backend install-frontend

install-backend:
	python3 -m venv $(VENV)
	$(PIP) install --upgrade pip
	$(PIP) install -r $(BACKEND_DIR)/requirements.txt

install-frontend:
	cd $(FRONTEND_DIR) && npm ci

# Run backend only
backend:
	$(PY) -m uvicorn app.src.Main:app --reload --host 0.0.0.0 --port $(BACKEND_PORT) --app-dir $(BACKEND_DIR) 

# Run frontend only, http://localhost:5173
frontend:
	cd $(FRONTEND_DIR) && npm run dev -- --host 0.0.0.0 --port $(FRONTEND_PORT) --strictPort

# Run both at once. Ctrl+C stops both.
dev:
	$(MAKE) -j2 backend frontend

clean:
	rm -rf $(VENV) $(FRONTEND_DIR)/node_modules $(FRONTEND_DIR)/dist
