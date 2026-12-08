import { normalizeUrl, readConfigForCampaignId, readConfigForStartPayload } from "./config.js";
import { getTelegramUser, recordEvent, upsertTelegramUser } from "./db.js";

const TELEGRAM_API = "https://api.telegram.org/bot";

export class TelegramBot {
  constructor({ token, botUsername }) {
    this.token = token;
    this.botUsername = botUsername || "";
    this.offset = 0;
    this.stopped = false;
  }

  async api(method, payload = {}) {
    if (!this.token) {
      throw new Error("TELEGRAM_BOT_TOKEN is not configured");
    }

    const response = await fetch(`${TELEGRAM_API}${this.token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!data.ok) {
      const error = new Error(`Telegram ${method} failed: ${data.description || "unknown error"}`);
      error.statusCode = response.status;
      error.telegramErrorCode = data.error_code || response.status;
      error.telegramDescription = data.description || "";
      throw error;
    }
    return data.result;
  }

  async init() {
    if (!this.botUsername) {
      const me = await this.api("getMe");
      this.botUsername = me.username;
    }
    console.log(`Telegram bot ready: @${this.botUsername}`);
  }

  getStartUrl(payload = "ig") {
    return `https://t.me/${this.botUsername}?start=${encodeURIComponent(payload)}`;
  }

  async startPolling() {
    while (!this.stopped) {
      try {
        const updates = await this.api("getUpdates", {
          offset: this.offset,
          timeout: 25,
          allowed_updates: ["message", "callback_query"]
        });
        for (const update of updates) {
          this.offset = update.update_id + 1;
          await this.handleUpdate(update);
        }
      } catch (error) {
        console.error(error.message);
        await sleep(2000);
      }
    }
  }

  async handleUpdate(update) {
    console.log("Telegram update received:", JSON.stringify({
      updateId: update.update_id,
      hasMessage: Boolean(update.message),
      hasCallback: Boolean(update.callback_query),
      callbackData: update.callback_query?.data
    }));
    await recordEvent("telegram_update_received", {
      updateId: update.update_id,
      hasMessage: Boolean(update.message),
      hasCallback: Boolean(update.callback_query),
      callbackData: update.callback_query?.data
    });

    if (update.message) return this.handleMessage(update.message);
    if (update.callback_query) return this.handleCallback(update.callback_query);
  }

  async handleMessage(message) {
    const text = message.text || "";
    if (text.startsWith("/start")) {
      const startPayload = parseStartPayload(text);
      const config = await readConfigForStartPayload(startPayload);
      if (!config) {
        console.log(`Telegram /start ignored for inactive or unknown campaign: payload=${startPayload}; user=${message.from?.id}`);
        await recordEvent("telegram_start_invalid", {
          telegramId: message.from?.id,
          chatId: message.chat.id,
          text,
          startPayload
        });
        await this.api("sendMessage", {
          chat_id: message.chat.id,
          text: "Бұл сілтеме енді белсенді емес. Instagram-ға оралып, жаңа сілтемені алыңыз."
        });
        return;
      }
      console.log(`Telegram /start from ${message.from?.id}; campaign=${config.campaign?.id || "unknown"}`);
      await upsertTelegramUser(message.from, {
        lastStartAt: new Date(),
        lastChatId: message.chat.id,
        activeCampaignId: config.campaign.id,
        activeCampaignName: config.campaign.name,
        activeStartPayload: config.telegram.startPayload || startPayload || ""
      });
      await recordEvent("telegram_started", {
        telegramId: message.from?.id,
        chatId: message.chat.id,
        text,
        campaignId: config.campaign.id,
        campaignName: config.campaign.name
      });
      await this.sendWelcome(message.chat.id, config);
      return;
    }

    await this.api("sendMessage", {
      chat_id: message.chat.id,
      text: "Нажмите /start, чтобы получить доступ."
    });
  }

  async sendWelcome(chatId, config) {
    const media = config.telegramMedia || {};
    const photo1Id = media.welcomePhoto1Id || media.welcomeImageId;
    const circleVideoId = media.welcomeCircleVideoId;
    const photo2Id = media.welcomePhoto2Id;
    let sentAnyMedia = false;

    if (photo1Id && process.env.PUBLIC_BASE_URL) {
      sentAnyMedia = await this.sendPhotoOrFallback(chatId, photo1Id, config.telegramTexts.welcome);
    }

    if (!sentAnyMedia) {
      await this.api("sendMessage", {
        chat_id: chatId,
        text: config.telegramTexts.welcome,
        parse_mode: "HTML"
      });
    }

    if (circleVideoId && process.env.PUBLIC_BASE_URL) {
      try {
        await this.sendVideoNoteFile(chatId, circleVideoId);
        await recordEvent("telegram_video_note_sent", {
          chatId,
          videoId: circleVideoId
        });
      } catch (error) {
        console.error(`Telegram welcome video note failed: ${error.message}`);
        await recordEvent("telegram_welcome_video_failed", {
          chatId,
          videoId: circleVideoId,
          error: error.message
        });
      }
    }

    if (photo2Id && process.env.PUBLIC_BASE_URL) {
      const sentPhoto2 = await this.sendPhotoOrFallback(chatId, photo2Id, config.telegramTexts.notSubscribed, this.subscriptionKeyboard(config));
      if (sentPhoto2) return;
    }

    await this.api("sendMessage", {
      chat_id: chatId,
      text: config.telegramTexts.notSubscribed,
      parse_mode: "HTML",
      reply_markup: this.subscriptionKeyboard(config)
    });
  }

  async sendPhotoOrFallback(chatId, imageId, caption, replyMarkup) {
    try {
      const photoUrl = this.mediaUrl(imageId);
      console.log(`Telegram photo sending: imageId=${imageId}; url=${photoUrl}`);
      await this.api("sendPhoto", {
        chat_id: chatId,
        photo: photoUrl,
        caption: truncateCaption(caption),
        parse_mode: "HTML",
        ...(replyMarkup ? { reply_markup: replyMarkup } : {})
      });
      console.log(`Telegram photo sent: imageId=${imageId}`);
      await recordEvent("telegram_photo_sent", {
        chatId,
        imageId,
        url: photoUrl
      });
      return true;
    } catch (error) {
      console.error(`Telegram photo failed: ${error.message}; url=${this.mediaUrl(imageId)}`);
      await recordEvent("telegram_photo_failed", {
        chatId,
        imageId,
        url: this.mediaUrl(imageId),
        error: error.message
      });
      return false;
    }
  }

  async sendVideoNoteFile(chatId, videoId) {
    if (!this.token) throw new Error("TELEGRAM_BOT_TOKEN is not configured");

    const videoUrl = this.mediaUrl(videoId);
    const mediaResponse = await fetch(videoUrl);
    if (!mediaResponse.ok) {
      throw new Error(`Video download failed: ${mediaResponse.status}`);
    }

    const contentType = mediaResponse.headers.get("content-type") || "video/mp4";
    const videoBuffer = await mediaResponse.arrayBuffer();
    const form = new FormData();
    form.set("chat_id", String(chatId));
    form.set("video_note", new Blob([videoBuffer], { type: contentType }), "video-note.mp4");

    const response = await fetch(`${TELEGRAM_API}${this.token}/sendVideoNote`, {
      method: "POST",
      body: form
    });
    const data = await response.json();
    if (!data.ok) {
      throw new Error(`Telegram sendVideoNote failed: ${data.description || "unknown error"}`);
    }
    return data.result;
  }

  mediaUrl(mediaId) {
    return `${normalizeUrl(process.env.PUBLIC_BASE_URL).replace(/\/$/, "")}/media/${encodeURIComponent(mediaId)}?v=${encodeURIComponent(mediaId)}`;
  }

  async sendBroadcast(chatId, { text, buttonText = "", buttonUrl = "", imageId = "" } = {}) {
    const replyMarkup = buttonText && buttonUrl
      ? { inline_keyboard: [[{ text: buttonText, url: buttonUrl }]] }
      : undefined;
    if (imageId && process.env.PUBLIC_BASE_URL) {
      return this.api("sendPhoto", {
        chat_id: chatId,
        photo: this.mediaUrl(imageId),
        caption: truncateCaption(text),
        parse_mode: "HTML",
        ...(replyMarkup ? { reply_markup: replyMarkup } : {})
      });
    }
    return this.api("sendMessage", {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
      ...(replyMarkup ? { reply_markup: replyMarkup } : {})
    });
  }

  async handleCallback(callback) {
    if (callback.data !== "check_subscription") return;

    const userId = callback.from.id;
    const storedUser = await getTelegramUser(userId);
    let config = storedUser?.activeCampaignId && storedUser.activeCampaignId !== "default"
      ? await readConfigForCampaignId(storedUser.activeCampaignId)
      : null;
    if (!config) config = await readConfigForStartPayload("");
    if (!config) {
      await this.api("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Қазір белсенді автоматизация жоқ. Кейінірек қайталап көріңіз.",
        show_alert: true
      });
      return;
    }
    const subscribed = await this.isSubscribed(config.telegram.channelUsername, userId);
    console.log(`Telegram subscription check: user=${userId} channel=${config.telegram.channelUsername} subscribed=${subscribed}`);
    await upsertTelegramUser(callback.from, {
      lastSubscriptionCheckAt: new Date(),
      lastSubscriptionStatus: subscribed,
      channelUsername: config.telegram.channelUsername,
      activeCampaignId: config.campaign.id,
      activeCampaignName: config.campaign.name
    });
    await recordEvent("telegram_subscription_checked", {
      telegramId: userId,
      chatId: callback.message.chat.id,
      channelUsername: config.telegram.channelUsername,
      subscribed,
      campaignId: config.campaign.id,
      campaignName: config.campaign.name
    });

    if (!subscribed) {
      await this.api("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Тегін сабақты алу үшін арнаға жазылыңыз, \"Жазылдым\" батырмасын қайта басыңыз.",
        show_alert: true
      });
      return;
    }

