import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join, basename, dirname, extname } from 'path';
import { SkillEntry, PluginInfo, EcosystemId, ScanResult, SkillSource } from '../types/skill';
import {
  parseFrontmatter,
  extractTriggers,
  extractDependencies,
  extractEcosystem,
  extractPluginName,
  generateSkillId,
  countLines,
} from './parser';
import { classifySkill } from './classifier';

interface ScanOptions {
  scanPaths: string[];
  verbose?: boolean;
}

/**
 * 根据文件路径判断技能来源平台
 */
function detectSource(filePath: string): SkillSource {
  const normalized = filePath.replace(/\\/g, '/').toLowerCase();
  if (normalized.includes('.claude/plugins') || normalized.includes('.claude\\plugins')) return 'plugins';
  if (normalized.includes('.codex/skills') || normalized.includes('.codex\\skills')) return 'codex';
  return 'skills';
}

/**
 * 扫描指定路径下的所有skill
 */
export async function scanSkills(options: ScanOptions): Promise<ScanResult> {
  const { scanPaths, verbose = false } = options;
  const skills: SkillEntry[] = [];
  let newSkills = 0;
  let missingSkills = 0;

  for (const scanPath of scanPaths) {
    if (!existsSync(scanPath)) {
      console.warn(`Scan path does not exist: ${scanPath}`);
      continue;
    }

    if (verbose) {
      console.log(`Scanning path: ${scanPath}`);
    }

    const foundSkills = await scanDirectory(scanPath, verbose);
    skills.push(...foundSkills);
  }

  // 去重（基于ID）
  const uniqueSkills = deduplicateSkills(skills);
  newSkills = uniqueSkills.length;

  return {
    skills: uniqueSkills,
    scanTime: new Date().toISOString(),
    scanPaths,
    totalFound: uniqueSkills.length,
    newSkills,
    missingSkills,
  };
}

/**
 * 递归扫描目录
 */
async function scanDirectory(dirPath: string, verbose: boolean): Promise<SkillEntry[]> {
  const skills: SkillEntry[] = [];

  try {
    const entries = readdirSync(dirPath);

    for (const entry of entries) {
      const fullPath = join(dirPath, entry);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        // 递归扫描子目录
        const subSkills = await scanDirectory(fullPath, verbose);
        skills.push(...subSkills);
      } else if (stat.isFile()) {
        // 检查是否是skill文件
        const skill = await processSkillFile(fullPath, verbose);
        if (skill) {
          skills.push(skill);
        }
      }
    }
  } catch (error) {
    console.error(`Error scanning directory ${dirPath}:`, error);
  }

  return skills;
}

/**
 * 处理单个skill文件
 */
async function processSkillFile(filePath: string, verbose: boolean): Promise<SkillEntry | null> {
  const fileName = basename(filePath);
  const ext = extname(filePath);

  // 只处理.md文件
  if (ext !== '.md') {
    return null;
  }

  // 只认标准的 SKILL.md 文件，避免扫描 references/ 目录下的所有 .md 子文件
  const isSkillFile = fileName.toLowerCase() === 'skill.md';

  if (!isSkillFile) {
    return null;
  }

  try {
    const content = readFileSync(filePath, 'utf-8');
    const parsed = parseFrontmatter(content);

    // 如果没有frontmatter，尝试从文件名提取信息
    if (!parsed.hasFrontmatter) {
      return processFileWithoutFrontmatter(filePath, content, verbose);
    }

    // 从frontmatter提取信息
    const { frontmatter } = parsed;
    const pluginName = extractPluginName(filePath);
    const skillName = frontmatter?.name || basename(filePath, '.md');
    const ecosystem = extractEcosystem(filePath) as EcosystemId;

    // 生成唯一ID
    const id = generateSkillId(pluginName, skillName);

    // 应用两级分类
    const { platformAgent, functionalCategory } = classifySkill(
      skillName,
      frontmatter?.description || '',
      filePath,
      ecosystem,
      pluginName
    );

    // 构建skill条目
    const skill: SkillEntry = {
      id,
      name: skillName,
      description: frontmatter?.description || '',
      filePath: filePath.replace(/\\/g, '/'),
      ecosystem,
      platformAgent,
      agentId: functionalCategory,
      source: detectSource(filePath),
      pluginName,
      license: frontmatter?.license,
      effort: frontmatter?.effort,
      userInvocable: frontmatter?.['user-invocable'] !== false,
      enabled: true,
      tags: [],
      notes: '',
      triggers: extractTriggers(frontmatter?.description || ''),
      lineCount: countLines(content),
      lastModified: new Date().toISOString(),
      dependencies: extractDependencies(parsed.content),
      references: extractReferences(filePath, parsed.content),
      status: 'active',
    };

    // 从plugin.json读取额外信息
    if (pluginName) {
      const pluginInfo = readPluginInfo(dirname(filePath));
      if (pluginInfo) {
        skill.version = pluginInfo.version;
        skill.author = pluginInfo.author;
        skill.homepage = pluginInfo.homepage;
      }
    }

    if (verbose) {
      console.log(`Found skill: ${skill.id}`);
    }

    return skill;
  } catch (error) {
    console.error(`Error processing file ${filePath}:`, error);
    return null;
  }
}

