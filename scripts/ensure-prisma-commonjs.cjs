const fs = require("node:fs");
const path = require("node:path");

const packagePath = path.resolve(__dirname, "../app/generated/prisma/package.json");
const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));

if (packageJson.type !== "commonjs") {
  packageJson.type = "commonjs";
  fs.writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`);
}