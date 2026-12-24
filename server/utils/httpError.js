// An error whose message is safe to show to the client.
module.exports = (status, message) => Object.assign(new Error(message), { status });
