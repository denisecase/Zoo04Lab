# Contributing

Contributions are welcome.
Please open an issue or discussion before making substantial changes.

Graduate students built the Zoo together.
Preserve their names, class names, individual coding styles, and demonstrations when making changes.

## Development Setup

Open a machine terminal where you want to clone the repository.

```shell
git clone https://github.com/denisecase/Zoo04Lab.git
cd Zoo04Lab
code .
```

If the code command is unavailable, choose **File > Open Folder** in VS Code and select Zoo04Lab.
Open a VS Code terminal in the folder containing pom.xml.

### Recommended VS Code Extensions

- **Extension Pack for Java** (vscjava.vscode-java-pack) supports Java editing, debugging, testing, and Maven.
- **Spring Boot Extension Pack** (vmware.vscode-boot-dev-pack) is optional for web development.
- **EditorConfig** and **markdownlint** help with repository conventions.

Allow the Java project import to finish.
Use **Java: Configure Java Runtime** to check the selected JDK.
Keep format on save disabled to avoid rewriting student contributions.

## Prepare the Environment

Use Git and a Java 25 LTS JDK for development and local execution.
We use Eclipse Temurin OpenJDK 25.
The [Maven project](pom.xml) still targets Java 17 bytecode for compatibility with the current Spring Boot release.
Java 25 runs that bytecode, so no intermediate JDK installation is required.

Run these checks in an ordinary PowerShell, macOS, or Linux terminal.

```text
git --version
java -version
javac -version
javadoc --version
```

All three Java tools should report version 25.
If they disagree, point your user-level JAVA_HOME at the JDK folder, put its bin directory first on PATH, and reopen the terminal.

## Validate

The included wrapper downloads Maven on first use and checks the distribution checksum.
The first run needs internet access for Maven and dependencies.
Expect Maven 3.10.3 running on Java 25.

### Windows PowerShell

```powershell
.\mvnw.cmd --version
.\mvnw.cmd verify
```

### macOS and Linux

```bash
sh mvnw --version
sh mvnw verify
```

## Preview the Zoo

### Preview the published layout

After Maven verification succeeds, run the Pages exporter from the repository root.
This optional step uses Node.js with built-in fetch (tested with Node.js 24).
No npm install is required.

```powershell
node pages/export.mjs target/Zoo04Lab-2.2.0.jar
jwebserver -b 127.0.0.1 -p 8000 -d target/pages
```

Wait for the verification message before starting the server.
Open <http://127.0.0.1:8000/> and follow the Zoo and Javadoc links.
Press Ctrl+C to stop the server.
Use the JAR name from the current build if the version changes.

The [Zoo deployment workflow](.github/workflows/deploy-zoo.yml) runs Maven package, including tests, then [exports the site](pages/export.mjs) from the running JAR.
The exporter copies the historical Javadocs from docs/ and replaces only the staged index with the landing page.
It converts MVC links to relative paths such as zoo/animal-24.html.
The [site checks](pages/verify.mjs) compare exported menus and escaped demonstrations with the tested MVC preview and check links before Actions uploads target/pages/.
Local serving mounts that directory at the server root, while GitHub mounts it at /Zoo04Lab/.
Never publish output from a failed build or export.

### Preview with the JDK alone

After verification succeeds, start the JDK file server from the repository root on any platform.

```text
jwebserver -b 127.0.0.1 -p 8000 -d target/preview
```

Visit <http://127.0.0.1:8000/Zoo04Lab/> and press Ctrl+C in the terminal to stop the preview.
Serve the parent directory so the project path matches GitHub Pages.

ZooSiteTest renders the Spring MVC routes through Thymeleaf and compares each selection with the corresponding Java group.
It checks the menu and local links before writing pages under target/preview/Zoo04Lab/.
If verification fails, inspect the selection in the test log before previewing again.
A previous successful preview may still exist.
This MVC preview uses paths such as /Zoo04Lab/animals/24/ and links to the hosted API.
It omits the Pages landing page and bundled Javadocs.
Both previews use the same self-contained template styles.

## Run the Console Application

After compilation, use the same command on all platforms.

```text
java -cp target/classes edu.nwmissouri.zoo04lab.App
```

Enter Y to see the menu, choose an animal number, and enter Q at the menu to leave.
Enter N at the first prompt for a quick startup check.

## Run the Web Application Locally

After verify succeeds, start the packaged Spring Boot app on either platform.

```text
java -jar target/Zoo04Lab-2.2.0.jar --server.address=127.0.0.1
```

Open <http://127.0.0.1:8080/> and choose an animal.
Try [the first demonstration](http://127.0.0.1:8080/?id=1) as a quick check.
Press Ctrl+C in the terminal to stop the server.

For debugging in VS Code, open App.java or AppWeb.java and select **Debug** above main.
Use the integrated terminal for console input.
For the web app, keep the working directory at the project root because menu discovery reads the source tree.

## Automated Quality Checks

| Check | Windows PowerShell | macOS and Linux |
| --- | --- | --- |
| Compile only | `.\mvnw.cmd compile` | `sh mvnw compile` |
| Tests and static preview | `.\mvnw.cmd test` | `sh mvnw test` |
| Full build and JaCoCo report | `.\mvnw.cmd verify` | `sh mvnw verify` |
| Whitespace in tracked edits | `git diff --check` | `git diff --check` |

Check target/surefire-reports/ for individual test results.
After verify succeeds, open target/site/jacoco/index.html for coverage.
Coverage includes the demonstrations exercised during static generation.

## Generate Javadoc

The current plugin writes directly into the tracked docs/ folder.
Use a separate disposable clone for previews to protect existing documentation edits.

| Purpose | Windows PowerShell | macOS and Linux |
| --- | --- | --- |
| Check Javadoc | `.\mvnw.cmd javadoc:javadoc` | `sh mvnw javadoc:javadoc` |
| Preview with doclint disabled | `.\mvnw.cmd javadoc:javadoc "-Ddoclint=none"` | `sh mvnw javadoc:javadoc "-Ddoclint=none"` |

The standard check currently reports invalid tags in several historical classes, including Floppy and Goat.
The preview command generates docs/index.html while bypassing those checks.
Keep the strict check as the measure of documentation quality.

## Troubleshooting

- **Wrapper missing** — Check that you opened the folder containing pom.xml and the wrapper scripts.
- **Wrong Java version** — Compare the wrapper version output with the Java checks above and restart VS Code after changing your environment.
- **Port in use** — Stop your earlier server with Ctrl+C before starting another.
- **Missing animal menu** — Start the JAR from the repository root with src/main/java present.
- **Unexpected build files in Git** — Review the working tree before contributing.
  Javadoc previews can change many files under docs/.

## Save Progress

Review tracked and untracked files before committing.
Keep generated reports and local baseline archives out of the pull request.

```shell
git status --short
git diff --check
git diff
```

## Pull Requests

Keep each pull request focused and explain what visitors or developers will notice.
Include the checks you ran, their results, and any existing failures.
Preserve author comments, historical links, and meaningful tests.
Include regression tests when changing behavior.

## Licensing

The repository has no explicit project-wide license file.
Preserve existing attribution and third-party notices.
Contribute only material you have permission to share and ask the maintainers about reuse rights.

## Release

See the release procedure in [CHANGELOG.md](./CHANGELOG.md).
