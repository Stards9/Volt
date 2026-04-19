#!/usr/bin/env python3
"""
Brawl Stars a-shell script
Fetch player info, brawlers, clubs, rankings, and more.
Requires: pip install requests  (or use urllib fallback built-in)
"""

import json
import sys
import os

# ──────────────────────────────────────────────
# CONFIG — edit these to your liking
# ──────────────────────────────────────────────
API_KEY = os.environ.get("BRAWL_API_KEY", "YOUR_API_KEY_HERE")
BASE_URL = "https://api.brawlstars.com/v1"

# Default player tag (with or without #)
DEFAULT_PLAYER_TAG = os.environ.get("BRAWL_PLAYER_TAG", "#YOUR_TAG_HERE")

# What to show when you run the script with no arguments
# Options: "player", "brawlers", "club", "rankings", "events", "all"
DEFAULT_VIEW = "player"

# Country code for rankings (2-letter ISO, e.g. "US", "GB", "global")
RANKINGS_COUNTRY = "global"

# Number of top players/clubs to show in rankings
RANKINGS_LIMIT = 10
# ──────────────────────────────────────────────


def _get(path, params=None):
    """Make a GET request to the Brawl Stars API."""
    url = BASE_URL + path
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Accept": "application/json",
    }
    try:
        import requests
        r = requests.get(url, headers=headers, params=params, timeout=10)
        r.raise_for_status()
        return r.json()
    except ImportError:
        # Fallback: use urllib (always available in a-shell)
        import urllib.request, urllib.parse, urllib.error
        if params:
            url += "?" + urllib.parse.urlencode(params)
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                return json.loads(resp.read().decode())
        except urllib.error.HTTPError as e:
            print(f"HTTP Error {e.code}: {e.reason}")
            sys.exit(1)


def fmt_tag(tag):
    tag = tag.strip().upper()
    if not tag.startswith("#"):
        tag = "#" + tag
    return tag


def url_tag(tag):
    return fmt_tag(tag).replace("#", "%23")


# ── Fetchers ──────────────────────────────────

def get_player(tag):
    return _get(f"/players/{url_tag(tag)}")


def get_player_battlelog(tag):
    return _get(f"/players/{url_tag(tag)}/battlelog")


def get_brawlers():
    return _get("/brawlers")


def get_brawler(brawler_id):
    return _get(f"/brawlers/{brawler_id}")


def get_club(tag):
    return _get(f"/clubs/{url_tag(tag)}")


def get_club_members(tag):
    return _get(f"/clubs/{url_tag(tag)}/members")


def get_player_rankings(country="global", limit=10):
    return _get(f"/rankings/{country}/players", {"limit": limit})


def get_club_rankings(country="global", limit=10):
    return _get(f"/rankings/{country}/clubs", {"limit": limit})


def get_brawler_rankings(brawler_id, country="global", limit=10):
    return _get(f"/rankings/{country}/brawlers/{brawler_id}", {"limit": limit})


def get_events():
    return _get("/events/rotation")


# ── Display helpers ───────────────────────────

def sep(char="─", n=50):
    print(char * n)


def show_player(tag):
    p = get_player(tag)
    sep()
    print(f"  {p.get('name')}  ({p.get('tag')})")
    sep()
    print(f"  Trophies       : {p.get('trophies', 0):,}")
    print(f"  Highest        : {p.get('highestTrophies', 0):,}")
    print(f"  3v3 Wins       : {p.get('3vs3Victories', 0):,}")
    print(f"  Solo Wins      : {p.get('soloVictories', 0):,}")
    print(f"  Duo Wins       : {p.get('duoVictories', 0):,}")
    print(f"  Experience Lvl : {p.get('expLevel', 0)}")
    print(f"  Exp Points     : {p.get('expPoints', 0):,}")
    print(f"  Power Play Pts : {p.get('powerPlayPoints', 0)}")
    club = p.get("club", {})
    if club:
        print(f"  Club           : {club.get('name')} ({club.get('tag')})")
    else:
        print(f"  Club           : (none)")
    icon = p.get("icon", {})
    print(f"  Icon ID        : {icon.get('id', '?')}")
    brawlers = p.get("brawlers", [])
    print(f"  Brawlers owned : {len(brawlers)}")
    sep()


def show_player_brawlers(tag):
    p = get_player(tag)
    brawlers = sorted(p.get("brawlers", []), key=lambda b: -b.get("trophies", 0))
    sep()
    print(f"  Brawlers for {p.get('name')}  ({len(brawlers)} owned)")
    sep()
    print(f"  {'Name':<20} {'Pw':>3} {'Rank':>5} {'Trophies':>9} {'Best':>9} {'Gadgets':>7} {'SPs':>4} {'Gears':>5}")
    sep()
    for b in brawlers:
        name  = b.get("name", "?")
        power = b.get("power", 0)
        rank  = b.get("rank", 0)
        tro   = b.get("trophies", 0)
        best  = b.get("highestTrophies", 0)
        gad   = len(b.get("gadgets", []))
        sp    = len(b.get("starPowers", []))
        gear  = len(b.get("gears", []))
        print(f"  {name:<20} {power:>3} {rank:>5} {tro:>9,} {best:>9,} {gad:>7} {sp:>4} {gear:>5}")
    sep()


def show_all_brawlers():
    data = get_brawlers()
    items = data.get("items", [])
    sep()
    print(f"  All Brawlers ({len(items)} total)")
    sep()
    for b in items:
        name = b.get("name", "?")
        bid  = b.get("id", "?")
        sc   = b.get("starPowers", [])
        gd   = b.get("gadgets", [])
        print(f"  [{bid:>5}] {name:<22}  StarPowers: {len(sc)}  Gadgets: {len(gd)}")
    sep()


