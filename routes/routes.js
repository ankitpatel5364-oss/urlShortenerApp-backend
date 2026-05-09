const express = require("express");
const router = express.Router();

const shorturlcontroller = require("../controllers/shorturlcontroller");

router.get("/getUrl", shorturlcontroller.getUrl);
router.get("/bigUrl", shorturlcontroller.bigUrl);
router.get("/chartData", shorturlcontroller.chartData);
router.post("/postUrl", shorturlcontroller.postUrl);
router.get("/trackAndGetUrl", shorturlcontroller.trackAndGetUrl);
router.get("/getChartData", shorturlcontroller.getChartData);

module.exports = router;
