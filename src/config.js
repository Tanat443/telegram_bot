import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getStoredConfig, saveStoredConfig } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const configPath = path.join(rootDir, "data", "config.json");
const runtimeConfigPath = path.join(os.tmpdir(), "instagram-telegram-gate-config.json");

export function loadDotEnv() {
  const envPath = path.join(rootDir, ".env");
  return fs.readFile(envPath, "utf8")
    .then((content) => {
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const eq = line.indexOf("=");
        if (eq === -1) continue;
        const key = line.slice(0, eq).trim();
        const value = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
        if (key && process.env[key] === undefined) process.env[key] = value;
      }
    })
    .catch((error) => {
      if (error.code !== "ENOENT") throw error;
    });
}

export async function readConfig() {
  const storedConfig = await getStoredConfig();
  if (storedConfig) return applyEnvOverrides(storedConfig);

  let config;
  try {
    const runtimeContent = await fs.readFile(runtimeConfigPath, "utf8");
    config = JSON.parse(runtimeContent);
    return applyEnvOverrides(config);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  const content = await fs.readFile(configPath, "utf8");
  config = JSON.parse(content);
  return applyEnvOverrides(config);
}

export async function writeConfig(config) {
  if (await saveStoredConfig(config)) return;

  const content = `${JSON.stringify(config, null, 2)}\n`;

  try {
    await fs.mkdir(path.dirname(configPath), { recursive: true });
    await fs.writeFile(configPath, content, "utf8");
    return;
  } catch (error) {
    if (error.code !== "EROFS") throw error;
  }

  await fs.writeFile(runtimeConfigPath, content, "utf8");
}

export async function readCampaigns(config = null) {
  const baseConfig = config || await readConfig();
  const configuredCampaigns = Array.isArray(baseConfig.campaigns) ? baseConfig.campaigns : [];
  return configuredCampaigns
    .map((campaign) => normalizeCampaign(campaign))
    .filter((campaign) => campaign.status !== "paused")
    .sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0));
}

export async function readConfigForCampaignId(campaignId) {
  const config = await readConfig();
  const configuredCampaigns = Array.isArray(config.campaigns) ? config.campaigns : [];
  const configuredCampaign = configuredCampaigns.find((campaign) => (
    String(campaign._id || campaign.id) === String(campaignId)
    && campaign.status !== "paused"
  ));
  return configuredCampaign ? mergeConfigWithCampaign(config, configuredCampaign) : null;
}

export async function readConfigForStartPayload(payload) {
  const config = await readConfig();
  const normalizedPayload = String(payload || "").trim();
  const configuredCampaigns = Array.isArray(config.campaigns) ? config.campaigns : [];
  const activeCampaigns = configuredCampaigns
    .filter((campaign) => campaign.status !== "paused" && !campaign.paidChannel && !campaign.directDestination)
    .sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0));
  const configuredCampaign = normalizedPayload
    ? activeCampaigns.find((campaign) => String(campaign.telegram?.startPayload || campaign.startPayload || "") === normalizedPayload)
    : activeCampaigns.find((campaign) => campaign.isPrimary === true) || activeCampaigns[0];
  return configuredCampaign ? mergeConfigWithCampaign(config, configuredCampaign) : null;
}

export function getEnv(name, fallback = "") {
  return process.env[name] || fallback;
}

export function requireEnv(name) {
  const value = getEnv(name);
  if (!value) throw new Error(`Missing required env: ${name}`);
  return value;
}

export function normalizeUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}

function applyEnvOverrides(config) {
  config.instagram = config.instagram || {};
  const directMessage = config.instagram.directMessage || {};
  config.instagram.directMessage = {
    ...directMessage,
    ...normalizeDirectMessageContent(directMessage, config.instagram.privateReplyText),
    buttonText: directMessage.buttonText || config.instagram.buttonText || ""
  };
  config.instagram.directMedia = config.instagram.directMedia || { imageId: "" };
  config.telegramMedia = config.telegramMedia || {};
  config.telegramMedia.welcomePhoto1Id = config.telegramMedia.welcomePhoto1Id || config.telegramMedia.welcomeImageId || "";
  config.telegramMedia.welcomeCircleVideoId = config.telegramMedia.welcomeCircleVideoId || "";
  config.telegramMedia.welcomePhoto2Id = config.telegramMedia.welcomePhoto2Id || "";
  config.telegramMedia.subscribedPhotoId = config.telegramMedia.subscribedPhotoId || "";
  config.telegramTexts = config.telegramTexts || {};
  if (!config.telegramTexts.channelButton || config.telegramTexts.channelButton === "Подписаться на канал") {
    config.telegramTexts.channelButton = "Арнаға жазылу";
  }
  if (!config.telegramTexts.checkButton || config.telegramTexts.checkButton === "Проверить подписку") {
    config.telegramTexts.checkButton = "Жазылдым";
  }

  if (process.env.TELEGRAM_CHANNEL_USERNAME) {
    config.telegram.channelUsername = process.env.TELEGRAM_CHANNEL_USERNAME;
  }
  if (process.env.LANDING_URL) {
    config.landingUrl = normalizeUrl(process.env.LANDING_URL);
  }
  return config;
}

