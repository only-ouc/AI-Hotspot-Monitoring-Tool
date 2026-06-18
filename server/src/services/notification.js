import nodemailer from 'nodemailer';
import { queryAll, run, getLastInsertId } from '../models/database.js';

// 邮件传输器
let transporter = null;

/**
 * 初始化邮件传输器
 */
function initTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    console.log('✅ 邮件通知已配置');
  } else {
    console.log('⚠️ 邮件通知未配置（缺少 SMTP 环境变量）');
  }
}

/**
 * 发送邮件通知
 */
export async function sendEmailNotification(hotspot) {
  if (!transporter) {
    initTransporter();
  }

  if (!transporter) {
    console.log('⚠️ 邮件通知未配置，跳过发送');
    return false;
  }

  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: process.env.NOTIFICATION_EMAIL,
      subject: `🔥 AI 热点发现: ${hotspot.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #00d4ff;">🔥 AI 热点发现</h2>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 10px;">
            <h3 style="margin-top: 0;">${hotspot.title}</h3>
            <p><strong>评分:</strong> ${hotspot.score}/10</p>
            <p><strong>来源:</strong> ${hotspot.source_platform}</p>
            <p><strong>摘要:</strong> ${hotspot.summary}</p>
            ${hotspot.source_url ? `<p><a href="${hotspot.source_url}" style="color: #00d4ff;">查看原文 →</a></p>` : ''}
          </div>
          <p style="color: #666; font-size: 12px; margin-top: 20px;">
            此邮件由 AI 热点监控工具自动发送
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`📧 邮件通知已发送: ${hotspot.title}`);
    return true;
  } catch (error) {
    console.error('邮件发送失败:', error.message);
    return false;
  }
}

/**
 * 保存通知记录
 */
export async function saveNotification(hotspotId, channel, status, message) {
  run(`
    INSERT INTO notifications (hotspot_id, channel, status, message, sent_at)
    VALUES (?, ?, ?, ?, ?)
  `, [
    hotspotId,
    channel,
    status,
    message,
    status === 'sent' ? new Date().toISOString() : null,
  ]);
}

/**
 * 发送通知（支持多渠道）
 */
export async function sendNotification(hotspot, channels = ['browser']) {
  const results = {};

  for (const channel of channels) {
    switch (channel) {
      case 'email':
        const emailResult = await sendEmailNotification(hotspot);
        results.email = emailResult;
        await saveNotification(hotspot.id, 'email', emailResult ? 'sent' : 'failed', hotspot.title);
        break;

      case 'browser':
        // 浏览器推送通过 WebSocket 在 scanner.js 中处理
        results.browser = true;
        await saveNotification(hotspot.id, 'browser', 'sent', hotspot.title);
        break;

      default:
        console.log(`未知的通知渠道: ${channel}`);
    }
  }

  return results;
}

/**
 * 获取通知历史
 */
export async function getNotificationHistory(limit = 50) {
  return queryAll(`
    SELECT n.*, h.title, h.score
    FROM notifications n
    LEFT JOIN hotspots h ON n.hotspot_id = h.id
    ORDER BY n.created_at DESC
    LIMIT ?
  `, [limit]);
}

/**
 * 测试通知
 */
export async function testNotification(channel) {
  const testHotspot = {
    id: 0,
    title: '测试通知',
    summary: '这是一条测试通知，用于验证通知系统是否正常工作。',
    score: 5,
    source_platform: '测试',
    source_url: 'https://example.com',
  };

  return await sendNotification(testHotspot, [channel]);
}

export default {
  sendEmailNotification,
  sendNotification,
  getNotificationHistory,
  testNotification,
};
