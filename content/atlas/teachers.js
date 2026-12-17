// Teachers behind the lessons' chosen videos: why each one is worth your time, and more of their
// free material. Keyed by the channel name shown on the video card. Links checked when added.
// TEACH[name] = {w: why credible, l: [[title, url, note]]}. Domain files add their own teachers the same way:
// var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {...}); so load order never matters.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Ned Batchelder": { w: "maintainer of coverage.py and long-time organiser of Boston Python; his talks are standard references in the Python community.",
    l: [["Python Names and Values (the talk as an article)", "https://nedbatchelder.com/text/names1.html", "the same ideas with diagrams, to read at your own pace"],
        ["Loop Like a Native", "https://nedbatchelder.com/text/iter.html", "iteration the Pythonic way"]] },
  "Raymond Hettinger": { w: "Python core developer; wrote much of collections, itertools and functools, and is known for his teaching talks.",
    l: [["Python's super() considered super!", "https://rhettinger.wordpress.com/2011/05/26/super-considered-super/", "how super() and the MRO really work"],
        ["Transforming Code into Beautiful, Idiomatic Python (talk)", "https://www.youtube.com/watch?v=OSGv2VnC0go", "idioms that make code shorter and clearer"]] },
  "Corey Schafer": { w: "one of the most-watched Python teachers: clear, carefully paced tutorials that show every step in code.",
    l: [["Python OOP tutorial series (playlist)", "https://www.youtube.com/playlist?list=PL-osiE80TeTsqhIuOqKhwlXsIBIdSeYtc", "classes, inheritance, dunder methods and properties"],
        ["All tutorials on his channel", "https://www.youtube.com/@coreyms", "decorators, generators, context managers, threading and more"]] },
  "mCoding": { w: "James Murphy: precise, fast-paced videos on how Python really behaves, often down to the interpreter.",
    l: [["mCoding channel", "https://www.youtube.com/@mCoding", "short deep dives on Python features and pitfalls"],
        ["mCoding on GitHub", "https://github.com/mCodingLLC", "sample code and starter projects"]] },
  "James Powell": { w: "a well-known PyData speaker whose talks teach Python's data model, decorators, generators and context managers as one connected idea.", l: [] },
  "Real Python": { w: "a long-running Python tutorial site with reviewed articles and courses used by many working developers.",
    l: [["What Is the Python Global Interpreter Lock (GIL)?", "https://realpython.com/python-gil/", "the article version, with code you can run"],
        ["GIL in the Real Python glossary", "https://realpython.com/ref/glossary/gil/", "a one-paragraph refresher"]] },
  "Tech With Tim": { w: "a popular programming educator with long, hands-on tutorials that build working code from scratch.", l: [] },
  "Nina Zakharenko": { w: "a PyCon keynote speaker and long-time Python engineer; her memory talk is aimed squarely at newer developers.",
    l: [["The slides from the talk", "https://www.slideshare.net/nnja/memory-management-in-python-the-basics", "every diagram from the video"],
        ["Her write-up of the talk", "https://nnja.netlify.com/post/2016/2016-memory-management/", "links, notes and the updated 2018 version"]] },
  "James Bennett": { w: "a long-time Django core contributor and release manager; his bytecode talk is a standard introduction to CPython internals.",
    l: [["His blog, b-list.org", "https://www.b-list.org/", "writing on Python and Django internals"]] },
  "anthonywritescode": { w: "Anthony Sottile: a pytest core developer and the author of pre-commit.", l: [] },
});