/**
 * 处理没有frontmatter的文件（plugin模式）
 */
function processFileWithoutFrontmatter(filePath: string, content: string, verbose: boolean): SkillEntry | null {
  const fileName = basename(filePath, '.md');
  const pluginName = extractPluginName(filePath);
  const ecosystem = extractEcosystem(filePath) as EcosystemId;

  // 尝试从内容中提取标题
  const titleMatch = content.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1] : fileName;

  // 尝试从内容中提取描述
  const descriptionMatch = content.match(/##\s*(?:Description|Overview|When to Use)\s*\n\n([^#]+)/i);
  const description = descriptionMatch ? descriptionMatch[1].trim().substring(0, 200) : '';

  const id = generateSkillId(pluginName, fileName);

  // 应用两级分类
  const { platformAgent, functionalCategory } = classifySkill(
    fileName,
    description,
    filePath,
    ecosystem,
    pluginName
  );

  return {
    id,
    name: fileName,
    description,
    filePath: filePath.replace(/\\/g, '/'),
    ecosystem,
    platformAgent,
    agentId: functionalCategory,
    source: detectSource(filePath),
    pluginName,
    userInvocable: true,
    enabled: true,
    tags: [],
    notes: '',
    triggers: extractTriggers(description),
    lineCount: countLines(content),
    lastModified: new Date().toISOString(),
    dependencies: extractDependencies(content),
    references: extractReferences(filePath, content),
    status: 'active',
  };
}

/**
 * 读取plugin.json信息
 */
function readPluginInfo(pluginDirPath: string): PluginInfo | null {
  // 向上查找.plugin.json
  const pluginJsonPath = join(pluginDirPath, '.claude-plugin', 'plugin.json');

  if (!existsSync(pluginJsonPath)) {
    return null;
  }

  try {
    const content = readFileSync(pluginJsonPath, 'utf-8');
    return JSON.parse(content) as PluginInfo;
  } catch (error) {
    console.warn(`Failed to read plugin.json at ${pluginJsonPath}:`, error);
    return null;
  }
}

/**
 * 提取references中的子文件
 */
function extractReferences(filePath: string, content: string): string[] {
  const references: string[] = [];
  const dirPath = dirname(filePath);

  // 匹配 "references/xxx.md" 模式
  const refMatches = content.match(/references\/([^/]+\.md)/gi);
  if (refMatches) {
    for (const ref of refMatches) {
      const refPath = join(dirPath, ref);
      if (existsSync(refPath)) {
        references.push(ref);
      }
    }
  }

  // 匹配 "references/xxx/" 目录模式
  const dirMatches = content.match(/references\/([^/]+)\//gi);
  if (dirMatches) {
    for (const dir of dirMatches) {
      const dirFullPath = join(dirPath, dir);
      if (existsSync(dirFullPath)) {
        try {
          const entries = readdirSync(dirFullPath);
          for (const entry of entries) {
            if (entry.endsWith('.md')) {
              references.push(`${dir}${entry}`);
            }
          }
        } catch (error) {
          // 忽略读取错误
        }
      }
    }
  }

  return [...new Set(references)];
}

/**
 * 去重skill列表
 */
function deduplicateSkills(skills: SkillEntry[]): SkillEntry[] {
  const seen = new Map<string, SkillEntry>();

  for (const skill of skills) {
    if (!seen.has(skill.id)) {
      seen.set(skill.id, skill);
    } else {
      // 如果已存在，保留最新的
      const existing = seen.get(skill.id)!;
      if (new Date(skill.lastModified) > new Date(existing.lastModified)) {
        seen.set(skill.id, skill);
      }
    }
  }

  return Array.from(seen.values());
}

/**
 * 保存扫描结果到缓存文件
 */
export function saveScanCache(result: ScanResult, cachePath: string): void {
  try {
    const content = JSON.stringify(result, null, 2);
    writeFileSync(cachePath, content, 'utf-8');
    console.log(`Scan cache saved to ${cachePath}`);
  } catch (error) {
    console.error('Failed to save scan cache:', error);
  }
}

/**
 * 从缓存文件加载扫描结果
 */
export function loadScanCache(cachePath: string): ScanResult | null {
  try {
    if (!existsSync(cachePath)) {
      return null;
    }
    const content = readFileSync(cachePath, 'utf-8');
    return JSON.parse(content) as ScanResult;
  } catch (error) {
    console.warn('Failed to load scan cache:', error);
    return null;
  }
}
