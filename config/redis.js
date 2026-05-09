const { createClient } = require("redis");

const redisClient = createClient({
  socket: {
    host: "127.0.0.1",
    port: 6379,
  },
});

redisClient.on("error", (err) => {
  console.error("Redis Error:", err);
});

const connectRedis = async () => {
  if (!redisClient.isOpen) {
    // 🔥 duplicate connect se bachaega
    await redisClient.connect();
    console.log("✅ Redis Connected");
  }
};

module.exports = {
  redisClient,
  connectRedis,
};
