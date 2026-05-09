const { default: axios } = require("axios");
const { redisClient } = require("../config/redis");
const Url = require("../models/Url");
const Location = require("../models/location");
const timeModal = require("../models/timeModal");
const mongoose = require("mongoose");
const clickQueue = require("../queue/queue");

const getChartData = async (req, res) => {
  try {
    const { type, shortUrl } = req.query;
    const urlData = await Url.findOne({ shortCode: shortUrl });
    // const urlData = await timeModal.findOne({url_id: urlData._id });
    if (!urlData) {
      return res.status(404).json({ error: "URL not found" });
    }
    const now = new Date();
    let filterDate = new Date();

    // 🔥 time filter
    if (type === "Hour") {
      filterDate.setHours(now.getHours() - 10);
    } else if (type === "Day") {
      filterDate.setDate(now.getDate() - 10);
    } else if (type === "Week") {
      filterDate.setDate(now.getDate() - 28);
    } else if (type === "Month") {
      filterDate.setMonth(now.getMonth() - 6);
    }

    // 🔥 DB query
    const data = await timeModal.find({
      url_id: new mongoose.Types.ObjectId(urlData._id),
      createdAt: { $gte: filterDate },
    });
    // 🔥 grouping
    const result = {};

    data.forEach((item) => {
      const date = new Date(item.createdAt);
      let key;
      if (type === "Hour") {
        key = date.getHours(); // 0–23
      } else if (type === "Day") {
        key = date.toLocaleDateString("en-IN"); // 22/4/2026
      } else if (type === "Week") {
        const week = Math.ceil(date.getDate() / 7);
        key = `Week ${week}`;
      } else if (type === "Month") {
        key = `${date.getMonth() + 1}-${date.getFullYear()}`;
      }

      if (!result[key]) {
        result[key] = 0;
      }

      result[key] += 1; // 👉 हर row = 1 click
    });
    return res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const trackAndGetUrl = async (req, res) => {
  try {
    const tinyUrtLink = req.query.tinyUrtLink;
    const urlData = await Url.findOne({ shortCode: tinyUrtLink });
    if (!urlData) {
      return res.status(404).json({ error: "URL not found" });
    }

    await location.create({
      url_id: urlData._id,
    });

    return res.json(urlData.url);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUrl = async (req, res) => {
  try {
    const tinyUrtLink = req.query.tinyUrtLink;
    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;

    let urlData;
    let locationData;

    // 🔥 1. Redis check
    const cachedData = await redisClient.get(tinyUrtLink);
    if (!cachedData) {
      urlData = await Url.findOne({ shortCode: tinyUrtLink });
      await redisClient.set(
        tinyUrtLink,
        JSON.stringify({
          url: urlData.url,
          id: urlData._id,
        }),
        { EX: 3600 },
      );
    } else {
      urlData = JSON.parse(cachedData);
    }
    if (!urlData) {
      return res.status(404).json({ error: "URL not found" });
    }
    res.json(urlData.url);

    await clickQueue.add({
      url_id: urlData.id,
      ip,
    });
  } catch (error) {
    console.log("ERROR:", error);
    res.status(500).json({ error: error.message });
  }
};

const postUrl = async (req, res) => {
  const url = req.body.url;
  const alias = req.body.alias;
  try {
    // const { url, alias } = req.body;
    const existing = await Url.findOne({ shortCode: alias });
    if (existing) {
      return res.json({
        message: "Data already exists",
        data: existing.shortCode,
      });
    }
    const newUrl = await Url.create({
      url,
      shortCode: alias,
    });
    return res.json({
      message: "Data added successfully",
      data: newUrl.shortCode,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const postTime = async (req, res) => {
  try {
    const { url_id } = req.body;
    const newClick = await Location.create({
      url_id,
      count: 1,
    });

    return res.json({
      message: "Click added successfully",
      data: newClick,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const chartData = async (req, res) => {
  try {
    const shortUrl = req.query.shortUrl;
    const urlData = await Url.findOne({ shortCode: shortUrl });
    const result = await Location.find({ url_id: urlData._id });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const bigUrl = async (req, res) => {
  try {
    const Link = req.query.Link;
    const urlData = await Url.findOne({ shortCode: Link });

    res.json(urlData.url);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getUrl,
  postUrl,
  chartData,
  bigUrl,
  postTime,
  trackAndGetUrl,
  getChartData,
};
