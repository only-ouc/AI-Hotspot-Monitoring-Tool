import cron from 'node-cron';
import { scanHotspots } from './scanner.js';
import { queryAll, run } from '../models/database.js';

let isScanning = false;

/**
 * 设置定时任务
 */
export function setupCronJobs() {
  // 默认每 30 分钟扫描一次
  const scanInterval = process.env.SCAN_INTERVAL || '*/30 * * * *';

  console.log(`📅 定时任务已配置: ${scanInterval}`);

  // 定时扫描热点
  cron.schedule(scanInterval, async () => {
    if (isScanning) {
      console.log('⏳ 上一次扫描尚未完成，跳过本次扫描');
      return;
    }

    isScanning = true;
    console.log('🔍 开始定时扫描热点...');

    try {
      const results = await scanHotspots();
      console.log(`✅ 扫描完成，发现 ${results.length} 条新热点`);
    } catch (error) {
      console.error('❌ 扫描失败:', error);
    } finally {
      isScanning = false;
    }
  });

  // 每小时清理过期通知
  cron.schedule('0 * * * *', () => {
    cleanupOldNotifications();
  });
}

/**
 * 手动触发扫描
 */
export async function manualScan() {
  if (isScanning) {
    throw new Error('扫描正在进行中');
  }

  isScanning = true;
  try {
    const results = await scanHotspots();
    return results;
  } finally {
    isScanning = false;
  }
}

/**
 * 清理过期通知
 */
function cleanupOldNotifications() {
  try {
    // 清理 7 天前的通知
    const result = run(`
      DELETE FROM notifications
      WHERE created_at < datetime('now', '-7 days')
    `);

    if (result > 0) {
      console.log(`🧹 清理了 ${result} 条过期通知`);
    }
  } catch (error) {
    console.error('清理过期通知失败:', error);
  }
}

export default {
  setupCronJobs,
  manualScan,
};