def show_club(tag):
    c = get_club(tag)
    sep()
    print(f"  {c.get('name')}  ({c.get('tag')})")
    sep()
    print(f"  Description  : {c.get('description', '')}")
    print(f"  Trophies     : {c.get('trophies', 0):,}")
    print(f"  Required Tro : {c.get('requiredTrophies', 0):,}")
    print(f"  Members      : {c.get('members', []) and len(c.get('members', []))}")
    print(f"  Type         : {c.get('type', '?')}")
    print(f"  Badge ID     : {c.get('badgeId', '?')}")
    sep()


def show_club_members(tag):
    data = get_club_members(tag)
    members = sorted(data.get("items", []), key=lambda m: -m.get("trophies", 0))
    sep()
    print(f"  Club Members ({len(members)})")
    sep()
    print(f"  {'Name':<22} {'Tag':<12} {'Trophies':>9} {'Role':<12}")
    sep()
    for m in members:
        print(f"  {m.get('name','?'):<22} {m.get('tag','?'):<12} {m.get('trophies',0):>9,} {m.get('role','?'):<12}")
    sep()


def show_rankings(country="global", limit=10):
    pr = get_player_rankings(country, limit)
    cr = get_club_rankings(country, limit)
    sep()
    print(f"  Top {limit} Players — {country.upper()}")
    sep()
    print(f"  {'#':>3}  {'Name':<22} {'Tag':<12} {'Trophies':>9}")
    sep()
    for i, p in enumerate(pr.get("items", []), 1):
        print(f"  {i:>3}. {p.get('name','?'):<22} {p.get('tag','?'):<12} {p.get('trophies',0):>9,}")
    sep()
    print(f"  Top {limit} Clubs — {country.upper()}")
    sep()
    print(f"  {'#':>3}  {'Name':<22} {'Tag':<12} {'Trophies':>9}")
    sep()
    for i, c in enumerate(cr.get("items", []), 1):
        print(f"  {i:>3}. {c.get('name','?'):<22} {c.get('tag','?'):<12} {c.get('trophies',0):>9,}")
    sep()


def show_events():
    data = get_events()
    events = data.get("active", data) if isinstance(data, dict) else data
    if isinstance(events, dict):
        events = list(events.values())
    sep()
    print("  Current Event Rotation")
    sep()
    for e in events:
        slot   = e.get("slot", {})
        event  = e.get("event", {})
        mode   = event.get("mode", "?")
        map_   = event.get("map", "?")
        sd     = e.get("startTime", "?")
        ed     = e.get("endTime", "?")
        print(f"  Mode: {mode:<22} Map: {map_}")
        print(f"    Start: {sd}   End: {ed}")
        print()
    sep()


def show_battlelog(tag, limit=5):
    data = get_player_battlelog(tag)
    battles = data.get("items", [])[:limit]
    sep()
    print(f"  Last {limit} Battles for {fmt_tag(tag)}")
    sep()
    for b in battles:
        bt    = b.get("battleTime", "?")
        event = b.get("event", {})
        mode  = event.get("mode", "?")
        map_  = event.get("map", "?")
        battle = b.get("battle", {})
        result = battle.get("result", battle.get("rank", "?"))
        tro    = battle.get("trophyChange", 0)
        sign   = "+" if tro >= 0 else ""
        print(f"  {bt[:15]}  {mode:<18} {map_:<22} {result:<6} {sign}{tro}")
    sep()


# ── Interactive menu ──────────────────────────

def menu(player_tag):
    options = {
        "1": ("Player overview",        lambda: show_player(player_tag)),
        "2": ("My brawlers",            lambda: show_player_brawlers(player_tag)),
        "3": ("Battle log (last 5)",    lambda: show_battlelog(player_tag, 5)),
        "4": ("All brawlers in game",   show_all_brawlers),
        "5": (f"Rankings ({RANKINGS_COUNTRY}, top {RANKINGS_LIMIT})",
                                        lambda: show_rankings(RANKINGS_COUNTRY, RANKINGS_LIMIT)),
        "6": ("Event rotation",         show_events),
        "7": ("Look up another player", lambda: show_player(input("  Player tag: "))),
        "8": ("Player brawlers (other)",lambda: show_player_brawlers(input("  Player tag: "))),
        "9": ("Club info",              lambda: show_club(input("  Club tag: "))),
        "10":("Club members",           lambda: show_club_members(input("  Club tag: "))),
        "q": ("Quit",                   None),
    }
    while True:
        print()
        sep("═")
        print("  BRAWL STARS — a-shell")
        sep("═")
        for k, (label, _) in options.items():
            print(f"  [{k:>2}] {label}")
        sep()
        choice = input("  Choose: ").strip().lower()
        if choice == "q":
            print("  Bye!")
            break
        if choice in options:
            _, fn = options[choice]
            try:
                fn()
            except Exception as ex:
                print(f"  Error: {ex}")
        else:
            print("  Invalid choice.")


# ── Entry point ───────────────────────────────

def main():
    if API_KEY in ("YOUR_API_KEY_HERE", ""):
        print()
        print("  !! Set your API key first !!")
        print("  Get one free at: https://developer.brawlstars.com")
        print()
        print("  Option A — edit this file and set API_KEY at the top.")
        print("  Option B — set an env var before running:")
        print("    export BRAWL_API_KEY='eyJ...'")
        print("    export BRAWL_PLAYER_TAG='#YOURTAG'")
        print()
        sys.exit(1)

    tag = DEFAULT_PLAYER_TAG
    if len(sys.argv) > 1:
        tag = sys.argv[1]

    menu(tag)


if __name__ == "__main__":
    main()
