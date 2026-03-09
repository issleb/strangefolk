#!/usr/bin/env node
// Extract content from Strange Folk Dreamweaver HTML into clean JSON
// Source: /home/brian/bbox/data/strangefolk/

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const SRC = '/home/brian/bbox/data/strangefolk';
const OUT = join(import.meta.dirname, 'src/data');
mkdirSync(OUT, { recursive: true });

function read(file) {
  return readFileSync(join(SRC, file), 'utf-8');
}

// Strip HTML tags, decode entities, normalize whitespace
function stripHtml(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/td>/gi, '\n')
    .replace(/<\/tr>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\u00e2\u20ac\u201c/g, '—')
    .replace(/\u00e2\u20ac\u2122/g, "'")
    .replace(/\u00e2\u20ac\u0153/g, '"')
    .replace(/\u00e2\u20ac[\u009d\u201d]/g, '"')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Extract content between BeginEditable "main" and EndEditable
function extractMain(html) {
  const match = html.match(/BeginEditable "main" -->(.+?)<!-- #EndEditable/s);
  return match ? match[1] : html;
}

// Parse schtick pages into structured entries
function parseSchticks(html) {
  const main = extractMain(html);
  const schticks = [];

  // Find the table of contents first
  const tocMatch = main.match(/<table[^>]*>(.+?)<\/table>/s);

  // Split by schtick headers (anchor + header2 pattern)
  const parts = main.split(/<a name="[^"]+"><\/a>/);

  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    // Get header
    const headerMatch = part.match(/<span class="header2">([^<]+(?:<[^>]+>[^<]*)*)<\/span>/s);
    if (!headerMatch) continue;

    let name = stripHtml(headerMatch[1]).trim();
    // Clean up restriction notes
    const restrictMatch = name.match(/(.+?)\s*\(([^)]+)\)\s*$/);
    let restriction = null;
    if (restrictMatch) {
      name = restrictMatch[1].trim();
      restriction = restrictMatch[2].trim();
    }

    // Get body - everything after the header table row until the next "back to the top"
    const bodyMatch = part.match(/<span class="text">(.+?)(?:<a href="#top">|$)/s);
    let description = bodyMatch ? stripHtml(bodyMatch[1]).trim() : '';

    // Clean up leading/trailing junk
    description = description.replace(/^[>\s]+/, '').replace(/\s+$/, '');

    if (name && description.length > 10) {
      schticks.push({ name, description, ...(restriction ? { restriction } : {}) });
    }
  }

  return schticks;
}

// Alternative parser that works with name= in various positions
function parseSchticks2(html) {
  const main = extractMain(html);
  const schticks = [];

  // Match pattern: <a name="X"></a> or <a name="X"> followed by header text
  const regex = /<a name="([^"]+)">/g;
  const anchors = [];
  let m;
  while ((m = regex.exec(main))) {
    if (m[1] !== 'top') anchors.push({ name: m[1], index: m.index });
  }

  for (let i = 0; i < anchors.length; i++) {
    const start = anchors[i].index;
    const end = i + 1 < anchors.length ? anchors[i + 1].index : main.length;
    const section = main.slice(start, end);

    // Get header
    const headerMatch = section.match(/class="header2"[^>]*>([^<]+(?:<[^>]+>[^<]*<\/[^>]+>)?[^<]*)/s);
    if (!headerMatch) continue;
    let name = stripHtml(headerMatch[1]).trim();

    // Check for restriction in header3
    const h3Match = section.match(/class="header3"[^>]*>\(([^)]+)\)/);
    let restriction = h3Match ? h3Match[1].trim() : null;

    // Clean restriction from name
    name = name.replace(/\s*\([^)]*\)\s*$/, '').trim();

    // Get description - content in the text spans after the header
    const descParts = [];
    const textMatches = section.matchAll(/<span class="text">([^]*?)<\/span>/g);
    for (const tm of textMatches) {
      const cleaned = stripHtml(tm[1]).trim();
      if (cleaned.length > 20 && !cleaned.startsWith('back to the top')) {
        descParts.push(cleaned);
      }
    }

    // Alternative: get all text content between the header and "back to the top"
    const bodyMatch = section.match(/bgcolor="#000000"[^>]*>(.+?)(?:<a href="#top"|back to the top|$)/s);
    let description = bodyMatch ? stripHtml(bodyMatch[1]).trim() : descParts.join('\n\n');

    // Remove the header text from the start of description
    if (description.startsWith(name)) {
      description = description.slice(name.length).trim();
    }

    if (name && description.length > 10) {
      schticks.push({ name, description, ...(restriction ? { restriction } : {}) });
    }
  }

  return schticks;
}

