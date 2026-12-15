import { Config } from "@remotion/cli/config";

// Laptop defaults: no GPU, 12 GB RAM. Override per render with --concurrency.
Config.setVideoImageFormat("jpeg");
Config.setConcurrency(2);
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("swangle");
