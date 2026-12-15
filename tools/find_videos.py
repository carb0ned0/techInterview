#!/usr/bin/env python3
"""Find a reference video for each concept, from a shortlist of trusted English teachers.

Usage:
  python3 tools/find_videos.py queries.json picks.json

queries.json is a list of {"key": "...", "q": "search words", "ch": ["optional", "preferred channels"]}.
For every query it searches YouTube, keeps only results from TRUSTED channels (or the
query's own "ch" list), and writes the best match plus two alternates to picks.json.
Nothing is invented: every pick is a real search result. Run tools/check_videos.py to
re-verify all the videos in content/ later.
"""
import json
import re
import sys
import time
import urllib.parse
import urllib.request

# The best English teachers, by area. A result from any other channel is ignored.
TRUSTED = {
    # DSA & algorithms
    "NeetCode", "NeetCodeIO", "Abdul Bari", "WilliamFiset", "Back To Back SWE", "take U forward",
    "MIT OpenCourseWare", "CS Dojo", "Reducible", "Michael Sambol", "mycodeschool", "Errichto Algorithms",
    "Tushar Roy - Coding Made Simple", "Greg Hogg", "Nick White", "Kevin Naughton Jr.", "Spanning Tree",
    "Inside code", "Algorithms with Attitude", "Computerphile", "HackerRank", "Bro Code", "Kunal Kushwaha",
    # Python & programming
    "Corey Schafer", "freeCodeCamp.org", "Programming with Mosh", "ArjanCodes", "mCoding", "Tech With Tim",
    "CS50", "Socratica", "Real Python", "Indently", "Fireship", "Sebastiaan Mathôt", "Telusko",
    "Python Simplified", "Dave Gray", "Harvard University", "Jenny's Lectures CS IT", "PyCon US", "Next Day Video", "Anthony Writes Code", "anthonywritescode",
    # Design
    "ByteByteGo", "Gaurav Sen", "Hussein Nasser", "Hello Interview - SWE Interview Preparation", "Hello Interview",
    "Jordan has no life", "Exponent", "Martin Kleppmann", "Christopher Okhravi", "Geekific", "Derek Banas",
    "Udit Agarwal", "codeKarle", "Tech Dummies Narendra L", "System Design Interview", "Arpit Bhayani",
    "Ashish Pratap Singh", "AlgoMaster", "Sudocode", "Stefan Mischook", "Web Dev Simplified", "Coding with John",
    "Alex Hyett", "IBM Technology", "Google Cloud Tech", "Amazon Web Services", "Microsoft Developer",
    # Databases
    "CMU Database Group", "Alex The Analyst", "techTFQ", "Neso Academy", "Database Star", "Socratica",
    "Decomplexify", "PostgresTV", "PlanetScale", "Studytonight with Abhishek",
    # OS, networks, hardware
    "Core Dumped", "Ben Eater", "Branch Education", "PowerCert Animated Videos", "NetworkChuck",
    "Practical Networking", "Crash Course", "CrashCourse", "Onur Mutlu Lectures", "Sebastian Lague", "LiveOverflow",
    "Low Level", "Low Level Learning", "Jacob Sorber", "Tanenbaum", "Cloudflare", "Julia Evans", "The Cherno",
    "Engineering Guy", "Asianometry", "Veritasium", "Jim Keller", "Chips and Cheese", "TechTechPotato",
    "Linus Tech Tips", "Techquickie", "Gary Explains", "Brian Douglas", "Zach Star", "Sam Zeloof",
    "Computer Science Lessons", "David Black-Schaffer", "Prof. Onur Mutlu", "Neso Academy",
    "Chris Greer", "Kevin Fang", "Hussein Nasser",
    # AI / ML
    "3Blue1Brown", "Andrej Karpathy", "StatQuest with Josh Starmer", "Stanford Online", "DeepLearningAI",
    "Welch Labs", "Yannic Kilcher", "Serrano.Academy", "AI Explained", "Umar Jamil", "Sam Witteveen",
    "Anthropic", "OpenAI", "Google DeepMind", "Two Minute Papers", "Lex Fridman", "Jeremy Howard",
    "Weights & Biases", "James Briggs", "Dave Ebbelaar", "Yacine Mahdid", "Steve Brunton", "Assembly AI",
    "AssemblyAI", "Krish Naik", "sentdex", "Simplilearn", "Google for Developers", "LangChain",
    "Pinecone", "Machine Learning Street Talk", "Matt Williams", "Aladdin Persson", "Artem Kirsanov",
    "Mutual Information", "Luis Serrano", "Jay Alammar", "Cohere", "Hugging Face", "Stanford CS229",
    "Steve L. Brunton", "Visually Explained", "Sebastian Raschka",
    # Graphics & games
    "Acerola", "Freya Holmér", "javidx9", "Inigo Quilez", "SimonDev", "Josh's Channel", "The Coding Train",
    "Nathan Baggs", "Brendan Galea", "Victor Gordan", "TU Wien Rendering", "Pixar in a Box", "Khan Academy",
    "Jasper Flick", "Sebastian Lague", "GDC", "GDC 2025", "Game Maker's Toolkit", "pikuma",
    # Web, cloud, devops, security, mobile
    "Traversy Media", "Kevin Powell", "Theo - t3․gg", "ThePrimeTime", "TechWorld with Nana", "Hitesh Choudhary",
    "Academind", "Net Ninja", "The Net Ninja", "Jack Herrington", "Josh tried coding", "Coding Tech",
    "John Hammond", "PwnFunction", "David Bombal", "Professor Messer", "Philipp Lackner", "Sean Allen",
    "CodeWithChris", "Flutter", "Android Developers", "Kubernetes", "Docker", "HashiCorp", "DevOps Toolkit",
    "KodeKloud", "Cybr", "Learn Linux TV", "DistroTube", "Coding Garden", "Web Dev Cody", "Hyperplexed",
    "Seattle Data Guy", "Darshil Parmar", "Confluent", "Data with Baraa", "Databricks", "dbt",
    "Andreas Kretz", "Zach Wilson", "Be A Better Dev", "Continuous Delivery", "Tsoding Daily", "Simply Explained", "Andrew Huberman", "Ben Awad", "TechLead", "Studio Code", "Lucas Montano",
    # Behavioural & career
    "Jeff H Sipe", "Dan Croitor", "A Life Engineered", "Jackson Gabbard", "Life at Google", "Google Students",
    "Self Made Millennials", "Andrew LaCivita", "Clément Mihailescu", "AlgoExpert", "Joma Tech",
    "Formation", "interviewing.io", "Big Interview", "Linda Raynier", "The Pragmatic Engineer", "Ali Abdaal",
    "Coding with Lewis", "Tech With Nana", "Gergely Orosz", "Sahil Bloom", "Simon Sinek", "TED", "TEDx Talks",
    "Harvard Business Review", "Stanford Graduate School of Business", "Y Combinator", "a16z",
    "Lenny's Podcast", "Huberman Lab", "Veritasium", "CGP Grey", "Kurzgesagt – In a Nutshell",
}

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36"


