const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { configureApplicationIdentity, resolveBundledSkillDirectory } = require("../../electron/lib/app-identity.cjs");

function appFor(userData, sessionData = userData) {
  const paths = { appData: "/profiles", userData, sessionData };
  return { paths, getPath: (key) => paths[key], setPath: (key, value) => { paths[key] = value; }, setName(name) { this.name = name; } };
}

test("renaming the app reuses the existing conversation and credential profile", () => {
  const app = appFor(path.join("/profiles", "kaii-agent"));
  assert.equal(configureApplicationIdentity(app, (file) => file === path.join("/profiles", "kaii")), path.join("/profiles", "kaii"));
  assert.equal(app.paths.sessionData, app.paths.userData);
  assert.equal(app.name, "k_agent");
});

test("existing profiles remain in place after packaging under the new name", () => {
  const current = path.join("/profiles", "k_agent");
  const previous = path.join("/profiles", "kaii-agent");
  const legacy = path.join("/profiles", "kaii");
  for (const [dirs, expected] of [[[previous], previous], [[legacy], legacy], [[legacy, previous], legacy], [[], current]]) {
    const app = appFor(current);
    assert.equal(configureApplicationIdentity(app, (dir) => dirs.includes(dir)), expected);
    assert.equal(app.paths.sessionData, expected);
    assert.equal(app.name, "k_agent");
  }
  const customSession = appFor(current, "/isolated/session");
  assert.equal(configureApplicationIdentity(customSession, (dir) => dir === previous), previous);
  assert.equal(customSession.paths.sessionData, "/isolated/session");
});

test("explicit user and browser test profiles are preserved", () => {
  const app = appFor("/isolated/user", "/isolated/session");
  assert.equal(configureApplicationIdentity(app, () => true), "/isolated/user");
  assert.equal(app.paths.sessionData, "/isolated/session");
});

test("a moved bundled skill directory follows the renamed app while custom paths stay unchanged", () => {
  const previous = "/Applications/kaii.app/Contents/Resources/app.asar/resources/skills";
  const current = "/Applications/k_agent.app/Contents/Resources/app.asar/resources/skills";
  const previousAgent = "/Applications/kaii-agent.app/Contents/Resources/app.asar/resources/skills";
  assert.equal(resolveBundledSkillDirectory(previousAgent, current, () => false), current);
  assert.equal(resolveBundledSkillDirectory(previous, current, () => false), current);
  assert.equal(resolveBundledSkillDirectory(previous, current, () => true), previous);
  assert.equal(resolveBundledSkillDirectory("/my/skills", current, () => false), "/my/skills");
});