export function mergeConfigWithCampaign(config, campaign) {
  const normalizedCampaign = normalizeCampaign(campaign);
  return withCampaignContext({
    ...config,
    landingUrl: normalizedCampaign.landingUrl,
    directDestination: normalizedCampaign.directDestination,
    googleFormUrl: normalizedCampaign.googleFormUrl,
    telegram: normalizedCampaign.telegram,
    telegramTexts: normalizedCampaign.telegramTexts,
    telegramMedia: normalizedCampaign.telegramMedia,
    instagram: {
      enabledTriggers: normalizedCampaign.instagram.enabledTriggers,
      keywords: normalizedCampaign.keywords,
      recipientDedupeEnabled: normalizedCampaign.instagram.recipientDedupeEnabled,
      publicReplyEnabled: normalizedCampaign.instagram.publicReplyEnabled,
      publicCommentReply: normalizedCampaign.instagram.publicCommentReply,
      directMessage: normalizedCampaign.instagram.directMessage,
      directMedia: normalizedCampaign.instagram.directMedia
    }
  }, normalizedCampaign);
}

function normalizeCampaign(campaign) {
  const id = String(campaign?._id || campaign?.id || "");
  const telegram = campaign?.telegram || {};
  const instagram = campaign?.instagram || {};
  const directMessage = instagram.directMessage || {};
  const directMessageContent = normalizeDirectMessageContent(directMessage, instagram.privateReplyText);

  return {
    _id: id,
    id,
    name: campaign?.name || id,
    paidChannel: campaign?.paidChannel === true,
    directDestination: campaign?.directDestination || "",
    googleFormUrl: campaign?.googleFormUrl || "",
    status: campaign?.status || "active",
    priority: Number(campaign?.priority || 0),
    isPrimary: campaign?.isPrimary === true,
    mediaIds: normalizeStringArray(campaign?.mediaIds),
    keywords: normalizeStringArray(campaign?.keywords),
    inheritDefaults: {
      landing: false,
      instagramMessage: false,
      telegramFlow: false
    },
    landingUrl: normalizeUrl(campaign?.landingUrl || ""),
    telegram: {
      channelUsername: telegram.channelUsername || campaign?.telegramChannelUsername || "",
      startPayload: telegram.startPayload || campaign?.startPayload || `camp_${id}`
    },
    telegramTexts: {
      ...(campaign?.telegramTexts || {}),
      ...(telegram.texts || {}),
      channelButton: campaign?.telegramTexts?.channelButton || telegram.texts?.channelButton || "Арнаға жазылу",
      checkButton: campaign?.telegramTexts?.checkButton || telegram.texts?.checkButton || "Жазылдым",
      landingButton: campaign?.telegramTexts?.landingButton || telegram.texts?.landingButton || "Сабақты ашу"
    },
    telegramMedia: {
      ...(campaign?.telegramMedia || {}),
      ...(telegram.media || {})
    },
    instagram: {
      enabledTriggers: {
        ...(instagram.enabledTriggers || {}),
        ...(instagram.triggers || {}),
        comments: instagram.comments ?? instagram.enabledTriggers?.comments ?? instagram.triggers?.comments ?? true,
        directMessages: instagram.directMessages ?? instagram.enabledTriggers?.directMessages ?? instagram.triggers?.directMessages ?? false,
        shares: instagram.shares ?? instagram.enabledTriggers?.shares ?? instagram.triggers?.shares ?? false
      },
      recipientDedupeEnabled: instagram.recipientDedupeEnabled ?? true,
      publicReplyEnabled: instagram.publicReplyEnabled ?? false,
      publicCommentReply: instagram.publicCommentReply ?? "",
      directMessage: {
        title: directMessageContent.title,
        text: directMessageContent.text,
        buttonText: directMessage.buttonText || instagram.buttonText || ""
      },
      directMedia: {
        ...(instagram.directMedia || {}),
        imageId: instagram.imageId || instagram.directMedia?.imageId || ""
      }
    }
  };
}

function normalizeDirectMessageContent(directMessage = {}, fallbackText = "") {
  const explicitTitle = String(directMessage?.title || "").trim();
  const text = String(directMessage?.text || fallbackText || "").replace(/\s+/g, " ").trim();
  if (explicitTitle) return { title: explicitTitle, text };
  if (!text) return { title: "", text: "" };

  const firstChunk = text.slice(0, 80);
  const wordBoundary = firstChunk.lastIndexOf(" ");
  const splitAt = text.length > 80 && wordBoundary >= 48 ? wordBoundary : Math.min(text.length, 80);
  return {
    title: text.slice(0, splitAt).trim(),
    text: text.slice(splitAt).trim().slice(0, 80)
  };
}

function withCampaignContext(config, campaign) {
  return {
    ...config,
    campaign: {
      id: campaign.id,
      name: campaign.name,
      mediaIds: campaign.mediaIds,
      isPrimary: campaign.isPrimary
    }
  };
}

function normalizeStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item || "").trim()).filter(Boolean);
}
