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
	@printf '\n'



###[ VARIABLES ]########################################################################################################

.DEFAULT_GOAL := help
SHELL := /bin/sh

# colours only where the terminal supports them
BOLD := $(shell tput bold 2>/dev/null)
CYAN := $(shell tput setaf 6 2>/dev/null)
YELLOW := $(shell tput setaf 3 2>/dev/null)
RESET := $(shell tput sgr0 2>/dev/null)



###[ REPOSITORY ]#######################################################################################################

# git never activates hooks from a clone on its own; these keep HANDOFF.md from being committed or pushed unencrypted
.PHONY: enable-hooks
enable-hooks: ## activates the repository's git hooks in .githooks
	git config core.hooksPath .githooks

.PHONY: check-handoff
check-handoff: ## verifies HANDOFF.md is encrypted, staged and in every commit of the current branch
	@git cat-file -e :HANDOFF.md 2>/dev/null \
		|| { printf '$(YELLOW)$(BOLD)HANDOFF.md is not in the index (deleted or unstaged)$(RESET)\n'; exit 1; }
	@.githooks/check-handoff-encryption --staged
	@.githooks/check-handoff-encryption HEAD
	@printf '$(CYAN)HANDOFF.md is encrypted, staged and in every commit of the current branch$(RESET)\n'
