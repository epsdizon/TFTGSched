/*
  TFTG Roster on Cloudflare: serves the site and keeps one shared roster, so every phone and computer that opens
  this address continues from the same place.

  - The page itself comes from GitHub Pages (SITE), so a push to the repository updates this site too.
  - The roster lives in one SQLite-backed Durable Object: "config" (staff, stores, holidays), "month:2027-01"
    (that month's boxes) and "rev" (goes up by 1 at every save, so open pages can tell when to refresh).
  - Two devices can change the same month: only the boxes a device changed are written, the rest are left alone.
*/
import { DurableObject } from "cloudflare:workers";

const SITE = "https://epsdizon.github.io/TFTGSched/";
const MAX_BODY = 500000;

const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const stable = o => JSON.stringify(o, (k, v) => isObj(v) ? Object.keys(v).sort().reduce((a, x) => (a[x] = v[x], a), {}) : v);

// base = what the device last loaded, mine = the device's version now, theirs = what is stored
function merge3(base, mine, theirs) {
  if (!isObj(mine) && !isObj(theirs)) return stable(mine) === stable(base) ? theirs : mine;
  const b = isObj(base) ? base : {}, m = isObj(mine) ? mine : {}, t = isObj(theirs) ? theirs : {}, out = {};
  for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) {
    const v = merge3(b[k], m[k], t[k]);
    if (v !== undefined && !(isObj(v) && !Object.keys(v).length)) out[k] = v;
  }
  return out;
}

export class Roster extends DurableObject {
  async handle(p) {
    const s = this.ctx.storage, rev = (await s.get("rev")) || 0;
    if (p.action === "rev") return { ok: true, rev };
    if (p.action === "loadAll") {
      const months = {};
      for (const [k, v] of await s.list({ prefix: "month:" })) months[k.slice(6)] = { entries: v };
      return { ok: true, rev, config: (await s.get("config")) || null, months };
    }
    if (p.action === "saveConfig") {
      if (!isObj(p.config) || !Array.isArray(p.config.stores) || !Array.isArray(p.config.staff)) return { ok: false, error: "Bad roster." };
      await s.put({ config: p.config, rev: rev + 1 });
      return { ok: true, rev: rev + 1 };
    }
    if (p.action === "saveMonth") {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(p.month)) || !isObj(p.entries)) return { ok: false, error: "Bad month." };
      const key = "month:" + p.month, entries = p.replace ? p.entries : merge3(p.base, p.entries, await s.get(key));
      await s.put({ [key]: entries, rev: rev + 1 });
      return { ok: true, rev: rev + 1, entries };
    }
    return { ok: false, error: "Unknown action." };
  }
  async keepPage(html) { if ((await this.ctx.storage.get("page")) !== html) await this.ctx.storage.put("page", html); }
  async lastPage() { return (await this.ctx.storage.get("page")) || null; }
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), roster = env.ROSTER.get(env.ROSTER.idFromName("main"));
    const site = env.SITE_URL || SITE, origin = req.headers.get("Origin");
    if (url.pathname === "/api") {
      const allowed = !origin || origin === url.origin || origin === new URL(SITE).origin;
      const head = { "Content-Type": "application/json", "Cache-Control": "no-store", "Vary": "Origin", ...(allowed && origin ? { "Access-Control-Allow-Origin": origin } : {}) };
      const send = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: head });
      if (!allowed) return send({ ok: false, error: "Not allowed." }, 403);
      if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...head, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST" } });
      if (req.method !== "POST") return send({ ok: false, error: "Use POST." }, 405);
      const text = await req.text();
      if (text.length > MAX_BODY) return send({ ok: false, error: "Too big." }, 413);
      let p; try { p = JSON.parse(text); } catch (e) { p = null; }
      if (!isObj(p)) return send({ ok: false, error: "Bad request." }, 400);
      return send(await roster.handle(p));
    }
    if (url.pathname !== "/" && url.pathname !== "/index.html") return new Response("Not found", { status: 404 });
    let html = null;
    try {
      const r = await fetch(site, { cf: { cacheTtl: 60, cacheEverything: true } });
      if (r.ok) { html = await r.text(); if (!html.includes("<title>TFTG Roster</title>")) html = null; }
    } catch (e) {}
    if (html) ctx.waitUntil(roster.keepPage(html)); else html = await roster.lastPage();
    if (!html) return new Response("The site can't be loaded right now. Try again in a minute.", { status: 503 });
    return new Response(html, { headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-cache", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
  }
};
