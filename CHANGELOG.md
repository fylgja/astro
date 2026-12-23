# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
[unreleased]: https://github.com/fylgja/astro/compare/0.1.0...HEAD

### Added

- The `layer` option, to rename the cascade layer or turn it off.

### Changed

- The stylesheets from `autoInclude` load in cascade layers, each package in a sublayer of
  `fylgja` (`fylgja.tokens`, `fylgja.base`, ...). Your unlayered CSS now always wins over them,
  whatever the specificity. Set `layer: false` for the old behavior.

### Fixed

- `@astrojs/mdx` and `@astrojs/sitemap` are peer dependencies now, so a project on a newer
  version no longer gets a second copy installed next to its own.
- The Lightning CSS warning for `:target-current`, `:target-before` and `:target-after` is no
  longer printed on every build. Browsers support these scroll marker pseudo-classes, Lightning
  CSS does not know them yet but keeps the rule.

## 0.1.0 - 2026-12-07

Initial Release 🎉
