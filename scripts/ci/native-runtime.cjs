// EAS CLI 24 and 28 list native builds with runtime.version. Some API
// responses expose runtimeVersion instead. Never infer it from appVersion.
function matchesNativeRuntime(build, expected) {
  if (typeof expected !== 'string' || !expected.trim()) return false;
  const versions = [build?.runtime?.version, build?.runtimeVersion].filter(v => v != null);
  return versions.length > 0 && versions.every(v => v === expected);
}

module.exports = { matchesNativeRuntime };
