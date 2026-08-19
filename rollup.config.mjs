import commonjs from "@rollup/plugin-commonjs";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";

export default {
  input: "src/index.ts",
  output: [
    {
      file: "dist/index.cjs.js",
      format: "cjs",
    },
    {
      file: "dist/index.esm.js",
      format: "esm",
    },
  ],
  plugins: [
    typescript({
      declaration: true,
      declarationDir: "dist",
      outputToFilesystem: true,
      sourceMap: false,
    }),
    nodeResolve({
      extensions: [".mjs", ".js", ".json", ".ts", ".tsx"],
    }),
    commonjs(),
    terser(),
  ],
  external: ["react", "react-dom"],
};
