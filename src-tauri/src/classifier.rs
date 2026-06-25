// 分类结果（预留）
// pub struct Classification {
//     pub platform_agent: String,
//     pub functional_category: String,
// }

use crate::types::PathContext;

/// 根据技能名称精确匹配功能分类（基于映射表）
#[allow(unused_variables)]
pub fn classify_functional_category(
    name: &str,
    _description: &str,
    _ecosystem: &str,
    _plugin_name: Option<&str>,
) -> String {
    let name_lower = name.to_lowercase();

    // 精确匹配映射表
    match name_lower.as_str() {
        // 学术研究
        "scikit-learn" => "academic",

        // 开发工具
        "code" | "code-1.0.4" | "debug-pro" | "debug-pro-1.0.0" |
        "git-essentials" | "git-essentials-1.0.0" | "superpowers" => "dev-tools",

        // 代码安全
        "skill-vetter" | "clawdefender" | "clawdefender-1" => "code-security",

        // 浏览器自动化
        "browser" | "chrome" | "computer-use" |
        "autoglm-browser-agent" | "autoglm-open-link" => "browser-automation",

        // 文档处理
        "spreadsheets" | "fbs_bookwriter" | "wps" |
        "tencent-esign-contract" | "presentations" => "document-processing",

        // 金融分析
        "a-stock-analysis" | "backtest-expert" | "backtest-expert-0.1.0" |
        "financial-suite" | "glmv-stock-analyst" => "finance-analysis",

        // 内容创作
        "copywriting" | "copywriting-0.1.0" | "deep-research" |
        "autoglm-deepresearch" | "autoglm-websearch" |
        "autoglm-image-recognition" | "autoglm-generate-image" |
        "autoglm-search-image" => "content-creation",

        // 生活服务
        "meituan-travel" | "mtunion-product-ai-guide" |
        "weather" | "weread-skills" => "life-services",

        // 企业服务
        "qcc-company" | "wecom-weisheng-scrm" => "enterprise",

        // 智能体管理
        "memory" | "agent-self-reflection" | "agent-self-reflection-1.0.0" |
        "hermes-evolution" | "persona-switch" | "another_them" => "agent-management",

        // 系统管理（默认）
        _ => "system-admin",
    }
    .to_string()
}

/// 综合分类
pub fn classify_skill(
    name: &str,
    description: &str,
    path_ctx: &PathContext,
    plugin_name: Option<&str>,
) -> (String, String) {
    let platform_agent = path_ctx.platform_agent.clone();
    let functional_category = classify_functional_category(
        name,
        description,
        &path_ctx.ecosystem,
        plugin_name,
    );

    (platform_agent, functional_category)
}
