PYTHON := .venv/bin/python
ALEMBIC := .venv/bin/alembic
COMPOSE ?= docker-compose
TEST_DATABASE_URL ?= postgresql+psycopg://bizbazaar:test-only@localhost:55433/bizbazaar_test

.PHONY: install db migrate run test lint contracts check-contracts web test-live
install:
	python3 -m venv .venv
	$(PYTHON) -m pip install -r apps/api/requirements.lock
	$(PYTHON) -m pip install --no-deps -e apps/api
	$(PYTHON) -m pip install --no-deps -e packages/analytics
db:
	$(COMPOSE) --profile test up -d db test-db --wait
migrate:
	$(ALEMBIC) -c apps/api/alembic.ini upgrade head
run:
	DEMO_ENABLED=true ANALYTICS_MODE=real .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
test:
	TEST_DATABASE_URL=$(TEST_DATABASE_URL) $(PYTHON) -m pytest apps/api/tests packages/analytics/tests tests/contract -q
lint:
	.venv/bin/ruff check apps/api packages/analytics/bizbazaar_analytics packages/analytics/tests tests/contract scripts
	.venv/bin/ruff format --check apps/api packages/analytics/bizbazaar_analytics packages/analytics/tests tests/contract scripts
contracts:
	$(PYTHON) scripts/export_contracts.py
check-contracts:
	$(PYTHON) scripts/export_contracts.py --check
web:
	npm run dev
test-live:
	TEST_DATABASE_URL=$(TEST_DATABASE_URL) npx playwright test -c tests/e2e/live.config.ts
