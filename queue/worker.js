const clickQueue = require("./queue");
const axios = require("axios");
const Location = require("../models/location");
const { redisClient, connectRedis } = require("../config/redis");
const timeModal = require("../models/timeModal");
const connectDB = require("../config/db"); // 🔥 MUST

const worker = () => {
  clickQueue.process(async (job) => {
    try {
      const { url_id, ip } = job.data;
      console.log("🔥 Worker running for:", ip);
      const ipAdders = await redisClient.get(ip); // ✅ ab safe

      let locationData;

      if (!ipAdders) {
        const result = await axios("http://ip-api.com/json/");
        locationData = result.data;
        await redisClient.set(ip, JSON.stringify({ location: locationData }), {
          EX: 3600,
        });
      } else {
        locationData = JSON.parse(ipAdders).location;
      }
      const continent = locationData.timezone?.split("/")[0];
      const city = locationData.city;
      const state = locationData.regionName;
      const country = locationData.country;
      const existing = await Location.findOne({
        continent,
        city,
        state,
        country,
        url_id: url_id,
      });
      if (existing) {
        existing.count += 1;
        await existing.save();
      } else {
        await Location.create({
          continent,
          city,
          state,
          country,
          url_id: url_id,
          count: 1,
        });
      }

       await timeModal.create({
        url_id: url_id,
      });

    } catch (err) {
      console.log("❌ Worker error:", err.message);
    }
  });
};

module.exports = { worker };