def search(q):
    url = "https://www.youtube.com/results?hl=en&gl=US&search_query=" + urllib.parse.quote_plus(q)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en"})
    html = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", html)
    if not m:
        return []
    data = json.loads(m.group(1))
    out = []

    def walk(o):
        if isinstance(o, dict):
            if "videoRenderer" in o:
                out.append(o["videoRenderer"])
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)

    walk(data)
    res = []
    for v in out:
        try:
            views = re.sub(r"[^0-9]", "", v.get("viewCountText", {}).get("simpleText", "") or "0") or "0"
            res.append({
                "y": v["videoId"],
                "t": "".join(r["text"] for r in v["title"]["runs"]),
                "c": v["ownerText"]["runs"][0]["text"],
                "m": v.get("lengthText", {}).get("simpleText", ""),
                "views": int(views),
            })
        except (KeyError, IndexError):
            continue
    return res


def minutes(m):
    parts = [int(x) for x in m.split(":")] if m else [0]
    s = 0
    for p in parts:
        s = s * 60 + p
    return s / 60


def main():
    src, dst = sys.argv[1], sys.argv[2]
    queries = json.load(open(src, encoding="utf-8"))
    try:
        picks = json.load(open(dst, encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        picks = {}
    for i, q in enumerate(queries):
        if q["key"] in picks and not q.get("redo"):
            continue
        try:
            res = search(q["q"])
        except Exception as e:  # network hiccup: skip, rerun later
            print("ERR", q["key"], e, file=sys.stderr)
            time.sleep(3)
            continue
        allow = set(q.get("ch") or []) or TRUSTED
        lo, hi = q.get("min", 2), q.get("max", 240)
        ok = [r for r in res if r["c"] in allow and lo <= minutes(r["m"]) <= hi and r["views"] >= q.get("views", 5000)]
        if not ok and q.get("ch"):
            ok = [r for r in res if r["c"] in TRUSTED and lo <= minutes(r["m"]) <= hi and r["views"] >= 5000]
        picks[q["key"]] = {"q": q["q"], "pick": ok[0] if ok else None, "alt": ok[1:3],
                           "other": [f'{r["c"]}: {r["t"]}' for r in res[:3] if r not in ok]}
        p = picks[q["key"]]["pick"]
        print(f'{q["key"]:<28} {"-- none --" if not p else p["c"] + " | " + p["t"] + " | " + p["m"]}')
        if i % 10 == 9:
            json.dump(picks, open(dst, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        time.sleep(0.6)
    json.dump(picks, open(dst, "w", encoding="utf-8"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
