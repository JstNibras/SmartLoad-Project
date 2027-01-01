
module.exports = {
  forbidden: [
    {
      name: "no-cross-module-imports",
      comment:
        "A module must not import another module's implementation.",
      severity: "error",

      from: {
        path: "^src/modules/([^/]+)/",
      },

      to: {
        path: "^src/modules/",
        pathNot: "^src/modules/$1/",
      },
    },
  ],

  options: {
    tsConfig: {
      fileName: "tsconfig.json",
    },

    // Include type-only dependencies in the analysis.
    tsPreCompilationDeps: true,
  },
};
