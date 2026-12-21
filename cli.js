#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const root=__dirname, manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const args=process.argv.slice(2);
const opt=(n,d)=>{const i=args.indexOf(n);return i>=0?args[i+1]:d};
if(args.includes('--help')||args.includes('-h')){console.log(`webdesign-ui-ux-skill — ${manifest.count} web design / UI / UX skills

Usage:
  npx webdesign-ui-ux-skill                 Install all skills to .claude/skills
  npx webdesign-ui-ux-skill --list          List every skill by category
  --target claude|cursor|codex|all          claude=.claude/skills cursor=.cursor/skills codex=.agents/skills
  --category <category>                     Install one category only
  --skill <name>                            Install one skill only
  --global                                  Install to ~/.claude/skills (claude target)

After installing, type / in Claude Code and pick a skill, e.g. /color-palette-system`);process.exit(0)}
let skills=manifest.skills;
const cat=opt('--category'), one=opt('--skill');
if(cat)skills=skills.filter(s=>s.category===cat);
if(one)skills=skills.filter(s=>s.name===one);
if(!skills.length){console.error('No matching skills. Try --list');process.exit(1)}
if(args.includes('--list')){let last='';for(const s of skills){if(s.category!==last){console.log('\n'+s.category);last=s.category}console.log('  /'+s.name)}console.log(`\n${skills.length} skills`);process.exit(0)}
const target=opt('--target','claude');
const dirs={claude:args.includes('--global')?path.join(os.homedir(),'.claude','skills'):path.join(process.cwd(),'.claude','skills'),cursor:path.join(process.cwd(),'.cursor','skills'),codex:path.join(process.cwd(),'.agents','skills')};
const targets=target==='all'?Object.keys(dirs):[target];
for(const t of targets){if(!dirs[t]){console.error('Unknown target: '+t);process.exit(1)}
 for(const s of skills){const dest=path.join(dirs[t],s.name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.cpSync(path.join(root,s.path),dest,{recursive:true})}
 console.log(`Installed ${skills.length} skill(s) to ${dirs[t]}`)}
console.log('Done. Type / in your AI agent to use a skill, e.g. /font-pairing-system');
