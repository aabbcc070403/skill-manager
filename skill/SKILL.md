---
name: skill-manager
description: Manage and organize Claude Code skills across agents. Use when the user says "manage skills", "show skill overview", "list all skills", "organize skills by agent", or wants to enable/disable/reclassify skills. Provides a unified interface for browsing, searching, and configuring the 41 local skills across 8 agent categories.
---

# Skill Manager Skill

Manage and organize Claude Code skills across different agent categories.

## Overview

This skill provides a unified interface for managing the 41 local skills installed in Claude Code's plugin system. Skills are organized into 8 agent categories:

- 📚 **Academic Research** - Scientific toolkit, research writing, office academic skills
- 🔧 **Development Methodology** - Superpowers, autoresearch, brainstorming, TDD
- ✅ **Code Quality** - Code review
- 📐 **Architecture Documentation** - Graphify
- ⚡ **Context Optimizer** - Token optimization, context management
- 🌐 **Browser Automation** - Playwright, web automation
- 📄 **Document Processing** - PDF, Excel
- ⚙️ **System Administration** - Configuration, scheduling

## When to Use

Use this skill when the user wants to:

- View an overview of all installed skills
- Organize skills by agent category
- Enable or disable specific skills
- Move skills between agent categories
- Search for skills by name, description, or tags
- Export or import skill configurations
- View detailed information about a skill

## Core Workflow

### Step 1: Initialize Skill Manager

Start the Skill Manager web application:

```bash
cd D:/Users/ZEQ12/skill-manager
npm install
npm run dev
```

This will start a local web server at `http://localhost:3000` with the full skill management interface.

### Step 2: Scan for Skills

If running for the first time, scan for all installed skills:

```bash
cd D:/Users/ZEQ12/skill-manager
npm run scan
```

This will:
- Scan `~/.claude/plugins/` for all skill files
- Parse YAML frontmatter from SKILL.md files
- Classify skills into agent categories
- Save results to `~/.claude/skill-manager/scan-cache.json`

### Step 3: Manage Skills

Through the web interface, users can:

1. **Browse Skills**: View all skills organized by agent category
2. **Search**: Find skills by name, description, or tags
3. **Filter**: Filter by enabled/disabled state, agent, or tags
4. **Enable/Disable**: Toggle skill availability
5. **Move Skills**: Reassign skills to different agents
6. **Add Tags**: Organize skills with custom tags
7. **View Details**: See skill metadata, dependencies, and file paths

### Step 4: Export Configuration

Export the current skill configuration:

1. Click "Export" in the header
2. Select skills to include
3. Download the `.skillpack.json` file

### Step 5: Import Configuration

Import a skill configuration:

1. Click "Import" in the header
2. Select a `.skillpack.json` file
3. Choose merge strategy (merge or overwrite)

## File Structure

```
~/.claude/skill-manager/
├── registry.json          # User configuration (enabled/disabled, agent assignments, tags)
├── scan-cache.json        # Cached scan results
└── export/                # Exported skill packs

D:/Users/ZEQ12/skill-manager/
├── src/                   # React application source
├── scripts/
│   └── scan.js            # CLI scanning script
├── data/
│   └── default-agents.json # Default agent definitions
└── skill/
    └── SKILL.md           # This skill definition
```

## Technical Details

### Skill Discovery

The scanner looks for skills in two patterns:

1. **Plugin Pattern**: `plugins/<name>/skills/*.md` with `plugin.json` manifest
   - Example: `plugins/superpowers/skills/brainstorming.md`

2. **SKILL.md Pattern**: `plugins/<name>/<subname>/SKILL.md` with YAML frontmatter
   - Example: `plugins/academic-skills/scientific-toolkit-skill/SKILL.md`

### Classification Rules

Skills are automatically classified into agents using:

1. **Path Matching**: `academic-skills/` → Academic agent
2. **Plugin Name**: `superpowers/` → Development Methodology agent
3. **Name Prefix**: `ctx-*` → Context Optimizer agent
4. **Keyword Matching**: Description contains "research" → Academic agent
5. **Default**: Unmatched skills → System Administration agent

### Registry Format

User configuration is stored in `registry.json`:

```json
{
  "version": "1.0",
  "agents": [...],
  "skills": {
    "superpowers:brainstorming": {
      "enabled": true,
      "agentId": "dev-methodology",
      "tags": ["planning", "ideation"],
      "notes": ""
    }
  },
  "customAgents": [],
  "lastScan": "2026-06-17T...",
  "scanPaths": ["C:/Users/ZEQ12/.claude/plugins/"]
}
```

## Commands

### Start Web Interface
```bash
cd D:/Users/ZEQ12/skill-manager
npm run dev
```

### Scan Skills
```bash
cd D:/Users/ZEQ12/skill-manager
npm run scan
```

### Build for Production
```bash
cd D:/Users/ZEQ12/skill-manager
npm run build
```

### Preview Production Build
```bash
cd D:/Users/ZEQ12/skill-manager
npm run preview
```

## Integration with Claude Code

This skill can be invoked via:

- `/skill-manager` - Start the web interface
- "manage skills" - Natural language trigger
- "show skill overview" - Natural language trigger
- "list all skills" - Natural language trigger

The skill will:
1. Start the local web server
2. Open the browser to `http://localhost:3000`
3. Present the full skill management interface

## Best Practices

1. **Regular Scanning**: Run `npm run scan` periodically to detect new or removed skills
2. **Use Tags**: Organize skills with meaningful tags for easier filtering
3. **Export Backups**: Regularly export skill configurations for backup
4. **Review Agent Assignments**: Ensure skills are assigned to the most appropriate agent
5. **Disable Unused Skills**: Disable skills you don't use to reduce clutter

## Troubleshooting

### Skills Not Appearing

1. Check if the skill files exist in `~/.claude/plugins/`
2. Run `npm run scan` to refresh the skill cache
3. Verify the skill file has valid YAML frontmatter

### Web Interface Not Starting

1. Ensure Node.js is installed (v16 or higher)
2. Run `npm install` to install dependencies
3. Check if port 3000 is available

### Configuration Not Saving

1. Check file permissions for `~/.claude/skill-manager/`
2. Ensure the registry.json file is not read-only
3. Check the browser console for errors

## Examples

### Example 1: View All Academic Skills

1. Start the skill manager: `npm run dev`
2. Click "Academic Research" in the sidebar
3. View all skills assigned to the Academic agent

### Example 2: Enable/Disable a Skill

1. Find the skill in the grid or list view
2. Click the toggle button (✓/✕) on the skill card
3. The skill will be enabled or disabled immediately

### Example 3: Move a Skill to a Different Agent

1. Click on a skill to open its detail panel
2. Scroll to "Move to Other Agent"
3. Click the target agent button
4. The skill will be reassigned to the new agent

### Example 4: Export Skill Configuration

1. Click "Export" in the header
2. Select the skills to include
3. Click "Export" to download the .skillpack.json file
4. Save the file for backup or sharing

## Notes

- This tool only manages local skills (41 skills in `~/.claude/plugins/`)
- Built-in Claude Code skills (23 skills) are not included in management
- Configuration changes are saved to `~/.claude/skill-manager/registry.json`
- The web interface runs locally and does not require internet access
- Skill files are read-only; the tool only manages configuration, not the skill content itself
