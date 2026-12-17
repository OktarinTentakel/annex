#
# ~MAKEFILE~
#
# Every routine action is one target, everything Node runs in the Docker container,
# so the host only needs Docker, Make and git. `make` alone lists all targets.
#



###[ HELP ]#############################################################################################################

# lists every target with a `## description`, grouped by the section header above it; the logo goes through '%s',
# so its backslashes and quotes stay literal
.PHONY: help
help: ## shows this help
	@printf '\n$(CYAN)$(BOLD)%s\n%s\n%s\n%s$(RESET)  %s\n' \
		'   __ _ _ __  _ __   _____  __' \
		'  / _` | '\''_ \| '\''_ \ / _ \ \/ /' \
		' | (_| | | | | | | |  __/>  < ' \
		'  \__,_|_| |_|_| |_|\___/_/\_\' \
		'everyday frontend solutions'
	@awk 'BEGIN {FS = ":.*## "} \
		/^###\[ .* \]/ {section = $$0; gsub(/^###\[ | \]#*$$/, "", section); next} \
		/^[a-zA-Z_-]+:.*## / { \
			if( section != "" ){ printf "\n$(YELLOW)$(BOLD)%s$(RESET)\n", section; section = "" } \
			printf "  $(CYAN)make %-16s$(RESET)%s\n", $$1, $$2 \
		}' $(MAKEFILE_LIST)
	@printf '\n$(DIM)Starting, building, documenting and checking install missing dependencies on their own.$(RESET)\n\n'



###[ VARIABLES ]########################################################################################################

.DEFAULT_GOAL := help
SHELL := /bin/sh

SERVICE := dev

# Compose v2 ships as a Docker plugin, older setups only have the standalone binary, which does not find compose.yml
# on its own
COMPOSE := $(shell \
	if docker compose version >/dev/null 2>&1; then echo 'docker compose'; else echo 'docker-compose --file compose.yml'; fi \
)

# the container runs as the host user (see compose.yml), so generated files belong to whoever called make,
# which matters on Linux hosts; HOME points somewhere writable, since that user has no home in the container
export HOST_UID := $(shell id -u)
export HOST_GID := $(shell id -g)
RUN := $(COMPOSE) run --rm
RUN_AS_HOST_USER := $(RUN) -u "$(HOST_UID):$(HOST_GID)" -e HOME=/tmp

# npm's own record of the installed tree, the marker for "dependencies installed" (see HELPERS)
DEPENDENCIES := node_modules/.package-lock.json

# the host's platform in npm's terms (darwin-arm64, linux-x64, …), for TypeScript's native binary (see HELPERS)
HOST_PLATFORM := $(shell uname -s | tr '[:upper:]' '[:lower:]')-$(shell uname -m | sed 's/x86_64/x64/;s/aarch64/arm64/')

# colours only where the terminal supports them
BOLD := $(shell tput bold 2>/dev/null)
DIM := $(shell tput dim 2>/dev/null)
CYAN := $(shell tput setaf 6 2>/dev/null)
YELLOW := $(shell tput setaf 3 2>/dev/null)
RESET := $(shell tput sgr0 2>/dev/null)



###[ ENVIRONMENT ]######################################################################################################

# one step after the other through $(MAKE), so the order also holds under `make -j`
.PHONY: setup
setup: ## prepares a dev environment from scratch: hooks, image, dependencies, test run
	@$(MAKE) --no-print-directory check-host-tools
	$(MAKE) --no-print-directory enable-hooks
	$(MAKE) --no-print-directory create
	$(MAKE) --no-print-directory install
	$(MAKE) --no-print-directory run-tests
	@if head -c 9 HANDOFF.md 2>/dev/null | grep -q 'GITCRYPT'; then \
		printf '$(YELLOW)HANDOFF.md is locked, unlock it with git-crypt (see "Handoff" in AGENTS.md)$(RESET)\n'; \
	fi
	@printf '$(CYAN)$(BOLD)Ready:$(RESET) `make start` serves the site, `make` lists every target.\n'

.PHONY: teardown
teardown: ## removes the dev environment: container, image and node_modules (make setup restores it)
	$(COMPOSE) down --rmi local --remove-orphans
	rm -rf node_modules

.PHONY: create
create: ## rebuilds the Docker image from scratch
	$(COMPOSE) build --pull --no-cache

.PHONY: install
install: ## installs dependencies exactly as the lock file says
	$(RUN_AS_HOST_USER) $(SERVICE) npm ci
	@$(MAKE) --no-print-directory add-host-typescript
	@touch $(DEPENDENCIES)

# skips releases younger than two days, so a broken or hijacked release has time to be caught and pulled before it
# lands here; applies to transitive packages too
.PHONY: upgrade
upgrade: ## updates dependencies within their ranges to releases at least 48 hours old, refreshes the lock file
	$(RUN_AS_HOST_USER) $(SERVICE) npm update --min-release-age=2
	@$(MAKE) --no-print-directory add-host-typescript

.PHONY: list-outdated
list-outdated: ## lists dependencies with newer versions available
	-$(RUN_AS_HOST_USER) $(SERVICE) npm outdated



###[ DEVELOPMENT ]######################################################################################################

.PHONY: start
start: $(DEPENDENCIES) ## serves docs/ with live rebuilds of dist/ and the reference (pass PORT=8443 when 443 is taken)
	$(COMPOSE) up

.PHONY: start-detached
start-detached: $(DEPENDENCIES) ## serves docs/ in the background (see `make show-logs`, `make stop`)
	$(COMPOSE) up --detach

.PHONY: show-logs
show-logs: ## follows the output of the dev container, e.g. rebuild errors (ctrl+c leaves it running)
	$(COMPOSE) logs --follow

.PHONY: stop
stop: ## stops the dev container
	$(COMPOSE) stop

# keeps the container and its settings, so a changed compose.yml or PORT needs `make stop` and a new start
.PHONY: restart
restart: $(DEPENDENCIES) ## restarts the dev container, e.g. after a dependency update (tasks.js restarts itself)
	$(COMPOSE) restart

.PHONY: build
build: $(DEPENDENCIES) ## minifies source/ into dist/, generates its declarations into types/, updates the examples
	$(RUN_AS_HOST_USER) $(SERVICE) npm run --silent build

.PHONY: build-docs
build-docs: $(DEPENDENCIES) ## renders the jsdoc reference into docs/documentation/
	$(RUN_AS_HOST_USER) $(SERVICE) npm run --silent docs

.PHONY: compile
compile: build build-docs run-tests ## builds, documents and tests in one go, before every commit



###[ CHECKS ]###########################################################################################################

# TOPIC picks a single module's tests, e.g. `make run-tests TOPIC=strings`, by passing AVA the module's test file
.PHONY: run-tests
run-tests: $(DEPENDENCIES) ## runs the tests against source/, then against dist/ (TOPIC=strings for one module)
	$(RUN_AS_HOST_USER) $(SERVICE) npm run --silent test -- $(if $(TOPIC),'test/$(TOPIC).test.*')
	$(RUN_AS_HOST_USER) $(SERVICE) npm run --silent test-dist -- $(if $(TOPIC),'test/$(TOPIC).test.*')

.PHONY: lint
lint: $(DEPENDENCIES) ## checks source/ and the build scripts with ESLint
	$(RUN_AS_HOST_USER) $(SERVICE) npm run --silent lint

# the tests import the library like a consumer, so TypeScript reads the declarations in types/, generated from the
# jsdoc of source/; building first keeps them current
.PHONY: check-types
check-types: build ## type-checks the tests against the declarations generated from the jsdoc, with TypeScript
	$(RUN_AS_HOST_USER) $(SERVICE) npm run --silent check-types



###[ SHELLS ]###########################################################################################################

.PHONY: open-shell
open-shell: ## opens a shell in a fresh container
	$(RUN) $(SERVICE) bash

.PHONY: attach-shell
attach-shell: ## opens a shell in the running dev container (see `make start`)
	$(COMPOSE) exec $(SERVICE) bash



###[ REPOSITORY ]#######################################################################################################

# git never activates hooks from a clone on its own; these keep HANDOFF.md from being committed or pushed unencrypted
.PHONY: enable-hooks
enable-hooks: ## activates the repository's git hooks in .githooks (part of make setup)
	git config core.hooksPath .githooks

.PHONY: check-handoff
check-handoff: ## verifies HANDOFF.md is encrypted, staged and in every commit of the current branch
	@git cat-file -e :HANDOFF.md 2>/dev/null \
		|| { printf '$(YELLOW)$(BOLD)HANDOFF.md is not in the index (deleted or unstaged)$(RESET)\n'; exit 1; }
	@.githooks/check-handoff-encryption --staged
	@.githooks/check-handoff-encryption HEAD
	@printf '$(CYAN)HANDOFF.md is encrypted, staged and in every commit of the current branch$(RESET)\n'



###[ HELPERS ]##########################################################################################################

# fails early with a hint, instead of a less helpful error from deep inside a Docker build
.PHONY: check-host-tools
check-host-tools:
	@command -v docker >/dev/null 2>&1 \
		|| { echo 'Docker is missing, install Docker Desktop or Docker Engine first'; exit 1; }
	@docker info >/dev/null 2>&1 || { echo 'Docker is installed but not running, start it first'; exit 1; }
	@$(COMPOSE) version >/dev/null 2>&1 || { echo 'Docker Compose is missing, install the Compose plugin first'; exit 1; }

# Marks the dependencies as installed. Targets that need them depend on this file, so Make installs first whenever
# the file is missing or older than package.json or package-lock.json, and skips the install otherwise.
# npm writes the file only when it installs something, so the recipe touches it as well: otherwise a package.json
# change without a dependency change would leave it older for good, and every later run would install again.
$(DEPENDENCIES): package.json package-lock.json
	$(RUN_AS_HOST_USER) $(SERVICE) npm install
	@$(MAKE) --no-print-directory add-host-typescript
	@touch $@

# TypeScript 7 runs a native binary from a platform package, and npm installs only the container's, so an IDE on the
# host could not start the project's TypeScript. This unpacks the host's package next to it, at the installed
# TypeScript's version, unknown to npm: npm ci, install and update remove it, so every target running them calls
# this. A host without such a package gets a warning, the container's TypeScript works regardless.
.PHONY: add-host-typescript
add-host-typescript:
	@$(RUN_AS_HOST_USER) $(SERVICE) sh -c '\
		package="@typescript/typescript-$(HOST_PLATFORM)"; \
		target="$$PWD/node_modules/$$package"; \
		if [ -d "$$target" ]; then exit 0; fi; \
		version="$$(node -p "require(\"./node_modules/typescript/package.json\").version")"; \
		cd /tmp \
		&& archive="$$(npm pack --silent "$$package@$$version")" \
		&& mkdir -p "$$target" \
		&& tar -xzf "$$archive" -C "$$target" --strip-components=1 \
		&& rm "$$archive" \
		|| echo "no TypeScript binary for $(HOST_PLATFORM), the IDE needs its own TypeScript"'
