function shouldStartBackend(environment = process.env) {
  return Boolean(
    environment.RENDER || environment.PORT || environment.NODE_ENV === 'production',
  );
}

module.exports = { shouldStartBackend };