// Parse factions from the text file
function parseFactions(text) {
  const factions = [];
  // Clean up encoding artifacts
  const clean = text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\uFFFD/g, "'");

  // Split by faction - each starts with a name at the start of a line followed by a quote
  const blocks = clean.split(/\n(?=[A-Z][A-Za-z\s&()\/]+\t)/);

  for (const block of blocks) {
    if (block.trim().length < 50) continue;

    const lines = block.trim().split('\n');
    const nameLine = lines[0];

    // Name is the first tab-delimited field
    const tabIdx = nameLine.indexOf('\t');
    if (tabIdx === -1) continue;

    const name = nameLine.slice(0, tabIdx).trim();

    // Find the quote - usually starts with a special char or is in quotes
    // The quote block is followed by an attribution (starts with -)
    let quote = '';
    let attribution = '';
    let description = '';
    let inQuote = true;
    let inAttribution = false;
    let descLines = [];

    const bodyText = block.slice(tabIdx).trim();
    const bodyLines = bodyText.split('\n');

    // Everything between the name and the description
    let quoteLines = [];
    let foundDesc = false;

    for (let i = 0; i < bodyLines.length; i++) {
      const line = bodyLines[i].trim();
      if (!line) continue;

      if (line.startsWith('-') && line.includes(',') && quoteLines.length > 0 && !foundDesc) {
        attribution = line.replace(/^-\s*/, '').trim();
        inAttribution = false;
        foundDesc = true;
        continue;
      }

      if (!foundDesc) {
        quoteLines.push(line);
      } else {
        descLines.push(line);
      }
    }

    quote = quoteLines.join(' ').replace(/[\u201C\u201D\u00AB\u00BB]/g, '"').replace(/\t/g, ' ').trim();
    // Remove surrounding quotes
    if (quote.startsWith('\u201C') || quote.startsWith('"') || quote.startsWith('\u00AB')) {
      quote = quote.replace(/^[""\u201C\u00AB]+/, '').replace(/[""\u201D\u00BB]+$/, '').trim();
    }

    description = descLines.join(' ').replace(/\t/g, ' ').replace(/\s{2,}/g, ' ').trim();

    if (name.length > 2 && description.length > 20) {
      factions.push({
        name,
        quote: quote || null,
        attribution: attribution || null,
        description
      });
    }
  }

  return factions;
}

// Extract story text from HTML
function extractStory(html) {
  const main = extractMain(html);
  // Get the main story content from the text span
  const match = main.match(/bgcolor="#000000"[^>]*><span class="text">(.+?)<\/span>\s*<span class="text">/s);
  if (match) {
    return stripHtml(match[1]);
  }
  // Fallback
  return stripHtml(main);
}

// --- EXTRACT ALL CONTENT ---

// 1. Intro / Overview
const intro1 = extractStory(read('intro1.html'));
writeFileSync(join(OUT, 'intro.json'), JSON.stringify({ title: 'The Strange Folk', text: intro1 }, null, 2));

// 2. Main story (Lizard Skin Danny)
const story = extractStory(read('intro2.html'));
writeFileSync(join(OUT, 'story.json'), JSON.stringify({ title: 'The Secret War 3000', subtitle: 'January 2985', text: story }, null, 2));

// 3. Factions
const factionsRaw = read('andy/factions.txt');
const factions = parseFactions(factionsRaw);
// If parsing didn't work well, manually structure them
console.log(`Parsed ${factions.length} factions`);
writeFileSync(join(OUT, 'factions.json'), JSON.stringify(factions, null, 2));

// 4. Bot character type
const botHtml = read('types/bot.html');
const botMain = extractMain(botHtml);
const botStory = botMain.match(/class="story"[^>]*>([^<]+)/s);
const botDesc = botMain.match(/Bot brain/s);
// Extract structured data
const botType = {
  name: 'Bot 3000',
  quote: botStory ? stripHtml(botStory[1]).trim() : '',
  description: '',
  juncture: '3000',
  attributes: 'Bod 5, Chi 0 (Chi = 0), Mnd 5, Ref 5\n\nAdd 5 to one primary attribute. Add 3 to another primary attribute. Add 1 to a third primary attribute.',
  skills: 'Guns +2 (7) [Max 13]\nMartial Arts +3 (8) [Max 13]\nComputer +5 (10) [Max 15]\nFix-it +6 (11) [Max 14]\nInfo/your choice +2 (7)\n\nAdd 4 Skill Bonuses. Swap the Skill Bonuses and Action Values of Guns and Martial Arts if desired.',
  schticks: '5 Bot Schticks',
  weapons: 'One gun from the 3000 juncture.',
  wealth: 'working stiff'
};
// Get the flavor text
const botFlavorMatch = botMain.match(/do I not bleed\?[^<]*<\/span>\s*<br>\s*<br>\s*<span class="text">(.+?)<\/span>/s);
if (!botFlavorMatch) {
  // Try alternate
  const alt = botMain.match(/bgcolor="#000000"><span class="text"><span class="story">[^<]+<\/span>\s*<br>\s*<br>\s*(.+?)<\/span>/s);
  botType.description = alt ? stripHtml(alt[1]).trim() : stripHtml(extractMain(botHtml)).trim();
} else {
  botType.description = stripHtml(botFlavorMatch[1]).trim();
}
writeFileSync(join(OUT, 'types.json'), JSON.stringify([botType], null, 2));