    await this.api("answerCallbackQuery", { callback_query_id: callback.id });
    await this.sendSubscribed(callback.message.chat.id, config, userId);
  }

  async sendSubscribed(chatId, config, telegramId) {
    const landingUrl = this.trackingUrl(config, telegramId);
    const replyMarkup = {
      inline_keyboard: [[
        { text: config.telegramTexts.landingButton, url: landingUrl }
      ]]
    };
    const text = config.telegramTexts.subscribed;
    const imageId = config.telegramMedia?.subscribedPhotoId || "";
    console.log(`Telegram subscribed response: subscribedPhotoId=${imageId || "empty"}`);
    await recordEvent("telegram_subscribed_response_started", {
      chatId,
      hasSubscribedPhoto: Boolean(imageId),
      imageId: imageId || "",
      campaignId: config.campaign.id,
      campaignName: config.campaign.name
    });

    if (imageId && process.env.PUBLIC_BASE_URL) {
      const sent = await this.sendPhotoOrFallback(chatId, imageId, text, replyMarkup);
      if (sent) return;
    }

    await this.api("sendMessage", {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
      reply_markup: replyMarkup
    });
  }

  trackingUrl(config, telegramId) {
    const publicBaseUrl = normalizeUrl(process.env.PUBLIC_BASE_URL).replace(/\/$/, "");
    if (!publicBaseUrl) return normalizeUrl(config.landingUrl);
    const campaignId = config.campaign?.id || "default";
    return `${publicBaseUrl}/r/${encodeURIComponent(campaignId)}?tg=${encodeURIComponent(telegramId || "")}`;
  }

  async isSubscribed(channelUsername, userId) {
    try {
      const member = await this.api("getChatMember", {
        chat_id: channelUsername,
        user_id: userId
      });
      return ["creator", "administrator", "member"].includes(member.status);
    } catch (error) {
      console.error(`Subscription check failed: ${error.message}`);
      return false;
    }
  }

  subscriptionKeyboard(config) {
    return {
      inline_keyboard: [
        [{ text: config.telegramTexts.channelButton, url: `https://t.me/${config.telegram.channelUsername.replace(/^@/, "")}` }],
        [{ text: config.telegramTexts.checkButton, callback_data: "check_subscription" }]
      ]
    };
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseStartPayload(text) {
  const parts = String(text || "").trim().split(/\s+/);
  return parts[0] === "/start" ? parts.slice(1).join(" ").trim() : "";
}

function truncateCaption(text) {
  const value = String(text || "");
  return value.length > 1024 ? `${value.slice(0, 1021)}...` : value;
}
