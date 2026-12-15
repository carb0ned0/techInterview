// The course syllabus: parts → chapters → lessons, read from top to bottom.
// Each chapter lists selectors "domain:levels" (levels "0-4" when left out). Inside a chapter, lessons
// are ordered by level, then in the order they're written in their content file.
// Every concept appears exactly once (tests/content.js checks it). Practice problems, guided
// lessons and design exercises are attached to the lesson that teaches them.
PATH.push(
 {n:"Foundations", why:"How to approach any interview question, and Python from the very first line.", ch:[
  {n:"How to solve and explain a problem", sel:["method"], why:"A fixed routine for every coding question, and how to talk while you work."},
  {n:"Python from zero", sel:["py"], why:"Variables to classes: every piece of Python you need, with code you can run."},
  {n:"Tools of the trade", sel:["swe:0-1"], why:"The terminal, Git, your editor, testing and reading code."},
 ]},
 {n:"Data structures and algorithms", why:"The patterns behind almost every coding round, each with practice problems.", ch:[
  {n:"Core patterns", sel:["dsa:0-1"], why:"Big-O, arrays and hashing, strings, two pointers, windows, stacks, recursion, sorting and binary search."},
  {n:"Python in depth", sel:["pydeep"], why:"How Python really works, and the idioms interviewers like to see."},
  {n:"Trees, graphs, heaps and dynamic programming", sel:["dsa:2"], why:"The medium-level topics that separate a pass from a fail."},
  {n:"Advanced algorithms", sel:["dsa:3-4"], why:"Tries, union-find, segment trees and the rarer patterns."},
 ]},
 {n:"Object-oriented and low-level design", why:"Design classes that are easy to change, then design whole small systems in code.", ch:[
  {n:"OOP, SOLID and design patterns", sel:["lld:0-2"], why:"The building blocks and the patterns that come up again and again."},
  {n:"Low-level design case studies", sel:["lld:3-4"], why:"Parking lot, elevator, LRU cache and more, step by step."},
 ]},
 {n:"Computer science core", why:"What happens underneath your code: the theory questions asked at every level.", ch:[
  {n:"How computers work", sel:["hw:0-2"], why:"From bits and logic gates to CPUs, memory, GPUs and AI chips."},
  {n:"Operating systems", sel:["os"], why:"Processes, threads, memory, scheduling, files and Linux."},
  {n:"Computer networks", sel:["net"], why:"What happens when you type a URL: DNS, TCP, HTTP, TLS and more."},
  {n:"Databases and SQL", sel:["db"], why:"SQL you can run in the page, then indexes, transactions and how databases store data."},
  {n:"Programming languages and compilers", sel:["lang"], why:"How code becomes something a machine runs, and how languages differ."},
 ]},
 {n:"System design", why:"Design large systems on a whiteboard, from the building blocks to full case studies.", ch:[
  {n:"System design fundamentals", sel:["hld:0-2"], why:"Scaling, caching, load balancing, databases, queues and the trade-offs between them."},
  {n:"Distributed systems", sel:["dist"], why:"Consistency, consensus, clocks and what goes wrong when machines talk to each other."},
  {n:"System design case studies", sel:["hld:3-4"], why:"URL shortener, chat, news feed, video streaming and more, in seven steps each."},
 ]},
 {n:"Building modern software", why:"The stack most teams work in today.", ch:[
  {n:"Web development", sel:["web"], why:"HTML, CSS, JavaScript, React, APIs, authentication and performance."},
  {n:"Mobile development", sel:["mobile"], why:"How iOS, Android and cross-platform apps are built."},
  {n:"Cloud and DevOps", sel:["cloud"], why:"Containers, Kubernetes, CI/CD, infrastructure as code and observability."},
  {n:"Security", sel:["sec"], why:"The common attacks and how to defend against them."},
  {n:"Engineering practice", sel:["swe:2-4"], why:"Code review, design documents, agile and versioning."},
  {n:"Data engineering", sel:["data"], why:"Pipelines, warehouses, streaming and analytics."},
 ]},
 {n:"AI and machine learning", why:"From the maths behind machine learning to building with large language models.", ch:[
  {n:"Machine learning", sel:["ml"], why:"Regression to neural networks, and how ML systems are designed."},
  {n:"LLMs and AI engineering", sel:["llm"], why:"Transformers, prompting, RAG, agents, evaluation and AI-assisted coding."},
 ]},
 {n:"Specialist topics", why:"Graphics, GPUs and the deep end of hardware.", ch:[
  {n:"Graphics, games and GPU computing", sel:["gfx"], why:"How images, video, games and GPU programs work."},
  {n:"Hardware in depth", sel:["hw:3-4"], why:"Instruction sets, pipelines, embedded systems and quantum computing."},
 ]},
 {n:"Interview day and career", why:"Tell your story well, then keep growing after the offer.", ch:[
  {n:"Behavioural interviews and communication", sel:["behav"], why:"Explaining clearly, STAR stories and the questions every company asks."},
  {n:"Career and learning", sel:["career"], why:"Résumé, projects, levels, negotiation and staying current."},
 ]},
);
