const Queue = require("bull");

const clickQueue = new Queue("click-queue", {
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
});

module.exports = clickQueue;
