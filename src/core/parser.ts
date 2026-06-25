import yaml from 'js-yaml';

interface Frontmatter {
  name?: string;
  description?: string;
  license?: string;
  effort?: string;
  'user-invocable'?: boolean;
  'allowed-tools'?: string;
  metadata?: {
    'skill-author'?: string;
    openclaw?: {
      emoji?: string;
      homepage?: string;
      requires?: {
        config?: string[];
      };
    };
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface ParsedSkill {
  frontmatter: Frontmatter | null;
  content: string;
  hasFrontmatter: boolean;
}

/**
 * 解析SKILL.md文件的YAML frontmatter
 */
export function parseFrontmatter(content: string): ParsedSkill {
  const lines = content.split('\n');

  // 检查是否以 --- 开头
  if (lines[0]?.trim() !== '---') {
    return {
      frontmatter: null,
      content,
      hasFrontmatter: false,
    };
  }

  // 查找结束的 ---
  let endIndex = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i]?.trim() === '---') {
      endIndex = i;
      break;
    }
  }

  if (endIndex === -1) {
    return {
      frontmatter: null,
      content,
      hasFrontmatter: false,
    };
  }

  // 提取YAML部分
  const yamlContent = lines.slice(1, endIndex).join('\n');
  const markdownContent = lines.slice(endIndex + 1).join('\n').trim();

  try {
    const frontmatter = yaml.load(yamlContent) as Frontmatter;
    return {
      frontmatter,
      content: markdownContent,
      hasFrontmatter: true,
    };
  } catch (error) {
    // 只打印简短警告，避免刷屏报错
    console.warn(`YAML parse failed for file, treating as no frontmatter: ${error instanceof Error ? error.message : error}`);
    return {
      frontmatter: null,
      content,
      hasFrontmatter: false,
    };
  }
}

/**
 * 从描述中提取触发关键词
 */
export function extractTriggers(description: string): string[] {
  const triggers: string[] = [];

  // 匹配 "Use when..." 或 "Trigger when..." 模式
  const triggerPatterns = [
    /use\s+when\s+(?:the\s+)?(?:user\s+)?(?:says?|asks?|mentions?|wants?)\s+["""]([^"""]+)["""]/gi,
    /trigger\s+when\s+(?:the\s+)?(?:user\s+)?(?:says?|asks?|mentions?|wants?)\s+["""]([^"""]+)["""]/gi,
    /when\s+(?:the\s+)?(?:user\s+)?(?:says?|asks?|mentions?|wants?)\s+["""]([^"""]+)["""]/gi,
  ];

  for (const pattern of triggerPatterns) {
    let match;
    while ((match = pattern.exec(description)) !== null) {
      if (match[1]) {
        triggers.push(match[1].toLowerCase().trim());
      }
    }
  }

  // 提取引号中的关键词
  const quotedPatterns = description.match(/["""]([^"""]+)["""]/g);
  if (quotedPatterns) {
    for (const quoted of quotedPatterns) {
      const cleaned = quoted.replace(/["""]/g, '').toLowerCase().trim();
      if (cleaned.length > 2 && cleaned.length < 50) {
        triggers.push(cleaned);
      }
    }
  }

  // 提取斜体或粗体关键词（Markdown格式）
  const markdownPatterns = description.match(/\*\*([^*]+)\*\*|__([^_]+)__/g);
  if (markdownPatterns) {
    for (const pattern of markdownPatterns) {
      const cleaned = pattern.replace(/[*_]/g, '').toLowerCase().trim();
      if (cleaned.length > 2 && cleaned.length < 30) {
        triggers.push(cleaned);
      }
    }
  }

  // 去重
  return [...new Set(triggers)];
}

/**
 * 提取skill内容中的依赖关系
 * 只匹配反引号包裹的引用，避免自然语言误匹配
 */
export function extractDependencies(content: string): string[] {
  const dependencies: string[] = [];

  // 只匹配反引号包裹的引用：use `skill-name` 或 invoke `skill-name`
  const usePatterns = [
    /use\s+`([^`]+)`/gi,
    /invoke\s+`([^`]+)`/gi,
    /call\s+`([^`]+)`/gi,
  ];

  for (const pattern of usePatterns) {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      if (match[1]) {
        const dep = match[1].toLowerCase().trim();
        // 过滤掉明显不是skill引用的内容
        const excludedPatterns = [
          /^(the|this|that|with|from|when|what|how|use|invoke|call)$/i,
          /^(a|an|in|on|at|to|for|of|and|or|but)$/i,
          /^\d+$/, // 纯数字
          /^[\W]+$/, // 纯符号
        ];

        const isExcluded = excludedPatterns.some(pattern => pattern.test(dep));
        if (!isExcluded && dep.length > 2 && dep.length < 100) {
          dependencies.push(dep);
        }
      }
    }
  }

  // 匹配 "references/xxx.md" 模式（这是文件引用，保留）
  const refPatterns = content.match(/references\/([^/]+)\.md/gi);
  if (refPatterns) {
    for (const ref of refPatterns) {
      const name = ref.replace('references/', '').replace('.md', '').toLowerCase();
      dependencies.push(name);
    }
  }

  // 去重
  return [...new Set(dependencies)];
}

/**
 * 从文件路径提取生态系ID
 */
export function extractEcosystem(filePath: string): string {
  const normalizedPath = filePath.toLowerCase().replace(/\\/g, '/');

  if (normalizedPath.includes('academic-skills')) {
    return 'academic-skills';
  }
  if (normalizedPath.includes('superpowers')) {
    return 'superpowers';
  }
  if (normalizedPath.includes('autoresearch')) {
    return 'autoresearch';
  }
  if (normalizedPath.includes('code-review')) {
    return 'code-review';
  }
  if (normalizedPath.includes('graphify')) {
    return 'graphify';
  }
  if (normalizedPath.includes('token-optimizer')) {
    return 'token-optimizer';
  }
  if (normalizedPath.includes('context-mode') || normalizedPath.includes('ctx-')) {
    return 'context-mode';
  }
  if (normalizedPath.includes('openclaw')) {
    return 'openclaw';
  }
  if (normalizedPath.includes('anthropic')) {
    return 'anthropic';
  }
  if (normalizedPath.includes('omm-') || normalizedPath.includes('oh-my-mermaid')) {
    return 'omm';
  }

  return 'unknown';
}

/**
 * 从文件路径提取插件名称
 */
export function extractPluginName(filePath: string): string | undefined {
  const normalizedPath = filePath.replace(/\\/g, '/');
  const match = normalizedPath.match(/plugins\/([^/]+)\//);
  return match ? match[1] : undefined;
}

/**
 * 生成唯一的skill ID
 */
export function generateSkillId(pluginName: string | undefined, skillName: string): string {
  if (pluginName) {
    return `${pluginName}:${skillName}`;
  }
  return skillName;
}

/**
 * 计算文件行数
 */
export function countLines(content: string): number {
  return content.split('\n').length;
}

/**
 * 提取描述中的简短摘要
 */
export function extractSummary(description: string, maxLength: number = 100): string {
  // 移除 "Use when..." 部分
  const cleaned = description
    .replace(/use\s+when\s+[^.]*\./gi, '')
    .replace(/trigger\s+when\s+[^.]*\./gi, '')
    .trim();

  // 取第一个句子
  const firstSentence = cleaned.split('.')[0]?.trim() || cleaned;

  if (firstSentence.length <= maxLength) {
    return firstSentence;
  }

  return firstSentence.substring(0, maxLength - 3) + '...';
}
