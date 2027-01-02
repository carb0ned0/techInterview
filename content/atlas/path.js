// The course syllabus: parts → chapters → lessons, read from top to bottom.
// Each chapter lists selectors "domain:levels" (levels "0-4" when left out). Inside a chapter, lessons
// are ordered by level, then in the order they're written in their content file.
// cp is the number a chapter's checkpoint is saved under. Never change it: a chapter keeps it when it moves, and a new one gets the next free number.
// at is its name in an address: #ch-python is the chapter, #cp-python its checkpoint. Never change that either, or saved links stop working.
// Every concept appears exactly once (tests/content.js checks it). Practice problems, guided
// lessons and design exercises are attached to the lesson that teaches them.
PATH.push(
 {n:"Foundations", why:"Python from the very first line, and the tools every developer uses.", ch:[
  {n:"Python from zero", cp:2, at:"python", sel:["py"], why:"Variables to classes: every piece of Python you need, with code you can run."},
  {n:"Tools of the trade", cp:3, at:"tools", sel:["swe:0-1"], why:"The terminal, Git, your editor, testing and reading code."},
 ]},
 {n:"Data structures and algorithms", why:"The patterns behind almost every coding round, each with practice problems.", ch:[
  {n:"Core patterns", cp:4, at:"patterns", sel:["dsa:0-1"], why:"Arrays and hashing, strings, two pointers, windows, stacks, recursion, sorting and binary search."},
  {n:"Python in depth", cp:5, at:"python-depth", sel:["pydeep"], why:"How Python really works, and the idioms interviewers like to see."},
  {n:"Trees, graphs, heaps and dynamic programming", cp:6, at:"trees", sel:["dsa:2"], why:"The medium-level topics that separate a pass from a fail."},
  {n:"Advanced algorithms", cp:7, at:"advanced", sel:["dsa:3-4"], why:"Tries, union-find, segment trees and the rarer patterns."},
 ]},
 {n:"Object-oriented and low-level design", why:"Design classes that are easy to change, then design whole small systems in code.", ch:[
  {n:"OOP, SOLID and design patterns", cp:8, at:"oop", sel:["lld:0-2"], why:"The building blocks and the patterns that come up again and again."},
  {n:"Low-level design case studies", cp:9, at:"lld-cases", sel:["lld:3-4"], why:"Parking lot, elevator, LRU cache and more, step by step."},
 ]},
 {n:"Computer science core", why:"What happens underneath your code: the theory questions asked at every level.", ch:[
  {n:"How computers work", cp:10, at:"computers", sel:["hw:0-2"], why:"From bits and logic gates to CPUs, memory, GPUs and AI chips."},
  {n:"Operating systems", cp:11, at:"os", sel:["os"], why:"Processes, threads, memory, scheduling, files and Linux."},
  {n:"Computer networks", cp:12, at:"networks", sel:["net"], why:"What happens when you type a URL: DNS, TCP, HTTP, TLS and more."},
  {n:"Databases and SQL", cp:13, at:"databases", sel:["db"], why:"SQL you can run in the page, then indexes, transactions and how databases store data."},
  {n:"Programming languages and compilers", cp:14, at:"languages", sel:["lang"], why:"How code becomes something a machine runs, and how languages differ."},
 ]},
 {n:"System design", why:"Design large systems on a whiteboard, from the building blocks to full case studies.", ch:[
  {n:"System design fundamentals", cp:15, at:"system-design", sel:["hld:0-2"], why:"Scaling, caching, load balancing, databases, queues and the trade-offs between them."},
  {n:"Distributed systems", cp:16, at:"distributed", sel:["dist"], why:"Consistency, consensus, clocks and what goes wrong when machines talk to each other."},
  {n:"System design case studies", cp:17, at:"design-cases", sel:["hld:3-4"], why:"URL shortener, chat, news feed, video streaming and more, in seven steps each."},
 ]},
 {n:"Building modern software", why:"The stack most teams work in today.", ch:[
  {n:"Web development", cp:18, at:"web", sel:["web"], why:"HTML, CSS, JavaScript, React, APIs, authentication and performance."},
  {n:"Mobile development", cp:19, at:"mobile", sel:["mobile"], why:"How iOS, Android and cross-platform apps are built."},
  {n:"Cloud and DevOps", cp:20, at:"cloud", sel:["cloud"], why:"Containers, Kubernetes, CI/CD, infrastructure as code and observability."},
  {n:"Security", cp:21, at:"security", sel:["sec"], why:"The common attacks and how to defend against them."},
  {n:"Engineering practice", cp:22, at:"engineering", sel:["swe:2-4"], why:"Code review, design documents, agile and versioning."},
  {n:"Data engineering", cp:23, at:"data", sel:["data"], why:"Pipelines, warehouses, streaming and analytics."},
 ]},
 {n:"AI and machine learning", why:"From the maths behind machine learning to building with large language models.", ch:[
  {n:"Machine learning", cp:24, at:"ml", sel:["ml"], why:"Regression to neural networks, and how ML systems are designed."},
  {n:"LLMs and AI engineering", cp:25, at:"llm", sel:["llm"], why:"Transformers, prompting, RAG, agents, evaluation and AI-assisted coding."},
 ]},
 {n:"Specialist topics", why:"Graphics, GPUs and the deep end of hardware.", ch:[
  {n:"Graphics, games and GPU computing", cp:26, at:"graphics", sel:["gfx"], why:"How images, video, games and GPU programs work."},
  {n:"Hardware in depth", cp:27, at:"hardware", sel:["hw:3-4"], why:"Instruction sets, pipelines, embedded systems and quantum computing."},
 ]},
 {n:"Interviews and career", why:"Solve a problem out loud, tell your story well, and keep growing after the offer.", ch:[
  {n:"How to solve and explain a problem", cp:1, at:"method", sel:["method"], why:"A fixed routine for every coding question, and how to talk while you work."},
  {n:"Behavioural interviews and communication", cp:28, at:"behavioural", sel:["behav"], why:"Explaining clearly, STAR stories and the questions every company asks."},
  {n:"Career and learning", cp:29, at:"career", sel:["career"], why:"Résumé, projects, levels, negotiation and staying current."},
 ]},
);
