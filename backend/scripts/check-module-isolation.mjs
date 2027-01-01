import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import * as ts from "typescript";

const projectRoot = process.cwd();
const tsconfigPath = path.join(projectRoot, "tsconfig.json");
const srcDirectory = path.join(projectRoot, "src");
const modulesDirectory = path.join(srcDirectory, "modules");

const normalize = (filePath) =>
  path.resolve(filePath).replaceAll("\\", "/").toLowerCase();

function getModuleName(filePath) {
  const relativePath = path.relative(
    modulesDirectory,
    filePath,
  );

  if (
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    return null;
  }

  return relativePath.split(path.sep)[0] || null;
}

function getModuleSpecifier(node) {
  if (
    (ts.isImportDeclaration(node) ||
      ts.isExportDeclaration(node)) &&
    node.moduleSpecifier &&
    ts.isStringLiteral(node.moduleSpecifier)
  ) {
    return node.moduleSpecifier.text;
  }

  if (
    ts.isCallExpression(node) &&
    node.arguments.length === 1 &&
    ts.isStringLiteral(node.arguments[0])
  ) {
    const expression = node.expression;

    // Dynamic import("...")
    if (expression.kind === ts.SyntaxKind.ImportKeyword) {
      return node.arguments[0].text;
    }

    // require("...")
    if (
      ts.isIdentifier(expression) &&
      expression.text === "require"
    ) {
      return node.arguments[0].text;
    }
  }

  // import("...") used as a TypeScript type
  if (
    ts.isImportTypeNode(node) &&
    ts.isLiteralTypeNode(node.argument) &&
    ts.isStringLiteral(node.argument.literal)
  ) {
    return node.argument.literal.text;
  }

  return null;
}

function resolveImport(specifier, containingFile, options) {
  const result = ts.resolveModuleName(
    specifier,
    containingFile,
    options,
    ts.sys,
  );

  return result.resolvedModule?.resolvedFileName ?? null;
}

function checkModuleIsolation() {
  if (!fs.existsSync(tsconfigPath)) {
    console.error("Architecture check failed: tsconfig.json not found.");
    process.exitCode = 1;
    return;
  }

  if (!fs.existsSync(modulesDirectory)) {
    console.error("Architecture check failed: src/modules not found.");
    process.exitCode = 1;
    return;
  }

  const configFile = ts.readConfigFile(
    tsconfigPath,
    ts.sys.readFile,
  );

  if (configFile.error) {
    console.error(
      ts.flattenDiagnosticMessageText(
        configFile.error.messageText,
        "\n",
      ),
    );
    process.exitCode = 1;
    return;
  }

  const parsedConfig = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    projectRoot,
  );

  if (parsedConfig.errors.length > 0) {
    console.error(
      ts.formatDiagnosticsWithColorAndContext(
        parsedConfig.errors,
        {
          getCurrentDirectory: ts.sys.getCurrentDirectory,
          getCanonicalFileName: (fileName) => fileName,
          getNewLine: () => ts.sys.newLine,
        },
      ),
    );
    process.exitCode = 1;
    return;
  }

  const violations = [];

  for (const fileName of parsedConfig.fileNames) {
    const sourceModule = getModuleName(fileName);

    // Only enforce imports originating inside a module.
    if (!sourceModule) continue;

    const sourceFile = ts.createSourceFile(
      fileName,
      fs.readFileSync(fileName, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );

    function visit(node) {
      const specifier = getModuleSpecifier(node);

      if (specifier) {
        const resolvedFile = resolveImport(
          specifier,
          fileName,
          parsedConfig.options,
        );

        if (resolvedFile) {
          const targetModule = getModuleName(resolvedFile);

          if (
            targetModule &&
            normalize(targetModule) !== normalize(sourceModule)
          ) {
            const location = sourceFile.getLineAndCharacterOfPosition(
              node.getStart(sourceFile),
            );

            violations.push({
              sourceModule,
              targetModule,
              fileName: path.relative(projectRoot, fileName),
              line: location.line + 1,
              specifier,
            });
          }
        }
      }

      ts.forEachChild(node, visit);
    }

    visit(sourceFile);
  }

  if (violations.length > 0) {
    console.error("\nMODULE ISOLATION VIOLATIONS FOUND\n");

    for (const violation of violations) {
      console.error(
        `${violation.fileName}:${violation.line}`,
      );
      console.error(
        `  ${violation.sourceModule} imports ${violation.targetModule}`,
      );
      console.error(`  Import: ${violation.specifier}\n`);
    }

    console.error(
      `Found ${violations.length} cross-module import(s).`,
    );
    process.exitCode = 1;
    return;
  }

  console.log("Module isolation check passed.");
  console.log("No cross-module implementation imports found.");
}

checkModuleIsolation();
