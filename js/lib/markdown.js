// A tiny, safe Markdown renderer for recipes pasted from Claude.
// Supports: headings, bullet and numbered lists, tables, bold, italic,
// horizontal rules and paragraphs. Everything is HTML-escaped first,
// so pasted text can never inject scripts into the page.
//
// With options.scale (e.g. 2 for double), amounts in the ingredients
// part are multiplied and highlighted. The method is never scaled, so
// oven temperatures and cooking times stay as they are.
//
// After the ingredients, a step that mentions an ingredient gets its total
// amount in brackets ("Add the noodles (400 g)"), at the same scale.
import { scaleLine } from "./scale.js";
import { ingredientRefs, addAmounts } from "./methodAmounts.js";
import { STARTS_WITH_AMOUNT, headingOf, createSectionTracker } from "./sections.js";

// Invisible markers around scaled amounts, turned into <span>s after escaping.
const MARK_START = "\u0001";
const MARK_END = "\u0002";
// The same for the "(400 g)" added to method steps.
const HINT_START = "\u0003";
const HINT_END = "\u0004";


function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(new RegExp(MARK_START + "(.*?)" + MARK_END, "g"), '<span class="scaled">$1</span>')
    .replace(new RegExp(HINT_START + "(.*?)" + HINT_END, "g"), '<span class="amount-hint">$1</span>');
}

function tableCells(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function renderMarkdown(source, options) {
  const factor = (options && options.scale) || 1;
  const lines = (source || "").replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let listType = null; // "ul", "ol" or null
  let paragraph = [];
  let table = [];

  // Is there a clear "Ingredients" section? If not, we only scale
  // bullet points that start with an amount.
  const tracker = createSectionTracker(lines);
  // Amounts for the method: only once there's a clear ingredients part, and
  // only for what comes after it.
  const refs = tracker.hasIngredientSection ? ingredientRefs(source, factor) : [];
  let pastIngredients = false;
  function withAmounts(text) {
    if (!pastIngredients || tracker.isInIngredients() || !refs.length) {
      return text;
    }
    return addAmounts(text, refs, (hint) => HINT_START + hint + HINT_END);
  }
  function noteHeading(text, level) {
    tracker.heading(text, level);
    if (tracker.isInIngredients()) {
      pastIngredients = true;
    }
  }

  function mark(text) {
    return MARK_START + text + MARK_END;
  }
  function scaled(text, kind) {
    if (factor === 1) {
      return text;
    }
    if (tracker.hasIngredientSection) {
      if (!tracker.isInIngredients()) {
        return text;
      }
      if (kind === "paragraph" && !STARTS_WITH_AMOUNT.test(text)) {
        return text;
      }
      return scaleLine(text, factor, mark);
    }
    if (kind === "ul" && STARTS_WITH_AMOUNT.test(text)) {
      return scaleLine(text, factor, mark);
    }
    return text;
  }

  function closeParagraph() {
    if (paragraph.length) {
      html.push("<p>" + paragraph.map(inline).join("<br>") + "</p>");
      paragraph = [];
    }
  }
  function closeList() {
    if (listType) {
      html.push("</" + listType + ">");
      listType = null;
    }
  }
  function closeTable() {
    if (!table.length) {
      return;
    }
    // Skip the |---|---| separator row.
    const rows = table.filter((row) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(row));
    let out = '<div class="table-wrap"><table>';
    rows.forEach(function (row, index) {
      const tag = index === 0 ? "th" : "td";
      const cells = tableCells(row).map(function (cell) {
        const text = index === 0 ? cell : scaled(cell, "table");
        return "<" + tag + ">" + inline(text) + "</" + tag + ">";
      });
      out += "<tr>" + cells.join("") + "</tr>";
    });
    html.push(out + "</table></div>");
    table = [];
  }
  function closeAll() {
    closeParagraph();
    closeList();
    closeTable();
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith("|")) {
      closeParagraph();
      closeList();
      table.push(trimmed);
      continue;
    }
    closeTable();

    if (trimmed === "") {
      closeParagraph();
      closeList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      closeAll();
      noteHeading(heading[2], heading[1].length);
      // h1 is the recipe title, so headings start at h2.
      const level = Math.min(heading[1].length + 1, 4);
      html.push("<h" + level + ">" + inline(heading[2]) + "</h" + level + ">");
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      closeAll();
      html.push("<hr>");
      continue;
    }

    const bullet = trimmed.match(/^[-*•]\s+(.*)$/);
    const numbered = trimmed.match(/^\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      closeParagraph();
      const type = bullet ? "ul" : "ol";
      if (listType !== type) {
        closeList();
        html.push("<" + type + ">");
        listType = type;
      }
      const itemText = (bullet || numbered)[1];
      // Ingredient lines carry their text, so the recipe screen can match
      // them with the pantry (tap a line to mark it running low).
      const open = type === "ul" && tracker.hasIngredientSection && tracker.isInIngredients()
        ? '<li class="ing" data-ing="' + escapeHtml(itemText.replace(/\*\*|__/g, "")) + '">'
        : "<li>";
      html.push(open + inline(withAmounts(scaled(itemText, type))) + "</li>");
      continue;
    }

    // "**Ingredients**" or "Method:" on its own line also starts a section.
    const pseudo = headingOf(trimmed);
    if (pseudo !== null && pseudo.level === 7) {
      closeAll();
      noteHeading(pseudo.text, 7);
      paragraph.push(trimmed);
      closeParagraph();
      continue;
    }

    closeList();
    paragraph.push(withAmounts(scaled(trimmed, "paragraph")));
  }

  closeAll();
  return html.join("\n");
}
