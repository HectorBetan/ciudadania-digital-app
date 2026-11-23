const path = require("node:path");
module.exports = {
  content: [path.join(__dirname, "app/**/*.{ts,tsx}"), path.join(__dirname, "../../src/components/**/*.{ts,tsx}")],
  theme: { extend: {} },
  plugins: [],
};
