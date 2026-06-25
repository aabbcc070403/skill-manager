/**
 * Claude Code Skill扫描脚本
 * 用于扫描本地skill并生成缓存文件
 *
 * 使用方法：npx tsx scripts/scan.ts
 * 或通过 npm run scan 命令
 */

import { scanSkills, saveScanCache } from '../src/core/scanner.ts';
import { homedir } from 'os';
import { join } from 'path';

// 本地路径配置
const DEFAULT_SCAN_CACHE_PATH = join(homedir(), '.claude', 'skill-manager', 'scan-cache.json');
const DEFAULT_SCAN_PATHS = [
  join(homedir(), '.claude', 'plugins'),
  join(homedir(), '.qclaw', 'skills'),
  'D:/QClaw/v0.2.27.560/resources/openclaw/config/skills',
];

async function main() {
  console.log('🔍 开始扫描Claude Code Skills...\n');

  try {
    // 执行扫描
    const result = await scanSkills({
      scanPaths: DEFAULT_SCAN_PATHS,
      verbose: true,
    });

    // 保存缓存
    saveScanCache(result, DEFAULT_SCAN_CACHE_PATH);

    // 输出统计
    console.log('\n📊 扫描完成！');
    console.log(`   - 总计发现: ${result.totalFound} 个技能`);
    console.log(`   - 新增技能: ${result.newSkills} 个`);
    console.log(`   - 缺失技能: ${result.missingSkills} 个`);
    console.log(`   - 扫描时间: ${result.scanTime}`);
    console.log(`   - 缓存已保存到: ${DEFAULT_SCAN_CACHE_PATH}`);

    // 按生态系统分组显示
    console.log('\n📦 按生态系统分组:');
    const ecosystemGroups = result.skills.reduce((acc, skill) => {
      acc[skill.ecosystem] = (acc[skill.ecosystem] || 0) + 1;
      return acc;
    }, {});

    for (const [ecosystem, count] of Object.entries(ecosystemGroups).sort(([, a], [, b]) => b - a)) {
      console.log(`   - ${ecosystem}: ${count} 个`);
    }

    // 按智能体分组显示
    console.log('\n🤖 按智能体分组:');
    const agentGroups = result.skills.reduce((acc, skill) => {
      acc[skill.agentId] = (acc[skill.agentId] || 0) + 1;
      return acc;
    }, {});

    for (const [agentId, count] of Object.entries(agentGroups).sort(([, a], [, b]) => b - a)) {
      console.log(`   - ${agentId}: ${count} 个`);
    }

    console.log('\n✅ 扫描完成！');
  } catch (error) {
    console.error('❌ 扫描失败:', error);
    process.exit(1);
  }
}

main();