// 5. Schticks
const categories = [
  { id: 'bot', file: 'bot3.html', title: 'Bot Schticks' },
  { id: 'biotech', file: 'bio2.html', title: 'BioTech Schticks' },
  { id: 'guns', file: 'guns.html', title: 'Gun Schticks' },
  { id: 'hacking', file: 'hacking2.html', title: 'Hacking Tech Schticks' },
  { id: 'driving', file: 'driving2.html', title: 'Driving Schticks' },
  { id: 'group', file: 'group2.html', title: 'Group Schticks' },
];

const allSchticks = {};
for (const cat of categories) {
  const html = read(cat.file);
  let items = parseSchticks2(html);
  if (items.length === 0) items = parseSchticks(html);
  console.log(`${cat.title}: ${items.length} schticks`);
  allSchticks[cat.id] = { title: cat.title, items };
}

// Add stories to group and driving
const groupStory = extractStory(read('group1.html'));
allSchticks.group.story = groupStory;

const drivingStory = extractStory(read('driving1.html'));
allSchticks.driving.story = drivingStory;

// Add intro text for group schticks
allSchticks.group.intro = `Group schticks are a very special kind of schtick. Group Schticks represent the melodramatic ties that characters can have in a close-knit group. There need to be at least three individual players picking the group schtick at the same time for them to be able to use it. Although it takes three players to initially obtain a group schtick, the schtick will still work if a group gets reduced to two people. The group schtick will cease to function if only one member of a group remains.

A group's first group stick must be chosen during character selection. Each player will have to forego a Skill Bonus or Ability Bonus to gain a first schtick. (This represents all the time they spent goofing off together when they could have been studying or practicing skills.) All players who want to get the group schtick must do it then in order to share the schtick. After that, any future group schticks can be picked up for 8 + X improvement points, X representing the number of group schticks the players will have.

Other people (dudes new to the group) can join in the group schtick but can never share the original schtick or gain schticks they weren't there to get when the group first got them. The new people can join in any new group schticks the team gets.`;

// Driving intro
allSchticks.driving.intro = `Before any of the other Driving Tech schticks can be selected, a schtick must be spent on Vehicle/Garage, since this is an essential part of driving.`;

// Bot intro
allSchticks.bot.intro = `Biological lifeforms that want to use robotic schticks will need to first acquire Cybernetic Interface. Cyborgs have this schtick automatically. Bots and Independent AI cannot pick up Cybernetic Interface, since it would be redundant for them to do so.`;

// Hacking intro
allSchticks.hacking.intro = `Before any of the other Hacking Tech schticks can be selected, a schtick must be spent on HyperModem, since this is an essential part of hacking. Bots and Independent AIs are automatically considered to possess their own equivalent HyperModem, although this doesn't allow bots immediate access to Hacking Tech schticks.`;

writeFileSync(join(OUT, 'schticks.json'), JSON.stringify(allSchticks, null, 2));

// 6. Skills
const skillsHtml = read('skills.html');
const skills = [];
const skillAnchors = ['hacking', 'psychic', 'robot'];
const skillNames = { hacking: 'Hacking', psychic: 'Psychic Ability', robot: 'Robotic Device' };
const skillBases = { hacking: 'Intelligence', psychic: 'Willpower', robot: 'Constitution' };

for (const id of skillAnchors) {
  const nameRegex = new RegExp(`<a name="${id}">.*?</a>.*?<span class="header2">([^<]+)`, 's');
  const baseRegex = new RegExp(`<a name="${id}">.*?Base Attribute:\\s*([^<]+)`, 's');

  // Extract subsections
  const sectionRegex = new RegExp(`<a name="${id}">(.+?)(?=<a name="|$)`, 's');
  const sectionMatch = skillsHtml.match(sectionRegex);

  if (sectionMatch) {
    const section = sectionMatch[1];
    const physical = section.match(/Physical\s*Ability:<\/span><\/td>\s*<td[^>]*>([^]*?)<\/td>/s);
    const knowledge = section.match(/Knowledge:<\/span><\/td>\s*<td[^>]*>([^]*?)<\/td>/s);
    const contacts = section.match(/Contacts:\s*<\/span><\/td>\s*<td[^>]*>([^]*?)<\/td>/s);

    skills.push({
      name: skillNames[id],
      baseAttribute: skillBases[id],
      restriction: 'Only characters from the 3000 Juncture can start play with this skill.',
      physicalAbility: physical ? stripHtml(physical[1]).trim() : '',
      knowledge: knowledge ? stripHtml(knowledge[1]).trim() : '',
      contacts: contacts ? stripHtml(contacts[1]).trim() : ''
    });
  }
}
console.log(`Skills: ${skills.length}`);
writeFileSync(join(OUT, 'skills.json'), JSON.stringify(skills, null, 2));

console.log('\nExtraction complete!');
