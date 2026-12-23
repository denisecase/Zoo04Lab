# Changelog

<!-- markdownlint-disable MD024 -->

All notable changes to this project will be documented in this file.

The format is based on **[Keep a Changelog](https://keepachangelog.com/en/1.1.0/)**.

---

## [Unreleased]

### Changed

- Renamed the Zoo deployment workflow to `deploy-zoo.yml` and standardized workflow headings and step labels.
- Updated the project history and removed references to the retired hosting service.

---

## [2.2.0] - 2026-12-23

### Added

- Linked animal demonstrations to Java source, contribution history, Javadocs, and available tests.
- Verified the exported Pages site against the MVC preview before upload.

### Changed

- Preserved console whitespace and highlighted the selected animal in a responsive menu.
- Replaced placeholder pages with project history and Java learning questions.
- Expanded the object-oriented programming guide and local preview instructions.
- Updated the Maven project URL to point to GitHub Pages.

### Removed

- Removed the launch and runtime configuration for the retired deployment.

---

<!-- Earlier release example
## [0.1.0] - 2026-12-21
git commit -m "Prepare 0.1.0"
git tag v0.1.0 -m "0.1.0"
git push origin v0.1.0
[0.1.0]: https://github.com/denisecase/Zoo04Lab/releases/tag/v0.1.0
-->

## [2.0.0] - 2026-12-23

This release builds on the original work of graduate students at Northwest Missouri State University.

### Added

- Maven Wrapper with a distribution checksum for development with Java 25 LTS.
- A local Zoo preview generated from the student Java classes and Spring MVC views.
  The build checks all 60 demonstrations and navigation under `/Zoo04Lab/`.
- An SBOM workflow that records SPDX and CycloneDX inventories and generator checksums.

### Changed

- Moved development instructions into [CONTRIBUTING.md](./CONTRIBUTING.md).
- Updated shared repository files with pup-up and retained Java build exclusions.

### Fixed

- Matched Lioness and Lion to console selections 37 and 38.
- Updated the menu and author utilities to read the existing source inventory.
- Serialized demonstration output capture and restored the original stream on failure.
- Used the student's implemented Yukon Moose size and height methods in selection 60.
- Migrated Frog tests to JUnit Jupiter, corrected the Abyssinian group test package,
  and connected the JaCoCo agent to Surefire.

## [1.0.0] - 2024-04-23

- Original as it was when finished in April 2024.

---

## Notes on versioning and releases

Use **[Semantic Versioning](https://semver.org/spec/v2.0.0.html)** when choosing a release number.

- **MAJOR** - Breaking changes.
- **MINOR** - Backward-compatible additions.
- **PATCH** - Fixes, documentation, and tooling.

## Release Procedure (Required)

Run the following tasks from the repository root when preparing a release.
Replace `X.Y.Z` with the release version throughout.

### Task 0. Verify Machine JDK

Use Eclipse Temurin 25 LTS and the Maven Wrapper.
See [Development Setup](./CONTRIBUTING.md#development-setup) for first-time setup.

```pwsh
$env:JAVA_HOME
java -version
javac -version
.\mvnw.cmd --version
```

### Task 1. Update release metadata (manual edits)

1. Update the Zoo04Lab project version in `pom.xml`.
   Leave the Spring Boot parent version unchanged during release numbering.
2. Move the unreleased entries under a dated `## [X.Y.Z] - YYYY-MM-DD` heading.
   Leave a new empty Unreleased section above it.
3. Update the links at the end of this file and check the JAR filename in the contributor guide.

### Task 2. Set Up & Validate

Review the working tree, refresh the pinned GitHub Actions, and audit the workflows.
The update command writes to the workflow files.
Review its diff before proceeding, especially after running pup-up.

```shell
git status --short
uvx gha-tools@latest autoupdate --pin=all -s specific --write .github/workflows
git diff -- .github/workflows
uvx zizmor@latest .github/
```

Build the Zoo, run the tests, generate coverage and inspect the resolved dependencies.

```pwsh
.\mvnw.cmd verify
.\mvnw.cmd dependency:tree
Start-Process .\target\site\jacoco\index.html
```

On macOS and Linux, use `sh mvnw` in place of `.\mvnw.cmd` and open the coverage report in a browser.
Stop if verification fails because the previous preview may still be present.

Check the console and preview the generated site.
Enter Y, try selections 37, 38, and 60, then enter Q.

```shell
java -cp target/classes edu.nwmissouri.zoo04lab.App
jwebserver -b 127.0.0.1 -p 8000 -d target/preview
```

Open <http://127.0.0.1:8000/Zoo04Lab/> and check the animal links and return navigation.
Press Ctrl+C to stop the preview.
Run the packaged web application and compare the same selections at <http://127.0.0.1:8080/>.
Press Ctrl+C when finished.

```shell
# java -jar target/Zoo04Lab-X.Y.Z.jar --server.address=127.0.0.1
java -jar target/Zoo04Lab-2.2.0.jar --server.address=127.0.0.1
```

### Task 3. Commit, push, tag

Review the release files before staging.
Stage only intended changes and review the staged diff before committing.

```shell
git status --short
git diff --check
# For metadata-only changes: git add -- CHANGELOG.md CONTRIBUTING.md pom.xml
# When all changes belong in the release:
git add -A
git update-index --chmod=+x mvnw
git diff --cached
```

After reviewing the staged changes, commit and push.

```shell
# git commit -m "Prepare X.Y.Z"
git commit -m "Prepare 2.2.0"
git push -u origin main
```

Verify the GitHub Actions runs for the release commit on main.
After success, tag that commit.

```shell
# git tag vX.Y.Z -m "X.Y.Z"
# git push origin vX.Y.Z
git tag v2.2.0 -m "2.2.0"
git push origin v2.2.0
```

The [release workflow](./.github/workflows/release-on-tag.yml) creates a GitHub Release for a valid tag with a zero patch number.
Other patch versions receive a Git tag only.

## Only As Needed (delete a tag)

Use only to remove an incorrect tag after confirming the version.

```shell
# git tag -d vX.Y.Z
# git push origin :refs/tags/vX.Y.Z
```

## Links

[Unreleased]: https://github.com/denisecase/Zoo04Lab/compare/v2.2.0...HEAD
[2.2.0]: https://github.com/denisecase/Zoo04Lab/releases/tag/v2.2.0
[2.0.0]: https://github.com/denisecase/Zoo04Lab/releases/tag/v2.0.0
[1.0.0]: https://github.com/denisecase/Zoo04Lab/releases/tag/v1.0.0

<!-- markdownlint-enable MD024 -->
