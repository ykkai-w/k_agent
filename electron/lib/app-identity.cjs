const fs = require("node:fs");
const path = require("node:path");

const APP_NAME = "k_agent";

function configureApplicationIdentity(app, exists = fs.existsSync) {
  const current = app.getPath("userData");
  const appData = app.getPath("appData");
  const legacy = path.join(appData, "kaii");
  const previous = path.join(appData, "kaii-agent");
  const renamed = path.join(appData, APP_NAME);
  // Older builds preferred the original profile even when both directories existed.
  // Reuse the same profile in place and never redirect a custom userData path.
  const isDefault = [legacy, previous, renamed].includes(current);
  const userData = isDefault ? [legacy, previous].find((dir) => exists(dir)) ?? current : current;
  if (app.getPath("sessionData") === current) app.setPath("sessionData", userData);
  app.setPath("userData", userData);
  app.setName(APP_NAME);
  return userData;
}

function resolveBundledSkillDirectory(value, fallback, exists = fs.existsSync) {
  const oldBundle = /[\\/]kaii(?:-agent)?\.app[\\/]Contents[\\/]Resources[\\/]app\.asar[\\/]resources[\\/]skills[\\/]?$/;
  return typeof value === "string" && oldBundle.test(value) && !exists(value) ? fallback : value;
}

module.exports = { APP_NAME, configureApplicationIdentity, resolveBundledSkillDirectory };
